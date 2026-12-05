"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Cpu,
  FolderKanban,
  BookOpen,
  Headphones,
  PhoneCall,
  FileText,
  X,
  ChevronRight,
} from "lucide-react";

interface MobileActionBarProps {
  phone: string;
  whatsappUrl: string;
  rfqHref?: string;
}

export default function MobileActionBar({
  phone,
  whatsappUrl,
  rfqHref,
}: MobileActionBarProps) {
  const pathname = usePathname();
  const [sheetPath, setSheetPath] = useState<string | null>(null);
  const sheetOpen = sheetPath === pathname;

  const resolvedRfqHref = rfqHref || (pathname === "/" ? "#contact" : "/#contact");

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [sheetOpen]);

  const handleRfqClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setSheetPath(null);
    if (resolvedRfqHref === "#contact" && pathname === "/") {
      e.preventDefault();
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const top = contactEl.getBoundingClientRect().top + window.pageYOffset - 64;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  const navTabs = [
    {
      label: "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Services",
      href: "/services",
      icon: Cpu,
      isActive: pathname.startsWith("/services"),
    },
    {
      label: "Projects",
      href: "/projects",
      icon: FolderKanban,
      isActive: pathname.startsWith("/projects"),
    },
    {
      label: "Insights",
      href: "/blog",
      icon: BookOpen,
      isActive: pathname.startsWith("/blog"),
    },
  ];

  return (
    <>
      {/* Native Quick Connect Action Sheet (< md) */}
      {sheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end justify-center bg-navy-950/65 backdrop-blur-xs animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-connect-sheet-title"
          onClick={() => setSheetPath(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-navy-950 rounded-t-3xl border-t border-x border-slate-200 dark:border-navy-800 shadow-2xl px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] app-bottom-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Bottom Sheet Handle */}
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-navy-700 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-navy-800">
              <div>
                <h2
                  id="quick-connect-sheet-title"
                  className="text-sm font-black text-navy-950 dark:text-white"
                >
                  Connect with Engineering Desk
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  24*7 Offshore &amp; Onshore Rapid Response
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetPath(null)}
                aria-label="Close quick connect sheet"
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-navy-900 flex items-center justify-center text-slate-600 dark:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              <Link
                href={resolvedRfqHref}
                onClick={handleRfqClick}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/20 active:scale-[0.985] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold">Request Technical Quote (RFQ)</div>
                    <div className="text-[10px] text-rose-100 truncate">
                      Submit BOM, tender or AMC specifications
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </Link>

              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                onClick={() => setSheetPath(null)}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-800 text-navy-950 dark:text-white active:scale-[0.985] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">Call 24*7 Operations Helpline</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {phone}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setSheetPath(null)}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 active:scale-[0.985] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.979-.275-.1-.476-.15-.676.15-.201.3-.777.979-.953 1.18-.175.2-.351.226-.652.075-.3-.15-1.267-.467-2.414-1.49-1.077-.96-1.805-2.146-2.016-2.507-.211-.361-.023-.556.128-.706.136-.135.301-.351.452-.527.15-.175.2-.3.301-.501.1-.2.05-.376-.025-.526-.075-.15-.677-1.632-.928-2.235-.245-.588-.493-.508-.677-.518l-.578-.01c-.2 0-.526.075-.802.376-.276.3-1.053 1.029-1.053 2.509s1.078 2.91 1.228 3.111c.15.2 2.122 3.24 5.141 4.544.718.31 1.278.496 1.716.635.722.23 1.378.197 1.898.12.578-.088 1.78-.727 2.03-1.43.25-.702.25-1.304.176-1.43-.076-.125-.276-.2-.577-.35zM12.042 21.92c-1.77 0-3.504-.476-5.023-1.378l-.36-.213-3.731.979.996-3.638-.234-.373a9.923 9.923 0 0 1-1.523-5.257c0-5.49 4.472-9.957 9.97-9.957 2.664 0 5.168 1.037 7.05 2.921 1.882 1.883 2.918 4.388 2.917 7.057 0 5.492-4.473 9.86-9.86 9.86zM12.042 0C5.397 0 0 5.394 0 12.036c0 2.12.553 4.19 1.603 6.012L0 24l6.134-1.607a11.96 11.96 0 0 0 5.908 1.554h.005c6.643 0 12.04-5.395 12.04-12.04 0-3.218-1.253-6.244-3.528-8.522C18.284 1.25 15.258 0 12.042 0z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">Chat on WhatsApp</div>
                    <div className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 truncate">
                      Direct message to sales &amp; support engineers
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Native 5-Tab Bottom App Bar (< md) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#060b18]/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-navy-800 shadow-[0_-6px_24px_rgba(15,23,42,0.1)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.45)] px-1.5 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
        aria-label="Mobile App Navigation"
      >
        <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setSheetPath(null)}
                aria-current={tab.isActive ? "page" : undefined}
                className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 transition-all active:scale-95 ${
                  tab.isActive
                    ? "text-red-600 dark:text-red-400 bg-red-50/90 dark:bg-red-950/35"
                    : "text-slate-600 dark:text-slate-400 hover:text-navy-950 dark:hover:text-white"
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[10px] font-semibold tracking-tight leading-none">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setSheetPath(sheetOpen ? null : pathname)}
            aria-expanded={sheetOpen}
            aria-label="Open quick connect options"
            className="min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 bg-gradient-to-b from-red-600 to-rose-600 text-white shadow-md shadow-red-600/25 active:scale-95 transition-transform"
          >
            <Headphones className="w-[18px] h-[18px] shrink-0" />
            <span className="text-[10px] font-bold tracking-tight leading-none">
              Connect
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
