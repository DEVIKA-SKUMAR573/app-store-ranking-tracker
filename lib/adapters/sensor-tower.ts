/**
 * SensorTowerAdapter (stub)
 * -------------------------
 * SOURCE: Sensor Tower Enterprise API (paid, requires API key).
 * Implements the same DataAdapter interface as SyntheticAdapter.
 *
 * Setup:
 *   1. Set SENSOR_TOWER_API_KEY in .env.local
 *   2. Replace SyntheticAdapter import in app/page.tsx with this adapter
 *
 * Docs: https://docs.sensortower.com/api/v1/publisher
 */

import type { DataAdapter, RankHistory, ReviewSnapshot, LaunchEvent, AppSnapshot, Period, Store } from "@/types";

const BASE = "https://api.sensortower.com/v1";
const KEY = process.env.SENSOR_TOWER_API_KEY ?? "";

export const SensorTowerAdapter: DataAdapter = {
  async getRankHistory(appId: string, period: Period, store: Store): Promise<RankHistory> {
    const days = { "7d": 7, "30d": 30, "90d": 90 }[period];
    const end = new Date();
    const start = new Date(end.getTime() - days * 86400000);
    const platform = store === "android" ? "android" : "ios";
    const res = await fetch(
      `${BASE}/${platform}/ranking/get_category_rankings?` +
        new URLSearchParams({
          app_ids: appId,
          start_date: start.toISOString().slice(0, 10),
          end_date: end.toISOString().slice(0, 10),
          auth_token: KEY,
        })
    );
    if (!res.ok) throw new Error(`SensorTower error: ${res.status}`);
    const json = await res.json();
    // Transform Sensor Tower response to RankHistory shape
    return {
      appId,
      store,
      points: json.data.map((d: { date: string; rank: number }) => ({
        date: d.date,
        rank: d.rank,
      })),
    };
  },

  async getReviewSnapshot(_appId: string): Promise<ReviewSnapshot> {
    throw new Error("Not implemented — wire up SensorTower review endpoint");
  },

  async getEvents(_appId: string): Promise<LaunchEvent[]> {
    // No automated event source; combine with GDELT adapter for event annotations
    return [];
  },

  async getAppSnapshot(_appId: string): Promise<AppSnapshot> {
    throw new Error("Not implemented — compose from getRankHistory + getReviewSnapshot");
  },
};
