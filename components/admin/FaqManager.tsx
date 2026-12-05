"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  HelpCircle,
  Plus,
  Edit3,
  Trash2,
  Save,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

interface Faq {
  _id?: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FAQ: Faq = {
  question: "",
  answer: "",
  category: "General",
  sortOrder: 0,
  isActive: true,
};

const CATEGORIES = [
  "General",
  "Industrial Automation",
  "Surveillance & Safety",
  "Offshore & Telecom",
  "Hydrometrology",
  "Procurement & SLAs",
  "IT & Network",
];

export default function FaqManager() {
  const { toast, confirm } = useAdminFeedback();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchFaqs = useCallback(async () => {
    try {
      const res = await fetch("/api/faqs");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.faqs || [])].sort(
          (a: Faq, b: Faq) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setFaqs(sorted);
      }
    } catch {
      toast.error("Failed to load FAQs.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchFaqs();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchFaqs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/faqs", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        toast.success(isNew ? "FAQ item added!" : "FAQ item updated!");
        setEditing(null);
        setIsNew(false);
        fetchFaqs();
      } else {
        const err = await res.json();
        toast.error(err.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (faq: Faq, direction: -1 | 1) => {
    const idx = faqs.findIndex((f) => f._id === faq._id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= faqs.length) return;

    const current = faqs[idx];
    const target = faqs[targetIdx];
    const reordered = [...faqs];
    reordered[idx] = { ...target, sortOrder: idx };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setFaqs(reordered);

    try {
      await Promise.all([
        fetch("/api/faqs", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: idx }),
        }),
        fetch("/api/faqs", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("FAQ order updated.");
    } catch {
      toast.error("Failed to save FAQ order.");
      fetchFaqs();
    }
  };

  const handleToggleActive = async (faq: Faq) => {
    try {
      const res = await fetch("/api/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...faq, isActive: !faq.isActive }),
      });
      if (res.ok) {
        toast.success(faq.isActive ? "FAQ hidden from site." : "FAQ published on site.");
        fetchFaqs();
      }
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleDelete = async (faq: Faq) => {
    if (!faq._id) return;
    const ok = await confirm({
      title: "Delete FAQ Item?",
      message: `Delete question "${faq.question}"?`,
      confirmLabel: "Delete FAQ",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/faqs?id=${faq._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("FAQ removed.");
        fetchFaqs();
      } else {
        toast.error("Failed to delete FAQ.");
      }
    } catch {
      toast.error("Delete failed.");
    }
  };

  const filtered = faqs.filter((f) => {
    const matchesCat = categoryFilter === "All" || f.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const canReorder = !search.trim() && categoryFilter === "All";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Frequently Asked Questions"
        subtitle="Manage technical and procurement Q&A accordions displayed to prospective clients."
        count={faqs.length}
        countLabel="FAQs"
        liveHref="/#faq"
        onRefresh={() => {
          setLoading(true);
          void fetchFaqs();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add FAQ",
          icon: <Plus className="w-4 h-4" />,
          onClick: () => {
            setEditing({ ...EMPTY_FAQ, sortOrder: faqs.length });
            setIsNew(true);
          },
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search questions or answers...",
        }}
        filters={
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-xs font-semibold text-navy-950 dark:text-white focus:outline-none focus:border-red-500"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        }
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState
          icon={<HelpCircle className="w-6 h-6" />}
          title="No FAQs match your filters"
          description="Add common pre-sales, SLA, or engineering compliance questions."
          actionLabel="Add FAQ"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={() => {
            setEditing({ ...EMPTY_FAQ, sortOrder: faqs.length });
            setIsNew(true);
          }}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((faq, idx) => {
            const isOpen = expandedId === faq._id;
            return (
              <div
                key={faq._id || idx}
                className={`bg-white dark:bg-navy-900 rounded-2xl border p-4 sm:p-5 transition-all ${
                  faq.isActive
                    ? "border-slate-200 dark:border-navy-800 shadow-sm"
                    : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {canReorder && (
                      <div className="flex flex-col gap-1 shrink-0 mt-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(faq, -1)}
                          aria-label="Move FAQ up"
                          className="p-1 rounded border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === filtered.length - 1}
                          onClick={() => handleMove(faq, 1)}
                          aria-label="Move FAQ down"
                          className="p-1 rounded border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : faq._id || null)}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300">
                          {faq.category}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-navy-950 dark:text-white flex items-center gap-2">
                        <span className="flex-1">{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </p>
                    </button>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(faq)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        faq.isActive
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50"
                          : "bg-slate-100 dark:bg-navy-800 text-slate-500 border-slate-200 dark:border-navy-700"
                      }`}
                    >
                      {faq.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{faq.isActive ? "Active" : "Hidden"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing({ ...faq });
                        setIsNew(false);
                      }}
                      title="Edit FAQ"
                      className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(faq)}
                      title="Delete FAQ"
                      className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-navy-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <AdminModal
          title={isNew ? "Add New FAQ" : "Edit FAQ Item"}
          subtitle="Clear, concise Q&A items improve enterprise buyer conversion."
          icon={<HelpCircle className="w-4 h-4" />}
          maxWidth="xl"
          onClose={() => {
            setEditing(null);
            setIsNew(false);
          }}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Question *
              </label>
              <input
                required
                value={editing.question}
                onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                placeholder="e.g. What SLA turnaround times do you provide for hazardous plants?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Answer *
              </label>
              <textarea
                required
                rows={4}
                value={editing.answer}
                onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
                placeholder="Provide a thorough engineering or procurement answer..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="w-4 h-4 rounded accent-red-600"
              />
              <span>Visible on public FAQ section</span>
            </label>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-navy-800">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsNew(false);
                }}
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
                <span>Save FAQ</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
