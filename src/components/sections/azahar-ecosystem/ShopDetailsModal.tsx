"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { BadgeCheck, Clock3, MapPin, MessageCircle, Phone, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { buildMessengerHref, buildPhoneHref, buildWhatsAppHref } from "@/lib/contactLinks";
import { locationParts } from "@/data/bangladeshLocations";
import { getShopOpenStatus } from "@/lib/shopHours";
import type { ShopProfile } from "@/types/shop";

export function ShopDetailsModal({
  shop,
  currentTime,
  onClose,
  onInquiry,
}: {
  shop: ShopProfile | null;
  currentTime?: Date | null;
  onClose: () => void;
  onInquiry?: () => void;
}) {
  const phone = shop ? buildPhoneHref(shop.phone) : "";
  const whatsapp = shop ? buildWhatsAppHref(shop.whatsappNumber, `আসসালামু আলাইকুম, ${shop.shopName} সম্পর্কে জানতে চাই।`) : "";
  const messenger = shop ? buildMessengerHref(shop.facebookHandle) : "";
  const openStatus = shop ? getShopOpenStatus(shop.openingHours, shop.openStatus, currentTime) : "বন্ধ";
  const products = shop ? shop.products ?? shop.serviceHighlights : [];
  const services = shop?.services ?? [];
  const description = shop?.description || shop?.note;
  const memoHref = shop
    ? `/?memoParty=${encodeURIComponent(shop.shopName)}&memoMarket=${encodeURIComponent(shop.bazaarName)}#memo-entry`
    : "/#memo-entry";

  return (
    <AnimatePresence>
      {shop && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.article role="dialog" aria-modal="true" aria-labelledby="shop-details-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl sm:p-7" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.2 }}>
            <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">দোকানের পরিচিতি</p>
                <h2 id="shop-details-title" className="mt-2 text-2xl font-bold text-slate-900">{shop.shopName}</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(shop.isVerified ?? shop.isVerifiedOwner) && <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"><BadgeCheck size={14} /> ✓ ভেরিফায়েড</span>}
                  {shop.isFeatured && <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800"><Sparkles size={14} /> ফিচার্ড</span>}
                  <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">{shop.category}</span>
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold", openStatus === "খোলা" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>● {openStatus === "খোলা" ? "এখন খোলা" : "বন্ধ"}</span>
                </div>
              </div>
              <button onClick={onClose} aria-label="দোকানের বিস্তারিত বন্ধ করুন" className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"><X size={19} /></button>
            </header>
            <dl className="grid gap-4 py-5 sm:grid-cols-2">
              <div><dt className="text-xs text-slate-500">মালিক / যোগাযোগের ব্যক্তি</dt><dd className="mt-1 font-semibold text-slate-900">{shop.ownerName}</dd></div>
              <div><dt className="text-xs text-slate-500">দোকানের অবস্থা</dt><dd className={cn("mt-1 font-semibold", openStatus === "খোলা" ? "text-emerald-700" : "text-slate-600")}>{openStatus === "খোলা" ? "● এখন খোলা" : "● বন্ধ"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-slate-500">বাজার / সম্পূর্ণ ঠিকানা</dt><dd className="mt-1 flex items-start gap-2 font-semibold leading-6 text-slate-800"><MapPin size={17} className="mt-1 shrink-0 text-emerald-700" />{locationParts(shop).reverse().join(" → ") || "ঠিকানা দেওয়া হয়নি"}</dd></div>
              <div><dt className="text-xs text-slate-500">খোলার সময়</dt><dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800"><Clock3 size={15} className="text-emerald-700" />{shop.openingHours || "সময় উল্লেখ করা হয়নি"}</dd></div>
              <div><dt className="text-xs text-slate-500">ফোন</dt><dd className="mt-1 font-semibold text-slate-900">{shop.phone || "দেওয়া হয়নি"}</dd></div>
            </dl>
            <section className="border-t border-slate-200 py-5">
              <h3 className="font-semibold text-slate-900">পণ্য ও সেবা</h3>
              {products.length || services.length ? <div className="mt-3 space-y-3">
                {products.length > 0 && <div><p className="text-xs font-medium text-slate-500">পণ্য</p><ul className="mt-2 flex flex-wrap gap-2">{products.map((item) => <li key={item} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">{item}</li>)}</ul></div>}
                {services.length > 0 && <div><p className="text-xs font-medium text-slate-500">সেবা</p><ul className="mt-2 flex flex-wrap gap-2">{services.map((item) => <li key={item} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">{item}</li>)}</ul></div>}
              </div> : <p className="mt-2 text-sm text-slate-500">তথ্য যোগ করা হয়নি।</p>}
            </section>
            {shop.tags?.length ? <section className="border-t border-slate-200 py-5"><h3 className="font-semibold text-slate-900">কীওয়ার্ড</h3><ul className="mt-2 flex flex-wrap gap-2">{shop.tags.map((tag) => <li key={tag} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800">{tag}</li>)}</ul></section> : null}
            {description && <section className="border-t border-slate-200 py-5"><h3 className="font-semibold text-slate-900">দোকান সম্পর্কে</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{description}</p></section>}
            <div className="grid gap-2 border-t border-slate-200 pt-5 sm:grid-cols-2">
              {phone && <a href={phone} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700"><Phone size={17} /> সরাসরি কল</a>}
              {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-emerald-600 bg-white px-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"><MessageCircle size={17} /> WhatsApp মেসেজ</a>}
              {messenger && <a href={messenger} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 text-sm font-bold text-blue-800 transition hover:bg-blue-100"><MessageCircle size={17} /> Facebook Messenger</a>}
              {onInquiry && <Button onClick={onInquiry}><MessageCircle size={17} /> অনুসন্ধান / মেসেজ পাঠান</Button>}
              <Link href={memoHref} className="inline-flex h-11 items-center justify-center rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">এই দোকানের জন্য মেমো লিখুন</Link>
            </div>
            <div className="mt-4 flex justify-end"><Button variant="ghost" onClick={onClose}>বন্ধ করুন</Button></div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
