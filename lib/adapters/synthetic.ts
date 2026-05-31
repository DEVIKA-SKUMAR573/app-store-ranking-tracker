/**
 * SyntheticAdapter
 * ----------------
 * SOURCE: 100% synthetic / mock-labeled data.
 * Generates realistic rank histories and review snapshots using seeded
 * pseudo-random math. Designed to be swapped 1:1 with a production adapter
 * (SensorTowerAdapter, AppFollowAdapter) that implements the same DataAdapter interface.
 *
 * To swap: replace `adapters/synthetic` import with `adapters/sensor-tower` in page.tsx.
 */

import type {
  DataAdapter,
  RankHistory,
  ReviewSnapshot,
  LaunchEvent,
  AppSnapshot,
  Period,
  Store,
} from "@/types";
import { APPS, EVENTS } from "@/lib/data/constants";
import { generateLabels } from "@/lib/data/utils";

function seeded(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function genRanks(appIndex: number, days: number): number[] {
  const bases = [18, 45, 12, 85, 32];
  const base = bases[appIndex] ?? 50;
  return Array.from({ length: days }, (_, i) => {
    const t = i / days;
    const trend = base + Math.sin(t * Math.PI * 2 + appIndex) * 15;
    const noise = (seeded(appIndex * 1000 + i) - 0.5) * 12;
    return Math.max(1, Math.round(trend + noise));
  });
}

function periodToDays(period: Period): number {
  return { "7d": 7, "30d": 30, "90d": 90 }[period];
}

export const SyntheticAdapter: DataAdapter = {
  async getRankHistory(appId, period, _store): Promise<RankHistory> {
    const appIndex = APPS.findIndex((a) => a.id === appId);
    const days = periodToDays(period);
    const labels = generateLabels(days);
    const ranks = genRanks(appIndex, days);
    return {
      appId,
      store: _store,
      points: labels.map((date, i) => ({ date, rank: ranks[i] })),
    };
  },

  async getReviewSnapshot(appId): Promise<ReviewSnapshot> {
    const appIndex = APPS.findIndex((a) => a.id === appId);
    const avgRatings = [4.6, 4.4, 3.9, 4.2, 4.7];
    const dailyVels = [14, 9, 22, 61, 6];
    const distributions = [
      [55, 15, 12, 8, 10],
      [48, 22, 14, 8, 8],
      [28, 18, 14, 16, 24],
      [42, 20, 16, 10, 12],
      [60, 18, 10, 7, 5],
    ];
    const dist = distributions[appIndex] ?? distributions[0];
    return {
      appId,
      date: new Date().toISOString(),
      rating: avgRatings[appIndex] ?? 4.0,
      totalReviews: Math.round(1000 + seeded(appIndex * 99) * 50000),
      dailyVelocity: dailyVels[appIndex] ?? 10,
      distribution: dist.map((pct, i) => ({ stars: 5 - i, pct })),
    };
  },

  async getEvents(appId): Promise<LaunchEvent[]> {
    return EVENTS.filter((e) => e.appId === appId);
  },

  async getAppSnapshot(appId): Promise<AppSnapshot> {
    const app = APPS.find((a) => a.id === appId)!;
    const appIndex = APPS.findIndex((a) => a.id === appId);
    const ranks30 = genRanks(appIndex, 30);
    const ranks7 = genRanks(appIndex, 7);
    const curr = ranks30[ranks30.length - 1];
    const peak = Math.min(...ranks30);
    const avgRatings = [4.6, 4.4, 3.9, 4.2, 4.7];
    const dailyVels = [14, 9, 22, 61, 6];
    const installs = ["2.1M", "1.4M", "3.2M", "8.9M", "0.7M"];
    const revenues = ["$4.2M", "$1.8M", "$12M", "$0.3M", "$2.1M"];
    const delta30 = ranks30[0] - curr;
    const delta7 = ranks7[0] - ranks7[ranks7.length - 1];
    return {
      app,
      currentRank: curr,
      peakRank: peak,
      delta7d: delta7,
      delta30d: delta30,
      avgRating: avgRatings[appIndex] ?? 4.0,
      reviewsPerDay: dailyVels[appIndex] ?? 10,
      estimatedInstalls: installs[appIndex] ?? "N/A",
      estimatedRevenue: revenues[appIndex] ?? "N/A",
      momentum: delta30 > 3 ? "climbing" : delta30 < -3 ? "fading" : "stable",
    };
  },
};
