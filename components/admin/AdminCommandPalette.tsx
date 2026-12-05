"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  Layers,
  Image as ImageIcon,
  Info,
  Settings,
  Compass,
  Wrench,
  Factory,
  FolderKanban,
  Building2,
  ShieldCheck,
  MessageSquareQuote,
  FileText,
  HelpCircle,
  BarChart3,
  Megaphone,
  HardDrive,
  Inbox,
  Users,
  Activity,
  Search,
  CornerDownLeft,
  X,
} from "lucide-react";
import type { AdminTab } from "./AdminSidebar";

export interface CommandItem {
  id: AdminTab;
  label: string;
  group: string;
  description: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_COMMANDS: CommandItem[] = [
  { id: "overview", label: "Dashboard Overview", group: "Core", description: "Summary metrics, quick actions, and inquiry pipeline", keywords: "home dashboard stats summary", icon: LayoutDashboard },
  { id: "inquiries", label: "Customer Inquiries", group: "Leads & Operations", description: "Review RFQ submissions, change lead status, export CSV", keywords: "leads rfq contact messages", icon: Inbox },
  { id: "subscribers", label: "Newsletter Subscribers", group: "Leads & Operations", description: "Manage subscriber emails and export mailing list", keywords: "email marketing list csv", icon: Users },
  { id: "sections", label: "Home Sections", group: "Site Structure", description: "Show, hide, and reorder sections on the home page", keywords: "layout visibility order toggle", icon: Layers },
  { id: "navigation", label: "Navigation Menu", group: "Site Structure", description: "Manage top navbar links, labels, and display order", keywords: "header navbar links menu", icon: Compass },
  { id: "hero", label: "Hero Slides", group: "Site Structure", description: "Edit homepage hero banners, headlines, and telemetry tags", keywords: "banner slider carousel top", icon: ImageIcon },
  { id: "about", label: "About Section", group: "Site Structure", description: "Update company overview, cards, vision, and pillars", keywords: "company history bento values vision", icon: Info },
  { id: "cta", label: "Call to Action Banner", group: "Site Structure", description: "Edit bottom conversion banner headline and buttons", keywords: "conversion banner button footer cta", icon: Megaphone },
  { id: "services", label: "Services & Solutions", group: "Content & Assets", description: "Manage solutions, technical capabilities, and target sectors", keywords: "catalog automation iot hvac fire", icon: Wrench },
  { id: "projects", label: "Projects & Case Studies", group: "Content & Assets", description: "Publish project portfolio cards and full case studies", keywords: "portfolio deployments case study", icon: FolderKanban },
  { id: "industries", label: "Industries Served", group: "Content & Assets", description: "Edit target sector cards and client count badges", keywords: "sectors oil gas pharma defense", icon: Factory },
  { id: "blog", label: "Technical Bulletins", group: "Content & Assets", description: "Write and publish technical news and industry articles", keywords: "news articles blog posts", icon: FileText },
  { id: "media", label: "Media Library", group: "Content & Assets", description: "Upload and organize reusable images and diagrams", keywords: "images uploads gallery assets", icon: HardDrive },
  { id: "clients", label: "Clients & Partners", group: "Trust & Proof", description: "Manage client logos displayed in the marquee", keywords: "logos brands enterprise customers", icon: Building2 },
  { id: "certifications", label: "Certifications & Standards", group: "Trust & Proof", description: "Add ISO standards, compliance badges, and codes", keywords: "iso compliance quality badges", icon: ShieldCheck },
  { id: "testimonials", label: "Client Testimonials", group: "Trust & Proof", description: "Curate verified quotes from engineering leadership", keywords: "reviews quotes feedback", icon: MessageSquareQuote },
  { id: "faqs", label: "FAQs", group: "Trust & Proof", description: "Reorder and update technical & commercial Q&A items", keywords: "questions answers help", icon: HelpCircle },
  { id: "stats", label: "Key Metrics & Stats", group: "Trust & Proof", description: "Edit KPI counters shown across the public site", keywords: "numbers kpis metrics counters", icon: BarChart3 },
  { id: "settings", label: "Website Settings", group: "System", description: "Configure branding, contact info, social links, and SEO", keywords: "logo phone email whatsapp seo maps", icon: Settings },
  { id: "health", label: "System Status", group: "System", description: "Check database connectivity and operational readiness", keywords: "database health diagnostics", icon: Activity },
];

interface AdminCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectTab: (tab: AdminTab) => void;
  activeTab: AdminTab;
}

export function AdminCommandPalette({
  open,
  onClose,
  onSelectTab,
  activeTab,
}: AdminCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ADMIN_COMMANDS;
    return ADMIN_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(focusTimer);
  }, [open]);

  if (!open) return null;

  const safeIndex = Math.min(selectedIndex, Math.max(0, results.length - 1));

  const handleSelect = (tab: AdminTab) => {
    onSelectTab(tab);
    setQuery("");
    setSelectedIndex(0);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
    } else if (e.key === "Enter" && results[safeIndex]) {
      e.preventDefault();
      handleSelect(results[safeIndex].id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center pt-[12vh] px-4 bg-navy-950/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Menu"
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-950/70">
          <Search className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to any section (e.g. Hero, Projects, Inquiries, SEO)..."
            className="flex-1 bg-transparent text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-navy-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching admin section for &quot;{query}&quot;.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === safeIndex;
              const isCurrent = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? "bg-red-50 dark:bg-red-950/40 text-navy-950 dark:text-white ring-1 ring-red-200 dark:ring-red-900/60"
                      : "hover:bg-slate-50 dark:hover:bg-navy-800/60 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "bg-red-600 text-white"
                        : "bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">{item.label}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.description}</p>
                  </div>
                  <span className="hidden sm:inline-block text-[11px] font-medium text-slate-400 px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-950 shrink-0">
                    {item.group}
                  </span>
                  {isSelected && <CornerDownLeft className="w-4 h-4 text-red-500 shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-950/70 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
          <span>Ctrl / Cmd + K</span>
        </div>
      </div>
    </div>
  );
}
