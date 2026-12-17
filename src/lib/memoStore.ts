import { initialMemos } from "@/data/initialMemos";
import memoConfig from "@/data/memos-config.json";
import siteConfig from "@/data/site-config.json";
import { commodities } from "@/lib/marketAnalytics";
import type { MemoEntry } from "@/types/memo";

const storageKey = "azahar_ecosystem_memos_v1";
const serverSnapshot = { memos: initialMemos, error: "" };
type StoredMemo = Omit<MemoEntry, "ownerId" | "shopName"> & Partial<Pick<MemoEntry, "ownerId" | "shopName">>;
let snapshot = serverSnapshot;
let initialized = false;
let storageAvailable = true;
const listeners = new Set<() => void>();

function isMemoList(value: unknown): value is StoredMemo[] {
  const units: string[] = memoConfig.units;
  const statuses = memoConfig.paymentChoices.filter((status) => status !== "আংশিক");
  return Array.isArray(value) && value.every((memo) =>
    memo && typeof memo.id === "string" && commodities.includes(memo.commodity) &&
    units.includes(memo.unit) && statuses.includes(memo.paymentStatus) &&
    typeof memo.partyName === "string" && typeof memo.marketHub === "string" &&
    Number.isFinite(memo.quantity) && Number.isFinite(memo.rate) &&
    Number.isFinite(memo.totalAmount) && typeof memo.createdAt === "string" &&
    !Number.isNaN(Date.parse(memo.createdAt)) &&
    (memo.ownerId === undefined || typeof memo.ownerId === "string") &&
    (memo.shopName === undefined || typeof memo.shopName === "string"),
  );
}

function notify() {
  listeners.forEach((listener) => listener());
}

function initialize() {
  if (initialized) return;
  initialized = true;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      try {
        const parsed: unknown = JSON.parse(saved);
        snapshot = isMemoList(parsed)
          ? {
            memos: parsed.map((memo) => ({
              ...memo,
              ownerId: memo.ownerId ?? siteConfig.defaultOwner.id,
              shopName: memo.shopName ?? siteConfig.defaultOwner.shopName,
            })),
            error: "",
          }
          : { memos: initialMemos, error: "সংরক্ষিত মেমোর ফরম্যাট ঠিক নেই; ডেমো ডেটা দেখানো হচ্ছে।" };
      } catch {
        snapshot = { memos: initialMemos, error: "সংরক্ষিত মেমো পড়া যায়নি; ডেমো ডেটা দেখানো হচ্ছে।" };
      }
    }
  } catch {
    storageAvailable = false;
    snapshot = { memos: initialMemos, error: "এই ব্রাউজারে মেমো সংরক্ষণ করা যাচ্ছে না।" };
  }
}

export function subscribeToMemos(listener: () => void) {
  listeners.add(listener);
  initialize();
  listener();
  return () => listeners.delete(listener);
}

export function getMemoSnapshot() {
  return snapshot;
}

export function getServerMemoSnapshot() {
  return serverSnapshot;
}

export function updateMemos(memos: MemoEntry[]) {
  snapshot = {
    memos,
    error: storageAvailable ? "" : "এই ব্রাউজারে মেমো সংরক্ষণ করা যাচ্ছে না।",
  };
  if (storageAvailable) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(memos));
    } catch {
      storageAvailable = false;
      snapshot = { memos, error: "ব্রাউজার স্টোরেজে জায়গা নেই; এই সেশনের পরিবর্তন সংরক্ষিত হবে না।" };
    }
  }
  notify();
}
