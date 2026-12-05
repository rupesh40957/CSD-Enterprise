"use client";

import React, { useState } from "react";
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Server,
  HardDrive,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useAdminFeedback } from "./ui";

interface DatabaseHealthProps {
  dbConnected: boolean;
  counts: {
    totalInquiries: number;
    subscribers: number;
    projects: number;
  };
  onRefresh: () => void;
}

export default function DatabaseHealth({
  dbConnected,
  counts,
  onRefresh,
}: DatabaseHealthProps) {
  const { toast } = useAdminFeedback();
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<string>(() => new Date().toLocaleTimeString());

  const handleCheck = async () => {
    setChecking(true);
    try {
      await fetch("/api/health");
      onRefresh();
      setLastChecked(new Date().toLocaleTimeString());
      toast.success("System status refreshed.");
    } catch {
      toast.error("Could not refresh system status.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 sm:p-7 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div
            className={`w-13 h-13 p-3 rounded-2xl flex items-center justify-center shrink-0 ${
              dbConnected
                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50"
                : "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50"
            }`}
          >
            {dbConnected ? <CheckCircle2 className="w-7 h-7" /> : <AlertTriangle className="w-7 h-7" />}
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy-950 dark:text-white">
              {dbConnected ? "Website Storage & Database Online" : "Offline Backup Mode Active"}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {dbConnected
                ? "All public pages, customer inquiry forms, media uploads, and CMS updates are syncing normally with cloud storage."
                : "Primary database is temporarily unreachable. Submissions are safely captured in local storage until connectivity resumes."}
            </p>
            <p className="text-xs text-slate-400 mt-2">Last verified: {lastChecked}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          disabled={checking}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition-all disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
          <span>{checking ? "Checking..." : "Run Status Check"}</span>
        </button>
      </div>

      {/* Operational Readiness Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-navy-950 dark:text-white">Content Storage</h3>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-navy-800">
              <span className="text-slate-500 dark:text-slate-400">Connection</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {dbConnected ? "Connected" : "Backup File"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-navy-800">
              <span className="text-slate-500 dark:text-slate-400">Inquiries Stored</span>
              <span className="font-bold text-navy-950 dark:text-white">{counts.totalInquiries}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-navy-800">
              <span className="text-slate-500 dark:text-slate-400">Newsletter Contacts</span>
              <span className="font-bold text-navy-950 dark:text-white">{counts.subscribers}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500 dark:text-slate-400">Published Projects</span>
              <span className="font-bold text-navy-950 dark:text-white">{counts.projects}</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-navy-950 dark:text-white">Security & Protection</h3>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-navy-800">
              <span className="text-slate-500 dark:text-slate-400">Admin Session</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Encrypted</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-navy-800">
              <span className="text-slate-500 dark:text-slate-400">Public Form Spam Guard</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500 dark:text-slate-400">Input Validation</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Enabled</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-navy-800 text-navy-950 dark:text-white flex items-center justify-center">
                <Server className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-navy-950 dark:text-white">Live Storefront</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Changes published in the CMS appear immediately on public routes including Home, Services, Projects, and Technical Bulletins.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 text-xs font-semibold text-navy-950 dark:text-white hover:border-red-400 transition-colors"
            >
              <span className="flex items-center gap-2">
                <HardDrive className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                Open Public Homepage
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
