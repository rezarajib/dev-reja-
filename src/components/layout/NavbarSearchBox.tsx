"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Store, X } from "lucide-react";
import { allCategoryShops } from "@/data/categories";
import categoriesData from "@/data/categories.json";
import siteConfig from "@/data/site-config.json";
import { locationParts } from "@/data/bangladeshLocations";
import { CategoryIcon } from "@/components/sections/azahar-ecosystem/CategoryIcon";
import type { ShopProfile } from "@/types/shop";

type Props = {
  initialQuery: string;
  area: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  className?: string;
};

function normalize(value: string) {
  return value.trim().toLocaleLowerCase();
}

function buildCategoryHref(category: (typeof categoriesData.iconGrid)[number], area: string) {
  if (category.slug) return `/categories/${category.slug}`;
  if (category.route) return category.route;
  const params = new URLSearchParams();
  if (!category.isAll) params.set("category", category.name);
  if (area !== "all") params.set("area", area);
  return params.size ? `/shops?${params}` : "/shops";
}

function buildShopHref(shop: ShopProfile, area: string) {
  const params = new URLSearchParams({ category: shop.category, query: shop.shopName });
  if (area !== "all") params.set("area", area);
  return `/shops?${params}`;
}

export function NavbarSearchBox({ initialQuery, area, open, onOpen, onClose, className = "" }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const term = normalize(query);
  const categories = useMemo(() => categoriesData.iconGrid
    .filter((category) => !category.isAll && (!term || normalize(category.name).includes(term)))
    .slice(0, 5), [term]);
  const shops = useMemo(() => allCategoryShops
    .filter((shop) => {
      if (!term) return Boolean(shop.isFeatured);
      const searchable = [
        shop.shopName, shop.ownerName, shop.category, shop.subcategory ?? "",
        shop.bazaarName, ...locationParts(shop), ...shop.products ?? [], ...shop.services ?? [],
      ].join(" ");
      return normalize(searchable).includes(term);
    })
    .slice(0, 4), [term]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("query", query.trim());
    if (area !== "all") params.set("area", area);
    onClose();
    router.push(params.size ? `/shops?${params}` : "/shops");
  }

  function selectSuggestion(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <div className={`relative ${className}`}>
      <form onSubmit={submitSearch} role="search" className="flex h-10 min-w-0 items-center rounded-full border border-slate-300 bg-white shadow-sm transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100">
        <Search size={17} className="ml-3 shrink-0 text-slate-400" />
        <input
          value={query}
          onFocus={onOpen}
          onChange={(event) => {
            setQuery(event.target.value);
            onOpen();
          }}
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          placeholder={siteConfig.brand.searchPlaceholder}
          aria-label="দোকান, পণ্য, ক্যাটাগরি বা মোড় খুঁজুন"
          aria-expanded={open}
          aria-controls="navbar-search-suggestions"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="খোঁজ মুছুন" className="flex size-8 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
            <X size={16} />
          </button>
        )}
        <button type="submit" aria-label="খুঁজুন" className="mr-1 inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 sm:px-3">
          <Search size={15} /><span className="hidden sm:inline">খুঁজুন</span>
        </button>
      </form>

      {open && (
        <div id="navbar-search-suggestions" role="listbox" aria-label="খোঁজার সাজেশন" className="absolute left-0 top-full z-[60] mt-2 max-h-[70vh] w-full min-w-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          {categories.length > 0 && (
            <div>
              <p className="px-3 py-2 text-xs font-semibold text-slate-500">ক্যাটাগরি</p>
              {categories.map((category) => (
                <button key={category.id} type="button" role="option" aria-selected="false" onClick={() => selectSuggestion(buildCategoryHref(category, area))} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-emerald-50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <CategoryIcon iconKey={category.iconKey} size={18} />
                  </span>
                  <span className="text-sm font-semibold text-slate-800">{category.name}</span>
                </button>
              ))}
            </div>
          )}
          {shops.length > 0 && (
            <div className={categories.length ? "mt-2 border-t border-slate-100 pt-1" : ""}>
              <p className="px-3 py-2 text-xs font-semibold text-slate-500">দোকান ও সেবা</p>
              {shops.map((shop) => (
                <button key={shop.id} type="button" role="option" aria-selected="false" onClick={() => selectSuggestion(buildShopHref(shop, area))} className="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-blue-50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Store size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">{shop.shopName}</span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">{shop.category}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{locationParts(shop).join(" · ")}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
          {!categories.length && !shops.length && (
            <p className="px-3 py-4 text-sm text-slate-500">কোনো মিল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</p>
          )}
        </div>
      )}
    </div>
  );
}
