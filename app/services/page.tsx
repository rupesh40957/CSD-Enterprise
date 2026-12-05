import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ServicesSection from "@/components/ServicesSection";
import CtaSection from "@/components/CtaSection";
import { getAllServices } from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Engineering Verticals",
  description:
    "Explore 18+ specialized industrial automation, PLC/SCADA, explosion-proof CCTV, hydrometrology AWS, OFC networks, and AMC engineering services.",
};

export default async function ServicesDirectoryPage() {
  const { services, settings, navigation } = await getAllServices();

  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#050b18] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar settings={settings} navItems={navigation} />

      <div className="flex-1 pt-24 sm:pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 dark:text-slate-200">Services &amp; Verticals</span>
          </nav>
        </div>

        <ServicesSection services={services} settings={settings} defaultViewMode="grid" />
        <CtaSection />
      </div>

      <FloatingWhatsApp settings={settings} />
      <Footer settings={settings} services={services} navItems={navigation} />
    </main>
  );
}
