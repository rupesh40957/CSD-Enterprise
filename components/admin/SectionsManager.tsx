"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff, Save, Layers, Loader2 } from "lucide-react";
import { HomeSection } from "@/models";
import { AdminPageHeader, AdminEmptyState, useAdminFeedback } from "./ui";

export default function SectionsManager() {
  const { toast } = useAdminFeedback();
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const refreshSections = useCallback(async () => {
    try {
      const res = await fetch("/api/home-sections");
      if (res.ok) {
        const data = await res.json();
        setSections(data.sections || []);
        setDirty(false);
      }
    } catch {
      toast.error("Failed to load home page sections.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/home-sections")
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled) {
          setSections(data.sections || []);
          setDirty(false);
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load home page sections.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const moveSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const updated = [...sections];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    setSections(updated.map((sec, idx) => ({ ...sec, sortOrder: idx })));
    setDirty(true);
  };

  const toggleActive = (index: number) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], isActive: !updated[index].isActive };
    setSections(updated);
    setDirty(true);
  };

  const handleTitleChange = (index: number, title: string) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], title };
    setSections(updated);
    setDirty(true);
  };

  const saveSections = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/home-sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Homepage section sequence and visibility published.");
        setDirty(false);
      } else {
        toast.error(data.error || "Failed to save section sequence.");
      }
    } catch {
      toast.error("Network error while saving sections.");
    } finally {
      setSaving(false);
    }
  };

  const activeCount = sections.filter((s) => s.isActive).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Home Page Section Order"
        subtitle="Control vertical display order and show/hide blocks on the public homepage. Title edits label the section internally."
        count={activeCount}
        countLabel="visible sections"
        liveHref="/"
        onRefresh={() => {
          setLoading(true);
          void refreshSections();
        }}
        refreshing={loading}
        primaryAction={{
          label: saving ? "Saving..." : dirty ? "Publish Changes*" : "Publish Order",
          onClick: saveSections,
          icon: <Save className="w-4 h-4" />,
          disabled: saving || loading,
        }}
      />

      {dirty && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs font-medium text-amber-800 dark:text-amber-300">
          <span>You have unsaved ordering or visibility changes. Click &quot;Publish Changes&quot; to apply them live.</span>
          <button
            type="button"
            onClick={saveSections}
            disabled={saving}
            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold shrink-0"
          >
            {saving ? "Publishing..." : "Publish Now"}
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-red-600" />
        </div>
      ) : sections.length === 0 ? (
        <AdminEmptyState
          icon={<Layers className="w-6 h-6" />}
          title="No home sections configured"
          description="Section layout items will appear here once initialized."
        />
      ) : (
        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <div
              key={sec.sectionType || idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                sec.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-70 bg-slate-50/70 dark:bg-navy-950/40"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, "up")}
                    title="Move section up"
                    aria-label={`Move ${sec.title} up`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, "down")}
                    title="Move section down"
                    aria-label={`Move ${sec.title} down`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-navy-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => handleTitleChange(idx, e.target.value)}
                      className="text-sm font-bold text-navy-950 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 focus:border-red-500 focus:outline-none px-0.5 py-0.5 min-w-[180px]"
                    />
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-950 text-slate-500 dark:text-slate-400">
                      #{sec.sectionType}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleActive(idx)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    sec.isActive
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/60"
                      : "bg-slate-100 dark:bg-navy-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-navy-700"
                  }`}
                >
                  {sec.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.isActive ? "Visible" : "Hidden"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
