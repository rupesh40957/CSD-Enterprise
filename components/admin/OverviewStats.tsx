"use client";

import React from "react";
import {
  Inbox,
  Clock,
  MailCheck,
  FolderGit2,
  Database,
  ArrowRight,
  Building,
  Plus,
  FileText,
  Image as ImageIcon,
  Settings,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Inquiry } from "@/models/Inquiry";
import { formatDate } from "@/lib/utils";
import { AdminTab } from "./AdminSidebar";

interface OverviewStatsProps {
  counts: {
    totalInquiries: number;
    newInquiries: number;
    contactedInquiries: number;
    inReviewInquiries: number;
    completedInquiries: number;
    subscribers: number;
    projects: number;
  };
  recentInquiries: Inquiry[];
  dbConnected: boolean;
  onSelectTab: (tab: AdminTab) => void;
  onViewInquiry: (inquiry: Inquiry) => void;
  onFilterInquiries?: (status: string) => void;
}

export default function OverviewStats({
  counts,
  recentInquiries,
  dbConnected,
  onSelectTab,
  onViewInquiry,
  onFilterInquiries,
}: OverviewStatsProps) {
  const handlePipelineClick = (status: string) => {
    if (onFilterInquiries) {
      onFilterInquiries(status);
    } else {
      onSelectTab("inquiries");
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Shortcuts Strip */}
      <div className="bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-navy-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-600 dark:text-red-400" />
            <h2 className="text-sm font-bold text-navy-950 dark:text-white uppercase tracking-wider">
              Quick Actions
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Jump straight into the most common website updates
          </p>
        </div>

        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectTab("projects")}
            className="min-h-[60px] flex items-center gap-3 p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-navy-800 hover:border-red-400 dark:hover:border-red-700 text-left transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Plus className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-navy-950 dark:text-white truncate">Manage Projects</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Case studies & portfolio</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("blog")}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-navy-800 hover:border-red-400 dark:hover:border-red-700 text-left transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-navy-800 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-navy-950 dark:text-white truncate">Write Bulletin</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Technical news & insights</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("hero")}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-navy-800 hover:border-red-400 dark:hover:border-red-700 text-left transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-navy-800 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-navy-950 dark:text-white truncate">Hero Slides</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Homepage banners</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("settings")}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-navy-800 hover:border-red-400 dark:hover:border-red-700 text-left transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-navy-800 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Settings className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-navy-950 dark:text-white truncate">Site Settings</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Phones, logo & SEO</p>
            </div>
          </button>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => handlePipelineClick("All")}
          className="text-left bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-navy-800 shadow-sm hover:border-red-300 dark:hover:border-red-800 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Inquiries
            </span>
            <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center text-red-600 dark:text-red-400">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-white">
            {counts.totalInquiries}
          </p>
          <p className="text-xs text-slate-500 mt-1">All recorded RFQ & contact requests</p>
        </button>

        <button
          type="button"
          onClick={() => handlePipelineClick("New")}
          className="text-left bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-navy-800 shadow-sm hover:border-amber-400 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              New / Pending
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-white">
              {counts.newInquiries}
            </p>
            {counts.newInquiries > 0 && (
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
                Needs Review
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">Click to review pending leads</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("subscribers")}
          className="text-left bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-navy-800 shadow-sm hover:border-red-300 dark:hover:border-red-800 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Subscribers
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <MailCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-white">
            {counts.subscribers}
          </p>
          <p className="text-xs text-slate-500 mt-1">Newsletter & briefing contacts</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("projects")}
          className="text-left bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-navy-800 shadow-sm hover:border-red-300 dark:hover:border-red-800 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Projects
            </span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-navy-800 flex items-center justify-center text-navy-950 dark:text-white">
              <FolderGit2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-white">
              {counts.projects}
            </p>
            <span className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
              Open <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Published portfolio entries</p>
        </button>
      </div>

      {/* Main Split: Recent Inquiries & Clickable Status Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-navy-950 dark:text-white">
                Recent Customer Inquiries
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest RFQ and consultation submissions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab("inquiries")}
              className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentInquiries.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 dark:border-navy-800 rounded-xl">
              <Inbox className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No inquiries submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentInquiries.slice(0, 5).map((inq) => (
                <button
                  key={String(inq._id)}
                  type="button"
                  onClick={() => onViewInquiry(inq)}
                  className="w-full text-left flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 hover:bg-red-50/40 dark:hover:bg-navy-800/80 border border-slate-100 dark:border-navy-800 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-red-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {inq.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-950 dark:text-white truncate">
                        {inq.fullName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                        <Building className="w-3 h-3 shrink-0" />
                        <span>{inq.organization}</span>
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:block text-right shrink-0">
                    <span className="text-xs font-medium text-navy-950 dark:text-slate-300 block">
                      {inq.solution}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDate(inq.createdAt)}
                    </span>
                  </div>

                  <div className="shrink-0">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        inq.status === "New"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : inq.status === "Contacted"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                          : inq.status === "In Review"
                          ? "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Clickable Lead Pipeline + System Readiness */}
        <div className="space-y-5">
          <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 shadow-sm">
            <h3 className="text-base font-bold text-navy-950 dark:text-white mb-1">
              Inquiry Pipeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Click a stage to filter leads
            </p>
            <div className="space-y-2.5">
              {[
                { label: "New / Pending", status: "New", count: counts.newInquiries, color: "bg-amber-500" },
                { label: "Contacted", status: "Contacted", count: counts.contactedInquiries, color: "bg-blue-500" },
                { label: "In Review", status: "In Review", count: counts.inReviewInquiries, color: "bg-purple-500" },
                { label: "Completed", status: "Completed", count: counts.completedInquiries, color: "bg-emerald-500" },
              ].map((stage) => (
                <button
                  key={stage.status}
                  type="button"
                  onClick={() => handlePipelineClick(stage.status)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 hover:bg-slate-100 dark:hover:bg-navy-800 border border-slate-100 dark:border-navy-800 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
                    <span className="text-xs font-semibold text-navy-950 dark:text-slate-200">
                      {stage.label}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-navy-950 dark:text-white">{stage.count}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab("health")}
            className="w-full text-left bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-5 shadow-sm hover:border-red-300 dark:hover:border-red-800 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                System Status
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  dbConnected
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400"
                    : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400"
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                {dbConnected ? "Healthy" : "Local Backup"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              View live storage metrics and portal readiness →
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
