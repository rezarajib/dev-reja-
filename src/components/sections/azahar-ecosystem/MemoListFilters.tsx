"use client";

import { InputField } from "@/components/ui";
import { commodities as commodityNames } from "@/lib/marketAnalytics";
import memoConfig from "@/data/memos-config.json";
import type { CommodityName } from "@/types/memo";

const commodities: Array<CommodityName | "সব পণ্য"> = [memoConfig.allProductsLabel as "সব পণ্য", ...commodityNames];
type MemoScope = "সব মেমো" | "আমার মেমো";

export function MemoListFilters({
  query,
  onQueryChange,
  commodity,
  onCommodityChange,
  scope,
  onScopeChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  commodity: string;
  onCommodityChange: (value: string) => void;
  scope: MemoScope;
  onScopeChange: (value: MemoScope) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <InputField
        aria-label="মেমো খুঁজুন"
        placeholder="পার্টি বা বাজার খুঁজুন"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="h-10"
      />
      <label className="sr-only" htmlFor="memo-filter">পণ্য ফিল্টার</label>
      <select id="memo-filter" value={commodity} onChange={(event) => onCommodityChange(event.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none">
        {commodities.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <label className="sr-only" htmlFor="memo-owner-filter">মেমোর মালিক ফিল্টার</label>
      <select id="memo-owner-filter" value={scope} onChange={(event) => onScopeChange(event.target.value as MemoScope)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none">
        {memoConfig.memoScopes.map((item) => <option key={item}>{item}</option>)}
      </select>
    </div>
  );
}
