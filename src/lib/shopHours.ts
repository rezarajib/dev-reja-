import type { ShopOpenStatus } from "@/types/shop";

type ParsedTime = {
  minutes: number;
  hasContext: boolean;
};

function toLatinDigits(value: string) {
  return value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
}

function parseTimes(hours: string): [ParsedTime, ParsedTime] | null {
  const matches = [...toLatinDigits(hours).matchAll(/(?:^|[^\d])(?:(সকাল|দুপুর|বিকেল|সন্ধ্যা|রাত)\s*)?(\d{1,2})(?::(\d{2}))?\s*(?:টা)?\s*(am|pm)?(?!\d)/gi)];
  if (matches.length < 2) return null;

  const parsed = matches.slice(0, 2).map((match): ParsedTime | null => {
    let hour = Number(match[2]);
    const minute = Number(match[3] ?? 0);
    const context = match[1] ?? "";
    const meridiem = match[4]?.toLowerCase();
    if (hour > 23 || minute > 59) return null;

    if (meridiem) {
      if (hour < 1 || hour > 12) return null;
      hour = hour % 12 + (meridiem === "pm" ? 12 : 0);
    } else if (context === "সকাল") {
      if (hour > 12) return null;
      hour %= 12;
    } else if (context === "দুপুর") {
      if (hour < 1 || hour > 12) return null;
      hour = hour % 12 + 12;
    } else if (context === "বিকেল" || context === "সন্ধ্যা") {
      if (hour < 1 || hour > 12) return null;
      hour = hour % 12 + 12;
    } else if (context === "রাত") {
      if (hour < 1 || hour > 12) return null;
      hour = hour === 12 ? 0 : hour + 12;
    }

    return {
      minutes: hour * 60 + minute,
      hasContext: Boolean(context || meridiem || match[3]),
    };
  });

  if (!parsed[0] || !parsed[1] || !parsed.some((time) => time?.hasContext)) return null;
  return [parsed[0], parsed[1]];
}

function dhakaMinutes(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find(({ type }) => type === "hour")?.value);
  const minute = Number(parts.find(({ type }) => type === "minute")?.value);
  return hour * 60 + minute;
}

export function getShopOpenStatus(
  openingHours: string | undefined,
  fallback: ShopOpenStatus,
  currentTime: Date | null = new Date(),
): ShopOpenStatus {
  if (!openingHours || !currentTime) return fallback;
  const range = parseTimes(openingHours);
  if (!range) return fallback;

  const [opensAt, closesAt] = range.map(({ minutes }) => minutes);
  if (opensAt === closesAt) return fallback;
  const now = dhakaMinutes(currentTime);
  const isOpen = closesAt > opensAt
    ? now >= opensAt && now < closesAt
    : now >= opensAt || now < closesAt;
  return isOpen ? "খোলা" : "বন্ধ";
}
