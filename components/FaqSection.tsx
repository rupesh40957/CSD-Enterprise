"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Faq } from "@/models";

interface FaqSectionProps {
  faqs?: Faq[];
}

export default function FaqSection({ faqs = [] }: FaqSectionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  if (!faqs || faqs.length === 0) return null;

  const categories = ["All", ...Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)))];

  const filteredFaqs = faqs.filter((f) => {
    if (activeCategory === "All") return true;
    return f.category === activeCategory;
  });

  return (
    <section id="faq" className="py-8 sm:py-16 lg:py-24 bg-white dark:bg-navy-950 border-b border-slate-200 dark:border-navy-800/80">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-6 sm:mb-12">
          <span className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2 sm:mb-3">
            Got Questions?
          </span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-navy-950 dark:text-white tracking-tight leading-snug">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 sm:mt-4 text-slate-600 dark:text-slate-300 text-[13px] sm:text-base leading-relaxed max-w-2xl">
            Quick answers regarding our engineering capabilities, statutory safety compliance,
            and turnkey procurement processes.
          </p>

          {/* Categories */}
          {categories.length > 2 && (
            <div className="w-full flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center justify-start sm:justify-center gap-2 mt-6 pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setOpenIdx(0);
                  }}
                  type="button"
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all border cursor-pointer ${
                    activeCategory === cat
                      ? "bg-red-600 text-white border-red-600 shadow-sm"
                      : "bg-slate-100 dark:bg-navy-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-navy-800 hover:bg-slate-200/70 dark:hover:bg-navy-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Accordion */}
        <div className="space-y-2.5 sm:space-y-3.5">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq._id ? String(faq._id) : idx}
                className={`rounded-xl sm:rounded-2xl border overflow-hidden transition-colors ${
                  isOpen
                    ? "border-red-500/40 bg-white dark:bg-navy-900/80 shadow-sm"
                    : "border-slate-200 dark:border-navy-800 bg-slate-50/70 dark:bg-navy-900/40"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full min-h-[48px] sm:min-h-[56px] p-3.5 sm:p-6 text-left flex items-center justify-between gap-3 sm:gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 cursor-pointer"
                >
                  <span className="font-bold text-navy-950 dark:text-white text-[13px] sm:text-base leading-snug">
                    {faq.question}
                  </span>
                  <div
                    className={`p-1.5 rounded-lg bg-slate-200/80 dark:bg-navy-800 text-slate-600 dark:text-slate-300 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 bg-red-500/15 text-red-600 dark:text-red-400" : ""
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <div className={`accordion-content ${isOpen ? "expanded" : "collapsed"}`}>
                  <div className="px-3.5 sm:px-6 pb-3.5 sm:pb-6 pt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-navy-800/60">
                    {faq.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
