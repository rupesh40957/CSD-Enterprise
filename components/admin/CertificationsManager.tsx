"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Award,
  ArrowUp,
  ArrowDown,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Certification } from "@/models";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

export default function CertificationsManager() {
  const { toast, confirm } = useAdminFeedback();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Certification | null>(null);
  const [isNew, setIsNew] = useState(false);

  const fetchCertifications = useCallback(async () => {
    try {
      const res = await fetch("/api/certifications");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.certifications || [])].sort(
          (a: Certification, b: Certification) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setCertifications(sorted);
      }
    } catch {
      toast.error("Failed to load certifications.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchCertifications();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchCertifications]);

  const handleOpenNew = () => {
    setEditing({
      name: "",
      issuer: "",
      description: "",
      logo: "/logo/csd-logo.svg",
      sortOrder: certifications.length,
      isActive: true,
    });
    setIsNew(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/certifications", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Certification ${isNew ? "added" : "updated"}!`);
        setEditing(null);
        fetchCertifications();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving certification.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= certifications.length) return;

    const current = certifications[index];
    const target = certifications[targetIdx];
    const reordered = [...certifications];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setCertifications(reordered);

    try {
      await Promise.all([
        fetch("/api/certifications", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/certifications", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Certification order updated.");
    } catch {
      toast.error("Failed to reorder items.");
      fetchCertifications();
    }
  };

  const handleToggleActive = async (cert: Certification) => {
    try {
      const res = await fetch("/api/certifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...cert, isActive: !cert.isActive }),
      });
      if (res.ok) {
        toast.success(cert.isActive ? "Badge hidden." : "Badge visible.");
        fetchCertifications();
      }
    } catch {
      toast.error("Toggle failed.");
    }
  };

  const handleDelete = async (cert: Certification) => {
    if (!cert._id) return;
    const ok = await confirm({
      title: "Delete Certification?",
      message: `Remove "${cert.name}" (${cert.issuer}) from Trust Badges?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/certifications?id=${String(cert._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Certification deleted.");
        fetchCertifications();
      } else {
        toast.error("Delete failed.");
      }
    } catch {
      toast.error("Network error during delete.");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quality & Compliance Certifications"
        subtitle="Manage ISO, PESO, MSME, and industrial safety compliance credentials displayed to enterprise buyers."
        count={certifications.length}
        countLabel="credentials"
        liveHref="/#certifications"
        onRefresh={() => {
          setLoading(true);
          void fetchCertifications();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Certification",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : certifications.length === 0 ? (
        <AdminEmptyState
          icon={<Award className="w-6 h-6" />}
          title="No certifications registered"
          description="Highlight ISO 9001, ATEX, PESO, and statutory credentials."
          actionLabel="Add Certification"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certifications.map((cert, idx) => (
            <div
              key={cert._id ? String(cert._id) : idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                cert.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 flex items-center justify-center p-2 shrink-0 overflow-hidden">
                    {cert.logo ? (
                      <img src={cert.logo} alt={cert.name} className="max-h-full max-w-full object-contain" />
                    ) : (
                      <Award className="w-6 h-6 text-red-600" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(cert)}
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      cert.isActive
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                        : "bg-slate-100 dark:bg-navy-800 text-slate-500"
                    }`}
                  >
                    {cert.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {cert.isActive ? "Active" : "Hidden"}
                  </button>
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                    {cert.issuer}
                  </span>
                  <h3 className="font-bold text-base text-navy-950 dark:text-white mt-0.5">
                    {cert.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {cert.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-navy-800">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move earlier"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === certifications.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move later"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...cert });
                      setIsNew(false);
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cert)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <AdminModal
          title={isNew ? "Add Certification" : `Edit "${editing.name}"`}
          icon={<Award className="w-4 h-4" />}
          maxWidth="lg"
          onClose={() => setEditing(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <ImageUploader
              label="Certification Seal / Badge Image"
              value={editing.logo || ""}
              onChange={(url) => setEditing({ ...editing, logo: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Standard / Certificate Name *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. ISO 9001:2015"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Issuing Authority *
                </label>
                <input
                  type="text"
                  required
                  value={editing.issuer}
                  onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                  placeholder="e.g. Bureau Veritas"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Compliance Scope Summary *
              </label>
              <textarea
                rows={3}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700"
                />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Visible on public site</span>
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-navy-800">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Credential</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
