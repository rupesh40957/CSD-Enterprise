"use client";

import React, { useState } from "react";
import {
  Building,
  Mail,
  Phone,
  Calendar,
  Layers,
  FileText,
  Trash2,
  Copy,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { Inquiry, InquiryStatus } from "@/models/Inquiry";
import { formatDate } from "@/lib/utils";
import { AdminModal, useAdminFeedback } from "./ui";

interface InquiryDetailsProps {
  inquiry: Inquiry;
  onClose: () => void;
  onStatusChange: (id: string, newStatus: InquiryStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function InquiryDetails({
  inquiry,
  onClose,
  onStatusChange,
  onDelete,
}: InquiryDetailsProps) {
  const { toast, confirm } = useAdminFeedback();
  const [currentStatus, setCurrentStatus] = useState<InquiryStatus>(inquiry.status);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const handleStatusUpdate = async (status: InquiryStatus) => {
    setUpdating(true);
    try {
      await onStatusChange(String(inquiry._id), status);
      setCurrentStatus(status);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: "Delete Inquiry Record?",
      message: `Permanently delete this inquiry from ${inquiry.fullName} (${inquiry.organization})?`,
      confirmLabel: "Delete Inquiry",
      variant: "danger",
    });
    if (!ok) return;

    setDeleting(true);
    try {
      await onDelete(String(inquiry._id));
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = (field: "email" | "phone", val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(field);
    toast.success(`Copied ${field} to clipboard.`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const cleanDigits = inquiry.phone.replace(/\D/g, "");
  const whatsappHref =
    cleanDigits.length >= 10
      ? `https://wa.me/${cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits}?text=${encodeURIComponent(
          `Hello ${inquiry.fullName}, regarding your ${inquiry.solution} inquiry with CSD Enterprises:`
        )}`
      : null;

  return (
    <AdminModal
      title={inquiry.fullName}
      subtitle={`${inquiry.organization} • Received ${formatDate(inquiry.createdAt)}`}
      icon={<Building className="w-4 h-4" />}
      maxWidth="2xl"
      onClose={onClose}
    >
      <div className="p-6 space-y-6">
        {/* Status Control Bar */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Pipeline Stage:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["New", "Contacted", "In Review", "Completed"] as InquiryStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                disabled={updating || currentStatus === st}
                onClick={() => handleStatusUpdate(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                  currentStatus === st
                    ? "bg-red-600 text-white shadow-sm"
                    : "bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-navy-700 hover:border-red-400"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Contact Info Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Work Email</div>
              <a
                href={`mailto:${inquiry.workEmail}?subject=${encodeURIComponent(
                  `Re: ${inquiry.solution} Inquiry - CSD Enterprises`
                )}`}
                className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1.5 truncate"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{inquiry.workEmail}</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("email", inquiry.workEmail)}
              title="Copy email"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white dark:hover:bg-navy-900 shrink-0"
            >
              {copiedField === "email" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Phone Number</div>
              <a
                href={`tel:${inquiry.phone}`}
                className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1.5 truncate"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{inquiry.phone}</span>
              </a>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Reply via WhatsApp"
                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => handleCopy("phone", inquiry.phone)}
                title="Copy phone"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white dark:hover:bg-navy-900"
              >
                {copiedField === "phone" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Solution Vertical */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-red-500" />
            Solution Vertical Requested
          </h4>
          <p className="text-sm font-bold text-navy-950 dark:text-white">{inquiry.solution}</p>
        </div>

        {/* Project Scope / Message */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-red-500" />
            Project Scope / Requirements Specification
          </h4>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {inquiry.message}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-navy-800">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>{deleting ? "Deleting..." : "Delete Inquiry"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-navy-800 dark:hover:bg-navy-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
