"use client";

import React from "react";
import Image from "next/image";
import {
  Flame,
  Shield,
  Radio,
  CloudSun,
  Zap,
  Cpu,
  ArrowRight,
  Factory,
} from "lucide-react";
import { Industry } from "@/models";

interface IndustriesSectionProps {
  industries?: Industry[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  Flame,
  Shield,
  Radio,
  CloudSun,
  Zap,
  Cpu,
  Factory,
};

export default function IndustriesSection({ industries = [] }: IndustriesSectionProps) {
  if (!industries || industries.length === 0) return null;

  const handleSectorInquiry = (sectorTitle: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("csd:prefill-rfq", {
          detail: {
            note: `Industry sector inquiry: ${sectorTitle}`,
          },
        })
      );
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const top = contactEl.getBoundingClientRect().top + window.pageYOffset - 76;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  return (
    <section id="industries" className="py-8 sm:py-16 lg:py-24 bg-slate-50 dark:bg-navy-950/70 border-b border-slate-200 dark:border-navy-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-6 sm:mb-12">
          <span className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2 sm:mb-3">
            Sectors &amp; Environments
          </span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-navy-950 dark:text-white tracking-tight leading-snug">
            Industries We Transform With Advanced Engineering
          </h2>
          <p className="mt-2 sm:mt-4 text-slate-600 dark:text-slate-300 text-[13px] sm:text-base lg:text-lg leading-relaxed">
            Engineered specifically to meet demanding compliance standards in hazardous, remote,
            and mission-critical environments across India.
          </p>
        </div>

        {/* Industries Grid / Mobile Snap Carousel */}
        <div className="flex overflow-x-auto snap-x-mandatory no-scrollbar -mx-3 px-3 gap-3 pb-2 md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {industries.map((ind) => {
            const Icon = (ind.icon && ICON_MAP[ind.icon]) || Factory;
            return (
              <div
                key={ind.slug || String(ind._id)}
                className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none glass-panel rounded-2xl overflow-hidden group hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-300 shadow-sm flex flex-col justify-between card-hover app-card-press"
              >
                <div>
                  <div className="relative h-36 sm:h-44 w-full bg-navy-950 overflow-hidden">
                    <Image
                      src={ind.image || "/images/industrial-facility.jpg"}
                      alt={ind.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent" />
                    <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-navy-900/90 border border-red-500/35 flex items-center justify-center text-red-400 backdrop-blur-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-5 lg:p-6">
                    <h3 className="text-[15px] sm:text-lg font-bold text-navy-950 dark:text-white mb-1.5 sm:mb-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                      {ind.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {ind.description}
                    </p>
                  </div>
                </div>

                <div className="px-3.5 sm:px-5 lg:px-6 pb-3.5 sm:pb-6 pt-0">
                  <button
                    type="button"
                    onClick={() => handleSectorInquiry(ind.title)}
                    className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-red-600 dark:text-red-400 hover:underline group-hover:translate-x-1 transition-all cursor-pointer"
                  >
                    <span>Request Sector RFQ</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
