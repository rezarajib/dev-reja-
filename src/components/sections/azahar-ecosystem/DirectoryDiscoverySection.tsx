"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { CategoryIcon } from "@/components/sections/azahar-ecosystem/CategoryIcon";
import { categoryShowcases, directoryCategories, homeSections, quickFeatures } from "@/data/directoryConfig";
import categoriesData from "@/data/categories.json";

function shopHref(category?: string, query?: string) {
  const params = new URLSearchParams();
  if (category && category !== "সব ক্যাটাগরি") params.set("category", category);
  if (query) params.set("query", query);
  const search = params.toString();
  return search ? `/shops?${search}` : "/shops";
}

function categoryHref(category: (typeof directoryCategories)[number]) {
  if (category.slug) return `/categories/${category.slug}`;
  if (category.kind === "anchor") return category.href ?? "/shops";
  if (category.kind === "all") return "/shops";
  if (category.kind === "area") return `${shopHref(undefined, category.query)}#shops-listing-section`;
  return `${shopHref(category.kind === "shop" ? category.label : undefined)}#shops-listing-section`;
}

function showcaseHref(category: string, query: string) {
  return `${shopHref(category, query)}#shops-listing-section`;
}

export function DirectoryDiscoverySection() {
  const pathname = usePathname();
  const router = useRouter();
  const { hero } = categoriesData;

  return (
    <section className="bg-slate-50 py-3 pl-4 pr-11 md:py-4 sm:pl-6 sm:pr-12">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white bg-gradient-to-r from-slate-50 via-white to-emerald-50/50 p-5 text-slate-900 shadow-sm md:p-6 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
                <MapPin size={14} /> {hero.locality}
              </span>
              <h1 className="mt-3 max-w-2xl text-2xl font-bold leading-snug text-slate-900 md:text-3xl">{hero.title}</h1>
              <p className="mt-2 max-w-xl text-sm leading-5 text-slate-600">{hero.description}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/shops" className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-700">
                {hero.primaryAction} <ArrowRight size={16} />
              </Link>
              <Link href="/shops?addShop=1" className="inline-flex h-11 items-center rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700">
                {hero.listingAction}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:col-span-5">
            {quickFeatures.map((feature) => (
              <Link
                key={feature.title}
                href={`${shopHref(feature.category)}#shops-listing-section`}
                className="flex min-h-28 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <span className={`flex size-8 items-center justify-center rounded-xl ${feature.iconBgClass} ${feature.iconColorClass}`}>
                  <CategoryIcon iconKey={feature.iconKey} size={16} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-900">{feature.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{feature.detail}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <section>
          <div className="mb-2 flex items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{homeSections.browseEyebrow}</p><h2 className="mt-1 text-xl font-bold text-slate-900">{homeSections.categoriesTitle}</h2></div>
          <Link href="/shops" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">{homeSections.allCategoriesAction} <ArrowRight size={15} /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-10">
            {directoryCategories.map((category) => (
              <Link
                key={category.id}
                href={categoryHref(category)}
                onClick={(event) => {
                  const href = categoryHref(category);
                  if (pathname !== "/shops" || category.kind === "anchor" || !href.startsWith("/shops")) return;
                  event.preventDefault();
                  router.push(href, { scroll: false });
                  window.requestAnimationFrame(() => {
                    document.getElementById("shops-listing-section")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  });
                }}
                className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${category.iconBgClass} ${category.iconColorClass}`}>
                  <CategoryIcon iconKey={category.iconKey} size={19} />
                </span>
                <span className="text-[11px] font-semibold leading-4 text-slate-800 sm:text-xs">{category.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">আরও নির্দিষ্ট করে খুঁজুন</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">ক্যাটাগরি অনুযায়ী সেবা</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {categoryShowcases.map((group) => (
              <article key={group.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="font-bold text-slate-900">{group.title}</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link href={showcaseHref(item.category, item.query)} className="flex h-full min-h-28 flex-col items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-sky-100 text-emerald-700">
                          <CategoryIcon iconKey={item.iconKey} size={19} />
                        </span>
                        <span className="font-medium leading-5">{item.label}</span>
                        <span className="shrink-0 text-xs font-semibold text-emerald-700">দেখুন <ArrowRight size={14} className="ml-1 inline" /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
