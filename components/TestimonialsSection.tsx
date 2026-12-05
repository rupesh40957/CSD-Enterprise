"use client";

import React from "react";
import { Star, Quote, Building2 } from "lucide-react";
import { Testimonial } from "@/models";

interface TestimonialsSectionProps {
  testimonials?: Testimonial[];
}

export default function TestimonialsSection({ testimonials = [] }: TestimonialsSectionProps) {
  if (!testimonials || testimonials.length === 0) return null;

  return (
    <section className="py-8 sm:py-16 lg:py-24 bg-white dark:bg-navy-950 border-b border-slate-200 dark:border-navy-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-6 sm:mb-12">
          <span className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2 sm:mb-3">
            Client Endorsements
          </span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-navy-950 dark:text-white tracking-tight leading-snug">
            Trusted by Leaders in Energy, Telecom &amp; Defense
          </h2>
          <p className="mt-2 sm:mt-4 text-slate-600 dark:text-slate-300 text-[13px] sm:text-base lg:text-lg leading-relaxed">
            Read firsthand accounts of our turnkey delivery, industrial safety compliance,
            and 24/7 mission-critical engineering execution.
          </p>
        </div>

        {/* Testimonials Grid / Mobile Snap Carousel */}
        <div className="flex overflow-x-auto snap-x-mandatory no-scrollbar -mx-3 px-3 gap-3 pb-2 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-6">
          {testimonials.map((item) => (
            <div
              key={item._id ? String(item._id) : item.name}
              className="w-[76vw] max-w-[275px] shrink-0 snap-start md:w-auto md:max-w-none p-4 sm:p-6 lg:p-8 rounded-2xl glass-panel relative flex flex-col justify-between shadow-sm group hover:border-red-500/40 transition-all duration-300 card-hover app-card-press"
            >
              <div>
                {/* Top Stars & Quote Icon */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 sm:gap-1 text-amber-400">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 sm:w-6 sm:h-6 text-red-500/30" />
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4 sm:mb-6 italic">
                  &ldquo;{item.content}&rdquo;
                </p>
              </div>

              <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-navy-800">
                <div className="font-bold text-navy-950 dark:text-white text-xs sm:text-sm">
                  {item.name}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.designation}
                </div>
                <div className="text-[11px] sm:text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{item.company}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
