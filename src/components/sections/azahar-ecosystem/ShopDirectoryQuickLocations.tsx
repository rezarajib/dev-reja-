"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MapPin } from "lucide-react";
import { quickLocations } from "@/data/directoryConfig";
import type { ShopLocation } from "@/types/shop";

export function ShopDirectoryQuickLocations({
  value,
  onSelect,
  onAdvanced,
}: {
  value: string;
  onSelect: (location: ShopLocation | null, value: string) => void;
  onAdvanced: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = quickLocations.find((location) => location.value === value);
  const label = selected?.label ?? "নিজস্ব এলাকা";

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
      >
        <MapPin size={14} className="text-emerald-700" />
        {label} <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" aria-label="এলাকা বাছুন" className="absolute right-0 top-full z-30 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {quickLocations.map((location) => (
            <button
              key={location.value}
              type="button"
              role="menuitem"
              onClick={() => {
                onSelect(location.location, location.value);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-emerald-50"
            >
              <span>{location.label}</span>
              {location.value === value && <Check size={15} className="text-emerald-600" />}
            </button>
          ))}
          <div className="mt-1 border-t border-slate-100 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onAdvanced();
                setOpen(false);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-blue-700 transition hover:bg-blue-50"
            >
              বিস্তারিত লোকেশন ফিল্টার…
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
