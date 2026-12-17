import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DirectoryDiscoverySection } from "@/components/sections/azahar-ecosystem/DirectoryDiscoverySection";
import { AzaharEcosystemSection } from "@/components/sections/azahar-ecosystem/AzaharEcosystemSection";

export default function HomePage() {
  return (
    <div className="flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <DirectoryDiscoverySection />
      <AzaharEcosystemSection />
      <Footer />
    </div>
  );
}