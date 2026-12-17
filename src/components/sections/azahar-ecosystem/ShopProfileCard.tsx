"use client";

import Image from "next/image";
import Link from "next/link";
import type { SyntheticEvent } from "react";
import { BadgeCheck, MapPin, MessageCircle, Pencil, Phone, Sparkles, Star, Trash2 } from "lucide-react";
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
  const images = shop.images?.filter(Boolean) ?? [];
  const highlights = shop.tags?.length
    ? shop.tags.slice(0, 3)
    : [...new Set([...(shop.products ?? []), ...(shop.services ?? []), ...shop.serviceHighlights])].slice(0, 3);
  const address = [...locationParts(shop)].reverse().join(" · ");
  const category = getDirectoryCategory(shop.category);

  function stopCardEvent(event: SyntheticEvent) {
    event.stopPropagation();
  }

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
      className="flex min-w-0 cursor-pointer flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-emerald-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 md:flex-row"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1 text-[11px]">
              {(shop.isVerified ?? shop.isVerifiedOwner) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800"><BadgeCheck size={12} /> ভেরিফায়েড</span>
              )}
              {shop.isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-800"><Sparkles size={11} /> ফিচার্ড</span>
              )}
              <span className="max-w-36 truncate rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">{shop.category}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                <Star size={12} className="fill-emerald-500 text-emerald-600" />
                {shop.rating ? `${shop.rating.toFixed(1)}${shop.reviewsCount ? ` · ${shop.reviewsCount} রিভিউ` : ""}` : "নতুন তালিকা"}
              </span>
              <span className={cn("rounded-full px-2 py-0.5 font-semibold", openStatus === "খোলা" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>
                {openStatus === "খোলা" ? "এখন খোলা" : "বন্ধ"}
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold leading-5 text-slate-900 line-clamp-1">{shop.shopName}</h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">{shop.ownerName}{shop.subcategory ? ` · ${shop.subcategory}` : ""}</p>
          </div>
          {canManage && (
            <div className="flex shrink-0 gap-1" onClick={stopCardEvent} onKeyDown={stopCardEvent}>
              <Button variant="outline" size="sm" onClick={onEdit} aria-label={`${shop.shopName} প্রোফাইল সম্পাদনা`}><Pencil size={14} /></Button>
              <Button variant="outline" size="sm" onClick={onDelete} aria-label={`${shop.shopName} প্রোফাইল মুছুন`}><Trash2 size={14} /></Button>
            </div>
          )}
        </div>

        <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs text-slate-600">
          <MapPin size={14} className="shrink-0 text-emerald-700" />
          <span className="truncate">{address || "ঠিকানা দেওয়া হয়নি"}</span>
        </p>
        {highlights.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {highlights.map((item) => <span key={item} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700">{item}</span>)}
          </div>
        )}
        {(shop.description || shop.note) && <p className="mt-1 line-clamp-1 text-xs leading-4 text-slate-600">{shop.description || shop.note}</p>}

        <div className="mt-2.5 flex flex-wrap items-center gap-2" onClick={stopCardEvent} onKeyDown={stopCardEvent}>
          {phoneHref && <a href={phoneHref} className="inline-flex h-8 items-center gap-1 rounded-full bg-emerald-600 px-3 text-xs font-semibold text-white transition hover:bg-emerald-700"><Phone size={13} /> কল করুন</a>}
          {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1 rounded-full border border-emerald-600 bg-white px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"><MessageCircle size={13} /> WhatsApp</a>}
          <Link href={`/shops/${shop.id}`} className="inline-flex h-8 items-center rounded-full bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700">বিস্তারিত</Link>
        </div>
      </div>

      <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 md:w-48">
        {images.length ? (
          <div className="grid h-full grid-cols-2 grid-rows-2 gap-0.5 bg-white">
            {images.slice(0, 4).map((src, index) => (
              <div key={`${src}-${index}`} className={cn("relative min-h-0 min-w-0", images.length === 1 && "col-span-2 row-span-2", images.length === 2 && "row-span-2")}>
                <Image src={src} alt={`${shop.shopName} ছবি ${index + 1}`} fill sizes="192px" unoptimized className="object-cover" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-emerald-50 via-white to-sky-100 text-emerald-700">
            <span className={cn("flex size-14 items-center justify-center rounded-2xl", category?.iconBgClass ?? "bg-white", category?.iconColorClass ?? "text-blue-700")}>
              <CategoryIcon iconKey={category?.iconKey ?? "grid"} size={30} />
            </span>
            <span className="text-xs font-bold tracking-wide text-blue-700">AZAHAR Ecosystem</span>
          </div>
        )}
      </div>
    </article>
  );
}
