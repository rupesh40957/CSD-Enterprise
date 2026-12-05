"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  UploadCloud,
  X,
  RefreshCw,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  FileImage,
  Copy,
  FolderOpen,
  Search,
  Loader2,
} from "lucide-react";
import { AdminModal } from "./ui";

export interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
  helperText?: string;
  aspectRatio?: "square" | "video" | "banner" | "auto";
  previewHeight?: string;
  className?: string;
  access?: "public" | "private";
}

interface LibraryItem {
  url: string;
  filename: string;
  alt?: string;
}

const BUILTIN_ASSETS: LibraryItem[] = [
  { url: "/images/automation-hero.jpg", filename: "automation-hero.jpg", alt: "Industrial Control Room & SCADA Hero" },
  { url: "/images/industrial-facility.jpg", filename: "industrial-facility.jpg", alt: "Industrial Manufacturing & BMS Facility" },
  { url: "/images/network-cabling.jpg", filename: "network-cabling.jpg", alt: "Enterprise Fiber & OT Networking" },
  { url: "/images/csd-equipment-collage.jpg", filename: "csd-equipment-collage.jpg", alt: "CSD Engineering Hardware Suite" },
  { url: "/logo/csd-logo.svg", filename: "csd-logo.svg", alt: "CSD Enterprises Official Brand Mark" },
];

