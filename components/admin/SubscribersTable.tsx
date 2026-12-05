"use client";

import React, { useState } from "react";
import { Download, MailCheck, Calendar, Trash2, Users, Loader2 } from "lucide-react";
import { Subscriber } from "@/models/Subscriber";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, AdminEmptyState, useAdminFeedback } from "./ui";

interface SubscribersTableProps {
  subscribers: Subscriber[];
  loading: boolean;
  total: number;
  search: string;
  setSearch: (s: string) => void;
  onRefresh?: () => void;
}

export default function SubscribersTable({
  subscribers,
  loading,
  total,
  search,
  setSearch,
  onRefresh,
}: SubscribersTableProps) {
  const { toast, confirm } = useAdminFeedback();
  const [downloading, setDownloading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleExportCsv = async () => {
    setDownloading(true);
    try {
      const params = new URLSearchParams({ format: "csv" });
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/newsletter?${params.toString()}`);
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `csd-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Subscribers CSV exported.");
    } catch {
      toast.error("Failed to export subscribers CSV.");
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async (sub: Subscriber) => {
    const id = sub._id ? String(sub._id) : sub.email;
    const ok = await confirm({
      title: "Remove Subscriber?",
      message: `Remove "${sub.email}" from the newsletter subscriber list?`,
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (!ok) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/newsletter?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Subscriber removed.");
        onRefresh?.();
      } else {
        toast.error("Could not remove subscriber.");
      }
    } catch {
      toast.error("Delete request failed.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Newsletter & Bulletin Subscribers"
        subtitle="Manage subscribed contacts receiving engineering announcements and field insights."
        count={total}
        countLabel="subscribers"
        onRefresh={onRefresh}
        refreshing={loading}
        primaryAction={{
          label: downloading ? "Exporting..." : "Export Subscribers CSV",
          icon: downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          ),
          onClick: handleExportCsv,
          disabled: downloading || total === 0,
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search subscriber email...",
        }}
      />

      {loading ? (
        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 py-14 flex justify-center">
          <Loader2 className="w-7 h-7 text-red-600 animate-spin" />
        </div>
      ) : subscribers.length === 0 ? (
        <AdminEmptyState
          icon={<Users className="w-6 h-6" />}
          title="No subscribers found"
          description="Contacts subscribing from your public footer form will appear here."
        />
      ) : (
        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-navy-950/70 border-b border-slate-200 dark:border-navy-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-3.5">Subscriber Email</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Subscribed Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-800 text-slate-700 dark:text-slate-300">
                {subscribers.map((sub) => {
                  const id = sub._id ? String(sub._id) : sub.email;
                  return (
                    <tr key={id} className="hover:bg-slate-50 dark:hover:bg-navy-800/50">
                      <td className="px-6 py-4 font-semibold text-navy-950 dark:text-white">
                        <div className="flex items-center gap-2">
                          <MailCheck className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                          <span className="truncate">{sub.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[11px] text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDate(sub.createdAt)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(sub)}
                          disabled={deletingId === id}
                          title="Remove Subscriber"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Card List (< lg) */}
          <div className="lg:hidden divide-y divide-slate-100 dark:divide-navy-800">
            {subscribers.map((sub) => {
              const id = sub._id ? String(sub._id) : sub.email;
              return (
                <div key={id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 font-semibold text-sm text-navy-950 dark:text-white">
                      <MailCheck className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      <span className="truncate">{sub.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        Active
                      </span>
                      <span>•</span>
                      <span className="truncate">{formatDate(sub.createdAt)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(sub)}
                    disabled={deletingId === id}
                    aria-label={`Remove ${sub.email}`}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 shrink-0 disabled:opacity-40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-navy-950/60 border-t border-slate-200 dark:border-navy-800 text-xs text-slate-500 dark:text-slate-400">
            Total Active Subscribers: <strong className="text-navy-950 dark:text-white">{total}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
