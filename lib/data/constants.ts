import type { AppMeta, LaunchEvent, RailPlayer } from "@/types";

export const APPS: AppMeta[] = [
  { id: "stripe", name: "Stripe Dashboard", category: "finance", color: "#4f8ef7", developer: "Stripe, Inc.", icon: "💳" },
  { id: "notion", name: "Notion", category: "productivity", color: "#9b7ff4", developer: "Notion Labs", icon: "📝" },
  { id: "robinhood", name: "Robinhood", category: "finance", color: "#3dd68c", developer: "Robinhood Markets", icon: "📈" },
  { id: "threads", name: "Threads", category: "social", color: "#f7c948", developer: "Meta Platforms", icon: "🧵" },
  { id: "whoop", name: "WHOOP", category: "health", color: "#f76b4f", developer: "WHOOP Inc.", icon: "💪" },
];

export const EVENTS: LaunchEvent[] = [
  { appId: "stripe", date: "2025-05-06", type: "launch", label: "Stripe Terminal v3 launch", color: "#4f8ef7", gdeltArticleCount: 1200 },
  { appId: "notion", date: "2025-05-13", type: "feature", label: "Notion AI 2.0 rollout", color: "#3dd68c", gdeltArticleCount: 4200 },
  { appId: "robinhood", date: "2025-05-19", type: "gdelt", label: "GDELT: crypto regulation news spike", color: "#f7c948", gdeltArticleCount: 890, gdeltToneScore: 0.4 },
  { appId: "threads", date: "2025-05-23", type: "gdelt", label: "GDELT: Meta antitrust coverage", color: "#f7c948", gdeltArticleCount: 1100, gdeltToneScore: -2.8 },
  { appId: "stripe", date: "2025-05-26", type: "controversy", label: "Payment outage · GDELT vol +340%", color: "#f76b4f", gdeltArticleCount: 2300, gdeltToneScore: -4.2 },
  { appId: "whoop", date: "2025-05-09", type: "feature", label: "WHOOP 5.0 hardware + app update", color: "#3dd68c", gdeltArticleCount: 890 },
];

export const RAIL_PLAYERS: RailPlayer[] = [
  {
    icon: "🍎",
    name: "Apple (App Store)",
    role: "Gatekeeper",
    description: "Controls iOS distribution for 1.8B devices. Sets ranking algorithm, search placement, editorial featuring, and 30% cut on IAP. Review team can delay or block any app.",
    controlLevel: "Critical",
    ticker: "AAPL",
  },
  {
    icon: "🤖",
    name: "Google (Play Store)",
    role: "Gatekeeper",
    description: "Android distribution across 3.5B+ devices. More permissive sideloading but dominates search-driven installs globally. Play Protect can flag or remove apps unilaterally.",
    controlLevel: "Critical",
    ticker: "GOOGL",
  },
  {
    icon: "📊",
    name: "Sensor Tower / data.ai",
    role: "Intelligence layer",
    description: "Primary rank data providers for institutional research. No public API; data sold via enterprise contracts. Methodology is proprietary — estimates carry ±15–30% uncertainty.",
    controlLevel: "High",
  },
  {
    icon: "📡",
    name: "GDELT Project",
    role: "News signal",
    description: "Open event database tracking global news. Usable as macro signal for brand events that correlate with rank shifts. Public API, no key required.",
    controlLevel: "Medium",
  },
  {
    icon: "💬",
    name: "Review aggregators",
    role: "Quality signal",
    description: "AppFollow, Gummicube, AppBot. Monitor review velocity and sentiment as proxies for product-market fit and update quality.",
    controlLevel: "Medium",
  },
  {
    icon: "💰",
    name: "UA networks (Meta, Google Ads)",
    role: "Demand pump",
    description: "Paid user acquisition drives install velocity which feeds ranking algorithms. An app can buy its way into charts temporarily — rank without reviews reveals this pattern.",
    controlLevel: "High",
    ticker: "META",
  },
];

export const WHY_MATTERS = [
  {
    icon: "ti-building-bank",
    color: "#4f8ef7",
    audience: "For allocators",
    body: "Rank trajectory is a leading indicator of revenue. A sustained top-10 position in Finance correlates with 3–8× install velocity. Chart climbs often precede earnings beats by 4–8 weeks.",
  },
  {
    icon: "ti-code",
    color: "#3dd68c",
    audience: "For builders",
    body: "Review velocity spikes within 72h of a launch reveal quality-signal vs. growth-signal. Negative velocity with stable rank = bought installs. Use this to benchmark genuine product-market fit.",
  },
  {
    icon: "ti-eye",
    color: "#f7c948",
    audience: "For everyday users",
    body: "The app chart is curated by algorithms controlled by two companies. Understanding rank mechanics helps you evaluate whether a trending app earned its position or paid for it.",
  },
  {
    icon: "ti-broadcast",
    color: "#9b7ff4",
    audience: "Real Rails signal",
    body: "Distribution IS the rail. Apple & Google control 95%+ of mobile software distribution globally. Their ranking algorithm is a $200B+ economic force most infrastructure maps ignore.",
  },
];
