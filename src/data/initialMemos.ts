import memoRecords from "@/data/memos.json";
import type { CommodityName, MemoEntry, PaymentStatus, UnitType } from "@/types/memo";

export const initialMemos: MemoEntry[] = memoRecords.map((memo) => ({
  ...memo,
  commodity: memo.commodity as CommodityName,
  unit: memo.unit as UnitType,
  paymentStatus: memo.paymentStatus as PaymentStatus,
}));
