"use client";

import { Check, ChevronDown, MapPin } from "lucide-react";
import { quickLocations } from "@/data/directoryConfig";
import siteConfig from "@/data/site-config.json";
import { locationParts } from "@/data/bangladeshLocations";

type Props = {
  value: string;
  onChange: (value: string) => void;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
};

const locationChoices = [
  ...quickLocations.filter(({ value }) => value !== "all"),
  ...quickLocations.filter(({ value }) => value === "all"),
];

export function NavbarLocationPicker({ value, onChange, open, onOpen, onClose }: Props) {
  const selected = locationChoices.find((location) => location.value === value);
  const label = value === "all"
    ? siteConfig.brand.locality.split(" · ")[0]
    : selected?.label ?? siteConfig.brand.locality.split(" · ")[0];

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label={`এলাকা: ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => open ? onClose() : onOpen()}
        className="flex h-10 max-w-44 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-left text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/50 sm:max-w-56 sm:px-3"
      >
        <MapPin size={17} className="shrink-0 text-emerald-600" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold sm:text-sm">{label}</span>
          <span className="hidden text-[10px] text-slate-500 sm:block">এলাকা পরিবর্তন</span>
        </span>
        <ChevronDown size={15} className={`shrink-0 text-slate-500 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" aria-label="এলাকা বাছুন" className="absolute left-0 top-full z-[60] mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:w-80">
          <p className="px-3 py-2 text-xs font-semibold text-slate-500">আপনার এলাকার দোকান ও সেবা</p>
          {locationChoices.map((location) => {
            const detail = location.location
              ? locationParts(location.location).join(" · ")
              : siteConfig.brand.locality;
            const isSelected = location.value === value;
            return (
              <button
                key={location.value}
                type="button"
                role="menuitem"
                onClick={() => {
                  onChange(location.value);
                  onClose();
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-emerald-50"
              >
                <MapPin size={16} className={`mt-0.5 shrink-0 ${isSelected ? "text-emerald-600" : "text-slate-400"}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800">{location.label}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-500">{detail}</span>
                </span>
                {isSelected && <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
