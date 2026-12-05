import React from "react";

export default function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050b18] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="h-4 w-48 bg-slate-200 dark:bg-navy-800 rounded-full" />
        <div className="space-y-3 max-w-2xl">
          <div className="h-6 w-36 bg-red-500/20 rounded-full" />
          <div className="h-12 w-full bg-slate-200 dark:bg-navy-800 rounded-2xl" />
          <div className="h-5 w-3/4 bg-slate-200 dark:bg-navy-800 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 p-6 space-y-4"
            >
              <div className="h-32 w-full bg-slate-200 dark:bg-navy-800 rounded-xl" />
              <div className="h-5 w-2/3 bg-slate-200 dark:bg-navy-800 rounded" />
              <div className="h-4 w-full bg-slate-200 dark:bg-navy-800 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
