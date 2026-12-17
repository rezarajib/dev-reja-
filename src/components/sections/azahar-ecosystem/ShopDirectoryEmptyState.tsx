import { Plus, Store } from "lucide-react";
import { Button } from "@/components/ui";

export function ShopDirectoryEmptyState({
  canShowAreaShops,
  onReset,
  onShowAreaShops,
  onAddShop,
}: {
  canShowAreaShops: boolean;
  onReset: () => void;
  onShowAreaShops: () => void;
  onAddShop: () => void;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm sm:p-10">
      <Store className="mx-auto text-emerald-700" size={30} />
      <h3 className="mt-3 text-lg font-semibold text-slate-900">এই নির্দিষ্ট এলাকায় এখনো কোনো দোকান তালিকাভুক্ত হয়নি।</h3>
      <p className="mt-2 text-sm text-slate-600">অন্য এলাকা দেখুন অথবা আপনার দোকানটি তালিকাভুক্ত করুন।</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button variant="outline" onClick={onReset}>সব ফিল্টার রিসেট করুন</Button>
        {canShowAreaShops && <Button variant="outline" onClick={onShowAreaShops}>এই ইউনিয়ন / থানার বাকি দোকান দেখুন</Button>}
        <Button onClick={onAddShop}><Plus size={16} /> এই এলাকায় দোকান যোগ করুন</Button>
      </div>
    </div>
  );
}
