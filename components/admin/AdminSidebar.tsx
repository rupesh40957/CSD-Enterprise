"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Inbox,
  Users,
  FolderKanban,
  Activity,
  ExternalLink,
  LogOut,
  X,
  Layers,
  Image as ImageIcon,
  Info,
  Settings,
  Wrench,
  Factory,
  Building2,
  ShieldCheck,
  MessageSquareQuote,
  FileText,
  HelpCircle,
  BarChart3,
  Megaphone,
  HardDrive,
  Compass,
  ChevronDown,
  Search,
} from "lucide-react";

export type AdminTab =
  | "overview"
  | "sections"
  | "hero"
  | "about"
  | "settings"
  | "navigation"
  | "services"
  | "industries"
  | "projects"
  | "clients"
  | "certifications"
  | "testimonials"
  | "blog"
  | "faqs"
  | "stats"
  | "cta"
  | "media"
  | "inquiries"
  | "subscribers"
  | "health";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  inquiryCount?: number;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
  onLogout: () => void;
}

interface NavItem {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  inquiryCount = 0,
  mobileOpen = false,
  setMobileOpen,
  onLogout,
}: AdminSidebarProps) {
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        id: "overview_leads",
        title: "Overview & Leads",
        items: [
          { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
          { id: "inquiries", label: "Customer Inquiries", icon: Inbox, badge: inquiryCount },
          { id: "subscribers", label: "Subscribers", icon: Users },
        ],
      },
      {
        id: "homepage",
        title: "Homepage & Layout",
        items: [
          { id: "sections", label: "Home Sections", icon: Layers },
          { id: "navigation", label: "Navigation Menu", icon: Compass },
          { id: "hero", label: "Hero Slides", icon: ImageIcon },
          { id: "about", label: "About Section", icon: Info },
          { id: "cta", label: "CTA Banner", icon: Megaphone },
        ],
      },
      {
        id: "content",
        title: "Content & Assets",
        items: [
          { id: "services", label: "Services", icon: Wrench },
          { id: "projects", label: "Projects", icon: FolderKanban },
          { id: "industries", label: "Industries", icon: Factory },
          { id: "blog", label: "Technical Bulletins", icon: FileText },
          { id: "media", label: "Media Library", icon: HardDrive },
        ],
      },
      {
        id: "trust_system",
        title: "Trust & System",
        items: [
          { id: "clients", label: "Clients & Logos", icon: Building2 },
          { id: "certifications", label: "Certifications", icon: ShieldCheck },
          { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
          { id: "faqs", label: "FAQs", icon: HelpCircle },
          { id: "stats", label: "Key Metrics", icon: BarChart3 },
          { id: "settings", label: "Site Settings & SEO", icon: Settings },
          { id: "health", label: "System Status", icon: Activity },
        ],
      },
    ],
    [inquiryCount]
  );

  const handleSelect = (tab: AdminTab) => {
    setActiveTab(tab);
    if (setMobileOpen) setMobileOpen(false);
  };

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const q = sidebarSearch.trim().toLowerCase();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen && setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[82vw] max-w-[300px] sm:w-64 bg-white dark:bg-navy-900 border-r border-slate-200 dark:border-navy-800 flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-navy-800 shrink-0">
          <Link href="/admin?tab=overview" className="flex items-center gap-2.5 group min-w-0">
            <Image
              src="/logo/csd-logo.svg"
              alt="CSD Enterprises Logo"
              width={28}
              height={28}
              className="h-7 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight text-navy-950 dark:text-white block leading-none truncate">
                CSD Admin
              </span>
              <span className="text-[10px] font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider mt-0.5 block">
                Operations CMS
              </span>
            </div>
          </Link>

          {setMobileOpen && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-navy-800"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Sidebar Filter */}
        <div className="px-3 pt-3 pb-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="Filter menu..."
              className="w-full pl-8 pr-7 py-2 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 text-base sm:text-xs text-navy-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
            />
            {sidebarSearch && (
              <button
                type="button"
                onClick={() => setSidebarSearch("")}
                aria-label="Clear menu filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-3 py-2 space-y-4 overflow-y-auto">
          {navGroups.map((group) => {
            const matchingItems = q
              ? group.items.filter(
                  (item) =>
                    item.label.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
                )
              : group.items;

            if (matchingItems.length === 0) return null;

            const hasActive = matchingItems.some((item) => item.id === activeTab);
            const isCollapsed = !q && !hasActive && Boolean(collapsedGroups[group.id]);

            return (
              <div key={group.id}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isCollapsed ? "-rotate-90" : ""
                    }`}
                  />
                </button>

                {!isCollapsed && (
                  <nav className="space-y-0.5">
                    {matchingItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          className={`w-full min-h-[42px] sm:min-h-0 flex items-center justify-between px-3 py-2.5 sm:py-2 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? "bg-red-600 text-white shadow-sm shadow-red-600/25 font-semibold"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800/70 hover:text-navy-950 dark:hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? "text-white" : "text-slate-400 dark:text-slate-500"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </div>
                          {item.badge !== undefined && item.badge > 0 && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                isActive
                                  ? "bg-white text-red-600"
                                  : "bg-red-600 text-white"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-200 dark:border-navy-800 space-y-1 shrink-0 bg-slate-50/70 dark:bg-navy-950/40">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-navy-800 hover:text-navy-950 dark:hover:text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span>Open Live Website</span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
