"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { RotateCcw, ShieldCheck } from "lucide-react";
import { initialMemos } from "@/data/initialMemos";
import { Button } from "@/components/ui";
import { MemoEntryForm } from "@/components/sections/azahar-ecosystem/MemoEntryForm";
import { LiveMarketSummary } from "@/components/sections/azahar-ecosystem/LiveMarketSummary";
import { MarketTrendChart } from "@/components/sections/azahar-ecosystem/MarketTrendChart";
import { PrintableMemoModal } from "@/components/sections/azahar-ecosystem/PrintableMemoModal";
import { RecentMemosList } from "@/components/sections/azahar-ecosystem/RecentMemosList";
import { OwnerSwitcherBar } from "@/components/sections/azahar-ecosystem/OwnerSwitcherBar";
import { getCommodityAnalytics } from "@/lib/marketAnalytics";
import { getMemoSnapshot, getServerMemoSnapshot, subscribeToMemos, updateMemos } from "@/lib/memoStore";
import { defaultOwner, getOwnerSnapshot, getServerOwnerSnapshot, subscribeToOwners } from "@/lib/ownerStore";
import type { CommodityName, MemoEntry } from "@/types/memo";


export function AzaharEcosystemSection() {
  const { memos, error: storageError } = useSyncExternalStore(subscribeToMemos, getMemoSnapshot, getServerMemoSnapshot);
  const ownerSession = useSyncExternalStore(subscribeToOwners, getOwnerSnapshot, getServerOwnerSnapshot);
  const activeOwner = ownerSession.owners.find(({ id }) => id === ownerSession.activeOwnerId) ?? defaultOwner;
  const [activeCommodity, setActiveCommodity] = useState<CommodityName>("সরিষা");
  const [selectedMemo, setSelectedMemo] = useState<MemoEntry | null>(null);
  const stats = getCommodityAnalytics(memos, activeCommodity);

  const addMemo = useCallback((memo: MemoEntry) => updateMemos([memo, ...getMemoSnapshot().memos]), []);

  return (
    <section id="dashboard" className="scroll-mt-20 bg-gradient-to-b from-slate-50 via-white to-slate-50 px-4 py-4 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <motion.header initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-4">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Agro &amp; Wholesale Intelligence</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">লাইভ বাজার ও মেমো ড্যাশবোর্ড</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">এক জায়গায় পাইকারি লেনদেন লিখুন, বাজার দর দেখুন এবং আপনার মেমো সংরক্ষণ করুন।</p>
            </div>
            <Button variant="outline" onClick={() => updateMemos(initialMemos.map((memo) => ({ ...memo, ownerId: activeOwner.id, shopName: activeOwner.shopName })))}><RotateCcw size={16} /> ডেমো ডেটা রিসেট</Button>
          </div>
          <OwnerSwitcherBar />
        </motion.header>

        {storageError && <p role="status" className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{storageError}</p>}

        <motion.section id="market-rates" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="scroll-mt-20 space-y-4">
          <div className="flex items-center justify-between"><div><h3 className="text-xl font-semibold text-slate-900">আজকের বাজার দর</h3><p className="mt-1 text-sm text-slate-500">গড় দর · ১ মণ = ৪০ কেজি · ১ বস্তা = ৫০ কেজি</p></div><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800"><span className="size-2 animate-pulse rounded-full bg-emerald-600" /> লাইভ</span></div>
          <LiveMarketSummary memos={memos} activeCommodity={activeCommodity} onSelect={setActiveCommodity} />
        </motion.section>

        <motion.section id="memo-entry" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto w-full max-w-6xl scroll-mt-20 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3"><h3 className="text-xl font-semibold text-slate-900">দ্রুত মেমো এন্ট্রি</h3><p className="mt-1 text-sm text-slate-500">লেনদেনের তথ্য লিখে সংরক্ষণ করুন</p></div>
          <MemoEntryForm owner={activeOwner} onAddMemo={addMemo} />
        </motion.section>

        <motion.section id="market-trends" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">দর ওঠানামা</h3>
              <p className="mt-1 text-sm text-slate-500">{activeCommodity} · প্রতি মণ দর · সর্বশেষ {stats.memoCount}টি মেমো</p>
            </div>
            <span className="text-sm font-semibold text-emerald-700">{stats.percentageChange >= 0 ? "+" : ""}{stats.percentageChange.toFixed(1)}%</span>
          </div>
          <MarketTrendChart stats={stats} />
        </motion.section>

        <motion.section id="recent-memos" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="scroll-mt-20 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2"><ShieldCheck size={19} className="text-emerald-700" /><div><h3 className="text-xl font-semibold text-slate-900">সাম্প্রতিক মেমো</h3><p className="mt-1 text-sm text-slate-500">এই ডিভাইসে সংরক্ষিত লেনদেন</p></div></div>
          <RecentMemosList memos={memos} activeOwnerId={activeOwner.id} onViewMemo={setSelectedMemo} />
        </motion.section>
      </div>
      <PrintableMemoModal memo={selectedMemo} onClose={() => setSelectedMemo(null)} />
    </section>
  );
}
