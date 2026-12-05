"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Calendar, ArrowRight, Search } from "lucide-react";
import { BlogPost } from "@/models";
import { formatShortDate } from "@/lib/utils";

interface BlogSectionProps {
  blogPosts?: BlogPost[];
  showSearch?: boolean;
}

export default function BlogSection({ blogPosts = [], showSearch = false }: BlogSectionProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(blogPosts.map((p) => p.category).filter(Boolean)))],
    [blogPosts]
  );

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogPosts.filter((p) => {
      const catOk = activeCategory === "All" || p.category === activeCategory;
      const searchOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [blogPosts, activeCategory, search]);

  if (!blogPosts || blogPosts.length === 0) return null;

  return (
    <section id="blog" className="py-14 sm:py-24 bg-slate-50 dark:bg-navy-950/60 border-b border-slate-200 dark:border-navy-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-3">
            Knowledge Hub &amp; Technical Bulletins
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 dark:text-white tracking-tight">
            Engineering Insights &amp; Operational Standards
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
            Stay updated with field-tested engineering methodologies in SCADA integration,
            hazardous-area safety compliance, and remote telemetry architectures.
          </p>

          {showSearch && (
            <div className="mt-8 w-full max-w-xl space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bulletins by topic or keyword..."
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl text-base sm:text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 text-slate-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
              {categories.length > 2 && (
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center justify-start sm:justify-center gap-2 pb-1 sm:pb-0">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        activeCategory === cat
                          ? "bg-red-600 text-white shadow-sm"
                          : "bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-navy-800"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Blog Cards Grid / Mobile Snap Showcase */}
        <div
          className={
            showSearch
              ? "grid grid-cols-1 md:grid-cols-3 gap-6"
              : "flex overflow-x-auto snap-x-mandatory no-scrollbar -mx-4 px-4 gap-4 pb-3 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-6"
          }
        >
          {filteredPosts.map((post) => (
            <div
              key={post.slug || String(post._id)}
              className={`${
                showSearch
                  ? ""
                  : "w-[84vw] max-w-[330px] shrink-0 snap-start md:w-auto md:max-w-none"
              } glass-panel rounded-2xl overflow-hidden group hover:border-red-500/40 transition-all duration-300 shadow-sm flex flex-col justify-between card-hover`}
            >
              <div>
                <div className="relative h-48 w-full bg-navy-950 overflow-hidden">
                  <Image
                    src={post.coverImage || "/images/industrial-facility.jpg"}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide uppercase bg-navy-900/90 text-red-400 border border-red-500/30 backdrop-blur-sm">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-red-500" />
                      <span>{formatShortDate(post.publishedAt)}</span>
                    </span>
                    {post.readTime && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-red-500" />
                        <span>{post.readTime}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-navy-950 dark:text-white mb-2 line-clamp-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                    <Link href={post.slug ? `/blog/${post.slug}` : "/blog"}>{post.title}</Link>
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-0">
                <Link
                  href={post.slug ? `/blog/${post.slug}` : "/blog"}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 hover:underline group-hover:translate-x-1 transition-all"
                >
                  <span>Read Technical Paper</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {!showSearch && (
          <div className="mt-10 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-red-600 dark:text-red-400 hover:underline"
            >
              <span>Browse All Technical Bulletins</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
