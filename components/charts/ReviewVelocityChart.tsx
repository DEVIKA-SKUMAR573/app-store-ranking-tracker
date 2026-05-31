"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import type { ReviewSnapshot, AppMeta } from "@/types";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

interface Props {
  snapshot: ReviewSnapshot;
  app: AppMeta;
  labels: string[];
  velocityData: number[];
}

export function ReviewVelocityChart({ app, labels, velocityData, snapshot }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div style={{ position: "relative", width: "100%", height: 140 }}>
        <Bar
          data={{
            labels,
            datasets: [
              {
                label: "Reviews/day",
                data: velocityData,
                backgroundColor: app.color + "55",
                borderColor: app.color,
                borderWidth: 1,
                borderRadius: 2,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: "#0a0c10",
                borderColor: "#2a2e38",
                borderWidth: 1,
                titleColor: "#e8eaf0",
                bodyColor: "#8b90a0",
              },
            },
            scales: {
              y: {
                grid: { color: "rgba(255,255,255,.04)" },
                ticks: { color: "#555b6e", font: { size: 10 }, maxTicksLimit: 4 },
              },
              x: { display: false },
            },
          }}
        />
      </div>

      <div>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wide mb-2">
          Rating distribution
        </p>
        {snapshot.distribution.map(({ stars, pct }) => (
          <div key={stars} className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono text-zinc-400 w-3 text-right">{stars}</span>
            <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: stars >= 4 ? "#3dd68c" : stars === 3 ? "#f7c948" : "#f76b4f",
                }}
              />
            </div>
            <span className="text-[10px] font-mono text-zinc-500 w-8 text-right">{pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
