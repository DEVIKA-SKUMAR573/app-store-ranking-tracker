interface Props {
  type: "synthetic" | "gdelt" | "live";
  label?: string;
}

const CONFIG = {
  synthetic: {
    bg: "bg-lime-950/40",
    border: "border-lime-800/40",
    text: "text-lime-400",
    default: "synthetic · labeled",
  },
  gdelt: {
    bg: "bg-blue-950/40",
    border: "border-blue-800/40",
    text: "text-blue-400",
    default: "GDELT · mock-labeled",
  },
  live: {
    bg: "bg-emerald-950/40",
    border: "border-emerald-800/40",
    text: "text-emerald-400",
    default: "live",
  },
};

export function SourceBadge({ type, label }: Props) {
  const c = CONFIG[type];
  return (
    <span
      className={`text-[10px] font-mono px-2 py-0.5 rounded border ${c.bg} ${c.border} ${c.text}`}
    >
      {label ?? c.default}
    </span>
  );
}
