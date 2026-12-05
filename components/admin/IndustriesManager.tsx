"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Factory,
  ArrowUp,
  ArrowDown,
  Loader2,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { Industry } from "@/models";
import { slugify } from "@/lib/utils";
import ImageUploader from "./ImageUploader";
import {
  AdminPageHeader,
  AdminModal,
  AdminEmptyState,
  IconPicker,
  DynamicLucideIcon,
  useAdminFeedback,
} from "./ui";

export default function IndustriesManager() {
  const { toast, confirm } = useAdminFeedback();
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Industry | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [solutionInput, setSolutionInput] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const fetchIndustries = useCallback(async () => {
    try {
      const res = await fetch("/api/industries");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.industries || [])].sort(
          (a: Industry, b: Industry) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setIndustries(sorted);
      }
    } catch {
      toast.error("Failed to load industries.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchIndustries();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchIndustries]);

  const handleOpenNew = () => {
    setSlugTouched(false);
    setSolutionInput("");
    setEditing({
      title: "",
      slug: "",
      description: "",
      image: "/images/industrial-facility.jpg",
      icon: "Factory",
      featured: true,
      sortOrder: industries.length,
      isActive: true,
      solutions: [],
    });
    setIsNew(true);
  };

  const handleOpenEdit = (ind: Industry) => {
    setSlugTouched(Boolean(ind.slug));
    setSolutionInput("");
    setEditing({ ...ind, solutions: ind.solutions || [] });
    setIsNew(false);
  };

  const addSolution = (raw: string) => {
    if (!editing) return;
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setEditing({
      ...editing,
      solutions: Array.from(new Set([...(editing.solutions || []), ...parts])),
    });
    setSolutionInput("");
  };

  const removeSolution = (idx: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      solutions: (editing.solutions || []).filter((_, i) => i !== idx),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    const finalSolutions = solutionInput.trim()
      ? Array.from(
          new Set([
            ...(editing.solutions || []),
            ...solutionInput
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          ])
        )
      : editing.solutions || [];

    const payload = {
      ...editing,
      slug: editing.slug?.trim() ? slugify(editing.slug) : slugify(editing.title),
      solutions: finalSolutions,
    };

    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/industries", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Industry ${isNew ? "added" : "updated"}!`);
        setEditing(null);
        fetchIndustries();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving industry.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= industries.length) return;

    const current = industries[index];
    const target = industries[targetIdx];
    const reordered = [...industries];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setIndustries(reordered);

    try {
      await Promise.all([
        fetch("/api/industries", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/industries", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Sector order updated.");
    } catch {
      toast.error("Failed to reorder industries.");
      fetchIndustries();
    }
  };

  const handleToggleActive = async (ind: Industry) => {
    try {
      const res = await fetch("/api/industries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...ind, isActive: !ind.isActive }),
      });
      if (res.ok) {
        toast.success(ind.isActive ? "Sector hidden." : "Sector published.");
        fetchIndustries();
      }
    } catch {
      toast.error("Toggle failed.");
    }
  };

  const handleDelete = async (ind: Industry) => {
    if (!ind._id) return;
    const ok = await confirm({
      title: "Delete Industry Sector?",
      message: `Remove "${ind.title}" from Industries Served?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/industries?id=${String(ind._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Industry deleted.");
        fetchIndustries();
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
        title="Industries & Target Sectors"
        subtitle="Manage core industrial sectors served across oil & gas, defense, energy, and telecom."
        count={industries.length}
        countLabel="sectors"
        liveHref="/#industries"
        onRefresh={() => {
          setLoading(true);
          void fetchIndustries();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Sector",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : industries.length === 0 ? (
        <AdminEmptyState
          icon={<Factory className="w-6 h-6" />}
          title="No target sectors configured"
          description="Add industry verticals such as Refineries, Defense Facilities, Marine Platforms, and Smart Grids."
          actionLabel="Add Sector"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {industries.map((ind, idx) => (
            <div
              key={ind._id ? String(ind._id) : idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                ind.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="space-y-3">
                <div className="relative h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-navy-800">
                  {ind.image && (
                    <Image
                      src={ind.image}
                      alt={ind.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute top-2.5 left-2.5 w-8 h-8 rounded-lg bg-navy-950/90 text-red-400 flex items-center justify-center border border-white/10">
                    <DynamicLucideIcon name={ind.icon} className="w-4 h-4" />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(ind)}
                    className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ind.isActive
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-600 text-slate-200"
                    }`}
                  >
                    {ind.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {ind.isActive ? "Live" : "Hidden"}
                  </button>
                </div>

                <div>
                  <h3 className="font-bold text-base text-navy-950 dark:text-white">{ind.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {ind.description}
                  </p>
                </div>

                {ind.solutions && ind.solutions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {ind.solutions.slice(0, 3).map((s, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-950 text-[10px] text-slate-600 dark:text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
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
                    disabled={idx === industries.length - 1}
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
                    onClick={() => handleOpenEdit(ind)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit Sector"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ind)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete Sector"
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
          title={isNew ? "Add Industry Sector" : `Edit "${editing.title}"`}
          icon={<Factory className="w-4 h-4" />}
          maxWidth="2xl"
          onClose={() => setEditing(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <ImageUploader
              label="Sector Photography *"
              required
              aspectRatio="video"
              value={editing.image}
              onChange={(url) => setEditing({ ...editing, image: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Sector Title *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: nextTitle,
                            slug: slugTouched ? prev.slug : slugify(nextTitle),
                          }
                        : null
                    );
                  }}
                  placeholder="e.g. Oil & Gas Refineries"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Slug Identifier
                </label>
                <input
                  type="text"
                  value={editing.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setEditing({ ...editing, slug: e.target.value });
                  }}
                  placeholder="oil-gas-refineries"
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Sector Overview *
              </label>
              <textarea
                rows={3}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 space-y-2.5">
              <label className="block text-xs font-bold text-navy-950 dark:text-white">
                Key Solutions Delivered ({(editing.solutions || []).length})
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={solutionInput}
                  onChange={(e) => setSolutionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSolution(solutionInput);
                    }
                  }}
                  placeholder="e.g. ESD Safety Systems, CCTV Perimeter"
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
                <button
                  type="button"
                  onClick={() => addSolution(solutionInput)}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(editing.solutions || []).map((sol, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-xs"
                  >
                    {sol}
                    <button
                      type="button"
                      onClick={() => removeSolution(idx)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <IconPicker
              value={editing.icon}
              onChange={(icon) => setEditing({ ...editing, icon })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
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
                <span>Active</span>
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
                <span>Save Sector</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
