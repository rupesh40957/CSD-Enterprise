"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Cpu,
  Award,
  Globe,
  Users,
  Zap,
} from "lucide-react";
import { Statistic } from "@/models";
import ScrollReveal from "./ScrollReveal";

interface StatsSectionProps {
  statistics?: Statistic[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Cpu,
  Award,
  Globe,
  Users,
  Zap,
};

/** Animated counter hook — counts up from 0 to target value */
function useCountUp(target: number, duration = 1800, start = false) {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!start) return;

    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration, start]);

  return count;
}

function AnimatedStat({ item, index }: { item: Statistic; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const Icon = (item.icon && ICON_MAP[item.icon]) ? ICON_MAP[item.icon] : Award;

  // Extract numeric value from stat value string
  const numericMatch = String(item.value).match(/(\d+)/);
  const numericValue = numericMatch ? parseInt(numericMatch[1], 10) : 0;
  const prefix = String(item.value).match(/^([^\d]*)/)?.[1] || "";
  const animatedCount = useCountUp(numericValue, 1600, visible);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <ScrollReveal delay={(index % 5 + 1) as 1 | 2 | 3 | 4 | 5} direction="scale">
      <div
        ref={ref}
        className="h-full p-3 sm:p-5 rounded-xl sm:rounded-2xl glass-panel text-center shadow-sm flex flex-col items-center justify-center hover:border-red-500/40 transition-all duration-300 border-glow app-card-press"
      >
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-red-500/10 dark:bg-red-500/15 border border-red-500/25 flex items-center justify-center text-red-600 dark:text-red-400 mb-2 sm:mb-3">
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="text-lg sm:text-3xl font-black text-navy-950 dark:text-white leading-tight">
          {prefix}{visible ? animatedCount : 0}
          <span className="text-red-600 dark:text-red-400">{item.suffix}</span>
        </div>
        <div className="text-[11px] sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5 sm:mt-1 leading-snug">
          {item.label}
        </div>
        {item.sublabel && (
          <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {item.sublabel}
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}

export default function StatsSection({ statistics }: StatsSectionProps) {
  if (!statistics || statistics.length === 0) return null;

  return (
    <section className="py-5 sm:py-10 lg:py-12 bg-white/70 dark:bg-navy-950/80 border-b border-slate-200 dark:border-navy-800/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-5 lg:gap-6">
          {statistics.map((item, idx) => {
            const isOddLast = idx === statistics.length - 1 && statistics.length % 2 === 1;
            return (
              <div key={idx} className={isOddLast ? "col-span-2 md:col-span-1" : ""}>
                <AnimatedStat item={item} index={idx} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
