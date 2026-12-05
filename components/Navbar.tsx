"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronRight, PhoneCall, ArrowLeft } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { WebsiteSettings, NavigationItem } from "@/models";

interface NavbarProps {
  settings?: WebsiteSettings | null;
  navItems?: NavigationItem[];
}

const DEFAULT_NAV: { label: string; href: string }[] = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Presence", href: "#presence" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({ settings, navItems }: NavbarProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("#hero");
  const isClickingRef = useRef(false);

  const mobileMenuOpen = mobileMenuPath === pathname;
  const setMobileMenuOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setMobileMenuPath((prevPath) => {
      const current = prevPath === pathname;
      const resolved = typeof next === "function" ? next(current) : next;
      return resolved ? pathname : null;
    });
  };

  const items = navItems && navItems.length > 0
    ? navItems.filter((i) => i.isActive)
    : DEFAULT_NAV;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  // Real-time ScrollSpy on homepage + route-aware highlight on subpages
  useEffect(() => {
    if (!isHomePage) {
      const handleScrollSubpage = () => setScrolled(window.scrollY > 20);
      window.addEventListener("scroll", handleScrollSubpage, { passive: true });
      handleScrollSubpage();
      return () => window.removeEventListener("scroll", handleScrollSubpage);
    }

    const sectionIds = items
      .map((item) => item.href)
      .filter((href) => href.startsWith("#"))
      .map((href) => href.replace("#", ""));

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          setScrolled(scrollY > 20);

          if (isClickingRef.current) {
            ticking = false;
            return;
          }

          if (scrollY < 120) {
            setActiveSection("#hero");
            ticking = false;
            return;
          }

          const scrollPosition = scrollY + window.innerHeight;
          if (scrollPosition >= document.documentElement.scrollHeight - 60) {
            setActiveSection("#contact");
            ticking = false;
            return;
          }

          const headerOffset = 100;
          let current = "#hero";

          for (const id of sectionIds) {
            const el = document.getElementById(id);
            if (el) {
              const rect = el.getBoundingClientRect();
              if (rect.top <= headerOffset) {
                current = `#${id}`;
              }
            }
          }

          setActiveSection(current);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [items, isHomePage]);

  // Smooth scroll when on homepage; resolve /#anchor cleanly on subpages
  const resolveHref = (href: string) => {
    if (href.startsWith("#") && !isHomePage) {
      return `/${href}`;
    }
    return href;
  };

  const isNavItemActive = (href: string) => {
    if (!isHomePage) {
      if (href.includes("services") && pathname.startsWith("/services")) return true;
      if (href.includes("projects") && pathname.startsWith("/projects")) return true;
      if (href.includes("blog") && pathname.startsWith("/blog")) return true;
      return pathname === href;
    }
    return activeSection === href;
  };

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setMobileMenuPath(null);
      if (href.startsWith("#") && isHomePage) {
        e.preventDefault();
        setActiveSection(href);

        isClickingRef.current = true;
        setTimeout(() => {
          isClickingRef.current = false;
        }, 900);

        const targetId = href.replace("#", "");
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
          const navbarHeight = 76;
          const targetPosition =
            targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: "smooth",
          });

          if (typeof window !== "undefined" && window.history.pushState) {
            window.history.pushState(null, "", href);
          }
        }
      }
    },
    [isHomePage]
  );

  const logoSrc = settings?.logo && settings.logo !== "/logo/csd-logo.png" ? settings.logo : "/logo/csd-logo.svg";
  const companyName = settings?.companyName || "CSD Enterprises";
  const tagline = settings?.tagline || "Vision of Connectivity";
  const directPhone = settings?.helpline || settings?.phone || "+91 8355976842";

  const backHref = pathname.startsWith("/services/")
    ? "/services"
    : pathname.startsWith("/projects/")
    ? "/projects"
    : pathname.startsWith("/blog/")
    ? "/blog"
    : "/";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 dark:bg-[#060d1a]/95 backdrop-blur-md shadow-md shadow-slate-900/5 dark:shadow-black/30 border-b border-slate-200/80 dark:border-slate-800/90 py-1.5 sm:py-2"
          : "bg-white/90 dark:bg-[#050b18]/90 backdrop-blur-sm border-b border-slate-200/60 dark:border-slate-800/70 py-2 sm:py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 lg:flex-none overflow-hidden">
            {!isHomePage && (
              <Link
                href={backHref}
                aria-label="Go back"
                className="lg:hidden min-w-[34px] min-h-[34px] flex items-center justify-center rounded-xl bg-slate-100/90 dark:bg-navy-900/90 border border-slate-200/80 dark:border-navy-700/80 text-slate-700 dark:text-slate-200 active:scale-95 transition-transform shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
            )}

            {/* Brand Logo & Name */}
            <Link
              href={isHomePage ? "#hero" : "/"}
              onClick={(e) => handleNavClick(e, "#hero")}
              className="flex items-center gap-2 sm:gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-xl min-w-0 flex-1 lg:flex-none overflow-hidden"
            >
              <div className="relative w-[38px] h-[26px] sm:w-[52px] sm:h-[34px] rounded-lg sm:rounded-xl overflow-hidden p-0.5 sm:p-1 flex items-center justify-center transition-transform group-hover:scale-105 shrink-0 bg-white dark:bg-slate-900/90 ring-1 ring-slate-200 dark:ring-slate-700/80 shadow-sm">
                <Image
                  src={logoSrc}
                  alt={`${companyName} Logo`}
                  width={56}
                  height={36}
                  className="object-contain w-full h-full"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[14px] sm:text-xl font-black tracking-tight text-slate-900 dark:text-white leading-none truncate">
                  <span className="text-red-600 dark:text-red-500">{companyName}</span>
                </span>
                <span className="text-[8px] sm:text-[10px] tracking-wider uppercase font-bold text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate block w-full">
                  {tagline}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5" aria-label="Primary Navigation">
            {items.map((item) => {
              const isActive = isNavItemActive(item.href);
              const targetHref = resolveHref(item.href);
              return (
                <Link
                  key={item.label}
                  href={targetHref}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative px-3 py-1.5 text-xs xl:text-sm font-semibold rounded-full transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                    isActive
                      ? "text-red-600 dark:text-red-400 font-bold bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100/80 dark:hover:bg-navy-900/60"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-1.5 left-3 right-3 h-[2px] bg-red-600 dark:bg-red-500 rounded-full shadow-sm shadow-red-500/50 animate-in fade-in" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Unified Right Action Controls (No Duplicate ThemeToggle) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle />

            <Link
              href={resolveHref("#contact")}
              onClick={(e) => handleNavClick(e, "#contact")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl shadow-sm text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-red-600/25 hover:shadow-md active:scale-[0.98] transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Request Quote</span>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-navy-900/90 border border-slate-200/80 dark:border-navy-700/80 hover:bg-slate-200/80 dark:hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 shrink-0"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dimmed Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-[56px] z-40 bg-navy-950/60 backdrop-blur-xs lg:hidden animate-in fade-in"
        />
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="relative z-50 lg:hidden border-b border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-950 px-4 pt-3 pb-5 space-y-3 mt-2 shadow-2xl max-h-[calc(100dvh-4.25rem)] overflow-y-auto animate-in slide-in-from-top-3"
        >
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {items.map((item) => {
              const isActive = isNavItemActive(item.href);
              const targetHref = resolveHref(item.href);
              return (
                <Link
                  key={item.label}
                  href={targetHref}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`min-h-[44px] flex items-center justify-between px-3.5 py-2.5 text-sm rounded-xl transition-all ${
                    isActive
                      ? "bg-red-500/10 text-red-600 dark:text-red-400 font-bold border-l-4 border-red-600 pl-3 shadow-sm"
                      : "text-slate-800 dark:text-slate-200 font-medium hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-navy-900"
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight
                    className={`w-4 h-4 transition-colors ${
                      isActive ? "text-red-600 dark:text-red-400" : "text-slate-400"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-200 dark:border-navy-800 grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${directPhone.replace(/\s+/g, "")}`}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold text-navy-950 dark:text-slate-100 bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-xl active:scale-[0.98] transition-all"
            >
              <PhoneCall className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>Call Desk</span>
            </a>

            <Link
              href={resolveHref("#contact")}
              onClick={(e) => handleNavClick(e, "#contact")}
              className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 rounded-xl shadow-md shadow-red-600/25 active:scale-[0.98] transition-all"
            >
              <span>Request Quote</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
