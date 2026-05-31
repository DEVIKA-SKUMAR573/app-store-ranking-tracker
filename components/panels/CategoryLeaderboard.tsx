import type { AppSnapshot } from "@/types";
import { formatDelta, deltaClass, rankChipClass } from "@/lib/data/utils";

interface Props {
  snapshots: AppSnapshot[];
}

function Sparkline({ ranks }: { ranks: number[] }) {
  const max = Math.max(...ranks);
  return (
    <div className="flex items-end gap-px h-4">
      {ranks.map((r, i) => (
        <div
          key={i}
          className="w-1 rounded-sm"
          style={{
            height: `${Math.max(2, Math.round((1 - r / max) * 14) + 2)}px`,
            background: "var(--spark-color, #4f8ef7)",
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  );
}

export function CategoryLeaderboard({ snapshots }: Props) {
  const sorted = [...snapshots].sort((a, b) => a.currentRank - b.currentRank);

  return (
    <div className="p-5">
      <div className="mb-4">
        <h2 className="font-display text-sm font-semibold text-zinc-100">Category leaderboard</h2>
        <p className="text-[11px] font-mono text-zinc-500 mt-0.5">Current rank vs. 7-day &amp; 30-day delta</p>
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-zinc-800">
            {["App", "Rank", "7D Δ", "30D Δ", "Trend", "Category"].map((h) => (
              <th key={h} className="text-left py-1.5 px-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wide font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(({ app, currentRank, delta7d, delta30d }) => (
            <tr key={app.id} className="border-b border-zinc-800/40 hover:bg-zinc-900/40 transition-colors">
              <td className="py-2 px-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: app.color }} />
                  <span className="text-zinc-200 text-xs">{app.name}</span>
                </div>
              </td>
              <td className="py-2 px-1">
                <span className={`inline-flex items-center justify-center w-10 h-5 rounded text-[11px] font-mono font-medium ${rankChipClass(currentRank)}`}>
                  #{currentRank}
                </span>
              </td>
              <td className={`py-2 px-1 text-xs font-mono ${deltaClass(delta7d)}`}>
                {formatDelta(delta7d)}
              </td>
              <td className={`py-2 px-1 text-xs font-mono ${deltaClass(delta30d)}`}>
                {formatDelta(delta30d)}
              </td>
              <td className="py-2 px-1">
                <div style={{ "--spark-color": app.color } as React.CSSProperties}>
                  <Sparkline ranks={[8, 6, 9, 5, 7, 4, currentRank]} />
                </div>
              </td>
              <td className="py-2 px-1 text-[11px] font-mono text-zinc-500">{app.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
