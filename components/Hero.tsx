"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Activity,
  Radio,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { HeroSlide } from "@/models";

interface HeroProps {
  slides?: HeroSlide[];
}

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    badge: "Vision of Connectivity | System Integrator Established 2019",
    heading: "Connecting India's Industries with",
    highlightedText: "SCADA, Hydrometrology & Satcom Networks.",
    description:
      "Delivering exceptional turnkey connectivity across various media, real-time SCADA and hydrometrology data transfer, flameproof CCTV surveillance, and Comprehensive AMC engineering nationwide since 2019.",
    primaryCtaText: "Explore 18+ Core Services",
    primaryCtaUrl: "#services",
    secondaryCtaText: "Our Pan-India Presence",
    secondaryCtaUrl: "#presence",
    image: "/images/automation-hero.jpg",
    systemUptime: "24/7 Technical SLA",
    telemetryItems: [
      { label: "V-SAT Satellite Link", value: "Online (Zero Latency)" },
      { label: "SCADA Data Transfer", value: "Real-Time Active" },
      { label: "Solar AWS Hydrology", value: "INSAT Transmitting" },
      { label: "Hazardous-Zone CCTV", value: "PESO Certified" },
    ],
    sortOrder: 0,
    isActive: true,
  },
  {
    badge: "Offshore Mumbai High & Pan-India Presence",
    heading: "Mission-Critical Telemetry &",
    highlightedText: "Deepwater Offshore Communications.",
    description:
      "Pioneering high-availability satellite telemetry, remote SCADA connectivity, and ruggedized explosion-proof surveillance in deepwater basins and hazardous hydrocarbon storage facilities.",
    primaryCtaText: "Review Turnkey Scope",
    primaryCtaUrl: "#services",
    secondaryCtaText: "Request Technical RFP",
    secondaryCtaUrl: "#contact",
    image: "/images/industrial-facility.jpg",
    systemUptime: "Zero Failover Latency",
    telemetryItems: [
      { label: "Deepwater TSAT Transceiver", value: "Locked" },
      { label: "Marine SCADA Uplink", value: "Active" },
      { label: "Remote AWS Telemetry", value: "Synchronized" },
      { label: "Comprehensive AMC", value: "24/7 Response" },
    ],
    sortOrder: 1,
    isActive: true,
  },
];