export default function ImageUploader({
  value,
  onChange,
  label,
  required = false,
  helperText,
  aspectRatio = "auto",
  previewHeight = "h-36",
  className = "",
  access = "public",
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [librarySearch, setLibrarySearch] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLibraryLoading(true);
    try {
      const res = await fetch("/api/media");
      if (res.ok) {
        const data = await res.json();
        const uploaded: LibraryItem[] = (data.media || []).map((m: { url: string; filename?: string; alt?: string }) => ({
          url: m.url,
          filename: m.filename || m.url.split("/").pop() || "Asset",
          alt: m.alt || "",
        }));
        const seen = new Set(uploaded.map((i) => i.url));
        const merged = [...uploaded, ...BUILTIN_ASSETS.filter((b) => !seen.has(b.url))];
        setLibraryItems(merged);
      } else {
        setLibraryItems(BUILTIN_ASSETS);
      }
    } catch {
      setLibraryItems(BUILTIN_ASSETS);
    } finally {
      setLibraryLoading(false);
    }
  };

  const handleUploadFile = async (file: File) => {
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (JPG, PNG, WebP, SVG, GIF).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File is too large (max 10MB). Please select a smaller image.");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("alt", file.name);
      formData.append("access", access);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Upload failed");
      }

      onChange(data.url);
      setShowUrlInput(false);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err instanceof Error ? err.message : "Failed to upload file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleUploadFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleUploadFile(files[0]);
    }
  };

  const handleCopyUrl = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyManualUrl = () => {
    if (manualUrl.trim()) {
      onChange(manualUrl.trim());
      setManualUrl("");
      setShowUrlInput(false);
    }
  };

  const filteredLibrary = libraryItems.filter((item) => {
    const q = librarySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.filename.toLowerCase().includes(q) ||
      (item.alt && item.alt.toLowerCase().includes(q)) ||
      item.url.toLowerCase().includes(q)
    );
  });

  const aspectClass =
    aspectRatio === "square"
      ? "sm:w-32 aspect-square"
      : aspectRatio === "video"
      ? "sm:w-52 aspect-video"
      : aspectRatio === "banner"
      ? "sm:w-56 aspect-[21/9]"
      : "sm:w-44";

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Label & Utility Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label ? (
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openLibrary}
            className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:underline flex items-center gap-1"
          >
            <FolderOpen className="w-3 h-3 text-red-600 dark:text-red-400" />
            <span>Browse Library</span>
          </button>
          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-[11px] font-medium text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
          >
            <LinkIcon className="w-3 h-3" />
            <span>{showUrlInput ? "Back to Upload" : "Paste URL"}</span>
          </button>
        </div>
      </div>

      {/* Manual URL Input drawer */}
      {showUrlInput && (
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 space-y-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="https://example.com/image.jpg or /images/..."
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-navy-900 border border-slate-300 dark:border-navy-700 focus:outline-none focus:border-red-500 dark:text-white"
            />
            <button
              type="button"
              onClick={handleApplyManualUrl}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Image Display Card OR Upload Dropzone */}
      {value ? (
        <div className="relative rounded-xl border border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-950 p-3 flex flex-col sm:flex-row items-center gap-3">
          <div
            className={`relative ${previewHeight} w-full ${aspectClass} rounded-lg overflow-hidden bg-slate-900 border border-slate-200 dark:border-navy-800 shrink-0 flex items-center justify-center`}
          >
            {value.startsWith("/") || value.startsWith("http") ? (
              <Image
                src={value}
                alt={label || "Uploaded Image"}
                fill
                sizes="(max-width: 640px) 100vw, 220px"
                className="object-contain p-1"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <FileImage className="w-8 h-8 text-slate-400" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2 w-full">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                <CheckCircle2 className="w-3 h-3" /> Image Selected
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-600 dark:text-slate-300">
              <span className="truncate flex-1" title={value}>
                {value}
              </span>
              <button
                type="button"
                onClick={handleCopyUrl}
                title="Copy URL"
                className="p-1 hover:text-red-500 transition-colors shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              {copied && <span className="text-[10px] text-emerald-500 font-sans">Copied!</span>}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition-colors"
              >
                {uploading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>Upload New</span>
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={openLibrary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-200/70 dark:bg-navy-800 hover:bg-slate-200 dark:hover:bg-navy-700 rounded-lg transition-colors"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Library</span>
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-6 transition-all duration-200 flex flex-col items-center justify-center text-center ${
            isDragging
              ? "border-red-500 bg-red-500/10 scale-[1.01]"
              : "border-slate-300 dark:border-navy-700 bg-slate-50/70 dark:bg-navy-950/60 hover:bg-slate-100 dark:hover:bg-navy-900 hover:border-red-500/50"
          }`}
        >
          {uploading ? (
            <div className="py-2 flex flex-col items-center gap-2">
              <RefreshCw className="w-8 h-8 text-red-500 animate-spin" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Uploading image to server...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-11 h-11 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-navy-950 dark:text-white">
                  Click to upload <span className="font-normal text-slate-500">or drag and drop</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  PNG, JPG, WebP, SVG or GIF (Max 10MB)
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {helperText && <p className="text-[11px] text-slate-400 mt-1">{helperText}</p>}

      {error && (
        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Asset Picker Modal */}
      {libraryOpen && (
        <AdminModal
          title="Choose From Media Library"
          subtitle="Select a previously uploaded image or built-in CSD visual asset"
          icon={<FolderOpen className="w-4 h-4" />}
          maxWidth="3xl"
          onClose={() => setLibraryOpen(false)}
        >
          <div className="p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search filenames or descriptions..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm text-navy-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {libraryLoading ? (
              <div className="py-16 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-red-600" />
              </div>
            ) : filteredLibrary.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No images found matching your search.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto pr-1">
                {filteredLibrary.map((asset) => {
                  const isCurrent = value === asset.url;
                  return (
                    <button
                      key={asset.url}
                      type="button"
                      onClick={() => {
                        onChange(asset.url);
                        setLibraryOpen(false);
                      }}
                      className={`group text-left rounded-xl border overflow-hidden bg-slate-50 dark:bg-navy-950 transition-all ${
                        isCurrent
                          ? "border-red-600 ring-2 ring-red-600/30"
                          : "border-slate-200 dark:border-navy-800 hover:border-red-400"
                      }`}
                    >
                      <div className="aspect-video relative bg-slate-900 overflow-hidden">
                        <img
                          src={asset.url}
                          alt={asset.alt || asset.filename}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {isCurrent && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                            Selected
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-semibold text-navy-950 dark:text-white truncate">
                          {asset.filename}
                        </p>
                        {asset.alt && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {asset.alt}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </AdminModal>
      )}
    </div>
  );
}

export { ImageUploader, ImageUploader as ImageUpload };
