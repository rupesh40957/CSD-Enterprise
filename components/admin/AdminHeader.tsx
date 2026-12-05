"use client";

import React from "react";
import Link from "next/link";
import { Menu, ShieldCheck, KeyRound, Search, ExternalLink } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

interface AdminHeaderProps {
  title: string;
  dbConnected: boolean;
  onOpenMobileMenu: () => void;
  adminEmail?: string;
  adminRole?: string;
  onOpenPasswordModal?: () => void;
  onOpenCommandPalette?: () => void;
}

export default function AdminHeader({
  title,
  dbConnected,
  onOpenMobileMenu,
  adminEmail,
  adminRole,
  onOpenPasswordModal,
  onOpenCommandPalette,
}: AdminHeaderProps) {
  return (
    <header className="h-16 bg-white/90 dark:bg-navy-900/90 backdrop-blur-md border-b border-slate-200 dark:border-navy-800 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30 w-full max-w-full overflow-hidden">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-sm sm:text-lg font-bold text-navy-950 dark:text-white tracking-tight truncate">
            {title}
          </h1>
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                dbConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
              }`}
            />
            <span className="truncate">{dbConnected ? "Database Online" : "Local Backup"}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open Quick Jump Menu"
            title="Quick Jump"
            className="inline-flex items-center gap-2 p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-navy-800/80 border border-slate-200 dark:border-navy-700 text-xs font-medium text-slate-500 dark:text-slate-300 hover:border-red-400 hover:text-navy-950 dark:hover:text-white transition-colors"
          >
            <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-red-600 dark:text-red-400" />
            <span className="hidden sm:inline">Quick Jump</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-navy-950 border border-slate-200 dark:border-navy-700 rounded">
              Ctrl K
            </kbd>
          </button>
        )}

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Live Site"
          title="View Live Site"
          className="inline-flex items-center gap-1.5 p-2 md:px-3 md:py-1.5 rounded-xl bg-slate-100 dark:bg-navy-800/80 border border-slate-200 dark:border-navy-700 text-xs font-semibold text-navy-950 dark:text-slate-200 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <ExternalLink className="w-4 h-4 md:w-3.5 md:h-3.5 text-red-600 dark:text-red-400" />
          <span className="hidden md:inline">View Site</span>
        </Link>

        {/* Admin Identity Chip */}
        {adminEmail && (
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-navy-800/60 border border-slate-200 dark:border-navy-700">
            <div className="w-6 h-6 rounded-full bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-semibold text-navy-950 dark:text-white truncate max-w-[140px]">
                {adminEmail}
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                {adminRole || "admin"}
              </p>
            </div>
          </div>
        )}

        {/* Password Change Button */}
        {onOpenPasswordModal && (
          <button
            type="button"
            onClick={onOpenPasswordModal}
            title="Change Admin Password"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-navy-800/80 border border-slate-200 dark:border-navy-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            <span className="hidden lg:inline">Security</span>
          </button>
        )}

        <ThemeToggle />
      </div>
    </header>
  );
}
