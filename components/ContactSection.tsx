"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import { WebsiteSettings, Service } from "@/models";
import { FULL_SERVICES_CATALOG, SERVICE_VERTICALS } from "@/lib/services-catalog";

interface ContactSectionProps {
  settings?: WebsiteSettings | null;
  services?: Service[];
}

const QUICK_CHIPS = [
  { label: "V-SAT & SCADA", match: "V-SAT Services" },
  { label: "Explosion-Proof CCTV", match: "CCTV Surveillance" },
  { label: "Weather / Water (AWS)", match: "Automatic Weather Stations (AWS)" },
  { label: "OFC & IT Network", match: "OFC Network Establishment" },
  { label: "Comprehensive AMC", match: "Comprehensive AMC Services" },
];

export default function ContactSection({
  settings: initialSettings,
  services = [],
}: ContactSectionProps = {}) {
  const [clientSettings, setClientSettings] = useState<WebsiteSettings | null>(
    initialSettings || null
  );

  useEffect(() => {
    if (!initialSettings) {
      let isMounted = true;
      fetch("/api/settings")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isMounted && data?.settings) {
            setClientSettings(data.settings);
          }
        })
        .catch(() => {});
      return () => {
        isMounted = false;
      };
    }
  }, [initialSettings]);

  const settings = initialSettings || clientSettings;

  const helpline = settings?.helpline || settings?.phone || "+91 8355976842";
  const helplineClean = helpline.replace(/\s+/g, "");

  const rawWhatsapp =
    settings?.whatsapp ||
    settings?.helpline ||
    settings?.phone ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    "918355976842";
  const waDigits = rawWhatsapp.replace(/\D/g, "");
  const waPhone = waDigits.length === 10 ? `91${waDigits}` : waDigits;
  const whatsappDisplay =
    waDigits.length === 10
      ? `+91 ${waDigits}`
      : waDigits.length === 12 && waDigits.startsWith("91")
      ? `+91 ${waDigits.slice(2)}`
      : rawWhatsapp;
  const whatsappUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(
    "Hello CSD Enterprises, I would like to inquire about your turnkey solutions and services."
  )}`;

  const primaryPhone = settings?.phone || "+91 8355976842";
  const altPhone = settings?.altPhone;
  const emailAddr = settings?.email || "support@csdenterprises.in";
  const addressText =
    settings?.address ||
    "OM Plaza Commercial Complex, 60, 1st Floor, Nalasopara West, Mumbai, Maharashtra - 401203";

  // Build grouped solution options dynamically
  const groupedSolutions = useMemo(() => {
    const groups: { label: string; options: string[] }[] = SERVICE_VERTICALS.filter(
      (v) => v.id !== "all"
    ).map((v) => ({
      label: v.label,
      options: FULL_SERVICES_CATALOG.filter((s) => s.verticalId === v.id).map((s) => s.title),
    }));

    const customServices = services
      .filter(
        (db) =>
          db.isActive &&
          !FULL_SERVICES_CATALOG.some((c) => c.title.toLowerCase() === db.title.toLowerCase())
      )
      .map((db) => db.title);

    if (customServices.length > 0) {
      groups.push({ label: "Specialized Verticals", options: customServices });
    }
    groups.push({
      label: "Custom Engineering",
      options: ["Other Custom Turnkey Integration"],
    });
    return groups;
  }, [services]);

  const allOptionTitles = useMemo(
    () => groupedSolutions.flatMap((g) => g.options),
    [groupedSolutions]
  );

  const [formData, setFormData] = useState({
    fullName: "",
    workEmail: "",
    phone: "",
    organization: "",
    solution: FULL_SERVICES_CATALOG[0].title,
    message: "",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  // Listen for URL ?solution= / ?ref= params and custom csd:prefill-rfq events
  useEffect(() => {
    const applyPrefill = (sol?: string | null, note?: string | null) => {
      setFormData((prev) => {
        let matched = prev.solution;
        if (sol) {
          const exact = allOptionTitles.find((t) => t.toLowerCase() === sol.toLowerCase());
          const partial = allOptionTitles.find((t) =>
            t.toLowerCase().includes(sol.toLowerCase().slice(0, 10))
          );
          matched = exact || partial || sol;
        }
        return {
          ...prev,
          solution: matched,
          message:
            note && !prev.message.includes(note)
              ? prev.message
                ? `${note}\n${prev.message}`
                : note
              : prev.message,
        };
      });
      setStatus("idle");
    };

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sol = params.get("solution");
      const ref = params.get("ref");
      if (sol || ref) {
        applyPrefill(
          sol,
          ref ? `Interested in a similar turnkey deployment to: ${ref}` : null
        );
      }

      const handler = (ev: Event) => {
        const custom = ev as CustomEvent<{ solution?: string; note?: string }>;
        applyPrefill(custom.detail?.solution, custom.detail?.note);
      };
      window.addEventListener("csd:prefill-rfq", handler);
      return () => window.removeEventListener("csd:prefill-rfq", handler);
    }
  }, [allOptionTitles]);

  const validateField = (name: string, value: string): string => {
    const trimmed = value.trim();
    if (name === "fullName" && trimmed.length < 2) return "Enter at least 2 characters.";
    if (name === "workEmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
      return "Enter a valid work email (e.g. name@company.com).";
    if (name === "phone" && (trimmed.length < 8 || !/^[+0-9\s\-()]+$/.test(trimmed)))
      return "Enter a valid phone number (8+ digits).";
    if (name === "organization" && trimmed.length < 2)
      return "Enter your company or organization name.";
    if (name === "message" && trimmed.length < 10)
      return "Please share at least 10 characters about your project scope.";
    return "";
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const err = validateField(name, value);
    setFieldErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: Record<string, string> = {};
    (["fullName", "workEmail", "phone", "organization", "message"] as const).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) errors[key] = err;
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus("error");
      setFeedbackMessage("Please review the highlighted fields before submitting.");
      return;
    }

    setStatus("loading");
    setFeedbackMessage("");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setFeedbackMessage(data.error || "Failed to submit inquiry. Please try again.");
        return;
      }

      setStatus("success");
      setFeedbackMessage(
        "Thank you. Your request for proposal has been logged with CSD Enterprises engineering office. An engineering consultant will review your specifications and contact you shortly."
      );
      setFieldErrors({});
      setFormData({
        fullName: "",
        workEmail: "",
        phone: "",
        organization: "",
        solution: FULL_SERVICES_CATALOG[0].title,
        message: "",
      });
    } catch {
      setStatus("error");
      setFeedbackMessage(`Network error. Please email ${emailAddr} directly.`);
    }
  };

  return (
    <section id="contact" className="py-8 sm:py-16 lg:py-24 bg-slate-50 dark:bg-navy-950/70 border-b border-slate-200 dark:border-navy-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 items-start">
          {/* Contact Info Column (Appears Below RFQ Form on Mobile for Faster Lead Capture) */}
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-4 sm:space-y-6">
            <div>
              <span className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2 sm:mb-3 inline-block">
                Direct Engineering Inquiries &amp; 24*7 Support
              </span>
              <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-navy-950 dark:text-white tracking-tight leading-snug">
                Initiate a Technical Consultation
              </h2>
              <p className="mt-2 sm:mt-4 text-slate-600 dark:text-slate-300 text-[13px] sm:text-base leading-relaxed">
                Connect directly with our senior automation, hydrometrology, and satcom architects.
                Whether drafting an RFQ for a hazardous process plant or expanding statewide telemetry,
                we provide rigorous proposals and turnkey execution.
              </p>
            </div>

            <div className="space-y-4">
              {/* Primary 24*7 Hotline */}
              <div className="p-4 rounded-xl glass-panel flex items-start gap-4 shadow-sm border border-red-500/30 bg-red-500/5">
                <div className="w-10 h-10 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                      24*7 Dedicated Operations Helpline
                    </h4>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                    <a
                      href={`tel:${helplineClean}`}
                      className="text-base font-extrabold text-navy-950 dark:text-white hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      {helpline}
                    </a>
                    {waPhone && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/30 transition-all btn-press"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat on WhatsApp</span>
                      </a>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Call helpline or message anytime on WhatsApp ({whatsappDisplay})
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl glass-panel flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Corporate Office Lines
                  </h4>
                  <div className="text-sm font-semibold text-navy-950 dark:text-white mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      href={`tel:${primaryPhone.replace(/\s+/g, "")}`}
                      className="hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      {primaryPhone}
                    </a>
                    {altPhone && (
                      <>
                        <span>•</span>
                        <a
                          href={`tel:${altPhone.replace(/\s+/g, "")}`}
                          className="hover:text-red-600 dark:hover:text-red-400 transition-colors"
                        >
                          {altPhone}
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl glass-panel flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Official Corporate Email
                  </h4>
                  <a
                    href={`mailto:${emailAddr}`}
                    className="text-sm font-semibold text-navy-950 dark:text-white mt-0.5 hover:text-red-600 dark:hover:text-red-400 transition-colors block"
                  >
                    {emailAddr}
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-xl glass-panel flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Corporate Headquarters
                  </h4>
                  <p className="text-xs sm:text-sm font-semibold text-navy-950 dark:text-white mt-0.5">
                    {addressText}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-100 dark:bg-navy-900/60 border border-slate-200 dark:border-navy-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-500 shrink-0" />
                <span>Response SLA: Within 4 Business Hours for Industrial RFQs &amp; AMC</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
                <span>Standard NDA &amp; Industrial Confidentiality Guaranteed</span>
              </div>
            </div>
          </div>

          {/* Guided RFQ Form Column (First on Mobile!) */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-slate-200 dark:border-slate-700/80 shadow-xl relative">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <h3 className="text-base sm:text-2xl font-bold text-navy-950 dark:text-white">
                  Request for Proposal / Inquiry
                </h3>
                <span className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-950/50 text-[10px] font-bold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50">
                  4h SLA Response
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 sm:mb-5">
                Select a service vertical or pick a quick topic below — takes under 60 seconds.
              </p>

              {/* Quick Mobile Direct-Connect Bar (< lg) */}
              <div className="lg:hidden grid grid-cols-2 gap-2 mb-4">
                <a
                  href={`tel:${helplineClean}`}
                  className="min-h-[42px] px-3 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-xs font-bold text-navy-950 dark:text-white flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span>Call Desk</span>
                </a>
                {waPhone && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>

              {/* Quick-Pick Vertical Chips */}
              {status !== "success" && (
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 mb-5 pb-1 sm:pb-0">
                  {QUICK_CHIPS.map((chip) => {
                    const selected = formData.solution === chip.match;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, solution: chip.match }))
                        }
                        className={`min-h-[36px] px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          selected
                            ? "bg-red-600 text-white border-red-600 shadow-sm"
                            : "bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-navy-700 hover:border-red-400"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {status === "success" && (
                <div className="mb-6 p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 space-y-4 animate-in fade-in">
                  <div className="flex items-start gap-3 text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />
                    <div>{feedbackMessage}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Submit Another Inquiry</span>
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Follow up on WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              {status === "error" && (
                <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-sm flex items-start gap-3 animate-in fade-in">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
                  <div>{feedbackMessage}</div>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                method="POST"
                action="/api/inquiries"
                noValidate
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rfq-fullName" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="rfq-fullName"
                      type="text"
                      name="fullName"
                      required
                      placeholder="e.g. Rajesh Sharma"
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-white dark:bg-navy-900 border focus:outline-none dark:text-white transition-colors ${
                        fieldErrors.fullName
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-slate-300 dark:border-navy-700 focus:border-red-500"
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="rfq-workEmail" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      id="rfq-workEmail"
                      type="email"
                      name="workEmail"
                      required
                      placeholder="name@company.com"
                      value={formData.workEmail}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-white dark:bg-navy-900 border focus:outline-none dark:text-white transition-colors ${
                        fieldErrors.workEmail
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-slate-300 dark:border-navy-700 focus:border-red-500"
                      }`}
                    />
                    {fieldErrors.workEmail && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.workEmail}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rfq-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      id="rfq-phone"
                      type="tel"
                      name="phone"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-white dark:bg-navy-900 border focus:outline-none dark:text-white transition-colors ${
                        fieldErrors.phone
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-slate-300 dark:border-navy-700 focus:border-red-500"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="rfq-organization" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Organization / Company *
                    </label>
                    <input
                      id="rfq-organization"
                      type="text"
                      name="organization"
                      required
                      placeholder="e.g. Larsen & Toubro, IOCL"
                      value={formData.organization}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-white dark:bg-navy-900 border focus:outline-none dark:text-white transition-colors ${
                        fieldErrors.organization
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-slate-300 dark:border-navy-700 focus:border-red-500"
                      }`}
                    />
                    {fieldErrors.organization && (
                      <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.organization}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="rfq-solution" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Solution Vertical of Interest *
                  </label>
                  <select
                    id="rfq-solution"
                    name="solution"
                    value={formData.solution}
                    onChange={handleChange}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-white dark:bg-navy-900 border border-slate-300 dark:border-navy-700 focus:border-red-500 focus:outline-none dark:text-white"
                  >
                    {groupedSolutions.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="rfq-message" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Project Scope / Technical Requirements *
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {formData.message.length} / 3000
                    </span>
                  </div>
                  <textarea
                    id="rfq-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={3000}
                    placeholder="Describe your plant or facility requirements, site locations, estimated timelines, or specific PLC/CCTV technical standards..."
                    value={formData.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-white dark:bg-navy-900 border focus:outline-none dark:text-white resize-y transition-colors ${
                      fieldErrors.message
                        ? "border-rose-500 focus:border-rose-500"
                        : "border-slate-300 dark:border-navy-700 focus:border-red-500"
                    }`}
                  />
                  {fieldErrors.message && (
                    <p className="text-[11px] text-rose-500 mt-1">{fieldErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-md shadow-red-600/25 transition-all duration-200 disabled:opacity-50 btn-press cursor-pointer"
                >
                  {status === "loading" ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting Request...</span>
                    </span>
                  ) : (
                    <>
                      <span>Submit Request for Proposal</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
