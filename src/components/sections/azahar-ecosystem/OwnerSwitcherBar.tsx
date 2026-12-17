"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BriefcaseBusiness, Plus, Store, UserRound } from "lucide-react";
import { Button, InputField } from "@/components/ui";
import { defaultOwner, getOwnerSnapshot, getServerOwnerSnapshot, registerShopOwner, subscribeToOwners, switchActiveOwner } from "@/lib/ownerStore";
import { getServerShopSnapshot, getShopSnapshot, saveShop, subscribeToShops } from "@/lib/shopStore";
import { ShopDetailsModal } from "@/components/sections/azahar-ecosystem/ShopDetailsModal";
import { ShopProfileFormModal } from "@/components/sections/azahar-ecosystem/ShopProfileFormModal";
import type { ShopProfile } from "@/types/shop";

export function OwnerSwitcherBar() {
  const session = useSyncExternalStore(subscribeToOwners, getOwnerSnapshot, getServerOwnerSnapshot);
  const shopSnapshot = useSyncExternalStore(subscribeToShops, getShopSnapshot, getServerShopSnapshot);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [detailsShop, setDetailsShop] = useState<ShopProfile | null>(null);
  const [completeProfile, setCompleteProfile] = useState(false);
  const activeOwner = session.owners.find(({ id }) => id === session.activeOwnerId) ?? defaultOwner;
  const activeShop = shopSnapshot.profiles.find(({ ownerId }) => ownerId === activeOwner.id) ?? null;

  function showShop() {
    if (activeShop) setDetailsShop(activeShop);
    else setCompleteProfile(true);
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    registerShopOwner(String(form.get("ownerName")), String(form.get("shopName")));
    setRegisterOpen(false);
  }

  return (
    <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
          <span className="flex items-center gap-2 text-sm font-medium text-slate-600"><BriefcaseBusiness size={16} className="text-emerald-700" />বর্তমান সক্রিয় দোকানদার (Workspace)</span>
          <select aria-label="সক্রিয় দোকান মালিক নির্বাচন" value={session.activeOwnerId} onChange={(event) => switchActiveOwner(event.target.value)} className="h-10 min-w-56 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500">
            {session.owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.ownerName} — {owner.shopName}</option>)}
          </select>
          <Button size="sm" variant="outline" onClick={showShop}><Store size={15} /> দোকান দেখুন</Button>
        </div>
        <Button size="sm" variant="outline" onClick={() => setRegisterOpen(true)}><Plus size={15} /> নতুন দোকান মালিক</Button>
      </div>
      {session.error && <p role="status" className="mx-auto mt-2 max-w-7xl text-xs text-amber-700">{session.error}</p>}
      <ShopDetailsModal shop={detailsShop} onClose={() => setDetailsShop(null)} />
      <ShopProfileFormModal
        open={completeProfile}
        shop={null}
        owner={activeOwner}
        shops={shopSnapshot.profiles}
        onClose={() => setCompleteProfile(false)}
        onSave={(shop) => {
          saveShop(shop);
          setCompleteProfile(false);
        }}
      />
      <AnimatePresence>
        {registerOpen && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setRegisterOpen(false); }}>
            <motion.form role="dialog" aria-modal="true" aria-labelledby="owner-register-title" onSubmit={register} className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
              <div><p className="flex items-center gap-2 text-sm text-emerald-700"><UserRound size={16} /> নতুন workspace</p><h2 id="owner-register-title" className="mt-2 text-xl font-bold text-slate-900">দোকান মালিক নিবন্ধন</h2></div>
              <InputField label="মালিকের নাম" name="ownerName" required autoFocus placeholder="আপনার নাম" />
              <InputField label="দোকানের নাম" name="shopName" required placeholder="আপনার দোকানের নাম" />
              <p className="text-xs leading-5 text-slate-600">নিবন্ধনের পর দোকান ডিরেক্টরিতে নিজের দোকানের তথ্য ও যোগাযোগের লিংক যোগ করুন।</p>
              <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setRegisterOpen(false)}>বাতিল</Button><Button type="submit"><Plus size={15} /> নিবন্ধন করুন</Button></div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
