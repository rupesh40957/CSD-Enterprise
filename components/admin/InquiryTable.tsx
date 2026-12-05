"use client";

import React, { useState } from "react";
import {
  Filter,
  Eye,
  Trash2,
  Building,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight,
  Download,
  Inbox,
  Loader2,
} from "lucide-react";
import { Inquiry, InquiryStatus } from "@/models/Inquiry";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, AdminEmptyState, useAdminFeedback } from "./ui";

interface InquiryTableProps {
  inquiries: Inquiry[];
  loading: boolean;
  total: number;
  page: number;
  totalPages: number;
  search: string;
  setSearch: (s: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  onPageChange: (p: number) => void;
  onViewInquiry: (inquiry: Inquiry) => void;
  onStatusChange: (id: string, newStatus: InquiryStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const STATUS_BADGE: Record<InquiryStatus, string> = {
  New: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  Contacted: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  "In Review": "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30",
  Completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
};

export default function InquiryTable({
  inquiries,
  loading,
  total,
  page,
  totalPages,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onPageChange,
  onViewInquiry,
  onStatusChange,
  onDelete,
}: InquiryTableProps) {
  const { toast, confirm } = useAdminFeedback();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const statuses = ["All", "New", "Contacted", "In Review", "Completed"];

  const handleDelete = async (e: React.MouseEvent, inq: Inquiry) => {
    e.stopPropagation();
    const id = String(inq._id);
    const ok = await confirm({
      title: "Delete Customer Inquiry?",
      message: `Permanently delete RFQ from "${inq.fullName}" (${inq.organization})?`,
      confirmLabel: "Delete Lead",
      variant: "danger",
    });
    if (!ok) return;

    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusSelect = async (
    e: React.ChangeEvent<HTMLSelectElement>,
    id: string
  ) => {
    e.stopPropagation();
    await onStatusChange(id, e.target.value as InquiryStatus);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({ format: "csv" });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "All") params.set("status", statusFilter);

      const res = await fetch(`/api/inquiries?${params.toString()}`);
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `csd-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Inquiries CSV downloaded.");
    } catch {
      toast.error("Failed to export inquiries CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="B2B Leads & RFQ Inquiries"
        subtitle="Track incoming client consultations, filter pipeline stage, and export lead reports."
        count={total}
        countLabel="matching"
        primaryAction={{
          label: exporting ? "Exporting..." : "Export CSV",
          icon: exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />,
          onClick: handleExportCsv,
          disabled: exporting || total === 0,
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search by contact, company, email, phone, or vertical...",
        }}
        filters={
          <div className="w-full sm:w-auto flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  statusFilter === st
                    ? "bg-red-600 text-white border-red-600 shadow-sm"
                    : "bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-navy-700 hover:bg-slate-100 dark:hover:bg-navy-800"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 py-16 flex justify-center">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 text-red-600 animate-spin" />
            Loading customer inquiries...
          </span>
        </div>
      ) : inquiries.length === 0 ? (
        <AdminEmptyState
          icon={<Inbox className="w-6 h-6" />}
          title="No inquiries match your filters"
          description="Try clearing the search query or switching to All pipeline stages."
        />
      ) : (
        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-navy-950/70 border-b border-slate-200 dark:border-navy-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-3.5">Contact / Lead</th>
                  <th className="px-6 py-3.5">Organization</th>
                  <th className="px-6 py-3.5">Solution Vertical</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Submitted</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-800 text-slate-700 dark:text-slate-300">
                {inquiries.map((inq) => (
                  <tr
                    key={String(inq._id)}
                    onClick={() => onViewInquiry(inq)}
                    className="hover:bg-slate-50 dark:hover:bg-navy-800/50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-navy-950 dark:text-white text-sm">
                        {inq.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-red-500" />
                        <span>{inq.workEmail}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-red-500" />
                        <span>{inq.phone}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-semibold text-navy-950 dark:text-white">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{inq.organization}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-950 text-[11px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-navy-700">
                        {inq.solution}
                      </span>
                    </td>

                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={inq.status}
                        onChange={(e) => handleStatusSelect(e, String(inq._id))}
                        className={`text-xs font-bold rounded-lg px-2.5 py-1 border focus:outline-none cursor-pointer ${
                          STATUS_BADGE[inq.status] || STATUS_BADGE.New
                        }`}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Review">In Review</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>

                    <td className="px-6 py-4 text-[11px] text-slate-400 whitespace-nowrap">
                      {formatDate(inq.createdAt)}
                    </td>

                    <td
                      className="px-6 py-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewInquiry(inq)}
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
                          title="Inspect Lead Scope"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(e, inq)}
                          disabled={deletingId === String(inq._id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title="Delete Lead"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Card Fallback (< lg) */}
          <div className="lg:hidden divide-y divide-slate-100 dark:divide-navy-800">
            {inquiries.map((inq) => (
              <div
                key={String(inq._id)}
                onClick={() => onViewInquiry(inq)}
                className="p-4 space-y-3 hover:bg-slate-50 dark:hover:bg-navy-800/40 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-navy-950 dark:text-white truncate">
                      {inq.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {inq.organization}
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <select
                      value={inq.status}
                      onChange={(e) => handleStatusSelect(e, String(inq._id))}
                      className={`text-[11px] font-bold rounded-lg px-2 py-1 border ${
                        STATUS_BADGE[inq.status] || STATUS_BADGE.New
                      }`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Review">In Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-950 text-[11px] font-medium">
                    {inq.solution}
                  </span>
                  <span className="text-[11px] text-slate-400">{formatDate(inq.createdAt)}</span>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-slate-500 truncate">{inq.workEmail}</span>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, inq)}
                    disabled={deletingId === String(inq._id)}
                    className="p-1.5 text-red-600"
                    aria-label="Delete inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-4 bg-slate-50 dark:bg-navy-950/60 border-t border-slate-200 dark:border-navy-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div>
              Showing <strong className="text-navy-950 dark:text-white">{inquiries.length}</strong> of{" "}
              <strong className="text-navy-950 dark:text-white">{total}</strong> inquiries
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 disabled:opacity-40 hover:bg-white dark:hover:bg-navy-800"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {page} of {Math.max(1, totalPages)}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 disabled:opacity-40 hover:bg-white dark:hover:bg-navy-800"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
