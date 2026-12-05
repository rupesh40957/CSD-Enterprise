"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Sparkles,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Loader2,
  Activity,
  X,
} from "lucide-react";
import { HeroSlide } from "@/models";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

export default function HeroSlidesManager() {
  const { toast, confirm } = useAdminFeedback();
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isNew, setIsNew] = useState(false);

  const fetchSlides = useCallback(async () => {
    try {
      const res = await fetch("/api/hero");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.slides || [])].sort(
          (a: HeroSlide, b: HeroSlide) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setSlides(sorted);
      }
    } catch {
      toast.error("Failed to load hero slides.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchSlides();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchSlides]);

  const handleOpenNew = () => {
    setEditingSlide({
      badge: "Active across 9+ States | 24/7 Operations",
      heading: "Empowering Industries with",
      highlightedText: "Advanced Automation & Satcom.",
      description:
        "Delivering turnkey PLC/SCADA, explosion-proof CCTV surveillance, and offshore telecom infrastructure since 2019.",
      primaryCtaText: "Explore Our Solutions",
      primaryCtaUrl: "/services",
      secondaryCtaText: "View Projects",
      secondaryCtaUrl: "/projects",
      image: "/images/automation-hero.jpg",
      systemUptime: "99.98% System Uptime",
      telemetryItems: [
        { label: "Flameproof SCADA & PLC", value: "Active" },
        { label: "Explosion-Proof CCTV", value: "Verified" },
      ],
      sortOrder: slides.length,
      isActive: true,
    });
    setIsNew(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;

    setSaving(true);
    try {
      const cleanedTelemetry = (editingSlide.telemetryItems || []).filter(
        (item) => item.label.trim() || item.value.trim()
      );
      const payload = { ...editingSlide, telemetryItems: cleanedTelemetry };

      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/hero", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Hero slide ${isNew ? "added" : "updated"}!`);
        setEditingSlide(null);
        fetchSlides();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving hero slide.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= slides.length) return;

    const current = slides[index];
    const target = slides[targetIdx];
    const reordered = [...slides];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setSlides(reordered);

    try {
      await Promise.all([
        fetch("/api/hero", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/hero", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Slide order updated.");
    } catch {
      toast.error("Could not update slide sequence.");
      fetchSlides();
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    try {
      const res = await fetch("/api/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...slide, isActive: !slide.isActive }),
      });
      if (res.ok) {
        toast.success(slide.isActive ? "Slide hidden from hero carousel." : "Slide activated.");
        fetchSlides();
      }
    } catch {
      toast.error("Failed to toggle slide status.");
    }
  };

  const handleDelete = async (slide: HeroSlide) => {
    if (!slide._id) return;
    const ok = await confirm({
      title: "Delete Hero Slide?",
      message: `Remove "${slide.heading} ${slide.highlightedText}" permanently?`,
      confirmLabel: "Delete Slide",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/hero?id=${String(slide._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Slide deleted.");
        fetchSlides();
      } else {
        toast.error("Delete failed.");
      }
    } catch {
      toast.error("Network error during delete.");
    }
  };

  const addTelemetryItem = () => {
    if (!editingSlide) return;
    setEditingSlide({
      ...editingSlide,
      telemetryItems: [...(editingSlide.telemetryItems || []), { label: "", value: "" }],
    });
  };

  const updateTelemetryItem = (idx: number, field: "label" | "value", val: string) => {
    if (!editingSlide) return;
    const updated = [...(editingSlide.telemetryItems || [])];
    updated[idx] = { ...updated[idx], [field]: val };
    setEditingSlide({ ...editingSlide, telemetryItems: updated });
  };

  const removeTelemetryItem = (idx: number) => {
    if (!editingSlide) return;
    setEditingSlide({
      ...editingSlide,
      telemetryItems: (editingSlide.telemetryItems || []).filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Hero Carousel Slides"
        subtitle="Manage the top homepage banner slides, calls to action, and live telemetry callout cards."
        count={slides.length}
        countLabel="slides"
        liveHref="/"
        onRefresh={() => {
          setLoading(true);
          void fetchSlides();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Hero Slide",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : slides.length === 0 ? (
        <AdminEmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="No hero slides configured"
          description="Create your first slide to customize the primary homepage hero experience."
          actionLabel="Add Hero Slide"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {slides.map((slide, idx) => (
            <div
              key={slide._id ? String(slide._id) : idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                slide.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="space-y-3">
                <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-navy-800">
                  {slide.image && (
                    <Image
                      src={slide.image}
                      alt={slide.heading || "Hero banner"}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-navy-950/85 text-white text-[10px] font-bold">
                    Slide #{idx + 1}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(slide)}
                    className={`absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      slide.isActive
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-700 text-slate-200"
                    }`}
                  >
                    {slide.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {slide.isActive ? "Active" : "Hidden"}
                  </button>
                </div>

                <div className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 line-clamp-1">
                  {slide.badge}
                </div>

                <h3 className="font-extrabold text-base text-navy-950 dark:text-white line-clamp-2 leading-snug">
                  {slide.heading} <span className="text-red-600 dark:text-red-400">{slide.highlightedText}</span>
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {slide.description}
                </p>

                {slide.telemetryItems && slide.telemetryItems.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {slide.telemetryItems.map((t, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-navy-950 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        {t.label}: <strong>{t.value}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-navy-800 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move slide left"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === slides.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move slide right"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSlide({
                        ...slide,
                        telemetryItems: slide.telemetryItems || [],
                      });
                      setIsNew(false);
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit Slide"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(slide)}
                    className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete Slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingSlide && (
        <AdminModal
          title={isNew ? "Create New Hero Slide" : "Edit Hero Slide"}
          subtitle="Configure headline hierarchy, banner photography, buttons, and telemetry tags."
          icon={<Sparkles className="w-4 h-4" />}
          maxWidth="3xl"
          onClose={() => setEditingSlide(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <ImageUploader
              label="Hero Banner Photograph *"
              aspectRatio="video"
              required
              value={editingSlide.image}
              onChange={(url) => setEditingSlide({ ...editingSlide, image: url })}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Eyebrow Badge Text *
              </label>
              <input
                type="text"
                required
                value={editingSlide.badge}
                onChange={(e) => setEditingSlide({ ...editingSlide, badge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Main Heading Prefix *
                </label>
                <input
                  type="text"
                  required
                  value={editingSlide.heading}
                  onChange={(e) => setEditingSlide({ ...editingSlide, heading: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Highlighted Phrase (Red Accent) *
                </label>
                <input
                  type="text"
                  required
                  value={editingSlide.highlightedText}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, highlightedText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Supporting Description *
              </label>
              <textarea
                rows={2}
                required
                value={editingSlide.description}
                onChange={(e) => setEditingSlide({ ...editingSlide, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Primary Button Label *
                </label>
                <input
                  type="text"
                  required
                  value={editingSlide.primaryCtaText}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, primaryCtaText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Primary Button URL *
                </label>
                <input
                  type="text"
                  required
                  value={editingSlide.primaryCtaUrl}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, primaryCtaUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Secondary Button Label *
                </label>
                <input
                  type="text"
                  required
                  value={editingSlide.secondaryCtaText}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, secondaryCtaText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Secondary Button URL *
                </label>
                <input
                  type="text"
                  required
                  value={editingSlide.secondaryCtaUrl}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, secondaryCtaUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            {/* Telemetry Editor */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-red-600 dark:text-red-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-950 dark:text-white">
                    System Uptime & Live Telemetry Chips
                  </span>
                </div>
                <button
                  type="button"
                  onClick={addTelemetryItem}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-red-600 hover:border-red-400"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Metric
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Floating Uptime Badge
                </label>
                <input
                  type="text"
                  value={editingSlide.systemUptime}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, systemUptime: e.target.value })
                  }
                  placeholder="99.98% System Uptime"
                  className="w-full px-3 py-2 rounded-lg text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              {(editingSlide.telemetryItems || []).length > 0 && (
                <div className="space-y-2">
                  {(editingSlide.telemetryItems || []).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => updateTelemetryItem(idx, "label", e.target.value)}
                        placeholder="Label (e.g. Flameproof SCADA)"
                        className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                      />
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) => updateTelemetryItem(idx, "value", e.target.value)}
                        placeholder="Value (e.g. Active)"
                        className="w-32 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeTelemetryItem(idx)}
                        aria-label="Remove metric"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  value={editingSlide.sortOrder}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, sortOrder: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer pt-5">
                <input
                  type="checkbox"
                  checked={editingSlide.isActive}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Active on homepage hero</span>
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-navy-800">
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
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
                <span>Save Slide</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
