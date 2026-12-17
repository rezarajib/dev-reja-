"use client";

import { useMemo, useState } from "react";
import { ScrollText } from "lucide-react";
import { Button } from "@/components/ui";
import { formatTaka } from "@/lib/marketAnalytics";
import memoConfig from "@/data/memos-config.json";
import { MemoListFilters } from "@/components/sections/azahar-ecosystem/MemoListFilters";
import type { MemoEntry } from "@/types/memo";

export function RecentMemosList({
  memos,
  activeOwnerId,
  onViewMemo,
}: {
  memos: MemoEntry[];
  activeOwnerId: string;
  onViewMemo: (memo: MemoEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>(memoConfig.allProductsLabel);
  const [scope, setScope] = useState<"সব মেমো" | "আমার মেমো">(memoConfig.memoScopes[0] as "সব মেমো");

  const recent = useMemo(
    () =>
      memos
        .filter((memo) => scope === "সব মেমো" || memo.ownerId === activeOwnerId)
        .filter((memo) => filter === memoConfig.allProductsLabel || memo.commodity === filter)
        .filter((memo) =>
          `${memo.partyName} ${memo.marketHub} ${memo.commodity}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [memos, filter, query, scope, activeOwnerId],
  );

  return (
    <div className="space-y-4">
      <MemoListFilters
        query={query}
        onQueryChange={setQuery}
        commodity={filter}
        onCommodityChange={setFilter}
        scope={scope}
        onScopeChange={setScope}
      />

      {!recent.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
          কোনো মেমো পাওয়া যায়নি।
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="table min-w-[740px] text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th>পণ্য / সময়</th>
                <th>পার্টি / বাজার</th>
                <th>পরিমাণ</th>
                <th>দর</th>
                <th>মোট</th>
                <th className="text-right">
                  <span className="sr-only">মেমো দেখুন</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.map((memo) => (
                <tr
                  key={memo.id}
                  className="border-b border-slate-100 bg-white text-slate-700 transition-colors odd:bg-white even:bg-slate-50 hover:bg-emerald-50"
                >
                  <td>
                    <span className="font-semibold text-slate-900">
                      {memo.commodity}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {new Date(memo.createdAt).toLocaleString("bn-BD", {
                        timeZone: "Asia/Dhaka",
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </span>
                  </td>
                  <td>
                    <span className="font-medium text-slate-800">
                      {memo.partyName}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {memo.shopName}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {memo.marketHub}
                    </span>
                  </td>
                  <td className="text-slate-700">
                    {memo.quantity.toLocaleString("en-BD")} {memo.unit}
                  </td>
                  <td className="text-slate-700">{formatTaka(memo.rate)}</td>
                  <td className="font-semibold text-emerald-700">
                    {formatTaka(memo.totalAmount)}
                  </td>
                  <td className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewMemo(memo)}
                      aria-label={`${memo.partyName} মেমো দেখুন`}
                      className="text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <ScrollText size={16} /> দেখুন
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-500">{recent.length}টি মেমো দেখানো হচ্ছে</p>
    </div>
  );
}