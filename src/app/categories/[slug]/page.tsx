import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CategoryServicesGrid } from "@/components/sections/azahar-ecosystem/CategoryServicesGrid";
import categoriesData from "@/data/categories.json";

export function generateStaticParams() {
  return categoriesData.subCategoryPages.map(({ slug }) => ({ slug }));
}

export default async function CategoryServicesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categoryPage = categoriesData.subCategoryPages.find((page) => page.slug === slug);
  if (!categoryPage) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <CategoryServicesGrid categoryPage={categoryPage} />
      <Footer />
    </div>
  );
}
