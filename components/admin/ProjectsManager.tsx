"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Edit2,
  Trash2,
  Building,
  CheckCircle,
  XCircle,
  Star,
  MapPin,
  ExternalLink,
  FolderKanban,
  Loader2,
  Save,
} from "lucide-react";
import ImageUploader from "./ImageUploader";
import { Project } from "@/models/Project";
import { slugify } from "@/lib/utils";
import { AdminPageHeader, AdminModal, AdminEmptyState, useAdminFeedback } from "./ui";

interface ProjectsManagerProps {
  projects: Project[];
  loading: boolean;
  onRefresh: () => void;
}

const CATEGORIES = [
  "CCTV & Surveillance",
  "IT & Telecom",
  "Offshore Satcom",
  "Hydrometrology",
  "Industrial Automation",
  "Digitization & IoT",
];

interface ProjectFormState {
  title: string;
  slug: string;
  client: string;
  location: string;
  category: string;
  shortDescription: string;
  description: string;
  scope: string;
  completionDate: string;
  image: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
}

export default function ProjectsManager({
  projects,
  loading,
  onRefresh,
}: ProjectsManagerProps) {
  const { toast, confirm } = useAdminFeedback();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [slugTouched, setSlugTouched] = useState(false);

  const [formData, setFormData] = useState<ProjectFormState>({
    title: "",
    slug: "",
    client: "",
    location: "",
    category: CATEGORIES[0],
    shortDescription: "",
    description: "",
    scope: "",
    completionDate: "",
    image: "/images/industrial-facility.jpg",
    featured: false,
    active: true,
    sortOrder: 0,
  });

  const openAddModal = () => {
    setEditingProject(null);
    setSlugTouched(false);
    setFormData({
      title: "",
      slug: "",
      client: "",
      location: "",
      category: CATEGORIES[0],
      shortDescription: "",
      description: "",
      scope: "",
      completionDate: "",
      image: "/images/industrial-facility.jpg",
      featured: false,
      active: true,
      sortOrder: projects.length,
    });
    setModalOpen(true);
  };

  const openEditModal = (p: Project) => {
    setEditingProject(p);
    setSlugTouched(Boolean(p.slug));
    setFormData({
      title: p.title,
      slug: p.slug || slugify(p.title),
      client: p.client,
      location: p.location || "",
      category: p.category,
      shortDescription: p.shortDescription || "",
      description: p.description,
      scope: p.scope,
      completionDate: p.completionDate || "",
      image: p.image || "/images/industrial-facility.jpg",
      featured: p.featured,
      active: p.active,
      sortOrder: p.sortOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingProject
        ? `/api/projects/${editingProject._id}`
        : "/api/projects";
      const method = editingProject ? "PATCH" : "POST";

      const payload = {
        ...formData,
        slug: formData.slug.trim() ? slugify(formData.slug) : slugify(formData.title),
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editingProject ? "Project updated!" : "Project added to portfolio!");
        setModalOpen(false);
        onRefresh();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to save project.");
      }
    } catch {
      toast.error("Network error while saving project.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleProjectFlag = async (p: Project, field: "active" | "featured") => {
    if (!p._id) return;
    try {
      const res = await fetch(`/api/projects/${p._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !p[field] }),
      });
      if (res.ok) {
        toast.success(
          field === "active"
            ? p.active
              ? "Project hidden from public portfolio."
              : "Project published live."
            : p.featured
            ? "Removed featured badge."
            : "Marked as Featured."
        );
        onRefresh();
      } else {
        toast.error("Could not update project.");
      }
    } catch {
      toast.error("Update request failed.");
    }
  };

  const handleDelete = async (p: Project) => {
    if (!p._id) return;
    const ok = await confirm({
      title: "Delete Project?",
      message: `Permanently delete "${p.title}" (${p.client}) from the project portfolio?`,
      confirmLabel: "Delete Project",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/projects/${p._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Project deleted.");
        onRefresh();
      } else {
        toast.error("Failed to delete project.");
      }
    } catch {
      toast.error("Failed to delete project.");
    }
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = categoryFilter === "All" || p.category === categoryFilter;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        (p.location && p.location.toLowerCase().includes(q)) ||
        p.scope.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [projects, search, categoryFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Enterprise Project Portfolio"
        subtitle="Manage deployed installations, client case studies, scope summaries, and site locations."
        count={projects.length}
        countLabel="projects"
        liveHref="/projects"
        onRefresh={onRefresh}
        refreshing={loading}
        primaryAction={{
          label: "Add New Project",
          icon: <Plus className="w-4 h-4" />,
          onClick: openAddModal,
        }}
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search title, client, location, or scope...",
        }}
        filters={
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-xs font-semibold text-navy-950 dark:text-white focus:outline-none focus:border-red-500"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        }
      />

      {loading && projects.length === 0 ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <AdminEmptyState
          icon={<FolderKanban className="w-6 h-6" />}
          title={search || categoryFilter !== "All" ? "No matching projects" : "No projects published yet"}
          description="Add your turnkey deployments and client case studies to showcase CSD engineering capability."
          actionLabel="Add First Project"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={openAddModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <div
              key={String(project._id)}
              className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-44 bg-slate-900 overflow-hidden">
                  <Image
                    src={project.image || "/images/industrial-facility.jpg"}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-navy-950/85 text-white text-[10px] font-bold uppercase tracking-wider border border-white/10">
                      {project.category}
                    </span>
                    {project.featured && (
                      <span className="px-2 py-1 rounded-full bg-amber-400 text-navy-950 text-[10px] font-bold flex items-center gap-1 shadow-sm">
                        <Star className="w-2.5 h-2.5 fill-current" /> Featured
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleProjectFlag(project, "active")}
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      project.active
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-600 text-slate-200"
                    }`}
                  >
                    {project.active ? (
                      <>
                        <CheckCircle className="w-3 h-3" /> Active
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" /> Hidden
                      </>
                    )}
                  </button>
                  <div className="absolute bottom-3 left-3 right-3 text-white flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                    <span className="flex items-center gap-1 truncate">
                      <Building className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="truncate">{project.client}</span>
                    </span>
                    {project.location && (
                      <span className="flex items-center gap-1 text-slate-300 text-[11px] truncate">
                        <MapPin className="w-3 h-3 text-red-400 shrink-0" />
                        <span className="truncate">{project.location}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <h4 className="font-bold text-navy-950 dark:text-white text-base line-clamp-1">
                    {project.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {project.shortDescription || project.description}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50 dark:bg-navy-950/60 border-t border-slate-100 dark:border-navy-800 flex items-center justify-between gap-2">
                {project.slug ? (
                  <Link
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Case Study
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400">Draft</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleProjectFlag(project, "featured")}
                    title={project.featured ? "Unfeature" : "Mark Featured"}
                    className={`p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 transition-colors ${
                      project.featured
                        ? "text-amber-500 bg-amber-50 dark:bg-amber-950/40"
                        : "text-slate-400 hover:text-amber-500"
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${project.featured ? "fill-current" : ""}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    title="Edit Project"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    title="Delete Project"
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

      {modalOpen && (
        <AdminModal
          title={editingProject ? "Edit Project" : "Add New Enterprise Project"}
          subtitle="Complete all details to generate a rich case study page automatically."
          icon={<FolderKanban className="w-4 h-4" />}
          maxWidth="3xl"
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: slugTouched ? prev.slug : slugify(nextTitle),
                    }));
                  }}
                  placeholder="e.g. Refinery Fire & Gas Telemetry Network"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Client / Organization *
                </label>
                <input
                  type="text"
                  required
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  placeholder="e.g. ONGC Offshore Platform"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:border-red-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Site Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Hazira, Gujarat"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Completion Year / Date
                </label>
                <input
                  type="text"
                  value={formData.completionDate}
                  onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                  placeholder="e.g. Q4 2025"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                URL Slug (/projects/<span className="text-red-600 font-mono">{formData.slug || "auto-slug"}</span>)
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setFormData({ ...formData, slug: e.target.value });
                }}
                placeholder="refinery-telemetry-network"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-xs font-mono focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Short Card Summary (1-2 lines)
              </label>
              <input
                type="text"
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                placeholder="Concise summary displayed on portfolio cards..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Technical Execution Scope *
              </label>
              <input
                type="text"
                required
                value={formData.scope}
                onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                placeholder="e.g. Redundant Fiber Ring, ATEX Ex-d Cameras, PLC Interlock"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Full Case Study Description *
              </label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed overview of site challenge, engineered architecture, and commissioning outcome..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm focus:outline-none focus:border-red-500 resize-y"
              />
            </div>

            <ImageUploader
              label="Featured Project Cover Image *"
              required
              aspectRatio="video"
              value={formData.image}
              onChange={(url) => setFormData({ ...formData, image: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Highlight as Featured</span>
              </label>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Published Live</span>
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-navy-800">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{editingProject ? "Update Project" : "Create Project"}</span>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
