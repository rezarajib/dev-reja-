"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BarChart3, ClipboardList, History, Plus } from "lucide-react";
import siteConfig from "@/data/site-config.json";
import { NavbarLocationPicker } from "@/components/layout/NavbarLocationPicker";
import { NavbarSearchBox } from "@/components/layout/NavbarSearchBox";

type OpenPanel = "location" | "search" | null;

export function Navbar({
  initialQuery = "",
  initialArea = "all",
}: {
  initialQuery?: string;
  initialArea?: string;
} = {}) {
  const [area, setArea] = useState(initialArea);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const navbarRef = useRef<HTMLDivElement>(null);
  const [brandFirst, ...brandRest] = siteConfig.brand.name.split(" ");

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node) || !navbarRef.current?.contains(event.target)) setOpenPanel(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPanel(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const actions = [
    { href: "/market-rates", Icon: BarChart3, color: "bg-blue-600 hover:bg-blue-700 text-white" },
    { href: "/memo", Icon: ClipboardList, color: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700" },
    { href: "/memos", Icon: History, color: "bg-blue-50 hover:bg-blue-100 text-blue-700" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">
      <div ref={navbarRef} className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <div className="flex w-full min-w-0 items-center justify-between gap-2 lg:w-auto lg:shrink-0">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-lg font-black text-white">A</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-base font-bold sm:text-lg">
                <span className="text-blue-700">{brandFirst}</span>{" "}
                <span className="text-emerald-600">{brandRest.join(" ")}</span>
              </span>
              <span className="mt-0.5 hidden truncate text-[10px] font-medium text-slate-500 sm:block">
                {siteConfig.brand.locality}
              </span>
            </span>
          </Link>
          <NavbarLocationPicker
            value={area}
            onChange={setArea}
            open={openPanel === "location"}
            onOpen={() => setOpenPanel("location")}
            onClose={() => setOpenPanel(null)}
          />
        </div>

        <NavbarSearchBox
          initialQuery={initialQuery}
          area={area}
          open={openPanel === "search"}
          onOpen={() => setOpenPanel("search")}
          onClose={() => setOpenPanel(null)}
          className="order-3 w-full lg:order-none lg:min-w-[220px] lg:flex-1"
        />

        <nav aria-label="দ্রুত লিংক" className="order-4 flex w-full flex-wrap items-center gap-2 lg:order-none lg:w-auto lg:flex-1 lg:justify-end">
          {siteConfig.navigation.map((item, index) => {
            const { Icon, color } = actions[index] ?? actions[2];
            return (
              <Link key={item.href} href={item.href} className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition ${color}`}>
                <Icon size={15} /> {item.label}
              </Link>
            );
          })}
          <Link href="/shops?addShop=1" className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-600 px-3 text-xs font-bold text-white transition hover:bg-emerald-700">
            <Plus size={15} /> ফ্রি লিস্টিং
          </Link>
        </nav>
      </div>
    </header>
  );
}
