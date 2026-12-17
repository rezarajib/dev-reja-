"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, BadgeCheck, MapPin, Sparkles } from "lucide-react";
import { Button, InputField } from "@/components/ui";
import { locationParts } from "@/data/bangladeshLocations";
import siteConfig from "@/data/site-config.json";
import { getShopOpenStatus } from "@/lib/shopHours";
import type { ShopProfile } from "@/types/shop";

export function ShopDirectorySidebar({
  shops,
  currentTime,
  onViewShop,
  onSubmitLead,
}: {
  shops: ShopProfile[];
  currentTime: Date | null;
  onViewShop: (shop: ShopProfile) => void;
  onSubmitLead: (name: string, phone: string, shop: ShopProfile) => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const topPicks = useMemo(
    () => [...shops]
      .sort((a, b) =>
        Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
        Number(Boolean(b.isVerified || b.isVerifiedOwner)) - Number(Boolean(a.isVerified || a.isVerifiedOwner)),
      )
      .slice(0, siteConfig.topPicksLimit),
    [shops],
  );

  function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const phone = String(form.get("phone")).trim();
    const target = topPicks[0];
    if (!name || !phone || !target) return;
    onSubmitLead(name, phone, target);
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <aside className="w-full space-y-3 self-start lg:sticky lg:top-24 lg:w-80 lg:shrink-0">
      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">দ্রুত খোঁজ নিন</p>
        <h2 className="mt-1 text-lg font-bold text-slate-900">কলব্যাক চান?</h2>
        <p className="mt-1 text-sm leading-5 text-slate-600">নাম ও মোবাইল নম্বর দিলে আপনার অনুরোধ এই ডিভাইসে সংরক্ষিত হবে।</p>
        <form onSubmit={submitLead} className="mt-3 space-y-2">
          <InputField label="আপনার নাম" name="name" required placeholder="নাম লিখুন" />
          <InputField label="মোবাইল নম্বর" name="phone" type="tel" required placeholder="01XXXXXXXXX" />
          <Button type="submit" className="w-full">তথ্য পাঠান <span aria-hidden="true">&gt;&gt;&gt;</span></Button>
        </form>
        {submitted && <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">কলব্যাক অনুরোধটি সংরক্ষিত হয়েছে।</p>}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">এলাকার সেরা দোকান</h2>
          <span className="text-xs font-medium text-emerald-700">Top Picks</span>
        </div>
        <ul className="divide-y divide-slate-100">
          {topPicks.map((shop) => (
            <li key={shop.id}>
              <button type="button" onClick={() => onViewShop(shop)} className="w-full py-3 text-left">
                <span className="flex items-start justify-between gap-2">
                  <span className="font-semibold leading-5 text-slate-900">{shop.shopName}</span>
                  <ArrowRight size={15} className="mt-1 shrink-0 text-emerald-700" />
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {(shop.isVerified ?? shop.isVerifiedOwner) && <span className="inline-flex items-center gap-1 text-emerald-700"><BadgeCheck size={13} /> ভেরিফায়েড</span>}
                  {shop.isFeatured && <span className="inline-flex items-center gap-1 text-blue-700"><Sparkles size={12} /> ফিচার্ড</span>}
                  <span className={getShopOpenStatus(shop.openingHours, shop.openStatus, currentTime) === "খোলা" ? "text-emerald-700" : "text-slate-500"}>
                    ● {getShopOpenStatus(shop.openingHours, shop.openStatus, currentTime) === "খোলা" ? "এখন খোলা" : "বন্ধ"}
                  </span>
                </span>
                <span className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} />{locationParts(shop).reverse().join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
