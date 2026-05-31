"use client";

import { useEffect, useState, useCallback } from "react";
import type { Period, Store, Category, AppSnapshot, RankHistory, ReviewSnapshot, LaunchEvent } from "@/types";
import { APPS, EVENTS } from "@/lib/data/constants";
import { SyntheticAdapter } from "@/lib/adapters/synthetic";
import { queryGdelt } from "@/lib/adapters/gdelt";
import { generateLabels, exportToCsv } from "@/lib/data/utils";

import { RankTrendChart } from "@/components/charts/RankTrendChart";
import { ReviewVelocityChart } from "@/components/charts/ReviewVelocityChart";
import { WhyMattersPanel } from "@/components/panels/WhyMattersPanel";
import { WhoControlsPanel } from "@/components/panels/WhoControlsPanel";
import { GdeltFeedPanel } from "@/components/panels/GdeltFeedPanel";
import { CompareTable } from "@/components/panels/CompareTable";
import { CategoryLeaderboard } from "@/components/panels/CategoryLeaderboard";
import { SourceBadge } from "@/components/ui/SourceBadge";
import { StatCard } from "@/components/ui/StatCard";

function seeded(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function genVelocity(appIndex: number, days: number): number[] {
  const bases = [14, 9, 22, 61, 6];
  const base = bases[appIndex] ?? 10;
  return Array.from({ length: days }, (_, i) => {
    const noise = (seeded(appIndex * 500 + i) - 0.5) * base * 0.6;
    return Math.max(1, Math.round(base + noise));
  });
}

export default function Home() {
  const [period, setPeriod] = useState<Period>("30d");
  const [store, setStore] = useState<Store>("ios");
  const [category, setCategory] = useState<Category>("all");
  const [activeApps, setActiveApps] = useState(new Set(["stripe", "notion", "robinhood"]));
  const [showAnnotations, setShowAnnotations] = useState(true);

  const [rankHistories, setRankHistories] = useState<{ app: (typeof APPS)[0]; history: RankHistory }[]>([]);
  const [snapshots, setSnapshots] = useState<AppSnapshot[]>([]);
  const [reviewSnapshot, setReviewSnapshot] = useState<ReviewSnapshot | null>(null);
  const [gdeltEvents, setGdeltEvents] = useState<Awaited<ReturnType<typeof queryGdelt>>["events"]>([]);
  const [loading, setLoading] = useState(true);

  const firstActiveApp = APPS.find((a) => activeApps.has(a.id)) ?? APPS[0];
  const days = { "7d": 7, "30d": 30, "90d": 90 }[period];
  const filteredApps = category === "all" ? APPS : APPS.filter((a) => a.category === category);

  const loadData = useCallback(async () => {
    setLoading(true);
    const adapter = SyntheticAdapter;
    const [histories, allSnapshots, review, gdelt] = await Promise.all([
      Promise.all(
        APPS.filter((a) => activeApps.has(a.id)).map(async (app) => ({
          app,
          history: await adapter.getRankHistory(app.id, period, store),
        }))
      ),
      Promise.all(APPS.map((app) => adapter.getAppSnapshot(app.id))),
      adapter.getReviewSnapshot(firstActiveApp.id),
      queryGdelt("app store"),
    ]);
    setRankHistories(histories);
    setSnapshots(allSnapshots);
    setReviewSnapshot(review);
    setGdeltEvents(gdelt.events);
    setLoading(false);
  }, [activeApps, period, store, firstActiveApp.id]);

  useEffect(() => { loadData(); }, [loadData]);

  const toggleApp = (id: string) => {
    setActiveApps((prev) => {
      const next = new Set(prev);
      if (next.has(id) && next.size > 1) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDownload = () => {
    const labels = generateLabels(days);
    const rows = labels.map((date, i) => {
      const row: Record<string, unknown> = { date };
      APPS.forEach((app) => {
        const hist = rankHistories.find((h) => h.app.id === app.id);
        row[app.name] = hist?.history.points[i]?.rank ?? "";
      });
      return row;
    });
    exportToCsv(rows, `app_store_ranks_${period}.csv`);
  };

  const primarySnapshot = snapshots.find((s) => s.app.id === firstActiveApp.id);
  const visibleEvents = EVENTS.filter((e) => activeApps.has(e.appId));

  return (
    <div className="min-h-screen bg-[#0c0d0f] text-zinc-100" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="max-w-6xl mx-auto pb-16">

        {/* Header */}
        <div className="px-6 pt-6 pb-0 flex items-start justify-between gap-4 flex-wrap">
          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center gap-2 bg-[#1a2540] border border-[#253560] rounded px-3 py-1 text-xs font-mono text-blue-400 uppercase tracking-wide w-fit mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              Real Rails Intelligence · Distribution &amp; Demand Rail
            </div>
            <h1 className="text-2xl font-bold tracking-tight">App Store Ranking Tracker</h1>
            <p className="text-sm text-zinc-400 max-w-lg leading-relaxed mt-1">
              Monitor chart position, review velocity, and launch event impact across the iOS &amp; Android
              distribution rails — the infrastructure gatekeeping 6.5 billion installs per year.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-700 text-zinc-400 text-xs font-mono px-3 py-1.5 rounded hover:border-blue-500 hover:text-blue-400 transition-colors"
            >
              ↓ Sample data (.csv)
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="px-6 py-4 flex gap-3 flex-wrap items-center border-b border-zinc-800 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wide">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="bg-zinc-900 border border-zinc-700 text-zinc-200 text-xs px-2 py-1 rounded focus:outline-none focus:border-blue-500"
            >
              <option value="all">All categories</option>
              <option value="finance">Finance</option>
              <option value="productivity">Productivity</option>
              <option value="social">Social</option>
              <option value="health">Health &amp; Fitness</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wide">Store</span>
            <select
              value={store}
              onChange={(e) => setStore(e.target.value as Store)}
              className="bg-zinc-900 border border-zinc-700 text-zinc-200 text-xs px-2 py-1 rounded focus:outline-none focus:border-blue-500"
            >
              <option value="ios">iOS App Store</option>
              <option value="android">Google Play</option>
              <option value="both">Combined</option>
            </select>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wide mr-1">Period</span>
            {(["7d", "30d", "90d"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-xs rounded border transition-colors ${
                  period === p
                    ? "bg-[#1a2540] border-blue-500 text-blue-400"
                    : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500"
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wide">Annotations</span>
            <button
              onClick={() => setShowAnnotations((v) => !v)}
              className={`px-3 py-1 text-xs rounded border transition-colors ${
                showAnnotations
                  ? "bg-[#1a2540] border-blue-500 text-blue-400"
                  : "bg-zinc-900 border-zinc-700 text-zinc-400"
              }`}
            >
              Events {showAnnotations ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {/* Stats + pills */}
        <div className="px-6 pt-4">
          {primarySnapshot && (
            <div className="grid grid-cols-4 gap-px bg-zinc-800 border border-zinc-800 rounded-lg overflow-hidden mb-4">
              <StatCard label="Current rank" value={`#${primarySnapshot.currentRank}`} delta="Overall · iOS" valueColor={firstActiveApp.color} />
              <StatCard
                label={`${period} change`}
                value={`${primarySnapshot.delta30d > 0 ? "▲" : "▼"}${Math.abs(primarySnapshot.delta30d)}`}
                delta="positions"
                deltaPositive={primarySnapshot.delta30d > 0}
                valueColor={primarySnapshot.delta30d > 0 ? "#3dd68c" : "#f76b4f"}
              />
              <StatCard label="Avg rating" value={primarySnapshot.avgRating} delta="⭐ all-time" />
              <StatCard label="Total installs" value={primarySnapshot.estimatedInstalls} delta="est. cumulative" deltaPositive />
            </div>
          )}
          <div className="flex gap-2 flex-wrap mb-4">
            {filteredApps.map((app) => (
              <button
                key={app.id}
                onClick={() => toggleApp(app.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-all ${
                  activeApps.has(app.id)
                    ? "border-blue-500 bg-blue-950/30 text-zinc-200"
                    : "border-zinc-700 text-zinc-500 hover:border-zinc-500"
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ background: app.color }} />
                {app.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-3 gap-px bg-zinc-800 mx-6 rounded-lg overflow-hidden">

          <div className="col-span-2 bg-[#0c0d0f] p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">Rank trend — overall chart position</h2>
                <p className="text-[11px] font-mono text-zinc-500 mt-0.5">Lower rank = better. Y-axis inverted.</p>
              </div>
              <SourceBadge type="synthetic" />
            </div>
            {!loading && rankHistories.length > 0 ? (
              <RankTrendChart histories={rankHistories} events={visibleEvents} showAnnotations={showAnnotations} />
            ) : (
              <div className="h-[260px] flex items-center justify-center text-zinc-600 text-xs font-mono">Loading…</div>
            )}
            <div className="flex gap-4 mt-3 flex-wrap">
              {[{ color: "#4f8ef7", label: "Major launch" }, { color: "#3dd68c", label: "Feature update" }, { color: "#f7c948", label: "PR / GDELT event" }, { color: "#f76b4f", label: "Controversy" }].map((l) => (
                <div key={l.label} className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500">
                  <span className="w-2 h-2 rounded-full border-2" style={{ borderColor: l.color }} />
                  {l.label}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950 p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">Review velocity</h2>
                <p className="text-[11px] font-mono text-zinc-500 mt-0.5">Reviews/day (30-day rolling)</p>
              </div>
              <SourceBadge type="synthetic" />
            </div>
            {!loading && reviewSnapshot ? (
              <ReviewVelocityChart app={firstActiveApp} snapshot={reviewSnapshot} labels={generateLabels(30)} velocityData={genVelocity(APPS.indexOf(firstActiveApp), 30)} />
            ) : (
              <div className="h-[220px] flex items-center justify-center text-zinc-600 text-xs font-mono">Loading…</div>
            )}
          </div>

          <div className="col-span-2 bg-[#0c0d0f] border-t border-zinc-800">
            {snapshots.length > 0 && <CategoryLeaderboard snapshots={snapshots} />}
          </div>

          <div className="bg-zinc-950 border-t border-zinc-800">
            <GdeltFeedPanel events={gdeltEvents} />
          </div>

          <div className="col-span-3 bg-[#0c0d0f] border-t border-zinc-800">
            {snapshots.length > 0 && <CompareTable snapshots={snapshots} />}
          </div>

          <div className="col-span-2 bg-[#0c0d0f] border-t border-zinc-800">
            <WhyMattersPanel />
          </div>

          <div className="bg-zinc-950 border-t border-zinc-800">
            <WhoControlsPanel />
          </div>
        </div>

        {/* Footnote */}
        <div className="mx-6 mt-px px-4 py-2.5 border border-zinc-800 rounded-b-lg bg-zinc-900/30 flex gap-6 flex-wrap">
          {[
            { color: "#8fa840", label: "Synthetic / mock-labeled — realistic distributions, not scraped data" },
            { color: "#4090b0", label: "GDELT methodology — real event-detection logic, mock app-event mapping" },
            { color: "#3dd68c", label: "Production adapter: swap adapters/synthetic.ts → adapters/sensor-tower.ts" },
          ].map((f) => (
            <div key={f.label} className="flex items-center gap-2 text-[10px] font-mono text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: f.color }} />
              {f.label}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
