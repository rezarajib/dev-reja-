"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatTaka, getCommodityAnalytics } from "@/lib/marketAnalytics";
import marketRatesData from "@/data/market-rates.json";
import type { CommodityName, MemoEntry } from "@/types/memo";

export function LiveMarketSummary({
  memos,
  activeCommodity,
  onSelect,
}: {
  memos: MemoEntry[];
  activeCommodity: CommodityName;
  onSelect: (commodity: CommodityName) => void;
}) {
  const commodities = marketRatesData.rates.map(({ commodity }) => commodity as CommodityName);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {commodities.map((commodity) => {
        const stats = getCommodityAnalytics(memos, commodity);
        const seededRate = marketRatesData.rates.find((item) => item.commodity === commodity);
        const averageRate = stats.memoCount ? stats.averageRate : seededRate?.ratePerMaund ?? 0;
        const minRate = stats.memoCount ? stats.minRate : seededRate?.minRatePerMaund ?? 0;
        const maxRate = stats.memoCount ? stats.maxRate : seededRate?.maxRatePerMaund ?? 0;
        const positive = stats.percentageChange >= 0;
        return (
          <motion.button
            key={commodity}
            layout
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onSelect(commodity)}
            className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-colors hover:border-emerald-300 sm:p-3.5"
            aria-pressed={activeCommodity === commodity}
          >
            {activeCommodity === commodity && (
              <motion.span
                layoutId="active-commodity"
                className="absolute inset-0 rounded-xl border-2 border-emerald-600"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <span className="relative flex items-center justify-between">
              <span className="truncate pr-1 text-sm font-semibold text-slate-900">{commodity}</span>
              <span className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${positive ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}>
                {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {positive ? "+" : ""}{stats.percentageChange.toFixed(1)}%
              </span>
            </span>
            <span className="relative mt-2 block truncate text-lg font-bold text-slate-900 sm:text-xl">
              {averageRate ? formatTaka(averageRate) : "দর সংগ্রহাধীন"}
              <span className="ml-1 text-[11px] font-normal text-slate-500">/ মণ</span>
            </span>
            <span className="relative mt-1.5 block truncate text-xs text-slate-500">
              {averageRate
                ? `${formatTaka(averageRate / marketRatesData.unitConversions.kilogramsPerMaund, 2)} / কেজি · ${formatTaka(minRate)}–${formatTaka(maxRate)}`
                : "স্থানীয় দর সংগ্রহ চলছে"}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
