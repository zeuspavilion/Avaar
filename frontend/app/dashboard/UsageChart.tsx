"use client";

import { useMemo, useState } from "react";
import type { RenderJob } from "../lib/session";

interface Props {
  renders: RenderJob[];
  days?: number;
}

interface Bucket {
  key: string;
  label: string;
  minutes: number;
  jobs: number;
}

/**
 * Single-series bar chart: minutes rendered per day.
 * One measure, one hue — the heading names the series, so no legend.
 */
export default function UsageChart({ renders, days = 14 }: Props) {
  const [hover, setHover] = useState<number | null>(null);

  const buckets = useMemo<Bucket[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const out: Bucket[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      out.push({
        key: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        minutes: 0,
        jobs: 0,
      });
    }

    const index = new Map(out.map((b, i) => [b.key, i]));
    for (const render of renders) {
      if (render.status !== "done") continue;
      const key = render.createdAt.slice(0, 10);
      const i = index.get(key);
      if (i === undefined) continue;
      out[i].minutes += render.minutes;
      out[i].jobs += 1;
    }

    return out.map((b) => ({ ...b, minutes: Math.round(b.minutes * 10) / 10 }));
  }, [renders, days]);

  const peak = Math.max(...buckets.map((b) => b.minutes), 1);
  // Round the axis top up to something readable rather than the raw peak.
  const axisTop = peak <= 5 ? 5 : Math.ceil(peak / 5) * 5;
  const total = Math.round(buckets.reduce((s, b) => s + b.minutes, 0) * 10) / 10;

  const W = 640;
  const H = 190;
  const PAD_L = 34;
  const PAD_B = 26;
  const PAD_T = 10;
  const plotW = W - PAD_L;
  const plotH = H - PAD_B - PAD_T;
  const slot = plotW / buckets.length;
  const barW = Math.max(6, slot - 6); // 2px+ of surface between adjacent bars

  const gridLines = [0, 0.5, 1];

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="font-inter text-2xl font-bold tracking-tight text-white">
          {total}
        </span>
        <span className="font-inter text-xs text-ink-500">
          minutes rendered in the last {days} days
        </span>
      </div>

      <div className="relative mt-5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Bar chart of minutes rendered per day over the last ${days} days. Total ${total} minutes.`}
        >
          {/* Grid + y labels */}
          {gridLines.map((g) => {
            const y = PAD_T + plotH - g * plotH;
            return (
              <g key={g}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W}
                  y2={y}
                  stroke="#22222b"
                  strokeWidth="1"
                />
                <text
                  x={PAD_L - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#4a4a58"
                  fontSize="10"
                >
                  {Math.round(axisTop * g)}
                </text>
              </g>
            );
          })}

          {buckets.map((bucket, i) => {
            const h = (bucket.minutes / axisTop) * plotH;
            const x = PAD_L + i * slot + (slot - barW) / 2;
            const y = PAD_T + plotH - h;
            const active = hover === i;

            return (
              <g key={bucket.key}>
                {/* Hit target — taller than the mark */}
                <rect
                  x={PAD_L + i * slot}
                  y={PAD_T}
                  width={slot}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                />
                {bucket.minutes > 0 ? (
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={Math.max(2, h)}
                    rx={4}
                    fill={active ? "#9a80ff" : "#7c5cff"}
                    className="pointer-events-none transition-colors"
                  />
                ) : (
                  <rect
                    x={x}
                    y={PAD_T + plotH - 2}
                    width={barW}
                    height={2}
                    rx={1}
                    fill="#22222b"
                    className="pointer-events-none"
                  />
                )}
              </g>
            );
          })}

          {/* Baseline */}
          <line
            x1={PAD_L}
            y1={PAD_T + plotH}
            x2={W}
            y2={PAD_T + plotH}
            stroke="#32323d"
            strokeWidth="1"
          />

          {/* Sparse x labels — first, middle, last */}
          {[0, Math.floor(buckets.length / 2), buckets.length - 1].map((i) => (
            <text
              key={i}
              x={PAD_L + i * slot + slot / 2}
              y={H - 8}
              textAnchor="middle"
              fill="#4a4a58"
              fontSize="10"
            >
              {buckets[i].label}
            </text>
          ))}
        </svg>

        {/* Tooltip */}
        {hover !== null && (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 shadow-xl"
            style={{
              left: `${((PAD_L + hover * slot + slot / 2) / W) * 100}%`,
            }}
          >
            <div className="font-inter text-[10px] uppercase tracking-widest text-ink-500">
              {buckets[hover].label}
            </div>
            <div className="mt-1 font-inter text-sm font-semibold text-white">
              {buckets[hover].minutes} min
            </div>
            <div className="font-inter text-xs text-ink-400">
              {buckets[hover].jobs} {buckets[hover].jobs === 1 ? "job" : "jobs"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
