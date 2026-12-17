import locationsData from "@/data/bangladesh-locations.json";
import type { ShopAreaType, ShopLocation } from "@/types/shop";

export interface UpazilaLocation {
  name: string;
  unions: string[];
}

export interface DistrictLocation {
  name: string;
  upazilas: UpazilaLocation[];
}

export interface DivisionLocation {
  name: string;
  districts: DistrictLocation[];
}

export interface LocationFieldDefinition {
  key: keyof ShopLocation;
  label: string;
  allLabel: string;
  customPlaceholder: string;
}

const locationData = locationsData as {
  divisions: DivisionLocation[];
  tangailMarkets: Record<string, string[]>;
  wardCount: number;
  emptyLocation: ShopLocation;
  pourashavaOptions: Record<string, string[]>;
  areaTypes: string[];
  fields: LocationFieldDefinition[];
  ancestors: Record<keyof ShopLocation, Array<keyof ShopLocation>>;
  descendants: Record<keyof ShopLocation, Array<keyof ShopLocation>>;
};

export const bangladeshLocations = locationData.divisions;
export const divisionNames = bangladeshLocations.map(({ name }) => name);
export const tangailMarkets = locationData.tangailMarkets;
export const wardOptions = Array.from({ length: locationData.wardCount }, (_, index) =>
  `${new Intl.NumberFormat("bn-BD").format(index + 1)} নং ওয়ার্ড`,
);
export const emptyShopLocation = locationData.emptyLocation;
export const locationFieldConfig = locationData.fields;
export const areaTypeOptions = locationData.areaTypes;
export const pourashavaOptions = locationData.pourashavaOptions;
export const locationAncestors = locationData.ancestors;

export function getDistrictOptions(division: string) {
  const divisions = division
    ? bangladeshLocations.filter((item) => item.name === division)
    : bangladeshLocations;
  return [...new Set(divisions.flatMap((item) => item.districts.map((district) => district.name)))];
}

export function getUpazilaOptions(division: string, district: string) {
  const divisions = division
    ? bangladeshLocations.filter((item) => item.name === division)
    : bangladeshLocations;
  const districts = divisions.flatMap((item) => item.districts)
    .filter((item) => !district || item.name === district);
  return [...new Set(districts.flatMap((item) => item.upazilas.map((upazila) => upazila.name)))];
}

export function getUnionOptions(division: string, district: string, upazila: string) {
  const divisions = division
    ? bangladeshLocations.filter((item) => item.name === division)
    : bangladeshLocations;
  const districts = divisions.flatMap((item) => item.districts)
    .filter((item) => !district || item.name === district);
  const upazilas = districts.flatMap((item) => item.upazilas)
    .filter((item) => !upazila || item.name === upazila);
  return [...new Set(upazilas.flatMap((item) => item.unions))];
}

export function getBazaarOptions(areaType: string, areaName: string) {
  if (areaName) return tangailMarkets[`${areaType}:${areaName}`] ?? [];
  return [...new Set(Object.entries(tangailMarkets)
    .filter(([key]) => !areaType || key.startsWith(`${areaType}:`))
    .flatMap(([, markets]) => markets))];
}

export function locationParts(location: ShopLocation & { landmark?: string }) {
  return [
    location.landmark || location.bazaarName,
    location.wardNo,
    location.unionOrPourashava,
    location.upazila,
    location.district,
    location.division,
  ].filter(Boolean);
}

export function clearLocationBranch(location: ShopLocation, key: keyof ShopLocation): ShopLocation {
  const cleared = { ...location };
  cleared[key] = "";
  locationData.descendants[key].forEach((child) => { cleared[child] = ""; });
  return cleared;
}

export function updateLocationField(location: ShopLocation, key: keyof ShopLocation, value: string) {
  const updated = clearLocationBranch(location, key);
  if (key === "areaType") {
    updated.areaType = areaTypeOptions.includes(value) ? value as ShopAreaType : "";
  } else {
    updated[key] = value;
  }
  return updated;
}

export function getPourashavaOptions(upazila: string) {
  return pourashavaOptions[upazila] ?? [];
}

export function normalizeWard(value: string) {
  const latinDigits = value.replace(/[০-৯]/g, (digit) =>
    String("০১২৩৪৫৬৭৮৯".indexOf(digit)),
  );
  const number = latinDigits.match(/\d+/)?.[0];
  if (number) return String(Number(number));
  return latinDigits
    .toLocaleLowerCase()
    .replace(/ওয়ার্ড|ওয়ার্ড|ward|নং|no\.?/g, "")
    .replace(/[^\p{L}]/gu, "");
}
