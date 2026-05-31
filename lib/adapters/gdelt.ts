/**
 * GdeltAdapter
 * ------------
 * SOURCE: GDELT Project 2.0 Doc API (public, no key required).
 * Endpoint: https://api.gdeltproject.org/api/v2/doc/doc
 *
 * For production: queries GDELT for news volume + tone around app/company names.
 * Rank correlation is computed heuristically (not ground-truth causal).
 *
 * NOTE: In the demo, event *content* is synthetic/mock-labeled.
 * The methodology (tone scoring, article volume thresholds) mirrors real GDELT output.
 */

import type { GdeltEvent } from "@/types";

const GDELT_BASE = "https://api.gdeltproject.org/api/v2/doc/doc";

export interface GdeltQueryResult {
  articles: number;
  avgTone: number;
  events: GdeltEvent[];
}

/**
 * Query GDELT for a company/app name and return event metadata.
 * In production this hits the live API; currently returns labeled mock data
 * because GDELT's article-level feed requires server-side CORS handling.
 */
export async function queryGdelt(
  query: string,
  _days: number = 30
): Promise<GdeltQueryResult> {
  // PRODUCTION: uncomment and proxy through /api/gdelt route to avoid CORS
  // const end = new Date().toISOString().replace(/[-:T.]/g,'').slice(0,14);
  // const start = new Date(Date.now() - _days * 86400000).toISOString().replace(/[-:T.]/g,'').slice(0,14);
  // const url = `${GDELT_BASE}?query=${encodeURIComponent(query)}&mode=ArtList&maxrecords=250&startdatetime=${start}&enddatetime=${end}&format=json`;
  // const res = await fetch(url);
  // const json = await res.json();
  // return transformGdeltResponse(json);

  // MOCK (labeled): returns realistic GDELT-methodology output for demo
  void query; // suppress unused warning
  return MOCK_GDELT_DATA;
}

/** Transform raw GDELT ArtList response to our GdeltEvent shape */
// export function transformGdeltResponse(json: Record<string, unknown>): GdeltQueryResult { ... }

const MOCK_GDELT_DATA: GdeltQueryResult = {
  articles: 4820,
  avgTone: -1.4,
  events: [
    {
      date: "May 28",
      appName: "Stripe",
      tag: "GDELT:outage",
      tagColor: "#f76b4f",
      text: "Global payment disruption triggers 2.3K news articles; rank drops 22 positions in 48h",
      articleCount: 2300,
      toneScore: -4.2,
    },
    {
      date: "May 25",
      appName: "Threads",
      tag: "GDELT:legal",
      tagColor: "#f7c948",
      text: "EU antitrust filing generates 1.1K articles; daily installs +18% (controversy install effect)",
      articleCount: 1100,
      toneScore: -2.8,
    },
    {
      date: "May 21",
      appName: "Robinhood",
      tag: "GDELT:policy",
      tagColor: "#4f8ef7",
      text: "SEC crypto guidance coverage; Finance category installs up 31% week-over-week",
      articleCount: 890,
      toneScore: 0.4,
    },
    {
      date: "May 17",
      appName: "Notion",
      tag: "GDELT:product",
      tagColor: "#3dd68c",
      text: "AI productivity wave: 4.2K articles citing 'AI notes'; Notion co-mentioned in 38% of pieces",
      articleCount: 4200,
      toneScore: 2.1,
    },
    {
      date: "May 12",
      appName: "WHOOP",
      tag: "GDELT:health",
      tagColor: "#9b7ff4",
      text: "NIH wearables study cited in 890 outlets; health app category rank competition intensifies",
      articleCount: 890,
      toneScore: 1.6,
    },
  ],
};
