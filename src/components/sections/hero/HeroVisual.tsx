import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { initialMemos } from "@/data/initialMemos";
import marketRatesData from "@/data/market-rates.json";
import { ecosystemOverview } from "@/data/directoryConfig";
import { formatTaka, getCommodityAnalytics } from "@/lib/marketAnalytics";
import type { CommodityName } from "@/types/memo";

export function HeroVisual() {
  return (
    <div className="w-full max-w-xl divide-y divide-slate-200">
      <header className="flex flex-wrap items-start justify-between gap-2 pb-2 sm:flex-nowrap sm:items-center sm:gap-4 sm:pb-5">
        <div>
          <p className="text-sm font-semibold text-slate-900 sm:text-base">{ecosystemOverview.title}</p>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">তোরাপগঞ্জ • কাতুলী • টাঙ্গাইল</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800 sm:text-xs">
          <span className="size-1.5 rounded-full bg-emerald-600" />
          সক্রিয় প্ল্যাটফর্ম
        </span>
      </header>

      <section className="space-y-1.5 py-2 sm:space-y-3 sm:py-5">
        <h2 className="text-sm font-semibold text-slate-900 sm:text-base">দোকান ও সেবা ডিরেক্টরি</h2>
        <div className="flex flex-wrap gap-1.5 text-xs sm:gap-2">
          {ecosystemOverview.directoryCategories.map((category) => (
            <span key={category} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600">
              {category}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-600 sm:text-sm">কাছের দোকান, পণ্য ও সেবা সহজে খুঁজুন</p>
        <Link href="/shops" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 transition hover:text-emerald-800 sm:text-sm">
          সব দোকান ও সেবা দেখুন <ArrowRight size={15} />
        </Link>
      </section>

      <section className="space-y-1.5 py-2 sm:space-y-3 sm:py-5">
        <h2 className="text-sm font-semibold text-slate-900 sm:text-base">আজকের বাজার দর (পাইকারি)</h2>
        <div className="flex flex-wrap gap-1.5 text-xs sm:gap-2">
          {ecosystemOverview.rateCommodities.map((name) => {
            const commodity = name as CommodityName;
            const stats = getCommodityAnalytics(initialMemos, commodity);
            const rate = stats.memoCount
              ? stats.averageRate
              : marketRatesData.rates.find((item) => item.commodity === commodity)?.ratePerMaund ?? 0;
            return (
              <span key={commodity} className="rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-900">
                {commodity}: {formatTaka(rate)}/মণ
              </span>
            );
          })}
        </div>
        <Link href="/#market-rates" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 transition hover:text-emerald-800 sm:text-sm">
          বিস্তারিত বাজার দর দেখুন <ArrowRight size={15} />
        </Link>
      </section>

      <section className="space-y-1.5 pt-2 sm:space-y-3 sm:pt-5">
        <h2 className="text-sm font-semibold text-slate-900 sm:text-base">ডিজিটাল মেমো ও লেনদেন</h2>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 sm:gap-x-4 sm:gap-y-2 sm:text-sm">
          {ecosystemOverview.memoFeatures.map((feature) => (
            <li key={feature} className="inline-flex items-center gap-1.5">
              <Check size={14} className="text-emerald-700" />
              {feature}
            </li>
          ))}
        </ul>
        <Link href="/#memo-entry" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 transition hover:text-emerald-800 sm:text-sm">
          নতুন মেমো লিখুন <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}
