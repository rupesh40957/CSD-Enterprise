"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Building,
  ArrowUp,
  ArrowDown,
  Loader2,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import { Client } from "@/models";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

export default function ClientsManager() {
  const { toast, confirm } = useAdminFeedback();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");

  const fetchClients = useCallback(async () => {
    try {
      const res = await fetch("/api/clients");
      if (res.ok) {
        const data = await res.json();
        const sorted = [...(data.clients || [])].sort(
          (a: Client, b: Client) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );
        setClients(sorted);
      }
    } catch {
      toast.error("Failed to load clients.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchClients();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchClients]);

  const handleOpenNew = () => {
    setEditing({
      name: "",
      logo: "/logo/csd-logo.svg",
      website: "",
      sortOrder: clients.length,
      isActive: true,
      featured: true,
    });
    setIsNew(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/clients", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Client ${isNew ? "added" : "updated"} successfully!`);
        setEditing(null);
        fetchClients();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving client.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= clients.length) return;

    const current = clients[index];
    const target = clients[targetIdx];
    const reordered = [...clients];
    reordered[index] = { ...target, sortOrder: index };
    reordered[targetIdx] = { ...current, sortOrder: targetIdx };
    setClients(reordered);

    try {
      await Promise.all([
        fetch("/api/clients", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...target, sortOrder: index }),
        }),
        fetch("/api/clients", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...current, sortOrder: targetIdx }),
        }),
      ]);
      toast.success("Client display order updated.");
    } catch {
      toast.error("Failed to reorder clients.");
      fetchClients();
    }
  };

  const handleToggleActive = async (client: Client) => {
    try {
      const res = await fetch("/api/clients", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...client, isActive: !client.isActive }),
      });
      if (res.ok) {
        toast.success(client.isActive ? "Logo hidden." : "Logo visible.");
        fetchClients();
      }
    } catch {
      toast.error("Toggle failed.");
    }
  };

  const handleDelete = async (client: Client) => {
    if (!client._id) return;
    const ok = await confirm({
      title: "Delete Client Logo?",
      message: `Remove "${client.name}" from the Client & Partner Ecosystem?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/clients?id=${String(client._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Client deleted.");
        fetchClients();
      } else {
        toast.error("Delete failed.");
      }
    } catch {
      toast.error("Network error during delete.");
    }
  };

  const filtered = clients.filter(
    (c) => !search.trim() || c.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const canReorder = !search.trim();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Client & Partner Ecosystem"
        subtitle="Manage enterprise organization logos displayed across the public client showcase."
        count={clients.length}
        countLabel="clients"
        liveHref="/#clients"
        onRefresh={() => {
          setLoading(true);
          void fetchClients();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Add Client",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Filter clients by name...",
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState
          icon={<Building className="w-6 h-6" />}
          title="No clients found"
          description="Add PSU, energy, manufacturing, or telecom partners whose logos build buyer trust."
          actionLabel="Add First Client"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((client, idx) => (
            <div
              key={client._id ? String(client._id) : idx}
              className={`bg-white dark:bg-navy-900 rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all ${
                client.isActive
                  ? "border-slate-200 dark:border-navy-800 shadow-sm"
                  : "border-slate-200/70 dark:border-navy-800/50 opacity-65"
              }`}
            >
              <div className="space-y-3">
                <div className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-navy-800 flex items-center justify-center p-3 overflow-hidden">
                  {client.logo ? (
                    <img
                      src={client.logo}
                      alt={client.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <Building className="w-8 h-8 text-slate-300" />
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-navy-950 dark:text-white truncate">
                    {client.name}
                  </h3>
                  {client.website && (
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-600 truncate mt-0.5 max-w-full"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{client.website.replace(/^https?:\/\//, "")}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-navy-800">
                <div className="flex items-center gap-1">
                  {canReorder && (
                    <>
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
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleActive(client)}
                    title={client.isActive ? "Active" : "Hidden"}
                    className={`p-1 rounded border ${
                      client.isActive
                        ? "border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400"
                        : "border-slate-200 dark:border-navy-700 text-slate-400"
                    }`}
                  >
                    {client.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...client });
                      setIsNew(false);
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(client)}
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
          title={isNew ? "Add Client Logo" : `Edit "${editing.name}"`}
          icon={<Building className="w-4 h-4" />}
          maxWidth="lg"
          onClose={() => setEditing(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <ImageUploader
              label="Client / Partner Logo *"
              required
              value={editing.logo}
              onChange={(url) => setEditing({ ...editing, logo: url })}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Organization Name *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="e.g. ONGC"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Official Website (Optional)
              </label>
              <input
                type="text"
                value={editing.website || ""}
                onChange={(e) => setEditing({ ...editing, website: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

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
                <span>Visible</span>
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
                <span>Save Client</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
