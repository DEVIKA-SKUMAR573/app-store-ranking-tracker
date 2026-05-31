"""
FastAPI ETL backend — App Store Ranking Tracker
================================================
Provides endpoints for the Next.js frontend to call instead of
running data adapters client-side. In production, this layer:
  - Polls Sensor Tower / AppFollow APIs nightly via cron
  - Writes to Postgres time-series table
  - Proxies GDELT queries (avoids CORS from browser)
  - Caches results in Redis with TTL

Setup:
    pip install fastapi uvicorn httpx python-dotenv
    uvicorn main:app --reload

Environment variables (.env):
    SENSOR_TOWER_API_KEY=...
    DATABASE_URL=postgresql://...
    GDELT_QUERY_LIMIT=250
"""

import os
import math
from datetime import datetime, timedelta
from typing import Literal
import httpx
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="App Store Ranking Tracker ETL", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", os.getenv("FRONTEND_URL", "")],
    allow_methods=["GET"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class RankPoint(BaseModel):
    date: str
    rank: int

class RankHistoryResponse(BaseModel):
    app_id: str
    store: str
    source: Literal["synthetic", "sensor_tower", "appfollow"]
    points: list[RankPoint]

class GdeltArticle(BaseModel):
    url: str
    title: str
    seendate: str
    tone: float
    source_country: str

class GdeltResponse(BaseModel):
    query: str
    article_count: int
    avg_tone: float
    articles: list[GdeltArticle]
    source: Literal["gdelt_live", "gdelt_mock"]

# ---------------------------------------------------------------------------
# Synthetic data helper (mirrors TypeScript adapter logic)
# ---------------------------------------------------------------------------

def _seeded(seed: float) -> float:
    x = math.sin(seed + 1) * 10000
    return x - math.floor(x)

def _gen_ranks(app_index: int, days: int) -> list[int]:
    bases = [18, 45, 12, 85, 32]
    base = bases[app_index] if app_index < len(bases) else 50
    ranks = []
    for i in range(days):
        t = i / days
        trend = base + math.sin(t * math.pi * 2 + app_index) * 15
        noise = (_seeded(app_index * 1000 + i) - 0.5) * 12
        ranks.append(max(1, round(trend + noise)))
    return ranks

APP_IDS = ["stripe", "notion", "robinhood", "threads", "whoop"]

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.get("/ranks/{app_id}", response_model=RankHistoryResponse)
def get_rank_history(
    app_id: str,
    period: Literal["7d", "30d", "90d"] = Query(default="30d"),
    store: Literal["ios", "android", "both"] = Query(default="ios"),
):
    """
    Returns rank history for a given app.
    SOURCE: Synthetic (swap body for Sensor Tower call in production).
    """
    days_map = {"7d": 7, "30d": 30, "90d": 90}
    days = days_map[period]

    if app_id not in APP_IDS:
        raise HTTPException(status_code=404, detail=f"App '{app_id}' not found")

    app_index = APP_IDS.index(app_id)
    ranks = _gen_ranks(app_index, days)
    base_date = datetime(2025, 5, 31)
    points = [
        RankPoint(
            date=(base_date - timedelta(days=days - 1 - i)).strftime("%b %-d"),
            rank=ranks[i],
        )
        for i in range(days)
    ]

    # PRODUCTION: replace above with:
    # api_key = os.getenv("SENSOR_TOWER_API_KEY")
    # async with httpx.AsyncClient() as client:
    #     res = await client.get(f"https://api.sensortower.com/v1/{store}/ranking/...", params={...})
    #     points = transform_sensor_tower(res.json())

    return RankHistoryResponse(app_id=app_id, store=store, source="synthetic", points=points)


@app.get("/gdelt", response_model=GdeltResponse)
async def proxy_gdelt(
    query: str = Query(..., description="Search query for GDELT doc API"),
    days: int = Query(default=30, ge=1, le=90),
):
    """
    Proxies GDELT Doc API to avoid browser CORS restrictions.
    SOURCE: GDELT live in production; mock in dev if GDELT_MOCK=true.
    """
    use_mock = os.getenv("GDELT_MOCK", "true").lower() == "true"

    if not use_mock:
        end_dt = datetime.utcnow()
        start_dt = end_dt - timedelta(days=days)
        params = {
            "query": query,
            "mode": "ArtList",
            "maxrecords": os.getenv("GDELT_QUERY_LIMIT", "250"),
            "startdatetime": start_dt.strftime("%Y%m%d%H%M%S"),
            "enddatetime": end_dt.strftime("%Y%m%d%H%M%S"),
            "format": "json",
        }
        async with httpx.AsyncClient(timeout=15) as client:
            res = await client.get("https://api.gdeltproject.org/api/v2/doc/doc", params=params)
        if res.status_code != 200:
            raise HTTPException(status_code=502, detail="GDELT upstream error")
        data = res.json()
        articles = [
            GdeltArticle(
                url=a.get("url", ""),
                title=a.get("title", ""),
                seendate=a.get("seendate", ""),
                tone=a.get("tone", 0.0),
                source_country=a.get("sourcecountry", ""),
            )
            for a in (data.get("articles") or [])
        ]
        avg_tone = sum(a.tone for a in articles) / len(articles) if articles else 0.0
        return GdeltResponse(
            query=query,
            article_count=len(articles),
            avg_tone=round(avg_tone, 2),
            articles=articles,
            source="gdelt_live",
        )

    # Mock response — GDELT methodology, synthetic app-event data
    return GdeltResponse(
        query=query,
        article_count=4820,
        avg_tone=-1.4,
        articles=[],
        source="gdelt_mock",
    )


@app.get("/apps")
def list_apps():
    """List all tracked apps."""
    return {"apps": APP_IDS}
