"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Printer, X } from "lucide-react";
import { Button } from "@/components/ui";
import { formatTaka } from "@/lib/marketAnalytics";
import type { MemoEntry } from "@/types/memo";

export function PrintableMemoModal({
  memo,
  onClose,
}: {
  memo: MemoEntry | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!memo) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [memo, onClose]);

  return (
    <AnimatePresence>
      {memo && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm print:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
        >
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-labelledby="memo-title"
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl print:border-0 print:bg-white print:text-black print:shadow-none"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-start justify-between border-b border-dashed border-slate-300 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 print:text-black">AZAHAR ECOSYSTEM</p>
                <h2 id="memo-title" className="mt-2 text-2xl font-bold text-slate-900 print:text-black">বিক্রয় মেমো</h2>
                <p className="mt-1 text-sm text-slate-500 print:text-black">মেমো নং: {memo.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <button onClick={onClose} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 print:hidden" aria-label="মেমো বন্ধ করুন"><X size={18} /></button>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 py-5 text-sm">
              <div><dt className="text-slate-500 print:text-gray-600">ক্রেতা / পার্টি</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{memo.partyName}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">দোকান / মালিকের workspace</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{memo.shopName}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">বাজার / মোকাম</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{memo.marketHub}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">পণ্য</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{memo.commodity}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">তারিখ ও সময়</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{new Date(memo.createdAt).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" })}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">পরিমাণ</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{memo.quantity.toLocaleString("en-BD")} {memo.unit}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">একক দর</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{formatTaka(memo.rate)}</dd></div>
              <div><dt className="text-slate-500 print:text-gray-600">পেমেন্ট</dt><dd className="mt-1 font-semibold text-slate-900 print:text-black">{memo.paymentStatus}</dd></div>
              <div className="col-span-2 flex justify-between border-t border-slate-200 pt-4 text-base print:border-gray-400">
                <dt className="font-semibold text-slate-800 print:text-black">সর্বমোট</dt><dd className="font-bold text-emerald-700 print:text-black">{formatTaka(memo.totalAmount)}</dd>
              </div>
            </dl>
            <p className="border-t border-dashed border-slate-300 pt-4 text-center text-xs text-slate-500 print:text-gray-600">বিশ্বস্ত বাজার তথ্য, স্বচ্ছ লেনদেন</p>
            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <Button variant="outline" onClick={onClose}>বন্ধ করুন</Button>
              <Button onClick={() => window.print()}><Printer size={16} /> প্রিন্ট মেমো</Button>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
