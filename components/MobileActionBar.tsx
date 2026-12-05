"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PhoneCall, FileText } from "lucide-react";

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
  const resolvedRfqHref = rfqHref || (pathname === "/" ? "#contact" : "/#contact");

  const handleRfqClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (resolvedRfqHref === "#contact" && pathname === "/") {
      e.preventDefault();
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const top = contactEl.getBoundingClientRect().top + window.pageYOffset - 72;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#060b18]/95 backdrop-blur-lg border-t border-slate-200/90 dark:border-navy-800 shadow-[0_-8px_28px_rgba(15,23,42,0.12)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.45)] px-3 pt-2 pb-[max(0.55rem,env(safe-area-inset-bottom))]"
      role="region"
      aria-label="Mobile quick actions"
    >
      <div className="flex items-center gap-2 max-w-md mx-auto">
        <a
          href={`tel:${phone.replace(/\s+/g, "")}`}
          className="flex-1 min-h-[44px] px-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-navy-950 dark:text-slate-100 text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
        >
          <PhoneCall className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
          <span>Call</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[44px] px-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
        >
          <svg
            className="w-4 h-4 fill-current shrink-0 text-emerald-600 dark:text-emerald-400"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.979-.275-.1-.476-.15-.676.15-.201.3-.777.979-.953 1.18-.175.2-.351.226-.652.075-.3-.15-1.267-.467-2.414-1.49-1.077-.96-1.805-2.146-2.016-2.507-.211-.361-.023-.556.128-.706.136-.135.301-.351.452-.527.15-.175.2-.3.301-.501.1-.2.05-.376-.025-.526-.075-.15-.677-1.632-.928-2.235-.245-.588-.493-.508-.677-.518l-.578-.01c-.2 0-.526.075-.802.376-.276.3-1.053 1.029-1.053 2.509s1.078 2.91 1.228 3.111c.15.2 2.122 3.24 5.141 4.544.718.31 1.278.496 1.716.635.722.23 1.378.197 1.898.12.578-.088 1.78-.727 2.03-1.43.25-.702.25-1.304.176-1.43-.076-.125-.276-.2-.577-.35zM12.042 21.92c-1.77 0-3.504-.476-5.023-1.378l-.36-.213-3.731.979.996-3.638-.234-.373a9.923 9.923 0 0 1-1.523-5.257c0-5.49 4.472-9.957 9.97-9.957 2.664 0 5.168 1.037 7.05 2.921 1.882 1.883 2.918 4.388 2.917 7.057 0 5.492-4.473 9.86-9.86 9.86zM12.042 0C5.397 0 0 5.394 0 12.036c0 2.12.553 4.19 1.603 6.012L0 24l6.134-1.607a11.96 11.96 0 0 0 5.908 1.554h.005c6.643 0 12.04-5.395 12.04-12.04 0-3.218-1.253-6.244-3.528-8.522C18.284 1.25 15.258 0 12.042 0z" />
          </svg>
          <span>WhatsApp</span>
        </a>

        <Link
          href={resolvedRfqHref}
          onClick={handleRfqClick}
          className="flex-[1.2] min-h-[44px] px-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-extrabold whitespace-nowrap flex items-center justify-center gap-1.5 shadow-md shadow-red-600/25 active:scale-95 transition-transform"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>Get Quote</span>
        </Link>
      </div>
    </div>
  );
}
