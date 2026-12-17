import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DirectoryDiscoverySection } from "@/components/sections/azahar-ecosystem/DirectoryDiscoverySection";
import { ShopDirectorySection } from "@/components/sections/azahar-ecosystem/ShopDirectorySection";

type ShopsSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

async function ShopsPageContent({ searchParams }: { searchParams: ShopsSearchParams }) {
  const params = await searchParams;
  const initialFilters = {
    query: firstValue(params.query),
    area: firstValue(params.area) || "all",
    category: firstValue(params.category),
    subcategory: firstValue(params.subcategory),
    addShop: firstValue(params.addShop) === "1",
  };
  const pageKey = JSON.stringify(initialFilters);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar key={pageKey} initialQuery={initialFilters.query} initialArea={initialFilters.area} />
      <main className="flex-1 pr-10 sm:pr-12">
        <DirectoryDiscoverySection />
        <ShopDirectorySection key={pageKey} initialFilters={initialFilters} />
      </main>
      <Footer />
    </div>
  );
}

export default function ShopsPage({ searchParams }: { searchParams: ShopsSearchParams }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" aria-busy="true"><div className="h-16 border-b border-slate-200 bg-white" /><div className="mx-auto max-w-7xl px-4 py-8"><div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" /><div className="mt-6 h-40 animate-pulse rounded-2xl bg-white" /></div></div>}>
      <ShopsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
