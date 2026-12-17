import { allCategoryShops, shopsByCategory } from "@/data/categories";
import { legacyCategories } from "@/data/directoryConfig";
import type { ShopMessage, ShopProfile } from "@/types/shop";

const profileKey = "azahar_shop_profiles_v1";
const messageKey = "azahar_shop_messages_v1";
const deletedKey = "azahar_deleted_shop_ids_v1";
const serverSnapshot = { profiles: allCategoryShops, messages: [] as ShopMessage[], error: "" };
let snapshot = serverSnapshot;
let initialized = false;
let storageAvailable = true;
let deletedShopIds: string[] = [];
const listeners = new Set<() => void>();
const categories = Object.keys(shopsByCategory) as ShopProfile["category"][];
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeCategory(value: unknown): ShopProfile["category"] | null {
  if (typeof value !== "string") return null;
  const category = legacyCategories[value] ?? value;
  return categories.find((item) => item === category) ?? null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseProfiles(value: unknown): ShopProfile[] | null {
  if (!Array.isArray(value)) return null;
  const profiles: ShopProfile[] = [];
  for (const item of value) {
    if (!isRecord(item)) return null;
    const category = normalizeCategory(item.category);
    if (
      typeof item.id !== "string" ||
      typeof item.shopName !== "string" || typeof item.ownerName !== "string" ||
      !category || typeof item.bazaarName !== "string" ||
      !Array.isArray(item.serviceHighlights) ||
      !item.serviceHighlights.every((highlight) => typeof highlight === "string") ||
      (item.openStatus !== "খোলা" && item.openStatus !== "বন্ধ") ||
      typeof item.phone !== "string" || typeof item.whatsappNumber !== "string" ||
      typeof item.note !== "string" || typeof item.updatedAt !== "string" ||
      Number.isNaN(Date.parse(item.updatedAt))
    ) return null;
    const seed = allCategoryShops.find((shop) => shop.id === item.id);
    profiles.push({
      id: item.id,
      ownerId: typeof item.ownerId === "string" ? item.ownerId : seed?.ownerId ?? allCategoryShops[0]?.ownerId ?? "owner-azahar",
      shopName: item.shopName.endsWith(" (Azahar Traders)") && seed ? seed.shopName : item.shopName,
      ownerName: item.ownerName.endsWith(" (Md. Azahar Ali)") && seed ? seed.ownerName : item.ownerName,
      category,
      subcategory: typeof item.subcategory === "string" ? item.subcategory : seed?.subcategory ?? "",
      rating: typeof item.rating === "number" && Number.isFinite(item.rating) ? item.rating : seed?.rating ?? null,
      reviewsCount: typeof item.reviewsCount === "number" && Number.isFinite(item.reviewsCount) ? item.reviewsCount : seed?.reviewsCount ?? 0,
      division: typeof item.division === "string" ? item.division : seed?.division ?? "",
      district: typeof item.district === "string" ? item.district : seed?.district ?? "",
      upazila: typeof item.upazila === "string" ? item.upazila : seed?.upazila ?? "",
      areaType: item.areaType === "ইউনিয়ন" || item.areaType === "ইউনিয়ন" || item.areaType === "পৌরসভা" ? item.areaType : seed?.areaType ?? "",
      unionOrPourashava: typeof item.unionOrPourashava === "string" ? item.unionOrPourashava : seed?.unionOrPourashava ?? "",
      wardNo: typeof item.wardNo === "string" ? item.wardNo : seed?.wardNo ?? "",
      landmark: typeof item.landmark === "string" ? item.landmark : seed?.landmark ?? "",
      bazaarName: typeof item.division === "string" ? item.bazaarName : seed?.bazaarName ?? item.bazaarName,
      serviceHighlights: item.serviceHighlights,
      products: isStringArray(item.products) ? item.products : seed?.products ?? item.serviceHighlights,
      services: isStringArray(item.services) ? item.services : seed?.services ?? [],
      tags: isStringArray(item.tags) ? item.tags : seed?.tags ?? [],
      openStatus: item.openStatus,
      openingHours: typeof item.openingHours === "string" ? item.openingHours : seed?.openingHours ?? "",
      phone: item.phone,
      whatsappNumber: item.whatsappNumber,
      facebookHandle: typeof item.facebookHandle === "string" ? item.facebookHandle : "",
      isVerified: typeof item.isVerified === "boolean" ? item.isVerified : seed?.isVerified ?? item.isVerifiedOwner === true,
      isFeatured: typeof item.isFeatured === "boolean" ? item.isFeatured : seed?.isFeatured ?? false,
      images: isStringArray(item.images) ? item.images : seed?.images ?? [],
      isVerifiedOwner: typeof item.isVerifiedOwner === "boolean" ? item.isVerifiedOwner : item.id === allCategoryShops[0]?.id,
      note: item.note,
      description: typeof item.description === "string" ? item.description : seed?.description ?? item.note,
      updatedAt: item.updatedAt,
    });
  }
  return profiles;
}

function isMessages(value: unknown): value is ShopMessage[] {
  return Array.isArray(value) && value.every((message) =>
    message && typeof message.id === "string" && typeof message.shopId === "string" &&
    typeof message.senderName === "string" && typeof message.text === "string" &&
    typeof message.quickTag === "string" && typeof message.createdAt === "string" &&
    !Number.isNaN(Date.parse(message.createdAt)),
  );
}

function readStorage<T>(key: string, validate: (value: unknown) => value is T, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (raw === null) return fallback;
  const parsed: unknown = JSON.parse(raw);
  if (!validate(parsed)) throw new Error("Stored shop data has an invalid format.");
  return parsed;
}

function readProfiles(): ShopProfile[] {
  const raw = localStorage.getItem(profileKey);
  if (raw === null) return allCategoryShops;
  const profiles = parseProfiles(JSON.parse(raw));
  if (!profiles) throw new Error("Stored shop profiles have an invalid format.");
  const updatedProfiles = profiles.map((profile) => {
    const seed = allCategoryShops.find((shop) => shop.id === profile.id);
    return seed ? {
      ...profile,
      division: profile.division || seed.division,
      district: profile.district || seed.district,
      upazila: profile.upazila || seed.upazila,
      areaType: profile.areaType || seed.areaType,
      unionOrPourashava: profile.unionOrPourashava || seed.unionOrPourashava,
      wardNo: profile.wardNo || seed.wardNo,
      landmark: profile.landmark || seed.landmark,
    } : profile;
  });
  allCategoryShops.forEach((seed) => {
    if (!updatedProfiles.some((profile) => profile.id === seed.id) && !deletedShopIds.includes(seed.id)) {
      updatedProfiles.push(seed);
    }
  });
  if (updatedProfiles.length === 0) {
    deletedShopIds = [];
    return allCategoryShops;
  }
  return updatedProfiles.sort((a, b) =>
    Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
    Number(Boolean(b.isVerified || b.isVerifiedOwner)) - Number(Boolean(a.isVerified || a.isVerifiedOwner)),
  );
}

function initialize() {
  if (initialized) return;
  initialized = true;
  try {
    deletedShopIds = readStorage(deletedKey, (value): value is string[] =>
      Array.isArray(value) && value.every((item) => typeof item === "string"), []);
    snapshot = {
      profiles: readProfiles(),
      messages: readStorage(messageKey, isMessages, []),
      error: "",
    };
  } catch {
    storageAvailable = false;
    snapshot = { ...serverSnapshot, error: "সংরক্ষিত দোকানের তথ্য পড়া যায়নি; ডেমো দোকান দেখানো হচ্ছে।" };
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeToShops(listener: () => void) {
  listeners.add(listener);
  initialize();
  return () => listeners.delete(listener);
}

export function getShopSnapshot() {
  return snapshot;
}

export function getServerShopSnapshot() {
  return serverSnapshot;
}

function save(next: typeof snapshot) {
  snapshot = { ...next, error: storageAvailable ? "" : "এই ব্রাউজারে পরিবর্তন সংরক্ষণ করা যাচ্ছে না।" };
  if (storageAvailable) {
    try {
      localStorage.setItem(profileKey, JSON.stringify(snapshot.profiles));
      localStorage.setItem(messageKey, JSON.stringify(snapshot.messages));
      localStorage.setItem(deletedKey, JSON.stringify(deletedShopIds));
    } catch {
      storageAvailable = false;
      snapshot = { ...snapshot, error: "ব্রাউজার স্টোরেজে জায়গা নেই; এই পরিবর্তন সংরক্ষিত হবে না।" };
    }
  }
  notify();
}

export function saveShop(profile: ShopProfile) {
  deletedShopIds = deletedShopIds.filter((id) => id !== profile.id);
  const others = snapshot.profiles.filter((item) => item.id !== profile.id);
  const profiles = [profile, ...others].sort((a, b) =>
    Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
    Number(Boolean(b.isVerified || b.isVerifiedOwner)) - Number(Boolean(a.isVerified || a.isVerifiedOwner)),
  );
  save({ ...snapshot, profiles });
}

export function deleteShop(shopId: string) {
  deletedShopIds = [...new Set([...deletedShopIds, shopId])];
  save({ ...snapshot, profiles: snapshot.profiles.filter((shop) => shop.id !== shopId) });
}

export function saveShopMessage(message: ShopMessage) {
  save({ ...snapshot, messages: [...snapshot.messages, message] });
}
