import categoriesData from "@/data/categories.json";
import type { ShopCategory, ShopLocation } from "@/types/shop";

type IconGridRecord = {
  id: string;
  name: string;
  iconKey: string;
  color: string;
  route?: string;
  slug?: string;
  bazaarFilter?: string;
  isAll?: boolean;
  subcategories?: { label: string; query: string; iconKey: string }[];
};
type AreaRecord = {
  value: string;
  label: string;
  quickLabel: string;
  location: ShopLocation | null;
};
type CategoryStyle = { iconBgClass: string; iconColorClass: string };
const categoryStyles: Record<string, CategoryStyle> = {
  emerald: { iconBgClass: "bg-emerald-50", iconColorClass: "text-emerald-700" },
  amber: { iconBgClass: "bg-amber-50", iconColorClass: "text-amber-700" },
  blue: { iconBgClass: "bg-blue-50", iconColorClass: "text-blue-700" },
  sky: { iconBgClass: "bg-sky-50", iconColorClass: "text-sky-700" },
  orange: { iconBgClass: "bg-orange-50", iconColorClass: "text-orange-700" },
  indigo: { iconBgClass: "bg-indigo-50", iconColorClass: "text-indigo-700" },
  purple: { iconBgClass: "bg-purple-50", iconColorClass: "text-purple-700" },
  cyan: { iconBgClass: "bg-cyan-50", iconColorClass: "text-cyan-700" },
  slate: { iconBgClass: "bg-slate-100", iconColorClass: "text-slate-700" },
  teal: { iconBgClass: "bg-teal-50", iconColorClass: "text-teal-700" },
  lime: { iconBgClass: "bg-lime-50", iconColorClass: "text-lime-700" },
  violet: { iconBgClass: "bg-violet-50", iconColorClass: "text-violet-700" },
};

const iconGrid = categoriesData.iconGrid as IconGridRecord[];
const areas = categoriesData.areas as AreaRecord[];
export const directoryCategories = iconGrid.map((item) => ({
  ...item,
  label: item.name,
  kind: item.route ? "anchor" : item.bazaarFilter ? "area" : item.isAll ? "all" : "shop",
  href: item.route,
  slug: item.slug,
  query: item.bazaarFilter,
  ...(categoryStyles[item.color] ?? categoryStyles.slate),
}));
export const directoryLocations = areas.map(({ value, label }) => ({ value, label }));
export const quickLocations = areas.map(({ value, quickLabel, location }) => ({
  value,
  label: quickLabel,
  location,
}));
export const categoryShowcases = categoriesData.showcaseGroups.map((group) => ({
  ...group,
  items: group.items.map((item) => ({
    ...item,
    category: item.category ?? group.category,
  })),
}));
export const categorySubcategories = Object.fromEntries(
  directoryCategories
    .filter((category) => category.kind === "shop")
    .map((category) => [category.label, category.subcategories ?? []]),
) as Partial<Record<ShopCategory, { label: string; query: string; iconKey: string }[]>>;
export const quickFeatures = categoriesData.heroCards.map((card) => ({
  title: card.title,
  detail: card.subtitle,
  category: card.categoryFilter,
  iconKey: card.iconKey,
  ...((categoryStyles as Record<string, CategoryStyle>)[card.accentColor] ?? categoryStyles.slate),
}));
export const ecosystemOverview = categoriesData.ecosystemOverview;
export const inquiryQuestions = categoriesData.inquiryQuestions;
export const homeSections = categoriesData.homeSections;
export const shopDirectoryUi = categoriesData.shopDirectoryUi;
export const legacyCategories: Record<string, string> = categoriesData.legacyCategories;

export function getDirectoryLocation(area: string): ShopLocation | null {
  return areas.find((item) => item.value === area)?.location ?? null;
}

export function getDirectoryCategory(category: string) {
  return directoryCategories.find((item) => item.label === category || item.id === category);
}
