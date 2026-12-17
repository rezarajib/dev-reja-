import { allCategoryShops } from "@/data/categories";
import siteConfig from "@/data/site-config.json";
import type { OwnerSnapshot, ShopOwnerProfile } from "@/types/auth";

const storageKey = "azahar_active_owner_v1";
export const defaultOwner: ShopOwnerProfile = siteConfig.defaultOwner;
const demoOwners = allCategoryShops.map(({ ownerId, ownerName, shopName }) =>
  ownerId === defaultOwner.id
    ? defaultOwner
    : { id: ownerId, ownerName, shopName },
);
const serverSnapshot: OwnerSnapshot = {
  owners: demoOwners,
  activeOwnerId: defaultOwner.id,
  error: "",
};
let snapshot = serverSnapshot;
let initialized = false;
let storageAvailable = true;
const listeners = new Set<() => void>();

function isOwner(value: unknown): value is ShopOwnerProfile {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "ownerName" in value && typeof value.ownerName === "string" &&
    "shopName" in value && typeof value.shopName === "string";
}

function initialize() {
  if (initialized) return;
  initialized = true;
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return;
    const parsed: unknown = JSON.parse(saved);
    if (
      typeof parsed !== "object" || parsed === null ||
      !("owners" in parsed) || !Array.isArray(parsed.owners) ||
      !parsed.owners.every(isOwner) ||
      !("activeOwnerId" in parsed) || typeof parsed.activeOwnerId !== "string"
    ) throw new Error("Saved owner session has an invalid format.");

    const owners = [...demoOwners];
    parsed.owners.forEach((owner) => {
      if (!owners.some(({ id }) => id === owner.id)) owners.push(owner);
    });
    snapshot = {
      owners,
      activeOwnerId: owners.some(({ id }) => id === parsed.activeOwnerId)
        ? parsed.activeOwnerId
        : defaultOwner.id,
      error: "",
    };
  } catch {
    storageAvailable = false;
    snapshot = { ...serverSnapshot, error: "দোকান মালিকের সংরক্ষিত তথ্য পড়া যায়নি।" };
  }
}

function save(owners: ShopOwnerProfile[], activeOwnerId: string) {
  snapshot = {
    owners,
    activeOwnerId,
    error: storageAvailable ? "" : "এই ব্রাউজারে মালিকের তথ্য সংরক্ষণ করা যাচ্ছে না।",
  };
  if (storageAvailable) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ owners, activeOwnerId }));
    } catch {
      storageAvailable = false;
      snapshot = { ...snapshot, error: "ব্রাউজার স্টোরেজে মালিকের তথ্য সংরক্ষণ করা যায়নি।" };
    }
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToOwners(listener: () => void) {
  listeners.add(listener);
  initialize();
  return () => listeners.delete(listener);
}

export function getOwnerSnapshot() {
  return snapshot;
}

export function getServerOwnerSnapshot() {
  return serverSnapshot;
}

export function getActiveOwner() {
  return snapshot.owners.find(({ id }) => id === snapshot.activeOwnerId) ?? defaultOwner;
}

export function switchActiveOwner(ownerId: string) {
  if (snapshot.owners.some(({ id }) => id === ownerId)) save(snapshot.owners, ownerId);
}

export function registerShopOwner(ownerName: string, shopName: string) {
  const owner = { id: crypto.randomUUID(), ownerName: ownerName.trim(), shopName: shopName.trim() };
  save([...snapshot.owners, owner], owner.id);
}
