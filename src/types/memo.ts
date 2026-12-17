export type CommodityName =
  | "সরিষা"
  | "ধান"
  | "চাল"
  | "তিল"
  | "ভুট্টা"
  | "মসুর ডাল"
  | "গম"
  | "কালোজিরা"
  | "সরিষার তেল";

export type UnitType = "মণ" | "কেজি" | "বস্তা";
export type PaymentStatus = "নগদ" | "বাকি";

export interface MemoEntry {
  id: string;
  ownerId: string;
  shopName: string;
  commodity: CommodityName;
  quantity: number;
  unit: UnitType;
  rate: number;
  totalAmount: number;
  partyName: string;
  marketHub: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
}
