"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Navigation,
  Plus,
  Edit3,
  Trash2,
  Save,
  Loader2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

interface NavItem {
  _id?: string;
  label: string;
  href: string;
  sortOrder: number;
  isActive: boolean;
  isExternal?: boolean;
  badge?: string;
}

const EMPTY_NAV: NavItem = {
  label: "",
  href: "",
  sortOrder: 0,
  isActive: true,
  isExternal: false,
  badge: "",
};

const QUICK_ROUTES = [
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Technical Bulletins", href: "/blog" },
  { label: "About Section", href: "/#about" },
  { label: "Industries", href: "/#industries" },
  { label: "Contact / RFQ", href: "/#contact" },
];

export default function NavigationManager() {
  const { toast, confirm } = useAdminFeedback();
  const [navItems, setNavItems] = useState<NavItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<NavItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const fetchNavItems = useCallback(async () => {
    try {
      const res = await fetch("/api/navigation");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.items || [])].sort(
          (a: NavItem, b: NavItem) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setNavItems(sorted);
      }
    } catch {
      toast.error("Failed to load navigation items.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchNavItems();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchNavItems]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/navigation", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        toast.success(isNew ? "Navigation link created!" : "Navigation link updated!");
        setEditing(null);
        setIsNew(false);
        fetchNavItems();
      } else {
        const err = await res.json();
        toast.error(err.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving navigation link.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= navItems.length) return;

    const current = navItems[index];
    const target = navItems[targetIdx];
    const reordered = [...navItems];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setNavItems(reordered);

    try {
      await Promise.all([
        fetch("/api/navigation", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/navigation", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Menu order updated.");
    } catch {
      toast.error("Could not persist menu order.");
      fetchNavItems();
    }
  };

  const handleToggleActive = async (item: NavItem) => {
    try {
      const res = await fetch("/api/navigation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      });
      if (res.ok) {
        toast.success(item.isActive ? "Link hidden from navbar." : "Link enabled in navbar.");
        fetchNavItems();
      }
    } catch {
      toast.error("Failed to update link visibility.");
    }
  };

  const handleDelete = async (item: NavItem) => {
    if (!item._id) return;
    const ok = await confirm({
      title: "Delete Navigation Link?",
      message: `Remove "${item.label}" (${item.href}) from the site header menu?`,
      confirmLabel: "Delete Link",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/navigation?id=${item._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Navigation link removed.");
        fetchNavItems();
      } else {
        toast.error("Failed to remove link.");
      }
    } catch {
      toast.error("Delete request failed.");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Navigation Menu"
        subtitle="Manage top-bar header links, destination routes, and menu order."
        count={navItems.length}
        countLabel="links"
        liveHref="/"
        onRefresh={() => {
          setLoading(true);
          void fetchNavItems();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Nav Link",
          icon: <Plus className="w-4 h-4" />,
          onClick: () => {
            setEditing({ ...EMPTY_NAV, sortOrder: navItems.length });
            setIsNew(true);
          },
        }}
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : navItems.length === 0 ? (
        <AdminEmptyState
          icon={<Navigation className="w-6 h-6" />}
          title="No custom navigation items"
          description="Add links to structure the top navigation bar across public pages."
          actionLabel="Add First Nav Link"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={() => {
            setEditing({ ...EMPTY_NAV, sortOrder: 0 });
            setIsNew(true);
          }}
        />
      ) : (
        <div className="space-y-3">
          {navItems.map((item, idx) => (
            <div
              key={item._id || `${item.label}-${idx}`}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                item.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move up"
                    className="p-1 rounded border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === navItems.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move down"
                    className="p-1 rounded border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-navy-800 text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-navy-950 dark:text-white">{item.label}</h3>
                    {item.badge && (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300">
                        {item.badge}
                      </span>
                    )}
                    {item.isExternal && <ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate mt-0.5">
                    {item.href}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(item)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    item.isActive
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50"
                      : "bg-slate-100 dark:bg-navy-800 text-slate-500 border-slate-200 dark:border-navy-700"
                  }`}
                >
                  {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{item.isActive ? "Active" : "Hidden"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing({ ...item });
                    setIsNew(false);
                  }}
                  title="Edit"
                  className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  title="Delete"
                  className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <AdminModal
          title={isNew ? "Add Navigation Link" : `Edit "${editing.label}"`}
          subtitle="Recommended: keep 5–7 concise top-level navigation links."
          icon={<Navigation className="w-4 h-4" />}
          maxWidth="lg"
          onClose={() => {
            setEditing(null);
            setIsNew(false);
          }}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Menu Label *
                </label>
                <input
                  required
                  value={editing.label}
                  onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  placeholder="e.g. Solutions"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm text-navy-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Destination URL / Route *
                </label>
                <input
                  required
                  value={editing.href}
                  onChange={(e) => setEditing({ ...editing, href: e.target.value })}
                  placeholder="e.g. /services or /#contact"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-mono text-navy-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Quick Destination Presets:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ROUTES.map((route) => (
                  <button
                    key={route.href}
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        href: route.href,
                        label: editing.label || route.label,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors"
                  >
                    {route.label} ({route.href})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Optional Badge Text
                </label>
                <input
                  value={editing.badge || ""}
                  onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  placeholder="e.g. New"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm text-navy-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm text-navy-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Visible on site</span>
              </label>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isExternal || false}
                  onChange={(e) => setEditing({ ...editing, isExternal: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Open in new tab</span>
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
                <span>Save Link</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
