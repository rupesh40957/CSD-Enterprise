"use client";

import React from "react";

interface AdminEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
}

export function AdminEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
}: AdminEmptyStateProps) {
  return (
    <div className="bg-white dark:bg-navy-900 rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 p-10 sm:p-12 text-center shadow-sm">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 flex items-center justify-center text-slate-400 dark:text-slate-500">
        {icon}
      </div>
      <h3 className="text-base font-bold text-navy-950 dark:text-white">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          {actionIcon}
          {actionLabel}
        </button>
      )}
    </div>
  );
}
