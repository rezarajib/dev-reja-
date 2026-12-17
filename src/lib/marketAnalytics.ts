import type { CommodityName, MemoEntry, UnitType } from "@/types/memo";
import marketRatesData from "@/data/market-rates.json";

export const commodities = marketRatesData.rates.map(
  ({ commodity }) => commodity as CommodityName,
);
const { kilogramsPerMaund, kilogramsPerSack } = marketRatesData.unitConversions;

export interface TrendPoint {
  id: string;
  timestamp: string;
  rate: number;
}

export interface CommodityAnalytics {
  commodity: CommodityName;
  unit: UnitType | null;
  averageRate: number;
  minRate: number;
  maxRate: number;
  totalVolume: number;
  percentageChange: number;
  memoCount: number;
  trend: TrendPoint[];
}

function ratePerMon(rate: number, unit: UnitType) {
  if (unit === "কেজি") return rate * kilogramsPerMaund;
  if (unit === "বস্তা") return rate * kilogramsPerMaund / kilogramsPerSack;
  return rate;
}

function volumeInMon(quantity: number, unit: UnitType) {
  if (unit === "কেজি") return quantity / kilogramsPerMaund;
  if (unit === "বস্তা") return quantity * kilogramsPerSack / kilogramsPerMaund;
  return quantity;
}

export function getCommodityAnalytics(
  memos: MemoEntry[],
  commodity: CommodityName,
): CommodityAnalytics {
  const all = memos
    .filter((memo) => memo.commodity === commodity)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const rates = all.map(({ rate, unit }) => ratePerMon(rate, unit));
  const firstRate = rates[0] ?? 0;
  const lastRate = rates.at(-1) ?? 0;

  return {
    commodity,
    unit: all.length ? "মণ" : null,
    averageRate: rates.length ? rates.reduce((sum, rate) => sum + rate, 0) / rates.length : 0,
    minRate: rates.length ? Math.min(...rates) : 0,
    maxRate: rates.length ? Math.max(...rates) : 0,
    totalVolume: all.reduce((sum, memo) => sum + volumeInMon(memo.quantity, memo.unit), 0),
    percentageChange: firstRate ? ((lastRate - firstRate) / firstRate) * 100 : 0,
    memoCount: all.length,
    trend: all.map(({ id, createdAt, rate, unit }) => ({ id, timestamp: createdAt, rate: ratePerMon(rate, unit) })),
  };
}

export function formatTaka(amount: number, maximumFractionDigits = 0): string {
  return `৳${new Intl.NumberFormat("bn-BD", { maximumFractionDigits, minimumFractionDigits: maximumFractionDigits }).format(amount)}`;
}
