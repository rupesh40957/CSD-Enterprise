"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  ExternalLink,
  X,
  CheckCircle,
  Clock,
  ShieldAlert,
  MapPin,
  ArrowRight,
  PhoneCall,
} from "lucide-react";
import { Project } from "@/models/Project";

interface ProjectsShowcaseProps {
  projects?: Project[];
  headingAs?: "h1" | "h2";
}

export default function ProjectsShowcase({
  projects = [],
  headingAs = "h2",
}: ProjectsShowcaseProps) {
  const HeadingTag = headingAs;
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  if (!projects || projects.length === 0) return null;

  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))];

  const filteredProjects = projects.filter((p) => {
    if (activeCategory === "All") return true;
    return p.category === activeCategory;
  });

  const handleRequestSimilar = (projectTitle: string) => {
    setSelectedProject(null);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("csd:prefill-rfq", {
          detail: {
            solution: "Other Custom Turnkey Integration",
            note: `Interested in a similar turnkey project deployment to: ${projectTitle}`,
          },
        })
      );
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const top = contactEl.getBoundingClientRect().top + window.pageYOffset - 76;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  return (
    <section id="projects" className="py-8 sm:py-16 lg:py-24 bg-slate-50 dark:bg-navy-950/60 border-b border-slate-200 dark:border-navy-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-6 sm:mb-12">
          <span className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2 sm:mb-3">
            Landmark Integrations
          </span>
          <HeadingTag className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-navy-950 dark:text-white tracking-tight leading-snug">
            Delivering Excellence: Featured Projects
          </HeadingTag>
          <p className="mt-2 sm:mt-4 text-slate-600 dark:text-slate-300 text-[13px] sm:text-base lg:text-lg leading-relaxed">
            A proven record of mission-critical engineering deployments for national oil corporations,
            telecom pioneers, state law enforcement, and central hydrological agencies.
          </p>

          {/* Dynamic Category Filter Tabs */}
          <div className="w-full flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center justify-start sm:justify-center gap-2 mt-6 sm:mt-8 pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                type="button"
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 border btn-press cursor-pointer ${
                  activeCategory === cat
                    ? "bg-red-600 text-white border-red-600 shadow-md shadow-red-600/25"
                    : "bg-white dark:bg-navy-900/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-navy-800 hover:bg-slate-100 dark:hover:bg-navy-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid / Mobile Snap Carousel */}
        <div className="flex overflow-x-auto snap-x-mandatory no-scrollbar -mx-3 px-3 gap-3 pb-2 md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.slug || String(project._id)}
              className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none glass-panel rounded-2xl overflow-hidden group hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-300 shadow-sm flex flex-col justify-between card-hover app-card-press"
            >
              <div>
                {/* Project Image */}
                <div className="relative h-36 sm:h-48 w-full bg-navy-950 overflow-hidden">
                  <Image
                    src={project.image || "/images/industrial-facility.jpg"}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide uppercase bg-navy-900/90 text-red-400 border border-red-500/30 backdrop-blur-sm">
                      {project.category}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-3.5 sm:p-5 lg:p-6">
                  <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-red-600 dark:text-red-400 mb-1.5 sm:mb-2 gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                      <span className="truncate">{project.client}</span>
                    </div>
                    {project.location && (
                      <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 shrink-0">
                        <MapPin className="w-3 h-3" />
                        <span className="line-clamp-1">{project.location}</span>
                      </div>
                    )}
                  </div>

                  <h3 className="text-[15px] sm:text-lg font-bold text-navy-950 dark:text-white mb-1.5 sm:mb-2 line-clamp-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                    {project.slug ? (
                      <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                    ) : (
                      project.title
                    )}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed mb-2 sm:mb-4">
                    {project.shortDescription || project.description}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-3.5 sm:px-5 lg:px-6 pb-3.5 sm:pb-6 pt-0 flex items-center gap-2">
                <button
                  onClick={() => setSelectedProject(project)}
                  type="button"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-navy-900 dark:hover:bg-navy-800 border border-slate-200 dark:border-navy-700 transition-colors cursor-pointer"
                >
                  <span>Quick Scope</span>
                  <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-500" />
                </button>
                {project.slug && (
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-bold shadow-sm transition-colors"
                    title="Open Full Case Study"
                  >
                    <span>Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-red-600 dark:text-red-400 hover:underline"
          >
            <span>Explore Full Projects Portfolio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Interactive Project Scope Modal (Bottom Sheet on Mobile) */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-t-3xl sm:rounded-2xl max-w-2xl w-full p-4 pt-3 sm:p-8 shadow-2xl relative overflow-hidden max-h-[86dvh] overflow-y-auto app-bottom-sheet sm:mobile-sheet-up"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-navy-700 mx-auto mb-3 sm:hidden" />
            <button
              onClick={() => setSelectedProject(null)}
              type="button"
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400 mb-2">
              <Building2 className="w-4 h-4" />
              <span>{selectedProject.client}</span>
              <span className="text-slate-400">•</span>
              <span>{selectedProject.category}</span>
            </div>

            <h3 id="project-modal-title" className="text-xl sm:text-2xl font-extrabold text-navy-950 dark:text-white mb-4 pr-8">
              {selectedProject.title}
            </h3>

            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Project Background
                </h4>
                <p>{selectedProject.description}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Engineering Scope &amp; Technical Deliverables
                </h4>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{selectedProject.scope}</span>
                  </div>
                </div>
              </div>

              {selectedProject.location && (
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>Deployment Location: {selectedProject.location}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-navy-800">
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Execution Quality Verified</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Turnkey On-Site Deployment</span>
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto justify-end">
                  {selectedProject.slug && (
                    <Link
                      href={`/projects/${selectedProject.slug}`}
                      className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-navy-800 dark:hover:bg-navy-700 transition-colors"
                    >
                      Full Case Study
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRequestSimilar(selectedProject.title)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-sm cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Request Similar Scope</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
