"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AdminSidebar, { AdminTab } from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { AdminCommandPalette } from "@/components/admin/AdminCommandPalette";
import OverviewStats from "@/components/admin/OverviewStats";
import InquiryTable from "@/components/admin/InquiryTable";
import InquiryDetails from "@/components/admin/InquiryDetails";
import SubscribersTable from "@/components/admin/SubscribersTable";
import ProjectsManager from "@/components/admin/ProjectsManager";
import DatabaseHealth from "@/components/admin/DatabaseHealth";
import SectionsManager from "@/components/admin/SectionsManager";
import HeroSlidesManager from "@/components/admin/HeroSlidesManager";
import AboutManager from "@/components/admin/AboutManager";
import WebsiteSettingsManager from "@/components/admin/WebsiteSettingsManager";
import ServicesManager from "@/components/admin/ServicesManager";
import IndustriesManager from "@/components/admin/IndustriesManager";
import ClientsManager from "@/components/admin/ClientsManager";
import CertificationsManager from "@/components/admin/CertificationsManager";
import TestimonialsManager from "@/components/admin/TestimonialsManager";
import BlogManager from "@/components/admin/BlogManager";
import FaqManager from "@/components/admin/FaqManager";
import StatsManager from "@/components/admin/StatsManager";
import CtaManager from "@/components/admin/CtaManager";
import NavigationManager from "@/components/admin/NavigationManager";
import MediaManager from "@/components/admin/MediaManager";
import ChangePasswordModal from "@/components/admin/ChangePasswordModal";
import AdminLoading from "@/app/admin/loading";
import { AdminFeedbackProvider, useAdminFeedback } from "@/components/admin/ui";
import { Inquiry, InquiryStatus } from "@/models/Inquiry";
import { Subscriber } from "@/models/Subscriber";
import { Project } from "@/models/Project";

const VALID_ADMIN_TABS = new Set<AdminTab>([
  "overview",
  "sections",
  "hero",
  "about",
  "settings",
  "navigation",
  "services",
  "industries",
  "projects",
  "clients",
  "certifications",
  "testimonials",
  "blog",
  "faqs",
  "stats",
  "cta",
  "media",
  "inquiries",
  "subscribers",
  "health",
]);

function AdminDashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useAdminFeedback();

  const tabParam = searchParams.get("tab") as AdminTab | null;
  const activeTab: AdminTab = tabParam && VALID_ADMIN_TABS.has(tabParam) ? tabParam : "overview";

  const setActiveTab = useCallback(
    (tab: AdminTab) => {
      router.replace(`/admin?tab=${tab}`, { scroll: false });
    },
    [router]
  );

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);

  const [adminSession, setAdminSession] = useState<{
    email: string;
    role: string;
    name: string;
    mustChangePassword: boolean;
  } | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const [counts, setCounts] = useState({
    totalInquiries: 0,
    newInquiries: 0,
    contactedInquiries: 0,
    inReviewInquiries: 0,
    completedInquiries: 0,
    subscribers: 0,
    projects: 0,
  });

  // Inquiries State
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);
  const [inquiriesTotal, setInquiriesTotal] = useState(0);
  const [inquiriesPage, setInquiriesPage] = useState(1);
  const [inquiriesTotalPages, setInquiriesTotalPages] = useState(1);
  const [inquiriesSearch, setInquiriesSearch] = useState("");
  const [inquiriesStatusFilter, setInquiriesStatusFilter] = useState("All");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  // Subscribers State
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [subscribersLoading, setSubscribersLoading] = useState(true);
  const [subscribersSearch, setSubscribersSearch] = useState("");

  // Projects State
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  // Global Cmd/Ctrl + K Shortcut for Quick Jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setDbConnected(data.database === "connected");
    } catch {
      setDbConnected(false);
    }
  }, []);

  const fetchInquiries = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(inquiriesPage),
        limit: "10",
      });
      if (inquiriesSearch) params.set("search", inquiriesSearch);
      if (inquiriesStatusFilter !== "All") params.set("status", inquiriesStatusFilter);

      const res = await fetch(`/api/inquiries?${params.toString()}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setInquiries(data.inquiries || []);
        setInquiriesTotal(data.pagination?.total || 0);
        setInquiriesTotalPages(data.pagination?.totalPages || 1);

        if (data.counts) {
          setCounts((prev) => ({
            ...prev,
            totalInquiries: data.counts.all,
            newInquiries: data.counts.new,
            contactedInquiries: data.counts.contacted,
            inReviewInquiries: data.counts.inReview,
            completedInquiries: data.counts.completed,
          }));
        }
      }
    } catch {
      // Inquiries error handled silently on background load
    } finally {
      setInquiriesLoading(false);
    }
  }, [inquiriesPage, inquiriesSearch, inquiriesStatusFilter, router]);

  const fetchSubscribers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (subscribersSearch) params.set("search", subscribersSearch);

      const res = await fetch(`/api/newsletter?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSubscribers(data.subscribers || []);
        setCounts((prev) => ({ ...prev, subscribers: data.total || 0 }));
      }
    } catch {
      // Subscribers error handled silently
    } finally {
      setSubscribersLoading(false);
    }
  }, [subscribersSearch]);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects || []);
        setCounts((prev) => ({ ...prev, projects: data.total || 0 }));
      }
    } catch {
      // Projects error handled silently
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session");
      if (res.ok) {
        const data = await res.json();
        setAdminSession(data);
        if (data.mustChangePassword) {
          setPasswordModalOpen(true);
        }
      }
    } catch {
      // Session fetch error handled silently
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchSession();
      void checkHealth();
      void fetchInquiries();
      void fetchSubscribers();
      void fetchProjects();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchSession, checkHealth, fetchInquiries, fetchSubscribers, fetchProjects]);

  const handleStatusChange = async (id: string, newStatus: InquiryStatus) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Inquiry marked as ${newStatus}.`);
        fetchInquiries();
        if (selectedInquiry && String(selectedInquiry._id) === id) {
          setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        toast.error("Failed to update inquiry status.");
      }
    } catch {
      toast.error("Network error updating inquiry status.");
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Inquiry deleted.");
        fetchInquiries();
      } else {
        toast.error("Failed to delete inquiry.");
      }
    } catch {
      toast.error("Network error deleting inquiry.");
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      router.push("/admin/login");
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case "overview":
        return "Operations Overview";
      case "inquiries":
        return "Customer Inquiries & RFQs";
      case "subscribers":
        return "Newsletter Subscribers";
      case "projects":
        return "Projects & Case Studies";
      case "health":
        return "System & Storage Status";
      case "sections":
        return "Homepage Section Order & Visibility";
      case "hero":
        return "Hero Carousel Slides";
      case "about":
        return "About Section Content";
      case "settings":
        return "Website Settings & SEO";
      case "services":
        return "Services & Solutions";
      case "industries":
        return "Industries Served";
      case "clients":
        return "Clients & Partner Logos";
      case "certifications":
        return "Certifications & Standards";
      case "testimonials":
        return "Client Testimonials";
      case "blog":
        return "Technical Bulletins";
      case "faqs":
        return "Frequently Asked Questions";
      case "stats":
        return "Key Metrics & Stats";
      case "cta":
        return "Consultation CTA Banner";
      case "media":
        return "Media Library & Assets";
      case "navigation":
        return "Header Navigation Menu";
      default:
        return "Admin Portal";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-navy-950 text-slate-900 dark:text-slate-100 transition-colors">
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        inquiryCount={counts.newInquiries}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
        onLogout={handleLogout}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <AdminHeader
          title={getTabTitle()}
          dbConnected={dbConnected}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          adminEmail={adminSession?.email}
          adminRole={adminSession?.role}
          onOpenPasswordModal={() => setPasswordModalOpen(true)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "overview" && (
            <OverviewStats
              counts={counts}
              recentInquiries={inquiries}
              dbConnected={dbConnected}
              onSelectTab={setActiveTab}
              onViewInquiry={setSelectedInquiry}
              onFilterInquiries={(status) => {
                setInquiriesStatusFilter(status);
                setInquiriesPage(1);
                setActiveTab("inquiries");
              }}
            />
          )}

          {activeTab === "inquiries" && (
            <InquiryTable
              inquiries={inquiries}
              loading={inquiriesLoading}
              total={inquiriesTotal}
              page={inquiriesPage}
              totalPages={inquiriesTotalPages}
              search={inquiriesSearch}
              setSearch={(val) => {
                setInquiriesSearch(val);
                setInquiriesPage(1);
              }}
              statusFilter={inquiriesStatusFilter}
              setStatusFilter={(val) => {
                setInquiriesStatusFilter(val);
                setInquiriesPage(1);
              }}
              onPageChange={setInquiriesPage}
              onViewInquiry={setSelectedInquiry}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteInquiry}
            />
          )}

          {activeTab === "subscribers" && (
            <SubscribersTable
              subscribers={subscribers}
              loading={subscribersLoading}
              total={counts.subscribers}
              search={subscribersSearch}
              setSearch={setSubscribersSearch}
              onRefresh={fetchSubscribers}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsManager
              projects={projects}
              loading={projectsLoading}
              onRefresh={fetchProjects}
            />
          )}

          {activeTab === "sections" && <SectionsManager />}
          {activeTab === "hero" && <HeroSlidesManager />}
          {activeTab === "about" && <AboutManager />}
          {activeTab === "settings" && <WebsiteSettingsManager />}
          {activeTab === "services" && <ServicesManager />}
          {activeTab === "industries" && <IndustriesManager />}
          {activeTab === "clients" && <ClientsManager />}
          {activeTab === "certifications" && <CertificationsManager />}
          {activeTab === "testimonials" && <TestimonialsManager />}
          {activeTab === "blog" && <BlogManager />}
          {activeTab === "faqs" && <FaqManager />}
          {activeTab === "stats" && <StatsManager />}
          {activeTab === "cta" && <CtaManager />}
          {activeTab === "media" && <MediaManager />}
          {activeTab === "navigation" && <NavigationManager />}

          {activeTab === "health" && (
            <DatabaseHealth
              dbConnected={dbConnected}
              counts={counts}
              onRefresh={() => {
                checkHealth();
                fetchInquiries();
                fetchSubscribers();
                fetchProjects();
              }}
            />
          )}
        </main>
      </div>

      <AdminCommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectTab={setActiveTab}
        activeTab={activeTab}
      />

      {selectedInquiry && (
        <InquiryDetails
          inquiry={selectedInquiry}
          onClose={() => setSelectedInquiry(null)}
          onStatusChange={handleStatusChange}
          onDelete={handleDeleteInquiry}
        />
      )}

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        isForced={Boolean(adminSession?.mustChangePassword)}
        userEmail={adminSession?.email}
        onClose={() => setPasswordModalOpen(false)}
        onSuccess={() => {
          setPasswordModalOpen(false);
          setAdminSession((prev) => (prev ? { ...prev, mustChangePassword: false } : null));
        }}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminFeedbackProvider>
      <Suspense fallback={<AdminLoading />}>
        <AdminDashboardInner />
      </Suspense>
    </AdminFeedbackProvider>
  );
}
