import type { AppSnapshot } from "@/types";
import { formatDelta, deltaClass, rankChipClass, momentumColor } from "@/lib/data/utils";

interface Props {
  snapshots: AppSnapshot[];
}

export function CompareTable({ snapshots }: Props) {
  return (
    <div className="p-5">
      <div className="mb-4">
        <h2 className="font-display text-sm font-semibold text-zinc-100">App comparison — cross-metric snapshot</h2>
        <p className="text-[11px] font-mono text-zinc-500 mt-0.5">Current period vs. prior period · all tracked apps</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-zinc-800">
              {["App", "Curr. rank", "Peak rank", "Avg rating", "Reviews/day", "Install est.", "Revenue est.", "Momentum"].map((h) => (
                <th key={h} className="text-left py-2 px-2 text-[10px] font-mono text-zinc-500 uppercase tracking-wide font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {snapshots.map(({ app, currentRank, peakRank, avgRating, reviewsPerDay, estimatedInstalls, estimatedRevenue, momentum, delta7d }) => (
              <tr key={app.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors">
                <td className="py-2 px-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: app.color }} />
                    <span className="text-zinc-200">{app.name}</span>
                  </div>
                </td>
                <td className="py-2 px-2">
                  <span className={`inline-flex items-center justify-center w-10 h-5 rounded text-[11px] font-mono font-medium ${rankChipClass(currentRank)}`}>
                    #{currentRank}
                  </span>
                </td>
                <td className="py-2 px-2">
                  <span className="inline-flex items-center justify-center w-10 h-5 rounded text-[11px] font-mono font-medium bg-emerald-950 border border-emerald-800 text-emerald-400">
                    #{peakRank}
                  </span>
                </td>
                <td className="py-2 px-2 text-yellow-400">{avgRating} ⭐</td>
                <td className="py-2 px-2 font-mono text-zinc-300">{reviewsPerDay}/day</td>
                <td className="py-2 px-2 font-mono text-zinc-400">{estimatedInstalls}</td>
                <td className="py-2 px-2 font-mono text-emerald-400">{estimatedRevenue}</td>
                <td className={`py-2 px-2 font-mono ${deltaClass(delta7d)}`} style={{ color: momentumColor(momentum) }}>
                  {momentum === "climbing" ? "▲" : momentum === "fading" ? "▼" : "—"} {momentum}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
