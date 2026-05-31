import { RAIL_PLAYERS } from "@/lib/data/constants";

const levelColor: Record<string, string> = {
  Critical: "#f76b4f",
  High: "#f7c948",
  Medium: "#4f8ef7",
  Low: "#8b90a0",
};

export function WhoControlsPanel() {
  return (
    <div className="p-5">
      <div className="mb-4">
        <h2 className="font-display text-sm font-semibold text-zinc-100">Who controls the rail</h2>
        <p className="text-[11px] font-mono text-zinc-500 mt-0.5">Power map · Distribution &amp; Demand infrastructure</p>
      </div>
      <div className="flex flex-col divide-y divide-zinc-800">
        {RAIL_PLAYERS.map((p) => (
          <div key={p.name} className="flex gap-3 py-3 items-start">
            <div className="w-8 h-8 rounded-md bg-zinc-800 flex items-center justify-content-center text-base flex-shrink-0 flex items-center justify-center">
              {p.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-zinc-200 leading-tight">
                {p.name}
                {p.ticker && (
                  <span className="ml-2 text-[10px] font-mono text-zinc-500">{p.ticker}</span>
                )}
                <span className="ml-2 text-[10px] font-mono text-zinc-500">· {p.role}</span>
              </p>
              <p className="text-[11px] text-zinc-400 leading-relaxed mt-0.5">{p.description}</p>
            </div>
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded border flex-shrink-0"
              style={{
                color: levelColor[p.controlLevel],
                borderColor: levelColor[p.controlLevel] + "44",
                background: levelColor[p.controlLevel] + "12",
              }}
            >
              {p.controlLevel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
