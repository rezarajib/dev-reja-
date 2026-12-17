import { HeroContent } from "./HeroContent";
import { HeroVisual } from "./HeroVisual";

export function HeroSection() {
  return (
    <section className="w-full bg-slate-50 px-4 pt-20 pb-6 sm:px-6 md:pt-28 md:pb-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <HeroContent />
        <HeroVisual />
      </div>
    </section>
  );
}