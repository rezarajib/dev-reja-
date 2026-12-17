"use client";

import { useState } from "react";
import { InputField } from "@/components/ui";
import {
  divisionNames,
  areaTypeOptions,
  getPourashavaOptions,
  getBazaarOptions,
  getDistrictOptions,
  getUnionOptions,
  getUpazilaOptions,
  locationAncestors,
  locationFieldConfig,
  locationParts,
  updateLocationField,
  wardOptions,
} from "@/data/bangladeshLocations";
import type { LocationFieldDefinition } from "@/data/bangladeshLocations";
import type { ShopLocation, ShopProfile } from "@/types/shop";

type LocationKey = keyof ShopLocation;
type FieldConfig = LocationFieldDefinition & { options: string[] };

const customOption = "__custom_location__";
const selectClass = "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500";

function optionsWithShopLocations(key: LocationKey, options: string[], value: ShopLocation, shops: ShopProfile[]) {
  const dynamicOptions = shops
    .filter((shop) => locationAncestors[key].every((ancestor) => !value[ancestor] || shop[ancestor] === value[ancestor]))
    .map((shop) => shop[key])
    .filter(Boolean);
  return [...new Set([...options, ...dynamicOptions])];
}

export function LocationFields({
  value,
  onChange,
  idPrefix,
  showBreadcrumb = true,
  shops = [],
}: {
  value: ShopLocation;
  onChange: (location: ShopLocation) => void;
  idPrefix: string;
  showBreadcrumb?: boolean;
  shops?: ShopProfile[];
}) {
  const [customFields, setCustomFields] = useState<Partial<Record<LocationKey, boolean>>>({});
  const config: FieldConfig[] = locationFieldConfig.map((field) => {
    const options = field.key === "division"
      ? divisionNames
      : field.key === "district"
        ? getDistrictOptions(value.division)
        : field.key === "upazila"
          ? getUpazilaOptions(value.division, value.district)
          : field.key === "areaType"
            ? areaTypeOptions
            : field.key === "unionOrPourashava"
              ? value.areaType === "ইউনিয়ন"
                ? getUnionOptions(value.division, value.district, value.upazila)
                : value.areaType === "পৌরসভা"
                  ? getPourashavaOptions(value.upazila)
                  : []
              : field.key === "wardNo"
                ? wardOptions
                : getBazaarOptions(value.areaType, value.unionOrPourashava);
    return { ...field, options };
  });

  function changeField(key: LocationKey, nextValue: string) {
    onChange(updateLocationField(value, key, nextValue));
    setCustomFields({});
  }

  return (
    <div className="space-y-4 sm:col-span-2">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {config.map(({ key, label, allLabel, options, customPlaceholder }) => {
          const availableOptions = optionsWithShopLocations(key, options, value, shops);
          const valueIsPreset = availableOptions.includes(value[key]);
          const useCustom = customFields[key] ?? Boolean(value[key] && !valueIsPreset);
          const id = `${idPrefix}-${key}`;
          return (
            <div key={key} className="space-y-1.5">
              <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
              <select
                id={id}
                value={useCustom ? customOption : value[key]}
                onChange={(event) => {
                  if (event.target.value === customOption) {
                    changeField(key, "");
                    setCustomFields((current) => ({ ...current, [key]: true }));
                  } else {
                    changeField(key, event.target.value);
                  }
                }}
                className={selectClass}
              >
                <option value="">{allLabel}</option>
                {availableOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                {key !== "areaType" && <option value={customOption}>অন্যান্য / নিজে লিখুন</option>}
              </select>
              {useCustom && customPlaceholder && (
                <InputField
                  aria-label={customPlaceholder}
                  value={value[key]}
                  onChange={(event) => onChange(updateLocationField(value, key, event.target.value))}
                  placeholder={customPlaceholder}
                />
              )}
            </div>
          );
        })}
      </div>
      {showBreadcrumb && (
        <p aria-live="polite" className="rounded-xl bg-slate-100 px-3 py-2 text-xs leading-5 text-slate-600">
          অবস্থান: {locationParts(value).reverse().join(" → ") || "বাংলাদেশের সব এলাকা"}
        </p>
      )}
    </div>
  );
}
