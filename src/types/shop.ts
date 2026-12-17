import categoriesData from "@/data/categories.json";

export type ShopCategory = (typeof categoriesData.iconGrid)[number]["name"];
export type ShopListingCategory = Exclude<
  ShopCategory,
  | "বাজার দর"
  | "মেমো এন্ট্রি"
  | "সাম্প্রতিক মেমো"
  | "সব ক্যাটাগরি"
>;
const listingCategories = categoriesData.iconGrid
  .filter((category) => !category.route && !category.isAll)
  .map(({ name }) => name) as ShopListingCategory[];
export const shopListingCategories = listingCategories;
export const shopCategories = [
  categoriesData.iconGrid.find(({ isAll }) => isAll)?.name ?? "সব ক্যাটাগরি",
  ...listingCategories,
] as ShopCategory[];

export type ShopOpenStatus = "খোলা" | "বন্ধ";
export type ShopAreaType = "ইউনিয়ন" | "ইউনিয়ন" | "পৌরসভা" | "";

export interface ShopLocation {
  division: string;
  district: string;
  upazila: string;
  areaType: ShopAreaType;
  unionOrPourashava: string;
  wardNo: string;
  bazaarName: string;
}

export interface ShopProfile extends ShopLocation {
  id: string;
  ownerId: string;
  shopName: string;
  ownerName: string;
  category: ShopListingCategory;
  landmark?: string;
  subcategory?: string;
  rating?: number | null;
  reviewsCount?: number;
  serviceHighlights: string[];
  openStatus: ShopOpenStatus;
  openingHours?: string;
  isVerified?: boolean;
  isFeatured?: boolean;
  images?: string[];
  products?: string[];
  services?: string[];
  tags?: string[];
  description?: string;
  phone: string;
  whatsappNumber: string;
  facebookHandle: string;
  isVerifiedOwner: boolean;
  note: string;
  updatedAt: string;
}

export interface ShopMessage {
  id: string;
  shopId: string;
  senderName: string;
  text: string;
  quickTag: string;
  createdAt: string;
}
