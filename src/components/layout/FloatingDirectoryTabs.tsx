import Link from "next/link";
import { Megaphone, Plus } from "lucide-react";
import siteConfig from "@/data/site-config.json";

export function FloatingDirectoryTabs() {
  return (
    <aside aria-label="দোকান প্রচার ও তালিকাভুক্তি" className="fixed right-0 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-2 max-sm:top-auto max-sm:bottom-20 max-sm:translate-y-0">
      {siteConfig.floatingTabs.map((tab) => {
        const Icon = tab.iconKey === "plus" ? Plus : Megaphone;
        const color = tab.iconKey === "plus" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700";
        return (
          <Link key={tab.href} href={tab.href} className={`flex w-12 flex-col items-center gap-2 rounded-l-xl px-2 py-3 text-xs font-bold text-white shadow-lg transition ${color}`}>
            <Icon size={16} /> <span className="[writing-mode:vertical-rl]">{tab.label}</span>
          </Link>
        );
      })}
    </aside>
  );
}
