"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { PhoneCall, ArrowRight, ShieldCheck, Clock } from "lucide-react";
import { CtaContent } from "@/models";

interface CtaSectionProps {
  cta?: CtaContent | null;
}

const DEFAULT_CTA: CtaContent = {
  badge: "Engineering Turnkey Excellence",
  heading: "Ready to Upgrade Your Industrial Infrastructure?",
  highlightedText: "Partner with CSD Enterprises Today.",
  description:
    "Consult directly with senior instrumentation engineers and telecom specialists. From hazardous-zone surveillance to offshore satellite SCADA, we provide rigorous proposals and turnkey execution.",
  primaryButtonText: "Initiate Technical Consultation",
  primaryButtonUrl: "#contact",
  secondaryButtonText: "Call Engineering Desk: +91 8355976842",
  secondaryButtonUrl: "tel:+918355976842",
  backgroundImage: "/images/industrial-facility.jpg",
  emergencyContactText: "24/7 Operations Helpline",
  emergencyContactPhone: "+91 8355976842 / 9022248869",
  isActive: true,
};

export default function CtaSection({ cta }: CtaSectionProps) {
  const data = cta || DEFAULT_CTA;
  if (!data.isActive) return null;

  return (
    <section className="py-8 sm:py-16 lg:py-20 relative overflow-hidden bg-navy-950 text-white border-b border-red-500/20">
      {/* Background Image with Deep Overlay */}
      {data.backgroundImage && (
        <div className="absolute inset-0 z-0">
          <Image
            src={data.backgroundImage}
            alt="CSD Enterprises Industrial Infrastructure"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/75" />
        </div>
      )}

      {/* Radial glow accents */}
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-red-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl space-y-4 sm:space-y-6">
          {data.badge && (
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{data.badge}</span>
            </div>
          )}

          <h2 className="text-xl sm:text-3xl lg:text-5xl font-black tracking-tight leading-snug sm:leading-tight">
            {data.heading}{" "}
            {data.highlightedText && (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-400 to-amber-300">
                {data.highlightedText}
              </span>
            )}
          </h2>

          <p className="text-slate-300 text-[13px] sm:text-base lg:text-lg leading-relaxed font-normal">
            {data.description}
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
            <Link
              href={data.primaryButtonUrl || "/#contact"}
              className="min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3.5 rounded-xl font-bold text-xs sm:text-base text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 transition-all duration-200 shadow-lg shadow-red-600/30 btn-press"
            >
              <span>{data.primaryButtonText}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {data.secondaryButtonText && (
              <a
                href={data.secondaryButtonUrl || "tel:+918355976842"}
                className="min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3.5 rounded-xl font-semibold text-xs sm:text-base text-white bg-navy-900/85 hover:bg-navy-800 border border-white/15 transition-all duration-200 btn-press"
              >
                <PhoneCall className="w-4 h-4 text-red-400 shrink-0" />
                <span className="truncate">{data.secondaryButtonText}</span>
              </a>
            )}
          </div>

          {data.emergencyContactText && (
            <div className="pt-4 flex items-center gap-2 text-xs text-slate-300">
              <Clock className="w-4 h-4 text-red-400" />
              <span>
                {data.emergencyContactText}: <strong className="text-white">{data.emergencyContactPhone}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
