import Link from "next/link";
import { ArrowRight, ChevronRight, Home, Plus } from "lucide-react";
import categoriesData from "@/data/categories.json";
import { CategoryIcon } from "@/components/sections/azahar-ecosystem/CategoryIcon";

type CategoryPageData = (typeof categoriesData.subCategoryPages)[number];

function serviceHref(category: string, title: string) {
  const params = new URLSearchParams({ category, q: title });
  return `/shops?${params}#shops-listing-section`;
}

export function CategoryServicesGrid({ categoryPage }: { categoryPage: CategoryPageData }) {
  const allShopsHref = `/shops?category=${encodeURIComponent(categoryPage.category)}#shops-listing-section`;

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-emerald-700"><Home size={14} /> হোম</Link>
          <ChevronRight size={14} />
          <Link href="/shops" className="hover:text-emerald-700">সব ক্যাটাগরি</Link>
          <ChevronRight size={14} />
          <span className="font-medium text-slate-700">{categoryPage.category}</span>
        </nav>

        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">জনপ্রিয় {categoryPage.category} সার্ভিস</h1>
          <p className="mt-2 text-sm text-slate-600">তোরাপগঞ্জ বাজার ও মোড়ের বিশ্বস্ত {categoryPage.category} সেবা</p>
        </header>

        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-8 md:grid-cols-4">
          {categoryPage.services.map((service) => (
            <Link key={service.title} href={serviceHref(categoryPage.category, service.title)} className="group flex flex-col items-center text-center">
              <span className="flex size-20 items-center justify-center rounded-full border border-sky-100 bg-sky-50 text-emerald-700 transition group-hover:border-sky-200 group-hover:bg-sky-100 group-hover:text-blue-700">
                <CategoryIcon iconKey={service.iconKey} size={30} />
              </span>
              <span className="mt-3 text-sm font-bold text-slate-900 group-hover:text-emerald-700">{service.title}</span>
              <span className="mt-1 text-xs leading-5 text-slate-500">{service.subtitle}</span>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <Link href={allShopsHref} className="inline-flex h-11 items-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700">
            সকল {categoryPage.category} দোকান দেখুন <ArrowRight size={16} />
          </Link>
          <Link href="/shops?addShop=1" className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-800">
            বা আপনার নিজস্ব সার্ভিস/দোকান যোগ করতে চান? <Plus size={15} /> ফ্রি লিস্টিং
          </Link>
        </div>
      </div>
    </main>
  );
}
