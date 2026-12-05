"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Award,
  Building2,
  Cable,
  CheckCircle2,
  CircuitBoard,
  Clock,
  Cog,
  Cpu,
  Database,
  Eye,
  Factory,
  Flame,
  Gauge,
  Globe,
  HardHat,
  Layers,
  Lock,
  MapPin,
  Radar,
  Radio,
  Server,
  Shield,
  ShieldCheck,
  Star,
  Target,
  TrendingUp,
  Truck,
  Users,
  Wifi,
  Wrench,
  Zap,
  Search,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

export const ADMIN_ICON_MAP: Record<string, LucideIcon> = {
  Cpu,
  ShieldCheck,
  Shield,
  Zap,
  Wifi,
  Activity,
  Server,
  Database,
  Factory,
  Building2,
  Flame,
  HardHat,
  Wrench,
  Cog,
  CircuitBoard,
  Radio,
  Lock,
  Eye,
  Gauge,
  Layers,
  Award,
  Users,
  Globe,
  Clock,
  CheckCircle2,
  MapPin,
  Star,
  Target,
  TrendingUp,
  Truck,
  Cable,
  Radar,
};

export function DynamicLucideIcon({
  name,
  className = "w-5 h-5",
  fallback: Fallback = Cpu,
}: {
  name?: string;
  className?: string;
  fallback?: LucideIcon;
}) {
  const normalized = (name || "").trim();
  const matchedKey = Object.keys(ADMIN_ICON_MAP).find(
    (k) => k.toLowerCase() === normalized.toLowerCase()
  );
  const IconComp = matchedKey ? ADMIN_ICON_MAP[matchedKey] : Fallback;
  return <IconComp className={className} />;
}

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  helperText?: string;
}

export function IconPicker({
  value,
  onChange,
  label = "Visual Icon",
  helperText = "Pick an engineering icon from the grid or type a custom Lucide icon name.",
}: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const iconEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(ADMIN_ICON_MAP).filter(([name]) => !q || name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-navy-950 dark:text-white">{label}</label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-semibold text-navy-950 dark:text-white hover:border-red-400 transition-colors shrink-0"
        >
          <span className="w-6 h-6 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
            <DynamicLucideIcon name={value} className="w-4 h-4" />
          </span>
          <span>{value || "Choose Icon"}</span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. ShieldCheck"
          className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-base sm:text-sm text-navy-950 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
        />
      </div>

      {helperText && <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>}

      {open && (
        <div className="p-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-950 shadow-lg space-y-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter icons..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-900 text-xs text-navy-950 dark:text-white focus:outline-none focus:border-red-500"
            />
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 max-h-48 overflow-y-auto pr-1">
            {iconEntries.map(([name, IconComp]) => {
              const selected = value.toLowerCase() === name.toLowerCase();
              return (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => {
                    onChange(name);
                    setOpen(false);
                  }}
                  className={`min-h-[44px] flex flex-col items-center justify-center p-2 rounded-lg border text-[10px] transition-all ${
                    selected
                      ? "bg-red-600 border-red-600 text-white shadow-sm"
                      : "bg-slate-50 dark:bg-navy-900 border-slate-200 dark:border-navy-800 text-slate-600 dark:text-slate-300 hover:border-red-400 hover:text-red-600 dark:hover:text-red-400"
                  }`}
                >
                  <IconComp className="w-4 h-4 mb-1" />
                  <span className="truncate w-full text-center font-medium">{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
