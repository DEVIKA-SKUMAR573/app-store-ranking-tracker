"use client";

import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { RankHistory, LaunchEvent, AppMeta } from "@/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

interface Props {
  histories: { app: AppMeta; history: RankHistory }[];
  events: LaunchEvent[];
  showAnnotations: boolean;
}

export function RankTrendChart({ histories, events, showAnnotations }: Props) {
  const chartRef = useRef<ChartJS<"line"> | null>(null);

  const labels = histories[0]?.history.points.map((p) => p.date) ?? [];

  const datasets = histories.map(({ app, history }) => ({
    label: app.name,
    data: history.points.map((p) => p.rank),
    borderColor: app.color,
    backgroundColor: "transparent",
    borderWidth: 2,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension: 0.35,
  }));

  // Build vertical annotation lines from events
  const annotationPlugin = showAnnotations
    ? {
        id: "eventAnnotations",
        afterDraw(chart: ChartJS) {
          const { ctx, scales, chartArea } = chart;
          if (!scales.x) return;
          events.forEach((ev) => {
            const idx = labels.indexOf(
              new Date(ev.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
            );
            if (idx < 0) return;
            const x = scales.x.getPixelForValue(idx);
            ctx.save();
            ctx.beginPath();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = ev.color;
            ctx.lineWidth = 1.5;
            ctx.globalAlpha = 0.7;
            ctx.moveTo(x, chartArea.top);
            ctx.lineTo(x, chartArea.bottom);
            ctx.stroke();
            ctx.restore();
          });
        },
      }
    : null;

  return (
    <div style={{ position: "relative", width: "100%", height: 260 }}>
      <Line
        ref={chartRef}
        data={{ labels, datasets }}
        plugins={annotationPlugin ? [annotationPlugin] : []}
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
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: #${ctx.parsed.y}`,
              },
            },
          },
          scales: {
            y: {
              reverse: true,
              min: 1,
              max: 100,
              grid: { color: "rgba(255,255,255,.04)" },
              ticks: {
                color: "#555b6e",
                font: { size: 10 },
                callback: (v) => `#${v}`,
              },
            },
            x: {
              grid: { color: "rgba(255,255,255,.02)" },
              ticks: {
                color: "#555b6e",
                font: { size: 10 },
                maxTicksLimit: 8,
                maxRotation: 0,
              },
            },
          },
          interaction: { mode: "index", intersect: false },
        }}
      />
    </div>
  );
}
