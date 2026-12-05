import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import BlogSection from "@/components/BlogSection";
import CtaSection from "@/components/CtaSection";
import { getAllBlogPosts } from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Technical Bulletins & Engineering Insights",
  description:
    "Field-tested methodologies in PLC/SCADA integration, explosion-proof surveillance, and remote telemetry architectures.",
};

export default async function BlogDirectoryPage() {
  const { posts, settings, navigation, services } = await getAllBlogPosts();

  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#050b18] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar settings={settings} navItems={navigation} />

      <div className="flex-1 pt-24 sm:pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 dark:text-slate-200">Technical Bulletins</span>
          </nav>
        </div>

        {posts.length === 0 ? (
          <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
            <h1 className="text-3xl font-black text-navy-950 dark:text-white">
              Technical Bulletins &amp; Whitepapers
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Engineering bulletins will appear here as they are published from the Admin Portal.
            </p>
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600"
            >
              Contact Engineering Desk
            </Link>
          </div>
        ) : (
          <BlogSection blogPosts={posts} showSearch />
        )}

        <CtaSection />
      </div>

      <FloatingWhatsApp settings={settings} />
      <Footer settings={settings} services={services} navItems={navigation} />
    </main>
  );
}
