"use client";

import { BadgeCheck, Clock3, MapPin, MessageCircle, Pencil, Phone, Sparkles, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { CategoryIcon } from "@/components/sections/azahar-ecosystem/CategoryIcon";
import { cn } from "@/lib/cn";
import { buildPhoneHref, buildWhatsAppHref } from "@/lib/contactLinks";
import { getShopOpenStatus } from "@/lib/shopHours";
import { locationParts } from "@/data/bangladeshLocations";
import { getDirectoryCategory } from "@/data/directoryConfig";
import type { ShopProfile } from "@/types/shop";

export function ShopProfileCard({
  shop,
  currentTime,
  canManage,
  onEdit,
  onDelete,
  onViewDetails,
}: {
  shop: ShopProfile;
  currentTime: Date | null;
  canManage: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onViewDetails: () => void;
}) {
  const phoneHref = buildPhoneHref(shop.phone);
  const whatsapp = buildWhatsAppHref(shop.whatsappNumber, `আসসালামু আলাইকুম, ${shop.shopName} সম্পর্কে জানতে চাই।`);
  const openStatus = getShopOpenStatus(shop.openingHours, shop.openStatus, currentTime);
  const highlights = [...new Set([
    ...(shop.products ?? []),
    ...(shop.services ?? []),
    ...(shop.tags ?? []),
    ...((shop.products?.length || shop.services?.length) ? [] : shop.serviceHighlights),
  ])].slice(0, 5);
  const address = [...locationParts(shop)].reverse().join(" · ");
  const category = getDirectoryCategory(shop.category);

  return (
    <article
      tabIndex={0}
      aria-label={`${shop.shopName} বিস্তারিত দেখুন`}
      onClick={onViewDetails}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onViewDetails();
        }
      }}
      className="grid min-w-0 cursor-pointer gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
    >
      <div className="flex min-w-0 gap-3">
        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl", category?.iconBgClass ?? "bg-slate-100", category?.iconColorClass ?? "text-slate-700")}>
          <CategoryIcon iconKey={category?.iconKey ?? "grid"} size={22} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{shop.category}</span>
          {(shop.isVerified ?? shop.isVerifiedOwner) && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"><BadgeCheck size={14} /> ভেরিফায়েড</span>}
          {shop.isFeatured && <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800"><Sparkles size={13} /> ফিচার্ড</span>}
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", openStatus === "খোলা" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>● {openStatus === "খোলা" ? "এখন খোলা" : "বন্ধ"}</span>
        </div>
        <h2 className="mt-2 text-lg font-bold leading-6 text-slate-900">{shop.shopName}</h2>
        <p className="mt-1 text-sm text-slate-600">{shop.ownerName}{shop.subcategory ? ` · ${shop.subcategory}` : ""}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-700">
          <Star size={13} className="fill-amber-400 text-amber-500" />
          {shop.rating && shop.reviewsCount
            ? `${shop.rating.toFixed(1)} (${shop.reviewsCount}টি রিভিউ)`
            : "নতুন তালিকা · রিভিউ নেই"}
        </p>
        <p className="mt-2 flex min-w-0 items-start gap-1.5 text-sm text-slate-600">
          <MapPin size={15} className="mt-0.5 shrink-0 text-emerald-700" />
          <span className="min-w-0 break-words">{address || "ঠিকানা দেওয়া হয়নি"}</span>
        </p>
        {shop.openingHours && <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={14} className="text-emerald-700" /> সময়: {shop.openingHours}</p>}
        {highlights.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{highlights.map((item) => <span key={item} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700">{item}</span>)}</div>}
        {(shop.description || shop.note) && <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600">{shop.description || shop.note}</p>}
        </div>
      </div>

      <div className="flex min-w-0 flex-wrap gap-2 sm:max-w-56 sm:justify-end" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
        {phoneHref && <a href={phoneHref} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700"><Phone size={15} /> কল করুন</a>}
        {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-600 bg-white px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"><MessageCircle size={15} /> WhatsApp</a>}
        <Button size="sm" onClick={onViewDetails}>বিস্তারিত</Button>
        {canManage && <>
          <Button variant="outline" size="sm" onClick={onEdit} aria-label={`${shop.shopName} প্রোফাইল সম্পাদনা`}><Pencil size={14} /></Button>
          <Button variant="outline" size="sm" onClick={onDelete} aria-label={`${shop.shopName} প্রোফাইল মুছুন`} className="border-slate-300 text-slate-600 hover:bg-slate-100"><Trash2 size={14} /></Button>
        </>}
      </div>
    </article>
  );
}
