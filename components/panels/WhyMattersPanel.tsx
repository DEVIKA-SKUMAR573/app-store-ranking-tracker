import { WHY_MATTERS } from "@/lib/data/constants";

export function WhyMattersPanel() {
  return (
    <div className="p-5">
      <div className="mb-4">
        <h2 className="font-display text-sm font-semibold text-zinc-100">Why this matters</h2>
        <p className="text-[11px] font-mono text-zinc-500 mt-0.5">The strategic stakes of the distribution rail</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {WHY_MATTERS.map((item) => (
          <div
            key={item.audience}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-4"
          >
            <i
              className={`ti ${item.icon} text-lg mb-2 block`}
              style={{ color: item.color }}
              aria-hidden="true"
            />
            <p className="text-xs font-medium text-zinc-200 mb-1">{item.audience}</p>
            <p className="text-[11px] text-zinc-400 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
