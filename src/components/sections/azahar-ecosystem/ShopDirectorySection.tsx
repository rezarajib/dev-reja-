"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Plus, Store } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { emptyShopLocation, locationParts, normalizeWard } from "@/data/bangladeshLocations";
import { categorySubcategories, getDirectoryLocation, legacyCategories, shopDirectoryUi } from "@/data/directoryConfig";
import { LocationFields } from "@/components/sections/azahar-ecosystem/LocationFields";
import { ShopChatModal } from "@/components/sections/azahar-ecosystem/ShopChatModal";
import { ShopDetailsModal } from "@/components/sections/azahar-ecosystem/ShopDetailsModal";
import { ShopDirectoryEmptyState } from "@/components/sections/azahar-ecosystem/ShopDirectoryEmptyState";
import { ShopDirectoryQuickLocations } from "@/components/sections/azahar-ecosystem/ShopDirectoryQuickLocations";
import { ShopDirectorySidebar } from "@/components/sections/azahar-ecosystem/ShopDirectorySidebar";
import { ShopProfileCard } from "@/components/sections/azahar-ecosystem/ShopProfileCard";
import { ShopProfileFormModal } from "@/components/sections/azahar-ecosystem/ShopProfileFormModal";
import { defaultOwner, getOwnerSnapshot, getServerOwnerSnapshot, subscribeToOwners } from "@/lib/ownerStore";
import { getShopOpenStatus } from "@/lib/shopHours";
import { deleteShop, getServerShopSnapshot, getShopSnapshot, saveShop, saveShopMessage, subscribeToShops } from "@/lib/shopStore";
import { shopCategories, type ShopCategory, type ShopLocation, type ShopProfile } from "@/types/shop";

function isShopCategory(value: string): value is ShopCategory {
  const normalized = legacyCategories[value] ?? value;
  return (shopCategories as readonly string[]).includes(normalized);
}

function normalizeText(value: string) {
  return value.toLocaleLowerCase().replace(/ঔষধ/g, "ওষুধ").replace(/\s+/g, " ").trim();
}

const searchConnectors = new Set(["ও", "এন্ড", "এবং", "and", "or"]);

function getSearchTerms(value: string) {
  return normalizeText(value)
    .split(/[\s,،&-]+/)
    .filter((term) => term && !searchConnectors.has(term));
}

function getShopSearchableText(shop: ShopProfile) {
  return normalizeText([
    shop.shopName,
    shop.category,
    shop.subcategory ?? "",
    shop.description ?? shop.note,
    ...shop.tags ?? [],
    shop.ownerName,
    shop.bazaarName,
    ...shop.products ?? [],
    ...shop.services ?? [],
    ...shop.serviceHighlights,
    ...locationParts(shop),
  ].join(" "));
}

