import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import JsonLd from "@/components/JsonLd";
import { getServiceDetails } from "@/lib/db-helpers";
import {
  buildBreadcrumbJsonLd,
  buildServiceJsonLd,
  resolveRequestSiteUrl,
  resolveOgImages,
} from "@/lib/seo";
import {
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  Building2,
  ShieldCheck,
  Cpu,
  Layers,
  Radio,
  ChevronRight,
  MessageSquare,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { service, settings } = await getServiceDetails(slug);

  if (!service) {
    return {
      title: "Service Not Found | CSD Enterprises",
    };
  }

  const siteUrl = await resolveRequestSiteUrl();
  const companyName = settings?.companyName || "CSD Enterprises";
  const title = service.seoTitle || `${service.title} | ${companyName}`;
  const description =
    service.seoDescription ||
    service.shortDescription ||
    `${service.title} turnkey engineering solutions by ${companyName}.`;
  const images = resolveOgImages(service.image, title, siteUrl);

  return {
    title,
    description,
    keywords: [
      service.title,
      service.tagline,
      ...(service.targetIndustries || []),
      companyName,
    ].filter(Boolean) as string[],
    alternates: {
      canonical: `${siteUrl}/services/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/services/${slug}`,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((img) => img.url),
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const { service, settings, navigation, allServices, relatedServices } = await getServiceDetails(slug);

  if (!service) {
    notFound();
  }

  const serviceSchema = buildServiceJsonLd(service, settings);
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Solutions & Verticals", path: "/services" },
    { name: service.title, path: `/services/${slug}` },
  ]);

  const rawWa = settings?.whatsapp || settings?.phone || "918355976842";
  const waDigits = rawWa.replace(/\D/g, "");
  const whatsappPhone = waDigits.length === 10 ? `91${waDigits}` : waDigits;
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    `Hello CSD Enterprises, I would like to inquire about your specialized solution: ${service.title}.`
  )}`;

  return (
    <main className="detail-shell relative min-h-screen flex flex-col bg-slate-50 dark:bg-[#050b18] text-slate-900 dark:text-slate-100 transition-colors overflow-hidden">
      <JsonLd data={serviceSchema} />
      <JsonLd data={breadcrumbSchema} />
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient-orb ambient-orb-red" />
        <div className="ambient-orb ambient-orb-cyan" />
      </div>

      <div className="relative z-10">
        <Navbar settings={settings} navItems={navigation} />

        <article className="flex-1 pt-18 sm:pt-32 pb-12 sm:pb-24">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-4 sm:mb-8 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 overflow-x-auto no-scrollbar whitespace-nowrap">
            <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
            <Link href="/services" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
              Solutions &amp; Verticals
            </Link>
            <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
            <span className="text-slate-800 dark:text-slate-200 truncate max-w-[180px] sm:max-w-none">
              {service.title}
            </span>
          </nav>

          {/* Hero Header */}
          <div className="space-y-2.5 sm:space-y-4 mb-6 sm:mb-10 animate-fade-in-up">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wide uppercase bg-red-600/10 text-red-600 dark:bg-red-500/10 dark:text-red-400 border border-red-500/20">
                <Sparkles className="w-3 h-3 text-red-500" />
                <span>Engineering Vertical {service.number}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Turnkey Commissioned
              </span>
            </div>

            <h1 className="text-xl sm:text-5xl lg:text-6xl font-black text-navy-950 dark:text-white tracking-tight leading-[1.18] sm:leading-[1.15]">
              {service.title}
            </h1>

            <p className="text-sm sm:text-xl font-semibold text-red-600 dark:text-red-400">
              {service.tagline}
            </p>
          </div>

          {/* Main Hero Showcase Banner */}
          <div className="detail-hero relative h-48 sm:h-[420px] lg:h-[480px] w-full rounded-2xl sm:rounded-[28px] overflow-hidden mb-6 sm:mb-14 border border-slate-200 dark:border-slate-800 group shadow-[0_30px_80px_-25px_rgba(239,68,68,0.3)]">
            <Image
              src={service.image || "/images/automation-hero.jpg"}
              alt={service.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050b18]/95 via-[#050b18]/45 to-transparent" />

            {/* Bottom Overlay Telemetry Badges */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-wrap items-center justify-between gap-4 text-white">
              <div className="space-y-1">
                <div className="text-[10px] sm:text-xs uppercase tracking-widest text-slate-300 font-semibold">
                  Industrial Systems Architecture
                </div>
                <div className="text-xs sm:text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0" />
                  <span>Mission-Critical Industrial Standard</span>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-emerald-900/40"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Inquiry</span>
                </a>
                <Link
                  href={`/?solution=${encodeURIComponent(service.title)}#contact`}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-red-900/40"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Request RFQ</span>
                </Link>
              </div>
            </div>
          </div>

          {/* 2-Column Core Architecture Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 mb-10 sm:mb-16">
            {/* Left Column: Scope, Capabilities, Standards */}
            <div className="lg:col-span-8 space-y-5 sm:space-y-10">
              {/* Executive Overview */}
              <div className="glass-panel-elevated rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-slate-200/90 dark:border-navy-800">
                <h2 className="text-base sm:text-2xl font-black text-navy-950 dark:text-white mb-2.5 sm:mb-4 flex items-center gap-2">
                  <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400 shrink-0" />
                  <span>Operational Overview &amp; Technical Scope</span>
                </h2>
                <div className="rich-text max-w-none text-slate-600 dark:text-slate-300 text-[13px] sm:text-base leading-relaxed space-y-3 sm:space-y-4">
                  <p>{service.description || service.shortDescription}</p>
                  <p>
                    From initial front-end engineering design (FEED) through on-site deployment, loop testing,
                    and final statutory handover, CSD Enterprises delivers complete turnkey execution with
                    guaranteed zero-downtime integration into existing SCADA, PLC, and DCS plant topologies.
                  </p>
                </div>
              </div>

              {/* Engineering Capabilities Grid */}
              {service.capabilities && service.capabilities.length > 0 && (
                <div className="glass-panel-elevated rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-slate-200/90 dark:border-navy-800">
                  <div className="flex items-center justify-between mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-slate-200 dark:border-navy-800 gap-2">
                    <h2 className="text-base sm:text-2xl font-black text-navy-950 dark:text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400 shrink-0" />
                      <span>Technical Capabilities &amp; Deliverables</span>
                    </h2>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">
                      {service.capabilities.length} Modules
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                    {service.capabilities.map((cap, idx) => (
                      <div
                        key={idx}
                        className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/70 dark:bg-navy-900/60 border border-slate-200/80 dark:border-navy-800 flex items-start gap-2.5 sm:gap-3.5 card-hover shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                          {cap}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Applicable Sectors & Environments */}
              {service.targetIndustries && service.targetIndustries.length > 0 && (
                <div className="glass-panel-elevated rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-slate-200/90 dark:border-navy-800">
                  <h2 className="text-base sm:text-2xl font-black text-navy-950 dark:text-white mb-4 sm:mb-6 flex items-center gap-2">
                    <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400 shrink-0" />
                    <span>Applicable Industrial Sectors &amp; Environments</span>
                  </h2>
                  <div className="flex flex-wrap gap-2.5">
                    {service.targetIndustries.map((ind, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-navy-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-navy-700 shadow-sm"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Compliance & Safety Standards */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-navy-950 to-slate-900 text-white border border-red-500/20 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs uppercase font-bold tracking-widest text-red-400">
                      Industrial Compliance
                    </span>
                    <h3 className="text-lg font-bold">Standard Operating Specifications</h3>
                    <p className="text-xs text-slate-400 max-w-lg">
                      Certified compliant with IEC 61131-3, ATEX / IECEx Zone 1 &amp; 2, ISRO INSAT Satcom Protocols, and ISO 9001:2015 Quality Management Standards.
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-bold">
                      SIL-2 / SIL-3 Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Sidebar for Quick RFQ & Specs */}
            <div className="lg:col-span-4 space-y-6">
              <div className="sticky top-24 space-y-6">
                {/* Specifications Card */}
                <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-navy-800 shadow-xl">
                  <h3 className="text-lg font-black text-navy-950 dark:text-white mb-4 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <span>Vertical At A Glance</span>
                  </h3>

                  <div className="space-y-3.5 text-xs">
                    <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-navy-800">
                      <span className="text-slate-500 dark:text-slate-400">System Availability</span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">99.98% High-Reliability</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-navy-800">
                      <span className="text-slate-500 dark:text-slate-400">Commissioning Model</span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">Turnkey EPC / Integration</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-navy-800">
                      <span className="text-slate-500 dark:text-slate-400">Engineering Handover</span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">FAT / SAT / As-Built CAD</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-navy-800">
                      <span className="text-slate-500 dark:text-slate-400">Field Support SLA</span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">24/7 Pan-India Dispatch</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-200 dark:border-navy-800 space-y-3">
                    <Link
                      href={`/?solution=${encodeURIComponent(service.title)}#contact`}
                      className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-600/25 flex items-center justify-center gap-2 transition-all btn-press"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Request Proposal &amp; RFQ</span>
                    </Link>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 border border-emerald-500/30 flex items-center justify-center gap-2 transition-all btn-press"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-500" />
                      <span>Direct WhatsApp Support</span>
                    </a>
                  </div>
                </div>

                {/* Direct Engineering Hotline */}
                <div className="p-6 rounded-2xl bg-slate-100 dark:bg-navy-900/80 border border-slate-200 dark:border-navy-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
                  <div className="font-bold text-navy-950 dark:text-white flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-red-500" />
                    <span>Have specific tender specifications?</span>
                  </div>
                  <p className="leading-relaxed">
                    Send tender documents or RFQs directly to{" "}
                    <a
                      href={`mailto:${settings?.email || "support@csdenterprises.in"}`}
                      className="text-red-600 dark:text-red-400 font-semibold underline underline-offset-2"
                    >
                      {settings?.email || "support@csdenterprises.in"}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Related Specialized Solutions */}
          {relatedServices && relatedServices.length > 0 && (
            <div className="pt-12 border-t border-slate-200 dark:border-navy-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-bold tracking-wider uppercase text-red-600 dark:text-red-400">
                    Expand Technical Capability
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-navy-950 dark:text-white tracking-tight">
                    Complementary Engineering Verticals
                  </h2>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
                >
                  <span>View All Verticals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedServices.slice(0, 3).map((rel) => (
                  <Link
                    key={rel.slug || String(rel._id)}
                    href={`/services/${rel.slug}`}
                    className="glass-panel-elevated rounded-2xl p-6 group hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-300 card-hover flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-navy-800">
                          Vertical {rel.number}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors" />
                      </div>
                      <h3 className="text-base font-bold text-navy-950 dark:text-white mb-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                        {rel.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {rel.shortDescription || rel.tagline}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      <FloatingWhatsApp
        settings={settings}
        rfqHref={`/?solution=${encodeURIComponent(service.title)}#contact`}
      />
      <Footer settings={settings} services={allServices} navItems={navigation} />
      </div>
    </main>
  );
}
