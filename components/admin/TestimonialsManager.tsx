"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Star,
  MessageSquare,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Testimonial } from "@/models";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

export default function TestimonialsManager() {
  const { toast, confirm } = useAdminFeedback();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [isNew, setIsNew] = useState(false);

  const fetchTestimonials = useCallback(async () => {
    try {
      const res = await fetch("/api/testimonials");
      if (res.ok) {
        const data = await res.json();
        setTestimonials(data.testimonials || []);
      }
    } catch {
      toast.error("Failed to load testimonials.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchTestimonials();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchTestimonials]);

  const handleOpenNew = () => {
    setEditing({
      name: "",
      designation: "",
      company: "",
      content: "",
      rating: 5,
      projectReference: "",
      featured: true,
      sortOrder: testimonials.length,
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
      const res = await fetch("/api/testimonials", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Testimonial ${isNew ? "added" : "updated"}!`);
        setEditing(null);
        fetchTestimonials();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: Testimonial) => {
    try {
      const res = await fetch("/api/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      });
      if (res.ok) {
        toast.success(item.isActive ? "Testimonial hidden." : "Testimonial published.");
        fetchTestimonials();
      }
    } catch {
      toast.error("Toggle failed.");
    }
  };

  const handleDelete = async (item: Testimonial) => {
    if (!item._id) return;
    const ok = await confirm({
      title: "Delete Testimonial?",
      message: `Remove quote from "${item.name}" (${item.company})?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/testimonials?id=${String(item._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Testimonial deleted.");
        fetchTestimonials();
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
        title="Client Testimonials & Reviews"
        subtitle="Manage verified quotes from engineering leads, plant heads, and enterprise procurement partners."
        count={testimonials.length}
        countLabel="reviews"
        liveHref="/#testimonials"
        onRefresh={() => {
          setLoading(true);
          void fetchTestimonials();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Testimonial",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : testimonials.length === 0 ? (
        <AdminEmptyState
          icon={<MessageSquare className="w-6 h-6" />}
          title="No testimonials published yet"
          description="Showcase customer endorsements and turnkey SLA satisfaction scores."
          actionLabel="Add Testimonial"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t, idx) => (
            <div
              key={t._id ? String(t._id) : idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                t.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < (t.rating || 5) ? "fill-current" : "text-slate-300 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(t)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      t.isActive
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                        : "bg-slate-100 dark:bg-navy-800 text-slate-500"
                    }`}
                  >
                    {t.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {t.isActive ? "Active" : "Hidden"}
                  </button>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-4 italic">
                  &ldquo;{t.content}&rdquo;
                </p>

                {t.projectReference && (
                  <span className="inline-block px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[10px] font-semibold text-red-700 dark:text-red-300">
                    {t.projectReference}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-navy-800">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-950 dark:text-white truncate">{t.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {t.designation}, {t.company}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...t });
                      setIsNew(false);
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t)}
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
          title={isNew ? "Add Client Testimonial" : `Edit Quote from ${editing.name}`}
          icon={<MessageSquare className="w-4 h-4" />}
          maxWidth="xl"
          onClose={() => setEditing(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Client / Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Organization / Company *
                </label>
                <input
                  type="text"
                  required
                  value={editing.company}
                  onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Designation / Title *
                </label>
                <input
                  type="text"
                  required
                  value={editing.designation}
                  onChange={(e) => setEditing({ ...editing, designation: e.target.value })}
                  placeholder="e.g. Chief Instrumentation Engineer"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Project Reference Badge
                </label>
                <input
                  type="text"
                  value={editing.projectReference || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, projectReference: e.target.value })
                  }
                  placeholder="e.g. Hazira PLC Modernization"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Quote Content *
              </label>
              <textarea
                rows={4}
                required
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Star Rating
                </label>
                <div className="flex items-center gap-1 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEditing({ ...editing, rating: star })}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= editing.rating
                            ? "text-amber-400 fill-current"
                            : "text-slate-300 dark:text-slate-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Featured</span>
              </label>

              <label className="flex items-center gap-2 text-sm cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Published</span>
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
                <span>Save Testimonial</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
