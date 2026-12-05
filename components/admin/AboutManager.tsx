"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Info,
  Save,
  Loader2,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Image as ImageIcon,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";
import { AboutContent, AboutCard, AboutCoreValue } from "@/models";
import ImageUploader from "./ImageUploader";
import { AdminPageHeader, IconPicker, useAdminFeedback } from "./ui";

export const DEFAULT_ABOUT_CARDS: AboutCard[] = [
  {
    id: "establishment",
    title: "Establishment",
    description:
      "We are system integrator was formed in 2019 and dedicated to delivering exceptional products and services to our clients offshore and onshore.",
    image: "/images/about/establishment.jpg",
  },
  {
    id: "vision",
    title: "Our Vision",
    description:
      "Our vision is to provide top-notch services & we strive to provide outstanding solutions that exceed client expectations and foster long-term relationships.",
    image: "/images/about/vision.jpg",
  },
  {
    id: "approach",
    title: "Our Approach",
    description:
      "We take a personalized approach to each client's needs, working closely with them to understand their unique challenges and develop customized solutions.",
    image: "/images/about/approach.svg",
  },
  {
    id: "expertise",
    title: "Our Expertise",
    description:
      "We have experienced and expert professionals in PLC, SCADA, CCTV Surveillance System, IT & Networking Infrastructure, Hydrometeorology & Satcom for offshore & onshore locations.",
    image: "/images/about/expertise.svg",
  },
  {
    id: "management",
    title: "Management & Employees",
    description:
      "Our management provides strategic direction, while our employees are dedicated to executing our vision with precision and care. Together, we work collaboratively to drive innovation, quality, and customer satisfaction.",
    image: "/images/about/management.svg",
  },
  {
    id: "core-values",
    title: "Our Core Values",
    description:
      "Upholding the highest ethical standards, operational safety, and engineering excellence across every mission-critical deployment.",
    image: "/images/about/core-values.svg",
    list: ["Integrity", "Excellence", "Collaboration", "Innovation"],
  },
];

const DEFAULT_ABOUT: AboutContent = {
  badge: "Company Background & Ethos",
  heading: "Engineering Precision Built for India's Critical Infrastructure",
  description:
    "Formed in 2019, CSD Enterprises serves as an elite industrial system integrator and turnkey engineering partner across offshore deepwater facilities and onshore industrial plants nationwide.",
  visionTitle: "Our Vision & Strategic Approach",
  visionDescription:
    "We take a personalized, hands-on engineering approach to every client requirement—working closely with plant engineers, operations chiefs, and defense coordinators to deploy tailored automation, surveillance, and telemetry systems.",
  experienceBadge: "Established 2019",
  statsOffshore: "Offshore Deepwater",
  statsOffshoreSub: "Mumbai High TSAT SCADA",
  statsOnshore: "Onshore Industrial",
  statsOnshoreSub: "Power, Oil, Gas & Police",
  bannerImage: "",
  establishmentImage: "/images/about/establishment.jpg",
  visionImage: "/images/about/vision.jpg",
  approachImage: "/images/about/approach.svg",
  expertiseImage: "/images/about/expertise.svg",
  managementImage: "/images/about/management.svg",
  coreValuesImage: "/images/about/core-values.svg",
  cards: DEFAULT_ABOUT_CARDS,
  coreValues: [
    {
      icon: "ShieldCheck",
      title: "Integrity",
      description:
        "Transparent engineering practices, uncompromised industrial safety compliance, and ethical client engagements across hazardous and defense facilities.",
      highlight: "Safety & Compliance First",
      color: "from-red-500/20 to-rose-500/20 text-red-400",
    },
    {
      icon: "Star",
      title: "Excellence",
      description:
        "Rigorous adherence to global PLC/DCS, SCADA, and telecom engineering standards, ensuring fault-tolerant performance in high-stakes environments.",
      highlight: "Industrial-Grade Reliability",
      color: "from-amber-500/20 to-orange-500/20 text-amber-400",
    },
    {
      icon: "Users",
      title: "Collaboration",
      description:
        "Long-term engineering partnerships with India's largest PSUs, EPC contractors, telecom pioneers, and state law enforcement agencies.",
      highlight: "Trusted Partner Ecosystem",
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-400",
    },
    {
      icon: "Cpu",
      title: "Innovation",
      description:
        "Pioneering IoT telemetry, solar-powered hydrometrology Automatic Weather Stations, and satellite earth stations for remote automated intelligence.",
      highlight: "Next-Gen Telemetry & IoT",
      color: "from-slate-500/20 to-red-500/20 text-red-400",
    },
  ],
};

type AboutSubTab = "overview" | "cards" | "vision" | "pillars";

