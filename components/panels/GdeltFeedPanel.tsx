import type { GdeltEvent } from "@/types";

interface Props {
  events: GdeltEvent[];
}

export function GdeltFeedPanel({ events }: Props) {
  return (
    <div className="p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="font-display text-sm font-semibold text-zinc-100">GDELT event feed</h2>
          <p className="text-[11px] font-mono text-zinc-500 mt-0.5">News events correlated with rank shifts</p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded border bg-blue-950/40 border-blue-800/40 text-blue-400">
          GDELT · mock-labeled
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {events.map((ev, i) => (
          <div
            key={i}
            className="flex gap-3 px-3 py-2.5 rounded-r-md text-[11px]"
            style={{ borderLeft: `2px solid ${ev.tagColor}`, background: "rgba(255,255,255,.02)" }}
          >
            <span className="font-mono text-zinc-500 flex-shrink-0 w-16">{ev.date}</span>
            <span className="text-zinc-300 leading-relaxed flex-1">
              <strong className="font-medium text-zinc-200">{ev.appName}</strong> — {ev.text}
            </span>
            <span
              className="text-[10px] font-mono px-1.5 py-0.5 rounded border self-start flex-shrink-0 ml-auto"
              style={{
                color: ev.tagColor,
                borderColor: ev.tagColor + "44",
                background: ev.tagColor + "18",
              }}
            >
              {ev.tag}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[10px] font-mono text-zinc-600 mt-3 leading-relaxed">
        ⚠ GDELT has no app-specific rank feed. Events shown are synthetic correlations: real
        GDELT tone/volume methodology applied to mock app news. Production:{" "}
        <code className="text-blue-500">api.gdeltproject.org/api/v2/doc/doc</code>
      </p>
    </div>
  );
}
