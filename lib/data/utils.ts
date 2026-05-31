import { format, subDays } from "date-fns";

export function generateLabels(days: number): string[] {
  return Array.from({ length: days }, (_, i) =>
    format(subDays(new Date("2025-05-31"), days - 1 - i), "MMM d")
  );
}

export function formatDelta(delta: number): string {
  if (delta === 0) return "—";
  return `${delta > 0 ? "▲" : "▼"}${Math.abs(delta)}`;
}

export function deltaClass(delta: number): string {
  if (delta > 0) return "text-emerald-400";
  if (delta < 0) return "text-red-400";
  return "text-zinc-400";
}

export function rankChipClass(rank: number): string {
  if (rank <= 20) return "bg-emerald-950 border border-emerald-800 text-emerald-400";
  if (rank <= 50) return "bg-yellow-950 border border-yellow-800 text-yellow-400";
  return "bg-red-950 border border-red-900 text-red-400";
}

export function momentumColor(momentum: "climbing" | "fading" | "stable"): string {
  return { climbing: "#3dd68c", fading: "#f76b4f", stable: "#8b90a0" }[momentum];
}

export function exportToCsv(rows: Record<string, unknown>[], filename: string): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
