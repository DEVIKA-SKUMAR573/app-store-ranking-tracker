interface Props {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  valueColor?: string;
}

export function StatCard({ label, value, delta, deltaPositive, valueColor }: Props) {
  return (
    <div className="bg-zinc-900 p-4 flex flex-col gap-1">
      <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wide">{label}</p>
      <p className="font-display text-xl font-bold" style={{ color: valueColor ?? "#e8eaf0" }}>
        {value}
      </p>
      {delta && (
        <p className={`text-[11px] ${deltaPositive ? "text-emerald-400" : "text-red-400"}`}>
          {delta}
        </p>
      )}
    </div>
  );
}
