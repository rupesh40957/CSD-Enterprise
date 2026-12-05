"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Save, Building2, Phone, Share2, Search, Loader2 } from "lucide-react";
import { WebsiteSettings } from "@/models";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, useAdminFeedback } from "./ui";

type SettingsTab = "brand" | "contact" | "social" | "seo";

export default function WebsiteSettingsManager() {
  const { toast } = useAdminFeedback();
  const [activeSubTab, setActiveSubTab] = useState<SettingsTab>("brand");
  const [dirty, setDirty] = useState(false);

  const [settings, setSettings] = useState<WebsiteSettings>({
    companyName: "CSD Enterprises",
    tagline: "Unit of CSD Automation & Technologies",
    logo: "/logo/csd-logo.svg",
    favicon: "/logo/csd-favicon.png",
    phone: "+91 8355976842",
    altPhone: "9022248869",
    helpline: "+91 8355976842",
    email: "support@csdenterprises.in",
    address:
      "OM Plaza Commercial Complex, 60, 1st Floor, Nalasopara West, Mumbai, Maharashtra - 401203",
    workingHours: "Mon – Sat: 9:00 AM – 7:00 PM (24/7 On-Call Support)",
    googleMapsUrl: "https://maps.google.com",
    facebook: "https://www.facebook.com/profile.php?id=100007821287704",
    twitter: "https://www.x.com/@Shambhu86728236",
    linkedin: "https://www.linkedin.com/company/csd-enterprises",
    instagram: "",
    youtube: "",
    whatsapp: "918355976842",
    defaultSeoTitle: "CSD Enterprises | Industrial Automation & System Integration",
    defaultSeoDescription:
      "Delivering mission-critical PLC/SCADA, CCTV Surveillance, and Satcom solutions across India since 2019.",
    defaultSeoImage: "/images/automation-hero.jpg",
    copyrightText: "Copyright © 2019–2026 CSD Enterprises. All Rights Reserved.",
    privacyPolicyUrl: "",
    termsUrl: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
          setDirty(false);
        }
      }
    } catch {
      toast.error("Failed to load website settings.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchSettings();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchSettings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
    setDirty(true);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Website settings saved and applied live!");
        setDirty(false);
      } else {
        toast.error(data.error || "Failed to save settings.");
      }
    } catch {
      toast.error("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "brand", label: "Brand & Logo", icon: Building2 },
    { id: "contact", label: "Contact & Helplines", icon: Phone },
    { id: "social", label: "Social & Maps", icon: Share2 },
    { id: "seo", label: "SEO Defaults", icon: Search },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminPageHeader
        title="Website Settings & Brand Configuration"
        subtitle="Manage official brand identity, logo, support phones, social profiles, and metadata across the entire site."
        liveHref="/"
        onRefresh={() => {
          setLoading(true);
          void fetchSettings();
        }}
        refreshing={loading}
        primaryAction={{
          label: saving ? "Saving..." : dirty ? "Save Settings*" : "Save Settings",
          icon: <Save className="w-4 h-4" />,
          onClick: () => handleSave(),
          disabled: saving || loading,
        }}
      />

      {/* Focused Sub-Navigation Tabs */}
      <div className="bg-white dark:bg-navy-900 p-1.5 rounded-2xl border border-slate-200 dark:border-navy-800 flex sm:inline-flex flex-nowrap overflow-x-auto no-scrollbar gap-1 shadow-sm w-full sm:w-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[38px] whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        </div>
      ) : (
        <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 shadow-sm space-y-5">
          {activeSubTab === "brand" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Company Legal / Brand Name *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    required
                    value={settings.companyName}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Corporate Tagline *
                  </label>
                  <input
                    type="text"
                    name="tagline"
                    required
                    value={settings.tagline}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <ImageUploader
                  label="Official Brand Logo *"
                  required
                  value={settings.logo}
                  onChange={(url) => {
                    setSettings((prev) => ({ ...prev, logo: url }));
                    setDirty(true);
                  }}
                />
                <ImageUploader
                  label="Browser Favicon"
                  value={settings.favicon || "/logo/csd-favicon.png"}
                  onChange={(url) => {
                    setSettings((prev) => ({ ...prev, favicon: url }));
                    setDirty(true);
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Footer Copyright Notice *
                </label>
                <input
                  type="text"
                  name="copyrightText"
                  required
                  value={settings.copyrightText}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Privacy Policy URL (Optional)
                  </label>
                  <input
                    type="text"
                    name="privacyPolicyUrl"
                    value={settings.privacyPolicyUrl || ""}
                    onChange={handleChange}
                    placeholder="/privacy-policy"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Terms &amp; SLA URL (Optional)
                  </label>
                  <input
                    type="text"
                    name="termsUrl"
                    value={settings.termsUrl || ""}
                    onChange={handleChange}
                    placeholder="/terms"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>
          )}

          {activeSubTab === "contact" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Primary Support Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={settings.email}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Primary Office Phone *
                  </label>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={settings.phone}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Secondary Phone
                  </label>
                  <input
                    type="text"
                    name="altPhone"
                    value={settings.altPhone || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    24/7 Helpline Number
                  </label>
                  <input
                    type="text"
                    name="helpline"
                    value={settings.helpline || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    WhatsApp Number (Digits Only)
                  </label>
                  <input
                    type="text"
                    name="whatsapp"
                    value={settings.whatsapp || ""}
                    onChange={handleChange}
                    placeholder="918355976842"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Operational Working Hours *
                </label>
                <input
                  type="text"
                  name="workingHours"
                  required
                  value={settings.workingHours}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Corporate Headquarters Address *
                </label>
                <textarea
                  rows={2}
                  name="address"
                  required
                  value={settings.address}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          )}

          {activeSubTab === "social" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Google Maps Location URL
                </label>
                <input
                  type="text"
                  name="googleMapsUrl"
                  value={settings.googleMapsUrl || ""}
                  onChange={handleChange}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    LinkedIn Company URL
                  </label>
                  <input
                    type="text"
                    name="linkedin"
                    value={settings.linkedin || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Facebook Page URL
                  </label>
                  <input
                    type="text"
                    name="facebook"
                    value={settings.facebook || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Twitter / X Profile URL
                  </label>
                  <input
                    type="text"
                    name="twitter"
                    value={settings.twitter || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Instagram Profile URL
                  </label>
                  <input
                    type="text"
                    name="instagram"
                    value={settings.instagram || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    YouTube Channel URL
                  </label>
                  <input
                    type="text"
                    name="youtube"
                    value={settings.youtube || ""}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>
          )}

          {activeSubTab === "seo" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Default Search Engine Title *
                </label>
                <input
                  type="text"
                  name="defaultSeoTitle"
                  required
                  value={settings.defaultSeoTitle}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Default Meta Description *
                </label>
                <textarea
                  rows={3}
                  name="defaultSeoDescription"
                  required
                  value={settings.defaultSeoDescription}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <ImageUploader
                label="Social Share / OpenGraph Banner Image"
                aspectRatio="video"
                value={settings.defaultSeoImage || "/images/automation-hero.jpg"}
                onChange={(url) => {
                  setSettings((prev) => ({ ...prev, defaultSeoImage: url }));
                  setDirty(true);
                }}
              />
            </div>
          )}
        </div>
      )}

      {dirty && (
        <div className="sticky bottom-3 sm:bottom-4 z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-navy-950 text-white border border-red-500/40 shadow-xl">
          <span className="text-xs sm:text-sm font-medium">
            Unsaved website configuration changes pending.
          </span>
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save &amp; Publish Changes</span>
          </button>
        </div>
      )}
    </form>
  );
}
