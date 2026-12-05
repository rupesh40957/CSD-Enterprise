"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Cpu,
  LineChart,
  Camera,
  CloudSun,
  Network,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Zap,
  Flame,
  Shield,
  Radio,
  LayoutGrid,
  Maximize2,
  ShieldCheck,
  Activity,
  Check,
  Search,
  Gauge,
  Droplets,
  Server,
  Cable,
  Waves,
  Wrench,
  FileCheck2,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Service, WebsiteSettings } from "@/models";
import { FULL_SERVICES_CATALOG, SERVICE_VERTICALS } from "@/lib/services-catalog";

interface ServicesSectionProps {
  services?: Service[];
  settings?: WebsiteSettings | null;
  defaultViewMode?: "spotlight" | "grid";
  headingAs?: "h1" | "h2";
}

export interface GranularService {
  id: string;
  verticalId: "satellite" | "security" | "hydrology" | "network" | "metering" | "amc";
  verticalTitle: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  keyFeatures: string[];
  standards: string;
  applications: string[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  Cpu,
  LineChart,
  Camera,
  CloudSun,
  Network,
  Users,
  Zap,
  Flame,
  Shield,
  Radio,
  Activity,
  Gauge,
  Droplets,
  Server,
  Cable,
  Waves,
  Wrench,
  FileCheck2,
};

function triggerRfqPrefill(solutionTitle: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("csd:prefill-rfq", { detail: { solution: solutionTitle } })
    );
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      const top = contactEl.getBoundingClientRect().top + window.pageYOffset - 76;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }
}

