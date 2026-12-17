"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatTaka } from "@/lib/marketAnalytics";
import type { CommodityAnalytics, TrendPoint } from "@/lib/marketAnalytics";

const chartWidth = 760;
const chartHeight = 250;
const padding = { top: 20, right: 24, bottom: 36, left: 66 };

function filterTrendOutliers(points: TrendPoint[]) {
  const validPoints = points.filter(
    ({ rate, timestamp }) => Number.isFinite(rate) && rate > 0 && Number.isFinite(Date.parse(timestamp)),
  );
  if (validPoints.length < 4) return validPoints;

  const sortedRates = validPoints.map(({ rate }) => rate).sort((a, b) => a - b);
  const quantile = (fraction: number) => {
    const position = (sortedRates.length - 1) * fraction;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    return sortedRates[lower] + (sortedRates[upper] - sortedRates[lower]) * (position - lower);
  };
  const q1 = quantile(0.25);
  const q3 = quantile(0.75);
  const spread = q3 - q1;

  return validPoints.filter(({ rate }) => rate >= q1 - 1.5 * spread && rate <= q3 + 1.5 * spread);
}

export function MarketTrendChart({ stats }: { stats: CommodityAnalytics }) {
  const [hovered, setHovered] = useState<TrendPoint | null>(null);
  const points = filterTrendOutliers(stats.trend);
  const values = points.map(({ rate }) => rate);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const spread = Math.max(max - min, max * 0.08, 1);
  const yMin = Math.max(0, min - spread * 0.12);
  const yMax = max + spread * 0.12;
  const x = (index: number) =>
    padding.left + (index / Math.max(points.length - 1, 1)) * (chartWidth - padding.left - padding.right);
  const y = (rate: number) =>
    padding.top + ((yMax - rate) / (yMax - yMin)) * (chartHeight - padding.top - padding.bottom);
  const line = points.map((point, index) => `${index ? "L" : "M"} ${x(index)} ${y(point.rate)}`).join(" ");

  return (
    <div className="relative">
      {!points.length ? (
        <div className="flex h-44 items-center justify-center text-sm text-slate-500 sm:h-48">এই পণ্যের জন্য মেমো যোগ করলে ট্রেন্ড দেখা যাবে।</div>
      ) : (
        <>
          <div className="mb-2 flex min-h-10 items-center justify-between text-xs text-slate-500">
            <span>{stats.commodity} · প্রতি মণ (৳/মণ)</span>
            <AnimatePresence mode="wait">
              {hovered && (
                <motion.span key={hovered.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                  {new Date(hovered.timestamp).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" })} · {formatTaka(hovered.rate)}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" className="h-44 w-full overflow-visible sm:h-48" role="img" aria-label={`${stats.commodity} বাজার দর ট্রেন্ড চার্ট`}>
            {[0, 1, 2, 3].map((step) => {
              const value = yMax - ((yMax - yMin) * step) / 3;
              const gridY = padding.top + ((chartHeight - padding.top - padding.bottom) * step) / 3;
              return (
                <g key={step}>
                  <line x1={padding.left} x2={chartWidth - padding.right} y1={gridY} y2={gridY} stroke="currentColor" className="text-slate-200" strokeDasharray="4 6" />
                  <text x={padding.left - 10} y={gridY + 4} textAnchor="end" className="fill-slate-500" fontSize="11">{formatTaka(Math.round(value))}</text>
                </g>
              );
            })}
            <motion.path d={line} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} />
            {points.map((point, index) => (
              <motion.circle key={point.id} cx={x(index)} cy={y(point.rate)} r={hovered?.id === point.id ? 7 : 4} fill="#059669" stroke="#ecfdf5" strokeWidth="3" initial={{ scale: 0 }} animate={{ scale: 1, r: hovered?.id === point.id ? 7 : 4 }} transition={{ delay: index * 0.025 }} onMouseEnter={() => setHovered(point)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(point)} onBlur={() => setHovered(null)} tabIndex={0} aria-label={`${formatTaka(point.rate)} প্রতি মণ · ${new Date(point.timestamp).toLocaleDateString("bn-BD")}`} />
            ))}
          </svg>
        </>
      )}
    </div>
  );
}
