"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  FileText,
  ExternalLink,
  Loader2,
  Eye,
  EyeOff,
  X,
  PenLine,
} from "lucide-react";
import { BlogPost } from "@/models";
import ImageUploader from "./ImageUploader";
import { formatShortDate, slugify } from "@/lib/utils";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

export default function BlogManager() {
  const { toast, confirm } = useAdminFeedback();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [slugTouched, setSlugTouched] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/blog");
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch {
      toast.error("Failed to load technical bulletins.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchPosts();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchPosts]);

  const handleOpenNew = () => {
    setSlugTouched(false);
    setEditorMode("write");
    setEditing({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverImage: "/images/automation-hero.jpg",
      author: "CSD Engineering Desk",
      authorRole: "Technical Systems Architect",
      category: "Industrial Automation",
      tags: [],
      readTime: "4 min read",
      publishedAt: new Date(),
      featured: true,
      isPublished: true,
    });
    setTagInput("");
    setIsNew(true);
  };

  const handleOpenEdit = (post: BlogPost) => {
    setSlugTouched(Boolean(post.slug));
    setEditorMode("write");
    setEditing({
      ...post,
      tags: post.tags || [],
    });
    setTagInput("");
    setIsNew(false);
  };

  const addTag = (raw: string) => {
    if (!editing) return;
    const parts = raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setEditing({
      ...editing,
      tags: Array.from(new Set([...(editing.tags || []), ...parts])),
    });
    setTagInput("");
  };

  const removeTag = (index: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      tags: (editing.tags || []).filter((_, i) => i !== index),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    const finalTags = tagInput.trim()
      ? Array.from(
          new Set([
            ...(editing.tags || []),
            ...tagInput
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          ])
        )
      : editing.tags || [];

    const payload = {
      ...editing,
      slug: editing.slug?.trim() ? slugify(editing.slug) : slugify(editing.title),
      tags: finalTags,
    };

    try {
      const method = isNew ? "POST" : "PUT";
      const res = await fetch("/api/blog", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Bulletin ${isNew ? "published" : "updated"} successfully!`);
        setEditing(null);
        fetchPosts();
      } else {
        toast.error(data.error || "Save failed.");
      }
    } catch {
      toast.error("Network error while saving article.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (post: BlogPost) => {
    try {
      const res = await fetch("/api/blog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...post, isPublished: !post.isPublished }),
      });
      if (res.ok) {
        toast.success(post.isPublished ? "Moved to Drafts." : "Bulletin published live.");
        fetchPosts();
      }
    } catch {
      toast.error("Status toggle failed.");
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!post._id) return;
    const ok = await confirm({
      title: "Delete Technical Bulletin?",
      message: `Permanently delete "${post.title}"?`,
      confirmLabel: "Delete Article",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/blog?id=${String(post._id)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Article deleted.");
        fetchPosts();
      } else {
        toast.error("Delete failed.");
      }
    } catch {
      toast.error("Network error during delete.");
    }
  };

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && p.isPublished) ||
        (statusFilter === "draft" && !p.isPublished);
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [posts, search, statusFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Technical Bulletins & Articles"
        subtitle="Publish engineering field notes, automation insights, and deployment briefings."
        count={posts.length}
        countLabel="articles"
        liveHref="/blog"
        onRefresh={() => {
          setLoading(true);
          void fetchPosts();
        }}
        refreshing={loading}
        primaryAction={{
          label: "Write Article",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleOpenNew,
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search articles by title, category, or excerpt...",
        }}
        filters={
          <div className="flex items-center gap-1.5">
            {(["all", "published", "draft"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors ${
                  statusFilter === status
                    ? "bg-red-600 text-white"
                    : "bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-800"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <AdminEmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No technical bulletins found"
          description="Write field notes and whitepapers to build authority with industrial buyers."
          actionLabel="Write First Article"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPosts.map((post, idx) => (
            <div
              key={post._id ? String(post._id) : idx}
              className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-5 flex flex-col justify-between shadow-sm"
            >
              <div className="space-y-3">
                <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-navy-800">
                  {post.coverImage && (
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(post)}
                    className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      post.isPublished
                        ? "bg-emerald-500 text-white"
                        : "bg-amber-400 text-navy-950"
                    }`}
                  >
                    {post.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {post.isPublished ? "Published" : "Draft"}
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-bold text-red-600 dark:text-red-400">
                  <span>{post.category}</span>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{post.readTime}</span>
                </div>

                <h3 className="font-bold text-base text-navy-950 dark:text-white line-clamp-2 leading-snug">
                  {post.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-navy-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] text-slate-400 truncate">
                    {formatShortDate(post.publishedAt)}
                  </span>
                  {post.slug && post.isPublished && (
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
                    >
                      <ExternalLink className="w-3 h-3" /> Read
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(post)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                    title="Edit Post"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete Post"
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
          title={isNew ? "Publish Technical Article" : "Edit Technical Article"}
          subtitle="Switch between Write and Preview modes before saving live."
          icon={<FileText className="w-4 h-4" />}
          maxWidth="4xl"
          onClose={() => setEditing(null)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* Write / Preview Toggle */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-navy-800 pb-3">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-navy-800">
                <button
                  type="button"
                  onClick={() => setEditorMode("write")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    editorMode === "write"
                      ? "bg-white dark:bg-navy-800 text-navy-950 dark:text-white shadow-sm"
                      : "text-slate-500 hover:text-navy-950 dark:hover:text-white"
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" /> Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    editorMode === "preview"
                      ? "bg-white dark:bg-navy-800 text-navy-950 dark:text-white shadow-sm"
                      : "text-slate-500 hover:text-navy-950 dark:hover:text-white"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
              </div>

              <span className="text-xs text-slate-400">
                Word count: {editing.content.trim() ? editing.content.trim().split(/\s+/).length : 0}
              </span>
            </div>

            {editorMode === "preview" ? (
              <div className="rounded-2xl border border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-950 p-6 space-y-4">
                {editing.coverImage && (
                  <div className="relative h-56 rounded-xl overflow-hidden bg-slate-900">
                    <Image
                      src={editing.coverImage}
                      alt={editing.title || "Article cover"}
                      fill
                      sizes="(max-width: 768px) 100vw, 700px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400">
                  <span>{editing.category}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500">{editing.readTime}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500">{editing.author}</span>
                </div>
                <h1 className="text-2xl font-extrabold text-navy-950 dark:text-white">
                  {editing.title || "Untitled Article"}
                </h1>
                {editing.excerpt && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium border-l-2 border-red-600 pl-3">
                    {editing.excerpt}
                  </p>
                )}
                <div className="rich-text text-sm text-slate-700 dark:text-slate-300 space-y-3 whitespace-pre-line">
                  {editing.content || "Start writing content to preview it here."}
                </div>
              </div>
            ) : (
              <>
                <ImageUploader
                  label="Article Cover Image *"
                  required
                  aspectRatio="video"
                  value={editing.coverImage}
                  onChange={(url) => setEditing({ ...editing, coverImage: url })}
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Article Title *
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
                    placeholder="e.g. Designing Zero-Downtime Redundant PLC Rings in Refineries"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    URL Slug (/blog/<span className="text-red-600 font-mono">{editing.slug || "slug"}</span>)
                  </label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setEditing({ ...editing, slug: e.target.value });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Category *
                    </label>
                    <input
                      type="text"
                      required
                      value={editing.category}
                      onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Author Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editing.author}
                      onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Read Time *
                    </label>
                    <input
                      type="text"
                      required
                      value={editing.readTime}
                      onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                      placeholder="4 min read"
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Summary Excerpt *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editing.excerpt}
                    onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Article Body *
                  </label>
                  <textarea
                    rows={7}
                    required
                    value={editing.content}
                    onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                    placeholder="Write full article content..."
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500 font-sans"
                  />
                </div>

                {/* Tags Chips Builder */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 space-y-2.5">
                  <label className="block text-xs font-bold text-navy-950 dark:text-white">
                    Topic Tags ({(editing.tags || []).length})
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag(tagInput);
                        }
                      }}
                      placeholder="Add tag (e.g. SCADA, ATEX, Modbus) and press Enter"
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTag(tagInput)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(editing.tags || []).map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-xs"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(idx)}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-navy-800">
              <div className="flex items-center gap-5">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isPublished}
                    onChange={(e) =>
                      setEditing({ ...editing, isPublished: e.target.checked })
                    }
                    className="w-4 h-4 rounded accent-red-600"
                  />
                  <span>Publish Live</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="w-4 h-4 rounded accent-red-600"
                  />
                  <span>Featured</span>
                </label>
              </div>

              <div className="flex items-center gap-2.5">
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
                  <span>Save Bulletin</span>
                </button>
              </div>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
