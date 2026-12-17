import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FloatingDirectoryTabs } from "@/components/layout/FloatingDirectoryTabs";
import siteConfig from "@/data/site-config.json";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: siteConfig.brand.name,
  description: siteConfig.brand.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
        <FloatingDirectoryTabs />
      </body>
    </html>
  );
}