export function ShopDirectorySection({
  initialFilters = {},
}: {
  initialFilters?: { query?: string; area?: string; category?: string; subcategory?: string; addShop?: boolean };
}) {
  const router = useRouter();
  const snapshot = useSyncExternalStore(subscribeToShops, getShopSnapshot, getServerShopSnapshot);
  const ownerSession = useSyncExternalStore(subscribeToOwners, getOwnerSnapshot, getServerOwnerSnapshot);
  const activeOwner = ownerSession.owners.find(({ id }) => id === ownerSession.activeOwnerId) ?? defaultOwner;
  const [query, setQuery] = useState(initialFilters.query ?? "");
  const [category, setCategory] = useState<ShopCategory>(() => {
    const requestedCategory = initialFilters.category
      ? legacyCategories[initialFilters.category] ?? initialFilters.category
      : "সব ক্যাটাগরি";
    return isShopCategory(requestedCategory) ? requestedCategory : "সব ক্যাটাগরি";
  });
  const [subcategory, setSubcategory] = useState(initialFilters.subcategory ?? "");
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [isQuickLocationSelected, setIsQuickLocationSelected] = useState(
    Boolean(initialFilters.area && getDirectoryLocation(initialFilters.area)),
  );
  const [selectedArea, setSelectedArea] = useState(initialFilters.area ?? "all");
  const [locationFilter, setLocationFilter] = useState<ShopLocation>(
    () => getDirectoryLocation(initialFilters.area ?? "") ?? emptyShopLocation,
  );
  const [newShopLocation, setNewShopLocation] = useState<ShopLocation>(emptyShopLocation);
  const [profileFormOpen, setProfileFormOpen] = useState(initialFilters.addShop ?? false);
  const [editingShop, setEditingShop] = useState<ShopProfile | null>(null);
  const [chatShop, setChatShop] = useState<ShopProfile | null>(null);
  const [detailsShop, setDetailsShop] = useState<ShopProfile | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);

  useEffect(() => {
    const refreshTime = () => setCurrentTime(new Date());
    const initialTimer = window.setTimeout(refreshTime, 0);
    const timer = window.setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!initialFilters.category) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("shops-listing-section")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [initialFilters.category]);

  const { visibleShops, queryFallback } = useMemo(() => {
    const searchTerms = getSearchTerms(query);
    const subcategoryTerms = normalizeText(subcategory).split(/[\s,،-]+/).filter(Boolean);
    const scopedShops = snapshot.profiles.filter((shop) => {
      if (category !== "সব ক্যাটাগরি" && shop.category !== category) return false;
      if (openOnly && getShopOpenStatus(shop.openingHours, shop.openStatus, currentTime) !== "খোলা") return false;
      if (verifiedOnly && !(shop.isVerified ?? shop.isVerifiedOwner)) return false;
      if (featuredOnly && !shop.isFeatured) return false;
      const locationMatches = (Object.keys(locationFilter) as Array<keyof ShopLocation>).every((key) => {
        if (!locationFilter[key]) return true;
        if (key === "wardNo") return normalizeWard(shop.wardNo) === normalizeWard(locationFilter.wardNo);
        if (key === "bazaarName") {
          const targetBazaar = normalizeText(locationFilter.bazaarName);
          return normalizeText(shop.bazaarName).includes(targetBazaar) ||
            normalizeText(shop.landmark ?? "").includes(targetBazaar);
        }
        return shop[key] === locationFilter[key];
      });
      if (!locationMatches) return false;
      const searchable = getShopSearchableText(shop);
      return !subcategoryTerms.length || subcategoryTerms.some((term) => searchable.includes(term));
    });
    const matchingShops = scopedShops.filter((shop) => {
      const searchable = getShopSearchableText(shop);
      return !searchTerms.length || searchTerms.some((term) => searchable.includes(term));
    });
    const queryFallback = category !== "সব ক্যাটাগরি" &&
      searchTerms.length > 0 &&
      matchingShops.length === 0 &&
      scopedShops.length > 0;
    const shops = (queryFallback ? scopedShops : matchingShops).sort((a, b) =>
      Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
      Number(Boolean(b.isVerified || b.isVerifiedOwner)) - Number(Boolean(a.isVerified || a.isVerifiedOwner)),
    );
    return { visibleShops: shops, queryFallback };
  }, [snapshot.profiles, category, query, subcategory, locationFilter, openOnly, verifiedOnly, featuredOnly, currentTime]);

  const subcategoryOptions = category === "সব ক্যাটাগরি" ? [] : categorySubcategories[category] ?? [];
  const chatMessages = snapshot.messages.filter((message) => message.shopId === chatShop?.id);
  const hasActiveFilters = category !== "সব ক্যাটাগরি" || Boolean(query.trim() || subcategory) ||
    openOnly || verifiedOnly || featuredOnly || Object.values(locationFilter).some(Boolean);

  function resetFilters() {
    setLocationFilter(emptyShopLocation);
    setQuery("");
    setCategory("সব ক্যাটাগরি");
    setSubcategory("");
    setIsQuickLocationSelected(false);
    setSelectedArea("all");
    setOpenOnly(false);
    setVerifiedOnly(false);
    setFeaturedOnly(false);
    setIsAdvancedOpen(false);
    router.replace("/shops");
  }

  function resetStatusFilters() {
    setOpenOnly(false);
    setVerifiedOnly(false);
    setFeaturedOnly(false);
  }

  function selectCategory(nextCategory: ShopCategory) {
    setCategory(nextCategory);
    setSubcategory("");
    if (!isQuickLocationSelected) {
      setLocationFilter(emptyShopLocation);
      setSelectedArea("all");
    }
  }

  function selectQuickLocation(location: ShopLocation | null, value: string) {
    setLocationFilter(location ?? emptyShopLocation);
    setIsQuickLocationSelected(Boolean(location));
    setSelectedArea(value);
    setQuery("");
    setSubcategory("");
    setCategory("সব ক্যাটাগরি");
  }

  function showRemainingAreaShops() {
    setLocationFilter({
      ...emptyShopLocation,
      division: locationFilter.division,
      district: locationFilter.district,
      upazila: locationFilter.upazila,
      areaType: locationFilter.areaType,
      unionOrPourashava: locationFilter.unionOrPourashava,
    });
    setIsQuickLocationSelected(false);
    setSelectedArea("custom");
    setQuery("");
    setSubcategory("");
    setCategory("সব ক্যাটাগরি");
    resetStatusFilters();
  }

  function openNewProfile(location = emptyShopLocation) {
    setEditingShop(null);
    setNewShopLocation(location);
    setProfileFormOpen(true);
  }

  function openEditProfile(shop: ShopProfile) {
    setEditingShop(shop);
    setProfileFormOpen(true);
  }

  function removeShop(shop: ShopProfile) {
    if (window.confirm(`"${shop.shopName}" দোকানটি মুছবেন?`)) deleteShop(shop.id);
  }

  function saveCallbackRequest(name: string, phone: string, target: ShopProfile) {
    saveShopMessage({
      id: crypto.randomUUID(),
      shopId: target.id,
      senderName: name,
      text: `কলব্যাক অনুরোধ। যোগাযোগ নম্বর: ${phone}`,
      quickTag: "কলব্যাক অনুরোধ",
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <section id="shops-listing-section" className="scroll-mt-20 bg-slate-50 px-4 py-2 sm:px-6">
      <span id="shops" className="scroll-mt-20" />
      <div className="mx-auto max-w-7xl space-y-2">
        <motion.header initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1 text-xs text-slate-500">
              {shopDirectoryUi.breadcrumb.map((item, index) => (
                <span key={item} className="inline-flex items-center gap-1">
                  {index === 0
                    ? <Link href="/" className="hover:text-emerald-700">{item}</Link>
                    : <span className={index === shopDirectoryUi.breadcrumb.length - 1 ? "font-medium text-slate-700" : ""}>{item}</span>}
                  {index < shopDirectoryUi.breadcrumb.length - 1 && <ChevronRight size={13} />}
                </span>
              ))}
            </nav>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900"><Store className="text-emerald-700" size={21} />{shopDirectoryUi.pageTitle}</h1>
          </div>
          <Button onClick={() => openNewProfile()} className="bg-emerald-600 text-white hover:bg-emerald-700"><Plus size={16} /> {shopDirectoryUi.addShopAction}</Button>
        </motion.header>

        {snapshot.error && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{snapshot.error}</p>}

        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm sm:p-3">
          <div className="flex flex-nowrap gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
            {shopCategories.map((item) => (
              <button key={item} type="button" onClick={() => selectCategory(item)} aria-pressed={category === item} className={cn("shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition", category === item ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50")}>
                {item}
              </button>
            ))}
          </div>

          {subcategoryOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2">
              <span className="mr-1 text-xs font-medium text-slate-500">{shopDirectoryUi.subcategoryLabel}</span>
              <button type="button" onClick={() => setSubcategory("")} aria-pressed={!subcategory} className={cn("rounded-full px-3 py-1.5 text-xs font-medium", !subcategory ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>সবগুলো</button>
              {subcategoryOptions.map((item) => (
                <button key={item.label} type="button" onClick={() => setSubcategory(item.query)} aria-pressed={subcategory === item.query} className={cn("rounded-full px-3 py-1.5 text-xs font-medium", subcategory === item.query ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>{item.label}</button>
              ))}
            </div>
          )}

          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto border-t border-slate-100 pt-2 pb-1 whitespace-nowrap">
            {shopDirectoryUi.statusFilters.map(({ id, label }) => {
              const isSelected = id === "all" ? !openOnly && !verifiedOnly && !featuredOnly
                : id === "open" ? openOnly : id === "verified" ? verifiedOnly : featuredOnly;
              const onClick = id === "all" ? resetStatusFilters
                : id === "open" ? () => setOpenOnly((value) => !value)
                  : id === "verified" ? () => setVerifiedOnly((value) => !value)
                    : () => setFeaturedOnly((value) => !value);
              return <button key={id} type="button" onClick={onClick} aria-pressed={isSelected} className={cn("shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium", isSelected ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50")}>{label}</button>;
            })}
            <ShopDirectoryQuickLocations
              value={selectedArea}
              onSelect={selectQuickLocation}
              onAdvanced={() => setIsAdvancedOpen((open) => !open)}
            />
            {hasActiveFilters && (
              <button type="button" onClick={resetFilters} className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
                {shopDirectoryUi.resetFilters}
              </button>
            )}
          </div>
          <div id="shop-location-filters" hidden={!isAdvancedOpen}>
            <LocationFields idPrefix="shop-filter-location" value={locationFilter} onChange={(location) => {
              setLocationFilter(location);
              setIsQuickLocationSelected(false);
              setSelectedArea(Object.values(location).some(Boolean) ? "custom" : "all");
            }} shops={snapshot.profiles} />
          </div>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <main className="min-w-0 space-y-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              {category !== "সব ক্যাটাগরি" && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900" aria-live="polite">
                  <p className="font-medium">সক্রিয় ক্যাটাগরি: <span className="font-bold">{category}</span></p>
                  <button type="button" onClick={resetFilters} className="font-semibold text-emerald-700 underline-offset-2 hover:underline">সব দোকান দেখুন</button>
                </div>
              )}
              <p aria-live="polite" className="text-xs text-slate-600">
                {shopDirectoryUi.resultPrefix} <span className="font-bold text-slate-900">{visibleShops.length.toLocaleString("bn-BD")}</span>{shopDirectoryUi.resultSuffix}
              </p>
            </div>
            {queryFallback && (
              <p role="status" className="mb-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs leading-5 text-blue-800">
                “{query}”-এর জন্য হুবহু তালিকা না পেয়ে {category}-এর সব দোকান দেখানো হচ্ছে।
              </p>
            )}
            {visibleShops.length ? (
              <motion.div layout className="space-y-2">
                {visibleShops.map((shop) => (
                  <motion.div key={shop.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <ShopProfileCard shop={shop} currentTime={currentTime} canManage={shop.ownerId === activeOwner.id} onEdit={() => openEditProfile(shop)} onDelete={() => removeShop(shop)} onViewDetails={() => setDetailsShop(shop)} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <ShopDirectoryEmptyState canShowAreaShops={Boolean(locationFilter.unionOrPourashava || locationFilter.upazila)} onReset={resetFilters} onShowAreaShops={showRemainingAreaShops} onAddShop={() => openNewProfile(locationFilter)} />
            )}
          </main>
          <div className="w-full min-w-0 lg:w-80 lg:shrink-0">
            <ShopDirectorySidebar
              shops={snapshot.profiles}
              currentTime={currentTime}
              onViewShop={setDetailsShop}
              onSubmitLead={saveCallbackRequest}
            />
          </div>
        </div>
      </div>

      <ShopProfileFormModal open={profileFormOpen} shop={editingShop} owner={activeOwner} shops={snapshot.profiles} initialLocation={newShopLocation} onClose={() => setProfileFormOpen(false)} onSave={saveShop} />
      <ShopChatModal shop={chatShop} messages={chatMessages} onClose={() => setChatShop(null)} onSend={saveShopMessage} />
      <ShopDetailsModal
        shop={detailsShop}
        currentTime={currentTime}
        onClose={() => setDetailsShop(null)}
        onInquiry={() => {
          setChatShop(detailsShop);
          setDetailsShop(null);
        }}
      />
    </section>
  );
}
