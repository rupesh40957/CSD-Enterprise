"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Copy,
  CheckCircle2,
  Loader2,
  FileImage,
  UploadCloud,
} from "lucide-react";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

interface MediaItem {
  _id?: string;
  url: string;
  filename: string;
  alt: string;
  type: string;
  sizeBytes: number;
  createdAt: string;
}

export default function MediaManager() {
  const { toast, confirm } = useAdminFeedback();
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [newFilename, setNewFilename] = useState("");
  const [newAlt, setNewAlt] = useState("");
  const [adding, setAdding] = useState(false);

  const fetchMedia = useCallback(async () => {
    try {
      const res = await fetch("/api/media");
      if (res.ok) {
        const data = await res.json();
        setMedia(data.media || []);
      }
    } catch {
      toast.error("Failed to load media library.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchMedia();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchMedia]);

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(url);
    toast.success("Asset URL copied to clipboard.");
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDelete = async (item: MediaItem) => {
    if (!item._id) return;
    const ok = await confirm({
      title: "Remove Media Record?",
      message: `Remove "${item.filename}" from the Media Library index?`,
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/media?id=${item._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Media record deleted.");
        fetchMedia();
      } else {
        toast.error("Failed to delete media item.");
      }
    } catch {
      toast.error("Delete failed.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl || !newFilename) return;
    setAdding(true);
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: newUrl,
          filename: newFilename,
          alt: newAlt || newFilename,
          type: "image",
          sizeBytes: 0,
        }),
      });
      if (res.ok) {
        toast.success("Media URL registered.");
        setNewUrl("");
        setNewFilename("");
        setNewAlt("");
        setShowAddForm(false);
        fetchMedia();
      } else {
        const err = await res.json();
        toast.error(err.error || "Registration failed.");
      }
    } catch {
      toast.error("Network error registering URL.");
    } finally {
      setAdding(false);
    }
  };

  const filtered = media.filter(
    (m) =>
      !search ||
      m.filename.toLowerCase().includes(search.toLowerCase()) ||
      m.alt.toLowerCase().includes(search.toLowerCase()) ||
      m.url.toLowerCase().includes(search.toLowerCase())
  );

  const formatBytes = (bytes: number) => {
    if (!bytes) return "External / Static";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Media Library & Assets"
        subtitle="Upload images from your device or register external URLs for reuse across Projects, Services, Hero, and Bulletins."
        count={media.length}
        countLabel="assets"
        onRefresh={() => {
          setLoading(true);
          void fetchMedia();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Register URL",
          icon: <Upload className="w-4 h-4" />,
          onClick: () => setShowAddForm(true),
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search by filename, alt text, or URL...",
        }}
      />

      {/* Direct Device Upload Dropzone */}
      <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-5 sm:p-6 space-y-3 shadow-sm">
        <h3 className="text-sm font-bold text-navy-950 dark:text-white flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-red-600 dark:text-red-400" />
          Upload New Image File
        </h3>
        <ImageUploader
          value=""
          onChange={(url) => {
            if (url) {
              toast.success("Image uploaded and added to Media Library!");
              fetchMedia();
            }
          }}
          helperText="Drag and drop any PNG, JPG, WebP, SVG, or GIF (max 10MB) to index it in the library."
        />
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState
          icon={<FileImage className="w-6 h-6" />}
          title={search ? "No matching media files" : "No uploaded media files yet"}
          description="Upload an image above or register an image URL to build your asset catalog."
          actionLabel="Register Media URL"
          actionIcon={<Upload className="w-4 h-4" />}
          onAction={() => setShowAddForm(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item._id || item.url}
              className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="relative aspect-video bg-slate-100 dark:bg-navy-950 flex items-center justify-center overflow-hidden">
                {item.url.match(/\.(jpg|jpeg|png|gif|svg|webp)/i) || item.url.startsWith("/") || item.url.startsWith("http") ? (
                  <img
                    src={item.url}
                    alt={item.alt || item.filename}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <FileImage className="w-12 h-12 text-slate-300 dark:text-navy-600" />
                )}
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-bold text-navy-950 dark:text-white truncate">
                    {item.filename}
                  </p>
                  <p className="text-xs text-slate-400 font-mono truncate mt-0.5">{item.url}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1.5">
                    <span className="uppercase font-semibold">{item.type || "image"}</span>
                    <span>•</span>
                    <span>{formatBytes(item.sizeBytes)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-navy-800">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.url)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors ${
                      copied === item.url
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                        : "bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-navy-700"
                    }`}
                  >
                    {copied === item.url ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === item.url ? "Copied!" : "Copy URL"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.filename}`}
                    className="p-2 rounded-xl border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddForm && (
        <AdminModal
          title="Register External or Static Media URL"
          subtitle="Index an external CDN or /images/* file path inside the CMS library."
          icon={<ImageIcon className="w-4 h-4" />}
          maxWidth="lg"
          onClose={() => setShowAddForm(false)}
        >
          <form onSubmit={handleAdd} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Image URL or Path *
              </label>
              <input
                required
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                placeholder="/images/automation-hero.jpg or https://..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Display Filename *
                </label>
                <input
                  required
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  placeholder="facility-banner.jpg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Alt Text Description
                </label>
                <input
                  value={newAlt}
                  onChange={(e) => setNewAlt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  placeholder="Industrial automation control room"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-navy-800">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={adding || !newUrl || !newFilename}
                className="px-5 py-2 text-sm font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 inline-flex items-center gap-2"
              >
                {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                Register URL
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