export default function Hero({ slides }: HeroProps) {
  const activeSlides = slides && slides.length > 0 ? slides : FALLBACK_SLIDES;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideKey, setSlideKey] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goToSlide = useCallback((idx: number) => {
    setCurrentIndex(idx);
    setSlideKey((k) => k + 1);
    setProgressKey((k) => k + 1);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || activeSlides.length <= 1) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) {
        goToSlide((currentIndex + 1) % activeSlides.length);
      } else {
        goToSlide((currentIndex - 1 + activeSlides.length) % activeSlides.length);
      }
    }
  };

  useEffect(() => {
    if (activeSlides.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % activeSlides.length;
        setSlideKey((k) => k + 1);
        setProgressKey((k) => k + 1);
        return next;
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [activeSlides.length, isPaused]);

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];

  return (
    <section
      id="hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-0 lg:min-h-[84vh] pt-18 pb-7 sm:pt-24 sm:pb-14 lg:pt-28 lg:pb-20 flex items-center tech-grid overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80"
    >
      {/* Background radial glow accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-red-600/8 dark:bg-red-600/14 blur-[120px] rounded-full pointer-events-none animate-float" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-slate-500/8 dark:bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 items-center">
          {/* Left Column: Dynamic Hero Content (Immediate Above-the-Fold Paint) */}
          <div className="md:col-span-7 flex flex-col items-start space-y-3 sm:space-y-5 lg:space-y-6">
            {/* Status Metric Badge */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 text-[10px] sm:text-xs font-semibold text-red-700 dark:text-red-300 shadow-sm backdrop-blur-sm max-w-full">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600 dark:bg-red-500"></span>
              </span>
              <span className="truncate">{currentSlide.badge}</span>
            </div>

            {/* Main Headline with Highlight */}
            <div key={slideKey} className="hero-slide-enter">
              <h1 className="text-[1.375rem] leading-[1.18] sm:text-4xl lg:text-[3.25rem] font-black tracking-tight text-navy-950 dark:text-white sm:leading-[1.12]">
                {currentSlide.heading}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-500 to-red-500 dark:from-red-400 dark:via-rose-400 dark:to-amber-400">
                  {currentSlide.highlightedText}
                </span>
              </h1>
            </div>

            {/* Sub-headline */}
            <p className="text-[13px] sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 max-w-2xl font-normal leading-relaxed">
              {currentSlide.description}
            </p>

            {/* CTAs */}
            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
              <Link
                href={currentSlide.primaryCtaUrl || "#services"}
                className="min-h-[42px] sm:min-h-[46px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-base font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 rounded-xl shadow-lg shadow-red-600/25 hover:shadow-red-600/35 transition-all duration-200 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 text-center"
              >
                <span className="truncate">{currentSlide.primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </Link>
              {currentSlide.secondaryCtaText && (
                <Link
                  href={currentSlide.secondaryCtaUrl || "#presence"}
                  className="min-h-[42px] sm:min-h-[46px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-base font-semibold text-slate-800 dark:text-slate-200 bg-white hover:bg-slate-100 dark:bg-navy-900/80 dark:hover:bg-navy-800 border border-slate-300/90 dark:border-slate-700 rounded-xl shadow-sm transition-all duration-200 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 text-center"
                >
                  <span className="truncate">{currentSlide.secondaryCtaText}</span>
                </Link>
              )}
            </div>

            {/* Carousel Slide Controls (if multiple slides) */}
            {activeSlides.length > 1 && (
              <div className="flex items-center gap-3 pt-2" role="region" aria-label="Hero slide controls">
                <button
                  type="button"
                  onClick={() =>
                    goToSlide(
                      (currentIndex - 1 + activeSlides.length) % activeSlides.length
                    )
                  }
                  className="p-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 text-slate-700 dark:text-slate-300 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {activeSlides.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => goToSlide(i)}
                      className={`relative h-2 rounded-full transition-all duration-300 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                        currentIndex === i
                          ? "w-10 bg-red-600/20 dark:bg-red-500/25"
                          : "w-2.5 bg-slate-300 dark:bg-navy-800 hover:bg-slate-400"
                      }`}
                      aria-label={`Go to slide ${i + 1}`}
                      aria-current={currentIndex === i ? "true" : undefined}
                    >
                      {currentIndex === i && (
                        <span
                          key={progressKey}
                          className={`absolute inset-y-0 left-0 bg-red-600 dark:bg-red-500 rounded-full ${
                            isPaused ? "w-full" : "hero-progress-bar"
                          }`}
                        />
                      )}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => goToSlide((currentIndex + 1) % activeSlides.length)}
                  className="p-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 text-slate-700 dark:text-slate-300 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Industrial Mockup Card & Real-Time Telemetry */}
          <div className="md:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden glass-panel p-1.5 sm:p-2 shadow-2xl border-glow">
              <div className="relative h-[205px] sm:h-[290px] md:h-[320px] lg:h-[400px] w-full rounded-xl overflow-hidden bg-navy-950">
                <Image
                  src={currentSlide.image || "/images/automation-hero.jpg"}
                  alt={currentSlide.heading || "Industrial Automation & Control Systems"}
                  fill
                  sizes="(max-width: 767px) 100vw, 45vw"
                  className="object-cover opacity-90 hover:scale-105 transition-transform duration-700"
                  priority
                />

                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent" />

                {/* SCADA Status Overlay Banner */}
                <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-navy-950/85 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-cyan-400 font-mono font-medium min-w-0">
                    <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400 shrink-0" />
                    <span className="truncate">SCADA TELEMETRY: ONLINE</span>
                  </div>
                  <span className="text-[10px] text-slate-300 font-mono shrink-0">
                    <span className="hidden sm:inline">LATENCY: </span>12ms
                  </span>
                </div>

                {/* Bottom Real-time Telemetry Card */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 p-3 sm:p-3.5 rounded-xl bg-navy-900/90 backdrop-blur-md border border-white/10 text-white">
                  <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs mb-2">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5 truncate">
                      <Cpu className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="truncate">Offshore / Onshore Grid</span>
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                      OPERATIONAL
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2 text-[11px]">
                    {currentSlide.telemetryItems && currentSlide.telemetryItems.length > 0 ? (
                      currentSlide.telemetryItems.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-slate-300 min-w-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate" title={item.value ? `${item.label}: ${item.value}` : item.label}>
                            {item.label}
                          </span>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Flameproof SCADA &amp; PLC</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Explosion-Proof CCTV</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* System Badge */}
            {currentSlide.systemUptime && (
              <div className="mt-3 sm:mt-0 sm:flex sm:absolute sm:-bottom-5 sm:-left-5 p-3 rounded-xl glass-panel shadow-xl border border-slate-200 dark:border-slate-700/80 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-navy-950 dark:text-white">
                    {currentSlide.systemUptime}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Offshore Deepwater &amp; Remote Nodes
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