export default function ServicesSection({
  services = [],
  settings,
  defaultViewMode = "spotlight",
  headingAs = "h2",
}: ServicesSectionProps) {
  const HeadingTag = headingAs;
  const callDeskPhone = settings?.helpline || settings?.phone || "+91 8355976842";
  const [viewMode, setViewMode] = useState<"spotlight" | "grid">(defaultViewMode);
  const [activeVertical, setActiveVertical] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>(FULL_SERVICES_CATALOG[0].id);

  // Merge DB services with shared catalog so admin changes reflect immediately
  const mergedCatalog = useMemo<GranularService[]>(() => {
    const baseCatalog: GranularService[] = FULL_SERVICES_CATALOG.map((item) => ({
      id: item.id,
      verticalId: item.verticalId,
      verticalTitle: item.verticalTitle,
      title: item.title,
      subtitle: item.subtitle,
      description: item.description,
      icon: ICON_MAP[item.iconName] || Cpu,
      keyFeatures: item.keyFeatures,
      standards: item.standards,
      applications: item.applications,
    }));

    if (!services || services.length === 0) {
      return baseCatalog;
    }

    const processedCatalog = baseCatalog
      .map((catItem) => {
        const dbMatch = services.find(
          (dbItem) =>
            dbItem.slug === catItem.id ||
            dbItem.title.toLowerCase().includes(catItem.title.toLowerCase().slice(0, 10)) ||
            catItem.title.toLowerCase().includes(dbItem.title.toLowerCase().slice(0, 10))
        );

        if (dbMatch) {
          if (!dbMatch.isActive) return null;
          return {
            ...catItem,
            id: dbMatch.slug || catItem.id,
            title: dbMatch.title || catItem.title,
            subtitle: dbMatch.tagline || catItem.subtitle,
            description: dbMatch.description || dbMatch.shortDescription || catItem.description,
            icon: (dbMatch.icon && ICON_MAP[dbMatch.icon]) || catItem.icon,
            keyFeatures:
              dbMatch.capabilities && dbMatch.capabilities.length > 0
                ? dbMatch.capabilities
                : catItem.keyFeatures,
            applications:
              dbMatch.targetIndustries && dbMatch.targetIndustries.length > 0
                ? dbMatch.targetIndustries
                : catItem.applications,
          };
        }
        return catItem;
      })
      .filter(Boolean) as GranularService[];

    const newDbServices = services.filter((dbItem) => {
      if (!dbItem.isActive) return false;
      return !processedCatalog.some(
        (p) =>
          p.id === dbItem.slug ||
          p.title.toLowerCase().includes(dbItem.title.toLowerCase().slice(0, 10)) ||
          dbItem.title.toLowerCase().includes(p.title.toLowerCase().slice(0, 10))
      );
    });

    const additionalItems: GranularService[] = newDbServices.map((dbItem) => ({
      id: dbItem.slug || `service-${dbItem.sortOrder}`,
      verticalId: "network",
      verticalTitle: "Turnkey Services",
      title: dbItem.title,
      subtitle: dbItem.tagline || "Engineered Solutions",
      description: dbItem.description || dbItem.shortDescription || "",
      icon: (dbItem.icon && ICON_MAP[dbItem.icon]) || Cpu,
      keyFeatures: dbItem.capabilities || [],
      standards: "Enterprise Grade",
      applications: dbItem.targetIndustries || [],
    }));

    return [...processedCatalog, ...additionalItems];
  }, [services]);

  const verticalOptions = useMemo(() => {
    return SERVICE_VERTICALS.map((v) => ({
      id: v.id,
      label: v.id === "all" ? `All Services (${mergedCatalog.length})` : v.label,
    }));
  }, [mergedCatalog.length]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedCatalog.filter((s) => {
      const matchesVertical = activeVertical === "all" || s.verticalId === activeVertical;
      const matchesSearch =
        q === "" ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.keyFeatures.some((f) => f.toLowerCase().includes(q));
      return matchesVertical && matchesSearch;
    });
  }, [mergedCatalog, activeVertical, searchQuery]);

  const activeService =
    filteredServices.find((s) => s.id === selectedServiceId) || filteredServices[0] || null;
  const ActiveIcon = activeService?.icon || Cpu;

  return (
    <section
      id="services"
      className="py-8 sm:py-16 lg:py-24 bg-slate-50 dark:bg-navy-950 border-b border-slate-200 dark:border-navy-800/80 transition-colors relative overflow-hidden"
    >
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/5 dark:bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-6 sm:mb-10">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2.5 sm:mb-3.5 shadow-sm">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-600 dark:text-red-500" />
            <span>Our Services &amp; Specialized Solutions</span>
          </div>

          <HeadingTag className="text-xl sm:text-3xl lg:text-4xl font-black text-navy-950 dark:text-white tracking-tight leading-snug">
            Integrated Systems for Critical Operations
          </HeadingTag>

          <p className="mt-2 sm:mt-4 text-slate-600 dark:text-slate-300 text-[13px] sm:text-base lg:text-lg leading-relaxed">
            From V-SAT satellite telemetry and explosion-proof CCTV to solar Automatic Weather Stations,
            metering, and Comprehensive AMC contracts, CSD Enterprises delivers turnkey engineering.
          </p>

          {/* Search Bar & View Mode Toggle */}
          <div className="mt-8 w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-navy-800">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search engineering services"
                placeholder={`Search ${mergedCatalog.length} services (e.g. AWS, AMC, OFC)...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-9 py-2.5 rounded-xl text-base sm:text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear service search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1 bg-white dark:bg-navy-900 p-1 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm shrink-0">
              <button
                type="button"
                onClick={() => setViewMode("spotlight")}
                className={`min-h-[40px] flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all btn-press ${
                  viewMode === "spotlight"
                    ? "bg-red-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Deep-Dive Focus</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`min-h-[40px] flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all btn-press ${
                  viewMode === "grid"
                    ? "bg-red-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>All Cards ({mergedCatalog.length})</span>
              </button>
            </div>
          </div>

          {/* Vertical Category Filter Pills */}
          <div className="mt-4 w-full flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center justify-start sm:justify-center gap-2 pb-1 sm:pb-0">
            {verticalOptions.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveVertical(cat.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all btn-press ${
                  activeVertical === cat.id
                    ? "bg-navy-950 text-white dark:bg-red-600 shadow-sm shadow-red-600/25 font-bold"
                    : "bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-navy-800"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filteredServices.length === 0 && (
          <div className="glass-panel rounded-3xl p-12 text-center border border-slate-200 dark:border-navy-800 max-w-xl mx-auto">
            <Search className="w-10 h-10 text-slate-400 mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-bold text-navy-950 dark:text-white mb-1">
              No matching service found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Try a broader term like &ldquo;SCADA&rdquo;, &ldquo;CCTV&rdquo;, &ldquo;Weather&rdquo;, or reset filters to view all {mergedCatalog.length} verticals.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveVertical("all");
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors"
            >
              Reset Search &amp; Filters
            </button>
          </div>
        )}

        {/* MODE 1: INTERACTIVE SPOTLIGHT DEEP-DIVE */}
        {viewMode === "spotlight" && activeService && (
          <div>
            {/* Mobile Quick Solution Picker + Stepper (< md) */}
            <div className="md:hidden mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const idx = filteredServices.findIndex((s) => s.id === activeService.id);
                  const prevIdx = (idx - 1 + filteredServices.length) % filteredServices.length;
                  setSelectedServiceId(filteredServices[prevIdx].id);
                }}
                aria-label="Previous solution"
                className="w-11 h-11 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 flex items-center justify-center text-navy-950 dark:text-white shrink-0 active:scale-95"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <select
                aria-label="Jump to engineering service"
                value={activeService.id}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-base font-bold text-navy-950 dark:text-white focus:outline-none focus:border-red-500"
              >
                {filteredServices.map((service, i) => (
                  <option key={service.id} value={service.id}>
                    {i + 1}/{filteredServices.length} — {service.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  const idx = filteredServices.findIndex((s) => s.id === activeService.id);
                  const nextIdx = (idx + 1) % filteredServices.length;
                  setSelectedServiceId(filteredServices[nextIdx].id);
                }}
                aria-label="Next solution"
                className="w-11 h-11 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 flex items-center justify-center text-navy-950 dark:text-white shrink-0 active:scale-95"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Desktop Service Selector Pills (md+) */}
            <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar justify-start lg:justify-center">
              {filteredServices.map((service) => {
                const Icon = service.icon;
                const isActive = service.id === activeService.id;
                return (
                  <button
                    key={service.id}
                    onClick={() => setSelectedServiceId(service.id)}
                    type="button"
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 border ${
                      isActive
                        ? "bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-600 shadow-lg shadow-red-600/25"
                        : "bg-white dark:bg-navy-900/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-navy-800 hover:border-red-500/40 hover:bg-slate-50 dark:hover:bg-navy-800"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-red-500 dark:text-red-400"}`} />
                    <span>{service.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Service Showcase Card */}
            <div className="glass-panel rounded-3xl p-5 sm:p-10 border border-slate-200 dark:border-navy-800 shadow-xl relative overflow-hidden bg-white/85 dark:bg-navy-900/75 backdrop-blur-md">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                        {activeService.verticalTitle}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-navy-700 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-red-500" />
                        {activeService.standards}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-3xl font-black text-navy-950 dark:text-white mb-1 leading-snug">
                      {activeService.title}
                    </h3>
                    <p className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 mb-2 sm:mb-3">
                      {activeService.subtitle}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
                      {activeService.description}
                    </p>
                  </div>

                  {/* Key Features List */}
                  <div className="p-5 rounded-2xl bg-slate-50/90 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-navy-950 dark:text-white flex items-center gap-1.5 mb-3">
                      <Check className="w-4 h-4 text-red-600 dark:text-red-500" />
                      <span>Key Engineering Scope &amp; Specifications</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                      {activeService.keyFeatures.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-red-600 dark:text-red-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Typical Applications */}
                  {activeService.applications.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Primary Client Deployments:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {activeService.applications.map((app, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-navy-700"
                          >
                            {app}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Direct CTAs */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => triggerRfqPrefill(activeService.title)}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-md shadow-red-600/25 transition-all btn-press flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="truncate">Request RFQ</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <Link
                      href={`/services/${activeService.id}`}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-navy-800 dark:hover:bg-navy-700 border border-slate-200 dark:border-navy-700 transition-all inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Full Technical Specs</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={`tel:${callDeskPhone.replace(/\s+/g, "")}`}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors inline-flex items-center justify-center"
                    >
                      Call: {callDeskPhone}
                    </a>
                  </div>
                </div>

                {/* Right Column: High-Tech Summary Card */}
                <div className="lg:col-span-5 flex flex-col justify-center items-center">
                  <div className="w-full p-5 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 to-navy-950 text-white border border-slate-800 shadow-2xl relative overflow-hidden text-center">
                    <div className="w-20 h-20 mx-auto rounded-3xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500 mb-6 shadow-inner">
                      <ActiveIcon className="w-10 h-10" />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest block mb-1">
                      CSD ENTERPRISES ENGINEERING
                    </span>
                    <h4 className="text-xl font-bold text-white mb-2">
                      {activeService.title}
                    </h4>
                    <p className="text-xs text-slate-300 mb-6">
                      {activeService.subtitle}
                    </p>

                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-300 gap-2">
                        <span>Standard Compliance:</span>
                        <strong className="text-white text-right">{activeService.standards}</strong>
                      </div>
                      <div className="flex items-center justify-between text-slate-300 gap-2">
                        <span>Turnkey Execution:</span>
                        <strong className="text-emerald-400 text-right">Supply, Design &amp; Install</strong>
                      </div>
                      <div className="flex items-center justify-between text-slate-300 gap-2">
                        <span>AMC Option:</span>
                        <strong className="text-red-400 text-right">Comprehensive / Non-Comp</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: COMPLETE SERVICE MATRIX */}
        {viewMode === "grid" && filteredServices.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            {filteredServices.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.id}
                  className="p-4 sm:p-6 rounded-2xl glass-panel border border-slate-200 dark:border-navy-800 bg-white/90 dark:bg-navy-900/70 shadow-sm hover:shadow-xl hover:border-red-500/40 transition-all duration-300 card-hover flex flex-col justify-between app-card-press"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-navy-700">
                        {service.verticalTitle}
                      </span>
                    </div>

                    <h3 className="text-[15px] sm:text-base font-bold text-navy-950 dark:text-white mb-1 leading-snug">
                      <Link href={`/services/${service.id}`} className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                        {service.title}
                      </Link>
                    </h3>
                    <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">
                      {service.subtitle}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                      {service.description}
                    </p>

                    <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400 mb-4">
                      {service.keyFeatures.slice(0, 3).map((f, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-red-500 shrink-0" />
                          <span className="line-clamp-1">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-navy-800 flex items-center justify-between text-xs gap-2">
                    <Link
                      href={`/services/${service.id}`}
                      className="font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      View Specs
                    </Link>
                    <button
                      type="button"
                      onClick={() => triggerRfqPrefill(service.title)}
                      className="font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Quick Quote</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Directory link */}
        <div className="mt-10 text-center">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-red-600 dark:text-red-400 hover:underline"
          >
            <span>Open Complete Services Directory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
