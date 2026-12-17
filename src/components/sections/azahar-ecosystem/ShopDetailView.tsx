"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { BadgeCheck, MapPin, MessageCircle, Phone, Sparkles, Star } from "lucide-react";
import { CategoryIcon } from "@/components/sections/azahar-ecosystem/CategoryIcon";
import { getDirectoryCategory } from "@/data/directoryConfig";
import { locationParts } from "@/data/bangladeshLocations";
import { buildPhoneHref, buildWhatsAppHref } from "@/lib/contactLinks";
import { getServerShopSnapshot, getShopSnapshot, subscribeToShops } from "@/lib/shopStore";
import type { ShopProfile } from "@/types/shop";

export function ShopDetailView({ shopId }: { shopId: string }) {
  const snapshot = useSyncExternalStore(subscribeToShops, getShopSnapshot, getServerShopSnapshot);
  const shop = snapshot.profiles.find((profile) => profile.id === shopId);

  if (!shop) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10 text-center">
        <p className="text-slate-600">এই দোকানটি পাওয়া যায়নি।</p>
        <Link href="/shops" className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800">দোকানের তালিকায় ফিরুন</Link>
      </main>
    );
  }

  return <ShopDetails shop={shop} />;
}

function ShopDetails({ shop }: { shop: ShopProfile }) {
  const category = getDirectoryCategory(shop.category);
  const phone = buildPhoneHref(shop.phone);
  const whatsapp = buildWhatsAppHref(shop.whatsappNumber, `আসসালামু আলাইকুম, ${shop.shopName} সম্পর্কে জানতে চাই।`);
  const products = shop.products ?? [];
  const services = shop.services ?? [];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-10">
      <Link href="/shops" className="mb-4 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800">← দোকানের তালিকায় ফিরুন</Link>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className={`flex size-16 shrink-0 items-center justify-center rounded-2xl ${category?.iconBgClass ?? "bg-slate-100"} ${category?.iconColorClass ?? "text-slate-700"}`}>
            <CategoryIcon iconKey={category?.iconKey ?? "grid"} size={32} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              {(shop.isVerified ?? shop.isVerifiedOwner) && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"><BadgeCheck size={14} /> ভেরিফায়েড</span>}
              {shop.isFeatured && <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800"><Sparkles size={13} /> ফিচার্ড</span>}
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{shop.category}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{shop.shopName}</h1>
            <p className="mt-1 text-sm text-slate-600">{shop.ownerName}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"><Star size={13} className="fill-emerald-500 text-emerald-600" />{shop.rating ? shop.rating.toFixed(1) : "নতুন তালিকা"}</span>
              <span className="text-xs font-medium text-slate-600">{shop.openStatus}</span>
            </div>
          </div>
        </header>

        <p className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-700">
          <MapPin size={17} className="mt-1 shrink-0 text-emerald-700" />{[...locationParts(shop)].reverse().join(" · ") || "ঠিকানা দেওয়া হয়নি"}
        </p>
        {shop.description && <p className="mt-4 text-sm leading-6 text-slate-600">{shop.description}</p>}
        {products.length > 0 && <section className="mt-5"><h2 className="font-semibold text-slate-900">পণ্য</h2><ul className="mt-2 flex flex-wrap gap-2">{products.map((item) => <li key={item} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">{item}</li>)}</ul></section>}
        {services.length > 0 && <section className="mt-5"><h2 className="font-semibold text-slate-900">সেবা</h2><ul className="mt-2 flex flex-wrap gap-2">{services.map((item) => <li key={item} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">{item}</li>)}</ul></section>}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {phone && <a href={phone} className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"><Phone size={15} /> কল করুন</a>}
          {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-emerald-600 px-4 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"><MessageCircle size={15} /> WhatsApp</a>}
        </div>
      </article>
    </main>
  );
}
