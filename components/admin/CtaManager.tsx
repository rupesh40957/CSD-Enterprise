"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Megaphone, Save, Loader2, PhoneCall } from "lucide-react";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, useAdminFeedback } from "./ui";

interface CtaData {
  _id?: string;
  badge: string;
  heading: string;
  highlightedText: string;
  description: string;
  primaryButtonText: string;
  primaryButtonUrl: string;
  secondaryButtonText: string;
  secondaryButtonUrl: string;
  backgroundImage: string;
  emergencyContactText: string;
  emergencyContactPhone: string;
  isActive: boolean;
}

const EMPTY_CTA: CtaData = {
  badge: "Turnkey Engineering Support",
  heading: "Ready to Upgrade Your",
  highlightedText: "Industrial Infrastructure?",
  description:
    "Connect with our automation and systems integration specialists for site audits, custom BOQs, or 24/7 AMC support.",
  primaryButtonText: "Request Engineering Consultation",
  primaryButtonUrl: "#contact",
  secondaryButtonText: "Explore Capabilities",
  secondaryButtonUrl: "/services",
  backgroundImage: "/images/industrial-facility.jpg",
  emergencyContactText: "24/7 Emergency Support Desk",
  emergencyContactPhone: "+91 8355976842",
  isActive: true,
};

export default function CtaManager() {
  const { toast } = useAdminFeedback();
  const [cta, setCta] = useState<CtaData>(EMPTY_CTA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchCta = useCallback(async () => {
    try {
      const res = await fetch("/api/cta");
      if (res.ok) {
        const data = await res.json();
        if (data.cta) {
          setCta((prev) => ({ ...prev, ...data.cta }));
        }
      }
    } catch {
      toast.error("Failed to load CTA banner content.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchCta();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchCta]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/cta", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cta),
      });
      if (res.ok) {
        toast.success("CTA conversion banner updated!");
        fetchCta();
      } else {
        const err = await res.json();
        toast.error(err.error || "Save failed.");
      }
    } catch {
      toast.error("Network error saving CTA banner.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminPageHeader
        title="Consultation CTA Banner"
        subtitle="Configure the conversion banner displayed above the homepage contact area."
        liveHref="/#cta"
        onRefresh={() => {
          setLoading(true);
          void fetchCta();
        }}
        refreshing={loading}
        primaryAction={{
          label: saving ? "Saving..." : "Save Banner",
          icon: <Save className="w-4 h-4" />,
          onClick: () => handleSave(),
          disabled: saving || loading,
        }}
      />

      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Live Banner Preview */}
          <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-navy-950 via-slate-900 to-navy-950 border border-navy-800 p-6 sm:p-8 text-white relative">
            <div className="max-w-2xl space-y-3 relative z-10">
              {cta.badge && (
                <span className="inline-block px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-[11px] font-bold uppercase tracking-wider">
                  {cta.badge}
                </span>
              )}
              <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                {cta.heading}{" "}
                <span className="text-red-500">{cta.highlightedText}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {cta.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {cta.primaryButtonText && (
                  <span className="px-4 py-2 rounded-xl bg-red-600 text-xs font-bold">
                    {cta.primaryButtonText}
                  </span>
                )}
                {cta.secondaryButtonText && (
                  <span className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold">
                    {cta.secondaryButtonText}
                  </span>
                )}
              </div>
              {cta.emergencyContactPhone && (
                <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                  <PhoneCall className="w-3.5 h-3.5 text-red-400" />
                  <span>{cta.emergencyContactText}:</span>
                  <strong className="text-white">{cta.emergencyContactPhone}</strong>
                </p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 pb-4">
              <span className="text-sm font-bold text-navy-950 dark:text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-red-600" /> Banner Content
              </span>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={cta.isActive}
                  onChange={(e) => setCta({ ...cta, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-red-600"
                />
                <span>Banner Active on Site</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Eyebrow Badge
              </label>
              <input
                type="text"
                value={cta.badge}
                onChange={(e) => setCta({ ...cta, badge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Heading Prefix *
                </label>
                <input
                  required
                  type="text"
                  value={cta.heading}
                  onChange={(e) => setCta({ ...cta, heading: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Highlighted Phrase (Red Accent) *
                </label>
                <input
                  required
                  type="text"
                  value={cta.highlightedText}
                  onChange={(e) => setCta({ ...cta, highlightedText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Supporting Copy *
              </label>
              <textarea
                rows={3}
                required
                value={cta.description}
                onChange={(e) => setCta({ ...cta, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={cta.primaryButtonText}
                  onChange={(e) => setCta({ ...cta, primaryButtonText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Primary Button URL
                </label>
                <input
                  type="text"
                  value={cta.primaryButtonUrl}
                  onChange={(e) => setCta({ ...cta, primaryButtonUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={cta.secondaryButtonText}
                  onChange={(e) => setCta({ ...cta, secondaryButtonText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Secondary Button URL
                </label>
                <input
                  type="text"
                  value={cta.secondaryButtonUrl}
                  onChange={(e) => setCta({ ...cta, secondaryButtonUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Emergency Desk Label
                </label>
                <input
                  type="text"
                  value={cta.emergencyContactText}
                  onChange={(e) => setCta({ ...cta, emergencyContactText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Emergency Phone Number
                </label>
                <input
                  type="text"
                  value={cta.emergencyContactPhone}
                  onChange={(e) => setCta({ ...cta, emergencyContactPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <ImageUploader
              label="Optional Background Visual"
              aspectRatio="banner"
              value={cta.backgroundImage}
              onChange={(url) => setCta({ ...cta, backgroundImage: url })}
            />
          </div>
        </div>
      )}
    </form>
  );
}
