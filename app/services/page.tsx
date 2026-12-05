import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ServicesSection from "@/components/ServicesSection";
import CtaSection from "@/components/CtaSection";
import JsonLd from "@/components/JsonLd";
import { getAllServices } from "@/lib/db-helpers";
import {
  buildBreadcrumbJsonLd,
  buildCollectionJsonLd,
  resolveRequestSiteUrl,
  resolveOgImages,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = await resolveRequestSiteUrl();
  const images = resolveOgImages(
    null,
    "CSD Enterprises — Services & Engineering Verticals",
    siteUrl
  );

  return {
    title: "Services & Engineering Verticals",
    description:
      "Explore 18+ specialized industrial automation, PLC/SCADA, explosion-proof CCTV, hydrometrology AWS, OFC networks, and AMC engineering services.",
    alternates: {
      canonical: `${siteUrl}/services`,
    },
    openGraph: {
      title: "Services & Engineering Verticals | CSD Enterprises",
      description:
        "Explore 18+ specialized industrial automation, PLC/SCADA, explosion-proof CCTV, hydrometrology AWS, OFC networks, and AMC engineering services.",
      url: `${siteUrl}/services`,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: "Services & Engineering Verticals | CSD Enterprises",
      description:
        "Turnkey PLC/SCADA, explosion-proof CCTV, hydrometrology AWS, OFC networks, and AMC engineering services.",
      images: images.map((img) => img.url),
    },
  };
}

export default async function ServicesDirectoryPage() {
  const { services, settings, navigation } = await getAllServices();

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services & Verticals", path: "/services" },
  ]);
  const collectionSchema = buildCollectionJsonLd({
    name: "CSD Enterprises Services & Engineering Verticals",
    description:
      "Complete directory of industrial automation, SCADA telemetry, explosion-proof CCTV, AWS hydrometrology, and turnkey AMC services.",
    path: "/services",
  });

  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#050b18] text-slate-900 dark:text-slate-100 transition-colors">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />
      <Navbar settings={settings} navItems={navigation} />

      <div className="flex-1 pt-16 sm:pt-28">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
            <span className="text-slate-800 dark:text-slate-200">Services &amp; Verticals</span>
          </nav>
        </div>

        <ServicesSection
          services={services}
          settings={settings}
          defaultViewMode="grid"
          headingAs="h1"
        />
        <CtaSection />
      </div>

      <FloatingWhatsApp settings={settings} />
      <Footer settings={settings} services={services} navItems={navigation} />
    </main>
  );
}
