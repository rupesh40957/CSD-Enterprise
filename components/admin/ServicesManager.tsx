"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Cpu,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Loader2,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import { Service } from "@/models";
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

export default function ServicesManager() {
  const { toast, confirm } = useAdminFeedback();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const [capInput, setCapInput] = useState("");
  const [sectorInput, setSectorInput] = useState("");

  const fetchServices = useCallback(async () => {
    try {
      const res = await fetch("/api/services");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.services || [])].sort(
          (a: Service, b: Service) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setServices(sorted);
      }
    } catch {
      toast.error("Failed to load services.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchServices();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchServices]);

  const handleOpenNew = () => {
    const nextNum = String(services.length + 1).padStart(2, "0");
    setSlugTouched(false);
    setEditingService({
      title: "",
      slug: "",
      number: nextNum,
      tagline: "",
      shortDescription: "",
      description: "",
      icon: "Cpu",
      image: "/images/automation-hero.jpg",
      targetIndustries: [],
      capabilities: [],
      featured: true,
      sortOrder: services.length,
      isActive: true,
    });
    setCapInput("");
    setSectorInput("");
    setIsNew(true);
  };

  const handleOpenEdit = (service: Service) => {
    setSlugTouched(Boolean(service.slug));
    setEditingService({
      ...service,
      capabilities: service.capabilities || [],
      targetIndustries: service.targetIndustries || [],
    });
    setCapInput("");
    setSectorInput("");
    setIsNew(false);
  };

  const addChip = (field: "capabilities" | "targetIndustries", rawValue: string) => {
    if (!editingService) return;
    const parts = rawValue
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existing = editingService[field] || [];
    const merged = Array.from(new Set([...existing, ...parts]));
    setEditingService({ ...editingService, [field]: merged });
    if (field === "capabilities") setCapInput("");
    else setSectorInput("");
  };

  const removeChip = (field: "capabilities" | "targetIndustries", index: number) => {
    if (!editingService) return;
    setEditingService({
      ...editingService,
      [field]: (editingService[field] || []).filter((_, i) => i !== index),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setSaving(true);

    // Flush any pending un-added text in chip inputs
    const finalCaps = capInput.trim()
      ? Array.from(new Set([...(editingService.capabilities || []), capInput.trim()]))
      : editingService.capabilities || [];
    const finalSectors = sectorInput.trim()
      ? Array.from(
          new Set([
            ...(editingService.targetIndustries || []),
            ...sectorInput
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          ])
        )
      : editingService.targetIndustries || [];

    const payload = {
      ...editingService,
      slug: editingService.slug?.trim()
        ? slugify(editingService.slug)
        : slugify(editingService.title),
      capabilities: finalCaps,
      targetIndustries: finalSectors,
    };

    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/services", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Service ${isNew ? "created" : "updated"} successfully!`);
        setEditingService(null);
        fetchServices();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving service.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= services.length) return;

    const current = services[index];
    const target = services[targetIdx];
    const reordered = [...services];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setServices(reordered);

    try {
      await Promise.all([
        fetch("/api/services", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/services", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Service order updated.");
    } catch {
      toast.error("Could not update display order.");
      fetchServices();
    }
  };

  const handleToggleActive = async (service: Service) => {
    try {
      const res = await fetch("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...service, isActive: !service.isActive }),
      });
      if (res.ok) {
        toast.success(service.isActive ? "Service hidden from catalog." : "Service published.");
        fetchServices();
      }
    } catch {
      toast.error("Status toggle failed.");
    }
  };

  const handleDelete = async (service: Service) => {
    if (!service._id) return;
    const ok = await confirm({
      title: "Delete Solution?",
      message: `Remove "${service.title}" from the Services catalog?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/services?id=${String(service._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Service deleted.");
        fetchServices();
      } else {
        toast.error("Failed to delete service.");
      }
    } catch {
      toast.error("Network error during delete.");
    }
  };

  const filtered = services.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      (s.tagline && s.tagline.toLowerCase().includes(q)) ||
      s.shortDescription.toLowerCase().includes(q)
    );
  });

  const canReorder = !search.trim();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Engineering Services & Verticals"
        subtitle="Manage core automation, surveillance, telecom, and IT solutions displayed across /services."
        count={services.length}
        countLabel="solutions"
        liveHref="/services"
        onRefresh={() => {
          setLoading(true);
          void fetchServices();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Service",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Filter services by name or tagline...",
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState
          icon={<Cpu className="w-6 h-6" />}
          title="No services found"
          description="Add your turnkey solution offerings, core capabilities, and target sectors."
          actionLabel="Add First Service"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((srv, idx) => (
            <div
              key={srv._id ? String(srv._id) : idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                srv.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <DynamicLucideIcon name={srv.icon} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                        Vertical {srv.number}
                      </span>
                      <h3 className="font-bold text-sm text-navy-950 dark:text-white truncate">
                        {srv.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(srv)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      srv.isActive
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                        : "bg-slate-100 dark:bg-navy-800 text-slate-500"
                    }`}
                  >
                    {srv.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {srv.isActive ? "Live" : "Hidden"}
                  </button>
                </div>

                {srv.image && (
                  <div className="relative h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-navy-800">
                    <Image
                      src={srv.image}
                      alt={srv.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}

                {srv.tagline && (
                  <p className="text-xs font-semibold text-navy-950 dark:text-slate-200 line-clamp-1">
                    {srv.tagline}
                  </p>
                )}

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {srv.shortDescription}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(srv.capabilities || []).slice(0, 3).map((cap, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 text-[10px] rounded bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-300"
                    >
                      {cap}
                    </span>
                  ))}
                  {(srv.capabilities || []).length > 3 && (
                    <span className="px-2 py-0.5 text-[10px] rounded bg-slate-100 dark:bg-navy-950 text-slate-400">
                      +{srv.capabilities.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-navy-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {canReorder && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move earlier"
                        className="p-1 rounded border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === filtered.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move later"
                        className="p-1 rounded border border-slate-200 dark:border-navy-700 text-slate-500 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  {srv.slug && (
                    <Link
                      href={`/services/${srv.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" /> Specs Page
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(srv)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit Service"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(srv)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete Service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingService && (
        <AdminModal
          title={isNew ? "Add Engineering Solution" : `Edit "${editingService.title}"`}
          subtitle="Define service capabilities, target sectors, icon badge, and cover imagery."
          icon={<Cpu className="w-4 h-4" />}
          maxWidth="3xl"
          onClose={() => setEditingService(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <ImageUploader
              label="Featured Vertical Cover *"
              required
              aspectRatio="video"
              value={editingService.image}
              onChange={(url) => setEditingService({ ...editingService, image: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Solution Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingService.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditingService((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: nextTitle,
                            slug: slugTouched ? prev.slug : slugify(nextTitle),
                          }
                        : null
                    );
                  }}
                  placeholder="e.g. Industrial Automation & PLC/SCADA"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Index Code *
                </label>
                <input
                  type="text"
                  required
                  value={editingService.number}
                  onChange={(e) =>
                    setEditingService({ ...editingService, number: e.target.value })
                  }
                  placeholder="01"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  URL Slug (/services/<span className="text-red-600 font-mono">{editingService.slug || "slug"}</span>)
                </label>
                <input
                  type="text"
                  value={editingService.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setEditingService({ ...editingService, slug: e.target.value });
                  }}
                  placeholder="industrial-automation-scada"
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Tagline / Value Headline *
                </label>
                <input
                  type="text"
                  required
                  value={editingService.tagline}
                  onChange={(e) =>
                    setEditingService({ ...editingService, tagline: e.target.value })
                  }
                  placeholder="Zero-downtime control systems for critical plants"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Short Card Summary *
              </label>
              <textarea
                rows={2}
                required
                value={editingService.shortDescription}
                onChange={(e) =>
                  setEditingService({ ...editingService, shortDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Detailed Technical Specification *
              </label>
              <textarea
                rows={4}
                required
                value={editingService.description}
                onChange={(e) =>
                  setEditingService({ ...editingService, description: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Interactive Chip Builders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 space-y-2.5">
                <label className="block text-xs font-bold text-navy-950 dark:text-white">
                  Technical Capabilities ({(editingService.capabilities || []).length})
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={capInput}
                    onChange={(e) => setCapInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addChip("capabilities", capInput);
                      }
                    }}
                    placeholder="Add capability & press Enter"
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => addChip("capabilities", capInput)}
                    className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 shrink-0"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(editingService.capabilities || []).map((cap, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-xs text-navy-950 dark:text-slate-200"
                    >
                      {cap}
                      <button
                        type="button"
                        onClick={() => removeChip("capabilities", idx)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 space-y-2.5">
                <label className="block text-xs font-bold text-navy-950 dark:text-white">
                  Target Sectors ({(editingService.targetIndustries || []).length})
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={sectorInput}
                    onChange={(e) => setSectorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addChip("targetIndustries", sectorInput);
                      }
                    }}
                    placeholder="e.g. Oil & Gas, Defense"
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => addChip("targetIndustries", sectorInput)}
                    className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 shrink-0"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(editingService.targetIndustries || []).map((sec, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-xs text-navy-950 dark:text-slate-200"
                    >
                      {sec}
                      <button
                        type="button"
                        onClick={() => removeChip("targetIndustries", idx)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <IconPicker
              value={editingService.icon}
              onChange={(icon) => setEditingService({ ...editingService, icon })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  value={editingService.sortOrder}
                  onChange={(e) =>
                    setEditingService({ ...editingService, sortOrder: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700"
                />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={editingService.featured}
                  onChange={(e) =>
                    setEditingService({ ...editingService, featured: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Featured on Home</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={editingService.isActive}
                  onChange={(e) =>
                    setEditingService({ ...editingService, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Active Live</span>
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-navy-800">
              <button
                type="button"
                onClick={() => setEditingService(null)}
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
                <span>Save Solution</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
