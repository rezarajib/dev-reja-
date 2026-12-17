"use client";

import { motion } from "framer-motion";
import { ArrowDown, Store } from "lucide-react";
import Link from "next/link";

export function HeroContent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mx-auto flex max-w-4xl flex-col items-center space-y-2 text-center sm:space-y-4 lg:mx-0 lg:items-start lg:text-left"
    >
      <h1 className="max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
        বাজার দর ও লেনদেন, <span className="text-emerald-700">এক প্ল্যাটফর্মে</span>
      </h1>
      <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
        বাংলাদেশের বাজারদর ও লেনদেনের মেমো দেখুন—আর কাছের দোকান ও সেবার সঙ্গে সরাসরি যোগাযোগ করুন।
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
        <Link href="/shops" className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:h-12 sm:px-7 sm:py-0 sm:text-base">
          দোকান খুঁজুন <Store size={17} />
        </Link>
        <Link href="/#memo-entry" className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition duration-200 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:h-12 sm:px-7 sm:py-0 sm:text-base">
          মেমো লিখুন <ArrowDown size={18} />
        </Link>
      </div>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 pt-1 text-xs text-slate-600 sm:gap-x-6 sm:gap-y-2 sm:text-sm lg:justify-start">
        <span>✓ তাৎক্ষণিক মোট হিসাব</span><span>✓ ব্রাউজারে মেমো সংরক্ষণ</span><span>✓ প্রিন্টযোগ্য রসিদ</span>
      </div>
    </motion.div>
  );
}