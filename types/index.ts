export type Store = "ios" | "android" | "both";
export type Category = "all" | "finance" | "productivity" | "social" | "health";
export type Period = "7d" | "30d" | "90d";
export type EventType = "launch" | "feature" | "gdelt" | "controversy";

export interface AppMeta {
  id: string;
  name: string;
  category: Category;
  color: string;
  developer: string;
  icon: string;
}

export interface RankDataPoint {
  date: string;
  rank: number;
}

export interface RankHistory {
  appId: string;
  store: Store;
  points: RankDataPoint[];
}

export interface ReviewSnapshot {
  appId: string;
  date: string;
  rating: number;
  totalReviews: number;
  dailyVelocity: number;
  distribution: { stars: number; pct: number }[];
}

export interface LaunchEvent {
  appId: string;
  date: string;
  type: EventType;
  label: string;
  color: string;
  gdeltArticleCount?: number;
  gdeltToneScore?: number;
}

export interface GdeltEvent {
  date: string;
  appName: string;
  tag: string;
  tagColor: string;
  text: string;
  articleCount: number;
  toneScore: number;
}

export interface AppSnapshot {
  app: AppMeta;
  currentRank: number;
  peakRank: number;
  delta7d: number;
  delta30d: number;
  avgRating: number;
  reviewsPerDay: number;
  estimatedInstalls: string;
  estimatedRevenue: string;
  momentum: "climbing" | "fading" | "stable";
}

export interface RailPlayer {
  icon: string;
  name: string;
  role: string;
  description: string;
  controlLevel: "Critical" | "High" | "Medium" | "Low";
  ticker?: string;
}

export interface DataAdapter {
  getRankHistory(appId: string, period: Period, store: Store): Promise<RankHistory>;
  getReviewSnapshot(appId: string): Promise<ReviewSnapshot>;
  getEvents(appId: string): Promise<LaunchEvent[]>;
  getAppSnapshot(appId: string): Promise<AppSnapshot>;
}
