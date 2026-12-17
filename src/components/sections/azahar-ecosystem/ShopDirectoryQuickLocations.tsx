import { quickLocations } from "@/data/directoryConfig";
import type { ShopLocation } from "@/types/shop";

export function ShopDirectoryQuickLocations({
  onSelect,
}: {
  onSelect: (location: ShopLocation | null) => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-nowrap gap-1.5 overflow-x-auto">
      {quickLocations.map(({ value, label, location }) => (
        <button key={value} type="button" onClick={() => onSelect(location)} className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50">{label}</button>
      ))}
    </div>
  );
}
