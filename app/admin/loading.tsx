export default function AdminLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-navy-950">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-[3px] border-red-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Loading CSD Operations Portal...
        </span>
      </div>
    </div>
  );
}
