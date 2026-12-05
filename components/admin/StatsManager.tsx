"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart3,
  Plus,
  Edit3,
  Trash2,
  Save,
  Loader2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  AdminPageHeader,
  AdminModal,
  AdminEmptyState,
  IconPicker,
  DynamicLucideIcon,
  useAdminFeedback,
} from "./ui";

interface StatItem {
  _id?: string;
  label: string;
  value: string;
  suffix: string;
  sublabel: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_STAT: StatItem = {
  label: "",
  value: "",
  suffix: "+",
  sublabel: "",
  icon: "Activity",
  sortOrder: 0,
  isActive: true,
};

export default function StatsManager() {
  const { toast, confirm } = useAdminFeedback();
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<StatItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.stats || [])].sort(
          (a: StatItem, b: StatItem) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setStats(sorted);
      }
    } catch {
      toast.error("Failed to load statistics.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchStats();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchStats]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/stats", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        toast.success(isNew ? "KPI metric created!" : "KPI metric updated!");
        setEditing(null);
        setIsNew(false);
        fetchStats();
      } else {
        const err = await res.json();
        toast.error(err.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving statistic.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= stats.length) return;

    const current = stats[index];
    const target = stats[targetIdx];
    const reordered = [...stats];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setStats(reordered);

    try {
      await Promise.all([
        fetch("/api/stats", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/stats", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Metric display order updated.");
    } catch {
      toast.error("Failed to reorder metrics.");
      fetchStats();
    }
  };

  const handleToggleActive = async (stat: StatItem) => {
    try {
      const res = await fetch("/api/stats", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...stat, isActive: !stat.isActive }),
      });
      if (res.ok) {
        toast.success(stat.isActive ? "Metric hidden." : "Metric visible.");
        fetchStats();
      }
    } catch {
      toast.error("Failed to update visibility.");
    }
  };

  const handleDelete = async (stat: StatItem) => {
    if (!stat._id) return;
    const ok = await confirm({
      title: "Delete Statistic?",
      message: `Remove "${stat.label}" (${stat.value}${stat.suffix}) from Key Metrics?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/stats?id=${stat._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Statistic deleted.");
        fetchStats();
      } else {
        toast.error("Delete failed.");
      }
    } catch {
      toast.error("Delete request failed.");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Key Metrics & Performance Counters"
        subtitle="Manage animated KPI cards shown across the homepage metrics strip."
        count={stats.length}
        countLabel="metrics"
        liveHref="/#stats"
        onRefresh={() => {
          setLoading(true);
          void fetchStats();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Metric",
          icon: <Plus className="w-4 h-4" />,
          onClick: () => {
            setEditing({ ...EMPTY_STAT, sortOrder: stats.length });
            setIsNew(true);
          },
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : stats.length === 0 ? (
        <AdminEmptyState
          icon={<BarChart3 className="w-6 h-6" />}
          title="No metrics configured"
          description="Highlight turnkey milestones such as projects delivered, SLA uptime, and years of engineering."
          actionLabel="Add First Metric"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={() => {
            setEditing({ ...EMPTY_STAT, sortOrder: 0 });
            setIsNew(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {stats.map((stat, idx) => (
            <div
              key={stat._id || idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                stat.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <DynamicLucideIcon name={stat.icon} className="w-5 h-5" />
                </div>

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
                    disabled={idx === stats.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move later"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <div className="text-3xl font-extrabold text-navy-950 dark:text-white tracking-tight">
                  {stat.value}
                  <span className="text-red-600 dark:text-red-400">{stat.suffix}</span>
                </div>
                <h3 className="text-sm font-bold text-navy-950 dark:text-white mt-1">{stat.label}</h3>
                {stat.sublabel && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.sublabel}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-navy-800">
                <button
                  type="button"
                  onClick={() => handleToggleActive(stat)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    stat.isActive
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50"
                      : "bg-slate-100 dark:bg-navy-800 text-slate-500 border-slate-200 dark:border-navy-700"
                  }`}
                >
                  {stat.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {stat.isActive ? "Active" : "Hidden"}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...stat });
                      setIsNew(false);
                    }}
                    title="Edit"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(stat)}
                    title="Delete"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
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
          title={isNew ? "Add Key Metric" : `Edit "${editing.label}"`}
          subtitle="Live card preview shows how this metric appears on the homepage."
          icon={<BarChart3 className="w-4 h-4" />}
          maxWidth="xl"
          onClose={() => {
            setEditing(null);
            setIsNew(false);
          }}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* Live Preview */}
            <div className="p-4 rounded-xl bg-slate-950 border border-navy-800 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-red-600/15 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                <DynamicLucideIcon name={editing.icon} className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">
                  {editing.value || "0"}
                  <span className="text-red-500">{editing.suffix}</span>
                </p>
                <p className="text-xs font-semibold text-slate-300">
                  {editing.label || "Metric Label"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Numeric / Display Value *
                </label>
                <input
                  required
                  value={editing.value}
                  onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                  placeholder="e.g. 250 or 99.9"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Suffix
                </label>
                <input
                  value={editing.suffix}
                  onChange={(e) => setEditing({ ...editing, suffix: e.target.value })}
                  placeholder="+, %, MW..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Metric Title *
                </label>
                <input
                  required
                  value={editing.label}
                  onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  placeholder="e.g. Projects Delivered"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Supporting Context
                </label>
                <input
                  value={editing.sublabel}
                  onChange={(e) => setEditing({ ...editing, sublabel: e.target.value })}
                  placeholder="e.g. Pan-India & Offshore sites"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <IconPicker
              value={editing.icon}
              onChange={(icon) => setEditing({ ...editing, icon })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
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
              <label className="flex items-center gap-2 text-sm cursor-pointer pt-5">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Visible on site</span>
              </label>
            </div>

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
                <span>Save Metric</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
