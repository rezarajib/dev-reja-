"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button, InputField } from "@/components/ui";
import { LocationFields } from "@/components/sections/azahar-ecosystem/LocationFields";
import { emptyShopLocation } from "@/data/bangladeshLocations";
import type { ShopOwnerProfile } from "@/types/auth";
import { shopCategories, type ShopLocation, type ShopProfile, type ShopCategory, type ShopOpenStatus } from "@/types/shop";

const categories = shopCategories.filter(
  (category): category is Exclude<ShopCategory, "সব ক্যাটাগরি"> => category !== "সব ক্যাটাগরি",
);
const selectClass = "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500";
const textAreaClass = "min-h-24 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-500";

function ProfileForm({
  shop,
  owner,
  shops,
  initialLocation,
  onClose,
  onSave,
}: {
  shop: ShopProfile | null;
  owner: ShopOwnerProfile;
  shops: ShopProfile[];
  initialLocation: ShopLocation;
  onClose: () => void;
  onSave: (shop: ShopProfile) => void;
}) {
  const [location, setLocation] = useState<ShopLocation>(shop ?? initialLocation);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const products = String(form.get("products")).split(/[,،\n]/).map((item) => item.trim()).filter(Boolean);
    const services = String(form.get("services")).split(/[,،\n]/).map((item) => item.trim()).filter(Boolean);
    const tags = String(form.get("tags")).split(/[,،\n]/).map((item) => item.trim()).filter(Boolean);
    const description = String(form.get("description")).trim();
    onSave({
      ...location,
      id: shop?.id ?? crypto.randomUUID(),
      ownerId: shop?.ownerId ?? owner.id,
      shopName: String(form.get("shopName")).trim(),
      ownerName: String(form.get("ownerName")).trim(),
      category: form.get("category") as ShopProfile["category"],
      subcategory: String(form.get("subcategory")).trim(),
      rating: shop?.rating ?? null,
      reviewsCount: shop?.reviewsCount ?? 0,
      serviceHighlights: [...new Set([...products, ...services])],
      products,
      services,
      tags,
      openStatus: form.get("openStatus") as ShopOpenStatus,
      openingHours: String(form.get("openingHours")).trim(),
      isVerified: shop?.isVerified ?? shop?.isVerifiedOwner ?? false,
      isFeatured: shop?.isFeatured ?? false,
      phone: String(form.get("phone")).trim(),
      whatsappNumber: String(form.get("whatsappNumber")).trim(),
      facebookHandle: String(form.get("facebookHandle")).trim(),
      isVerifiedOwner: shop?.isVerifiedOwner ?? false,
      note: description,
      description,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <InputField label="দোকান / সেবার নাম" name="shopName" required defaultValue={shop?.shopName ?? owner.shopName} placeholder="যেমন মা জেনারেল স্টোর" />
      <InputField label="মালিক / যোগাযোগের ব্যক্তি" name="ownerName" required defaultValue={shop?.ownerName ?? owner.ownerName} placeholder="নাম লিখুন" />
      <label className="space-y-1.5 text-sm font-medium text-slate-700">দোকানের ধরন<select name="category" defaultValue={shop?.category ?? categories[0]} className={selectClass}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
      <InputField label="উপ-ক্যাটাগরি" name="subcategory" defaultValue={shop?.subcategory} placeholder="যেমন সরিষা ও তেল আড়ত" />
      <label className="space-y-1.5 text-sm font-medium text-slate-700">ঘণ্টা না বুঝলে বিকল্প অবস্থা<select name="openStatus" defaultValue={shop?.openStatus ?? "খোলা"} className={selectClass}><option>খোলা</option><option>বন্ধ</option></select></label>
      <LocationFields idPrefix="shop-form-location" value={location} onChange={setLocation} showBreadcrumb={false} shops={shops} />
      <InputField label="ফোন নম্বর" name="phone" type="tel" required defaultValue={shop?.phone} placeholder="01XXXXXXXXX" />
      <InputField label="WhatsApp নম্বর" name="whatsappNumber" type="tel" defaultValue={shop?.whatsappNumber} placeholder="01XXXXXXXXX" />
      <InputField label="Facebook Profile URL / Username" name="facebookHandle" defaultValue={shop?.facebookHandle} placeholder="https://facebook.com/username" />
      <InputField label="দোকান খোলার সময়" name="openingHours" defaultValue={shop?.openingHours} placeholder="সকাল ৮টা – রাত ১০টা" />
      <label className="space-y-1.5 text-sm font-medium text-slate-700">পণ্য (কমা দিয়ে আলাদা করুন)<textarea name="products" defaultValue={shop?.products?.join(", ") ?? shop?.serviceHighlights.join(", ")} className={textAreaClass} placeholder="সরিষা, চাল, তেল" /></label>
      <label className="space-y-1.5 text-sm font-medium text-slate-700">সেবা (কমা দিয়ে আলাদা করুন)<textarea name="services" defaultValue={shop?.services?.join(", ")} className={textAreaClass} placeholder="বিকাশ, মোবাইল রিচার্জ" /></label>
      <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">সার্চ কীওয়ার্ড (কমা দিয়ে আলাদা করুন)<textarea name="tags" defaultValue={shop?.tags?.join(", ")} className={textAreaClass} placeholder="পাইকারি, ইন্টারনেট, ঔষধ" /></label>
      <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">দোকানের বিবরণ<textarea name="description" defaultValue={shop?.description ?? shop?.note} className={textAreaClass} placeholder="পণ্য, খোলার সময়, ডেলিভারি বা বিশেষ তথ্য" /></label>
      <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="outline" onClick={onClose}>বাতিল</Button><Button type="submit">{shop ? "তথ্য সংরক্ষণ" : "দোকান যোগ করুন"}</Button></div>
    </form>
  );
}

export function ShopProfileFormModal({
  open,
  shop,
  owner,
  shops = [],
  initialLocation = emptyShopLocation,
  onClose,
  onSave,
}: {
  open: boolean;
  shop: ShopProfile | null;
  owner: ShopOwnerProfile;
  shops?: ShopProfile[];
  initialLocation?: ShopLocation;
  onClose: () => void;
  onSave: (shop: ShopProfile) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="shop-form-title" className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl sm:p-7" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}>
            <header className="mb-5 flex items-start justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">AZAHAR DIRECTORY</p><h2 id="shop-form-title" className="mt-2 text-xl font-bold text-slate-900">{shop ? "দোকানের তথ্য সম্পাদনা" : "দোকান / সেবা যোগ করুন"}</h2><p className="mt-1 text-sm text-slate-600">দোকানের পূর্ণ অবস্থান ও ব্যবসার তথ্য দিন।</p></div>
              <button type="button" onClick={onClose} aria-label="ফর্ম বন্ধ করুন" className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"><X size={19} /></button>
            </header>
            <ProfileForm key={`${shop?.id ?? owner.id}-${JSON.stringify(initialLocation)}`} shop={shop} owner={owner} shops={shops} initialLocation={initialLocation} onClose={onClose} onSave={onSave} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