export default function AboutManager() {
  const { toast, confirm } = useAdminFeedback();
  const [about, setAbout] = useState<AboutContent>(DEFAULT_ABOUT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [subTab, setSubTab] = useState<AboutSubTab>("overview");
  const [cardTagInput, setCardTagInput] = useState<Record<number, string>>({});

  const fetchAbout = useCallback(async () => {
    try {
      const res = await fetch("/api/about");
      if (res.ok) {
        const data = await res.json();
        if (data.about) {
          const mergedCards =
            data.about.cards && data.about.cards.length > 0
              ? data.about.cards
              : DEFAULT_ABOUT_CARDS.map((c) => {
                  if (c.id === "establishment" && data.about.establishmentImage)
                    return { ...c, image: data.about.establishmentImage };
                  if (c.id === "vision" && data.about.visionImage)
                    return { ...c, image: data.about.visionImage };
                  if (c.id === "approach" && data.about.approachImage)
                    return { ...c, image: data.about.approachImage };
                  if (c.id === "expertise" && data.about.expertiseImage)
                    return { ...c, image: data.about.expertiseImage };
                  if (c.id === "management" && data.about.managementImage)
                    return { ...c, image: data.about.managementImage };
                  if (c.id === "core-values" && data.about.coreValuesImage)
                    return { ...c, image: data.about.coreValuesImage };
                  return c;
                });

          setAbout({
            ...DEFAULT_ABOUT,
            ...data.about,
            cards: mergedCards,
          });
          setDirty(false);
        }
      }
    } catch {
      toast.error("Failed to load About content.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchAbout();
    }, 0);
    return () => clearTimeout(id);
  }, [fetchAbout]);

  const updateAboutField = <K extends keyof AboutContent>(field: K, value: AboutContent[K]) => {
    setAbout((prev) => ({ ...prev, [field]: value }));
    setDirty(true);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const updatedPayload: AboutContent = {
        ...about,
        establishmentImage: about.cards?.[0]?.image || about.establishmentImage,
        visionImage: about.cards?.[1]?.image || about.visionImage,
        approachImage: about.cards?.[2]?.image || about.approachImage,
        expertiseImage: about.cards?.[3]?.image || about.expertiseImage,
        managementImage: about.cards?.[4]?.image || about.managementImage,
        coreValuesImage: about.cards?.[5]?.image || about.coreValuesImage,
      };

      const res = await fetch("/api/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPayload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("About Us content & visuals published live!");
        setDirty(false);
        fetchAbout();
      } else {
        toast.error(data.error || "Failed to save About content.");
      }
    } catch {
      toast.error("Network error while saving About content.");
    } finally {
      setSaving(false);
    }
  };

  const handleCardChange = (index: number, field: keyof AboutCard, value: unknown) => {
    const cards = [...(about.cards || DEFAULT_ABOUT_CARDS)];
    cards[index] = { ...cards[index], [field]: value };
    updateAboutField("cards", cards);
  };

  const handleResetCardImage = (index: number) => {
    const defaultImg = DEFAULT_ABOUT_CARDS[index]?.image || "/images/about/establishment.jpg";
    handleCardChange(index, "image", defaultImg);
    toast.info(`Card #${index + 1} image reset to default.`);
  };

  const handleCoreValueChange = (index: number, field: keyof AboutCoreValue, value: string) => {
    const updated = [...about.coreValues];
    updated[index] = { ...updated[index], [field]: value };
    updateAboutField("coreValues", updated);
  };

  const handleAddCoreValue = () => {
    updateAboutField("coreValues", [
      ...about.coreValues,
      {
        icon: "ShieldCheck",
        title: "New Value Pillar",
        description: "Engineering standard or operational commitment.",
        highlight: "Safety & Excellence",
        color: "from-red-500/20 to-rose-500/20 text-red-400",
      },
    ]);
  };

  const handleRemoveCoreValue = async (index: number) => {
    const target = about.coreValues[index];
    const ok = await confirm({
      title: "Remove Core Value Pillar?",
      message: `Remove "${target?.title || "this pillar"}" from About Us?`,
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (!ok) return;
    updateAboutField(
      "coreValues",
      about.coreValues.filter((_, i) => i !== index)
    );
  };

  const subTabs: { id: AboutSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Header & Summary", icon: Info },
    { id: "cards", label: "6 Circular Bento Cards", icon: ImageIcon },
    { id: "vision", label: "Vision & Footprint", icon: Target },
    { id: "pillars", label: "Core Values", icon: ShieldCheck },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminPageHeader
        title="About Section & Corporate Ethos"
        subtitle="Manage section copy, circular highlight cards, offshore/onshore footprint, and core value pillars."
        liveHref="/#about"
        onRefresh={() => {
          setLoading(true);
          void fetchAbout();
        }}
        refreshing={loading}
        primaryAction={{
          label: saving ? "Saving..." : dirty ? "Publish Changes*" : "Publish About",
          icon: <Save className="w-4 h-4" />,
          onClick: () => handleSave(),
          disabled: saving || loading,
        }}
      />

      {/* Focused Sub-Tabs */}
      <div className="bg-white dark:bg-navy-900 p-1.5 rounded-2xl border border-slate-200 dark:border-navy-800 flex sm:inline-flex flex-nowrap overflow-x-auto no-scrollbar gap-1 shadow-sm w-full sm:w-auto">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[38px] whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {subTab === "overview" && (
            <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 space-y-4 shadow-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Eyebrow Badge *
                </label>
                <input
                  required
                  value={about.badge}
                  onChange={(e) => updateAboutField("badge", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Section Headline *
                </label>
                <input
                  required
                  value={about.heading}
                  onChange={(e) => updateAboutField("heading", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Introductory Summary *
                </label>
                <textarea
                  required
                  rows={4}
                  value={about.description}
                  onChange={(e) => updateAboutField("description", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          )}

          {subTab === "cards" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {(about.cards || DEFAULT_ABOUT_CARDS).map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-5 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-red-600 text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-navy-950 dark:text-white">
                        {card.title || `Card #${idx + 1}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleResetCardImage(idx)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-red-600"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Visual
                    </button>
                  </div>

                  <ImageUploader
                    label="Circular Feature Visual"
                    value={card.image}
                    onChange={(url) => handleCardChange(idx, "image", url)}
                  />

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Card Title *
                    </label>
                    <input
                      required
                      value={card.title}
                      onChange={(e) => handleCardChange(idx, "title", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Card Copy *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={card.description}
                      onChange={(e) => handleCardChange(idx, "description", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {card.list !== undefined && (
                    <div className="space-y-2 pt-1">
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Badge Tags
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={cardTagInput[idx] || ""}
                          onChange={(e) =>
                            setCardTagInput((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const val = (cardTagInput[idx] || "").trim();
                              if (!val) return;
                              handleCardChange(
                                idx,
                                "list",
                                Array.from(new Set([...(card.list || []), val]))
                              );
                              setCardTagInput((prev) => ({ ...prev, [idx]: "" }));
                            }
                          }}
                          placeholder="Add badge value..."
                          className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = (cardTagInput[idx] || "").trim();
                            if (!val) return;
                            handleCardChange(
                              idx,
                              "list",
                              Array.from(new Set([...(card.list || []), val]))
                            );
                            setCardTagInput((prev) => ({ ...prev, [idx]: "" }));
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(card.list || []).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() =>
                                handleCardChange(
                                  idx,
                                  "list",
                                  (card.list || []).filter((_, i) => i !== tIdx)
                                )
                              }
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {subTab === "vision" && (
            <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-6 space-y-5 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Vision Section Title *
                  </label>
                  <input
                    required
                    value={about.visionTitle}
                    onChange={(e) => updateAboutField("visionTitle", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Experience / Heritage Badge
                  </label>
                  <input
                    value={about.experienceBadge}
                    onChange={(e) => updateAboutField("experienceBadge", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Strategic Vision Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={about.visionDescription}
                  onChange={(e) => updateAboutField("visionDescription", e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-navy-800">
                <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-navy-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-600">
                    Offshore Footprint Card
                  </h4>
                  <input
                    value={about.statsOffshore}
                    onChange={(e) => updateAboutField("statsOffshore", e.target.value)}
                    placeholder="Offshore Deepwater"
                    className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700"
                  />
                  <input
                    value={about.statsOffshoreSub}
                    onChange={(e) => updateAboutField("statsOffshoreSub", e.target.value)}
                    placeholder="Mumbai High TSAT SCADA"
                    className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700"
                  />
                </div>

                <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-navy-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-600">
                    Onshore Footprint Card
                  </h4>
                  <input
                    value={about.statsOnshore}
                    onChange={(e) => updateAboutField("statsOnshore", e.target.value)}
                    placeholder="Onshore Industrial"
                    className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700"
                  />
                  <input
                    value={about.statsOnshoreSub}
                    onChange={(e) => updateAboutField("statsOnshoreSub", e.target.value)}
                    placeholder="Power, Oil, Gas & Police"
                    className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700"
                  />
                </div>
              </div>
            </div>
          )}

          {subTab === "pillars" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddCoreValue}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add Value Pillar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {about.coreValues.map((val, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 p-5 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 pb-3">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-navy-950 dark:text-white">
                        <Sparkles className="w-4 h-4 text-red-600" />
                        {val.title || `Pillar #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCoreValue(idx)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        title="Remove pillar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          Title *
                        </label>
                        <input
                          required
                          value={val.title}
                          onChange={(e) => handleCoreValueChange(idx, "title", e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          Highlight Tag *
                        </label>
                        <input
                          required
                          value={val.highlight}
                          onChange={(e) => handleCoreValueChange(idx, "highlight", e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Description *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={val.description}
                        onChange={(e) => handleCoreValueChange(idx, "description", e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700"
                      />
                    </div>

                    <IconPicker
                      label="Pillar Icon"
                      value={val.icon}
                      onChange={(icon) => handleCoreValueChange(idx, "icon", icon)}
                      helperText=""
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {dirty && (
        <div className="sticky bottom-3 sm:bottom-4 z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-navy-950 text-white border border-red-500/40 shadow-xl">
          <span className="text-xs sm:text-sm font-medium">
            About section updates ready to publish.
          </span>
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Publish Changes</span>
          </button>
        </div>
      )}
    </form>
  );
}
