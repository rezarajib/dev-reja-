import bankingTelecom from "@/data/categories/banking-telecom.json";
import electronics from "@/data/categories/electronics.json";
import fashion from "@/data/categories/fashion.json";
import grocery from "@/data/categories/grocery.json";
import hardware from "@/data/categories/hardware.json";
import serviceWorkshop from "@/data/categories/service-workshop.json";
import studioPrint from "@/data/categories/studio-print.json";
import wedding from "@/data/categories/wedding.json";
import { shopListingCategories, type ShopListingCategory, type ShopProfile } from "@/types/shop";

type CategoryShopRecord = {
  id: string;
  ownerId: string;
  name: string;
  owner: string;
  category: string;
  subcategory: string;
  area: string;
  bazaar: string;
  location: {
    division: string;
    district: string;
    upazila: string;
    areaType: string;
    unionOrPourashava: string;
    landmark: string;
    wardNo: string;
  };
  phone: string;
  whatsapp: string;
  facebookHandle: string;
  rating: number | null;
  reviewsCount: number;
  isVerified: boolean;
  isFeatured: boolean;
  isOpen: boolean;
  openingHours: string;
  products: string[];
  images?: string[];
  services: string[];
  tags: string[];
  serviceHighlights: string[];
  description: string;
  updatedAt: string;
};

const recordsByCategory: Partial<Record<ShopListingCategory, CategoryShopRecord[]>> = {
  "মুদি দোকান": grocery,
  "কাপড় ও ফ্যাশন": fashion,
  "ইলেকট্রনিক্স": electronics,
  "হার্ডওয়্যার ও নির্মাণ": hardware,
  "বিকাশ ও এজেন্ট": bankingTelecom,
  "মিস্ত্রি ও সার্ভিস": serviceWorkshop,
  "বিয়ে ও ইভেন্ট": wedding,
  "স্টুডিও ও প্রিন্ট": studioPrint,
};

function getCategory(value: string): ShopListingCategory {
  const category = shopListingCategories.find((item) => item === value);
  if (!category) throw new Error(`Unknown shop category in category data: ${value}`);
  return category;
}

function getAreaType(value: string): ShopProfile["areaType"] {
  if (value === "ইউনিয়ন" || value === "ইউনিয়ন" || value === "পৌরসভা" || value === "") return value;
  throw new Error(`Unknown area type in category data: ${value}`);
}

function toShopProfile(shop: CategoryShopRecord): ShopProfile {
  return {
    id: shop.id,
    ownerId: shop.ownerId,
    shopName: shop.name,
    ownerName: shop.owner,
    category: getCategory(shop.category),
    subcategory: shop.subcategory,
    division: shop.location.division,
    district: shop.location.district,
    upazila: shop.location.upazila,
    areaType: getAreaType(shop.location.areaType),
    unionOrPourashava: shop.location.unionOrPourashava,
    wardNo: shop.location.wardNo,
    landmark: shop.location.landmark,
    bazaarName: shop.bazaar,
    serviceHighlights: shop.serviceHighlights,
    openStatus: shop.isOpen ? "খোলা" : "বন্ধ",
    openingHours: shop.openingHours,
    isVerified: shop.isVerified,
    isFeatured: shop.isFeatured,
    rating: shop.rating,
    reviewsCount: shop.reviewsCount,
    images: shop.images ?? [],
    products: shop.products,
    services: shop.services,
    tags: shop.tags,
    description: shop.description,
    phone: shop.phone,
    whatsappNumber: shop.whatsapp,
    facebookHandle: shop.facebookHandle,
    isVerifiedOwner: shop.isVerified,
    note: shop.description,
    updatedAt: shop.updatedAt,
  };
}

export const shopsByCategory = Object.fromEntries(
  shopListingCategories.map((category) => [
    category,
    (recordsByCategory[category] ?? []).map(toShopProfile),
  ]),
) as Record<ShopListingCategory, ShopProfile[]>;

export const allCategoryShops = Object.values(shopsByCategory).flat();
