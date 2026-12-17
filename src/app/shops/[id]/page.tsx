import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShopDetailView } from "@/components/sections/azahar-ecosystem/ShopDetailView";

export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <div className="flex-1 pr-10 sm:pr-12"><ShopDetailView shopId={id} /></div>
      <Footer />
    </div>
  );
}
