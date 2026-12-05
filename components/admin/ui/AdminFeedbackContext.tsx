"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
}

interface AdminFeedbackContextValue {
  showToast: (type: ToastType, message: string) => void;
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
    warning: (message: string) => void;
  };
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const AdminFeedbackContext = createContext<AdminFeedbackContextValue | null>(null);

export function AdminFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4200);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const handleConfirmResult = useCallback(
    (result: boolean) => {
      if (confirmState) {
        confirmState.resolve(result);
        setConfirmState(null);
      }
    },
    [confirmState]
  );

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleConfirmResult(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmState, handleConfirmResult]);

  const toastHelpers = useMemo(
    () => ({
      success: (message: string) => showToast("success", message),
      error: (message: string) => showToast("error", message),
      info: (message: string) => showToast("info", message),
      warning: (message: string) => showToast("warning", message),
    }),
    [showToast]
  );

  const contextValue = useMemo(
    () => ({ showToast, toast: toastHelpers, confirm }),
    [showToast, toastHelpers, confirm]
  );

  return (
    <AdminFeedbackContext.Provider value={contextValue}>
      {children}

      {/* Floating Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-3 left-3 sm:left-auto sm:right-4 z-[90] flex flex-col gap-2.5 sm:max-w-sm pointer-events-none"
      >
        {toasts.map((item) => {
          const styleMap: Record<ToastType, { wrap: string; icon: React.ReactNode }> = {
            success: {
              wrap: "bg-white dark:bg-navy-900 border-emerald-200 dark:border-emerald-800/70 text-slate-900 dark:text-white",
              icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
            },
            error: {
              wrap: "bg-white dark:bg-navy-900 border-red-200 dark:border-red-800/70 text-slate-900 dark:text-white",
              icon: <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />,
            },
            warning: {
              wrap: "bg-white dark:bg-navy-900 border-amber-200 dark:border-amber-800/70 text-slate-900 dark:text-white",
              icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
            },
            info: {
              wrap: "bg-white dark:bg-navy-900 border-blue-200 dark:border-blue-800/70 text-slate-900 dark:text-white",
              icon: <Info className="w-5 h-5 text-blue-500 shrink-0" />,
            },
          };
          const s = styleMap[item.type];
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-xl animate-in slide-in-from-bottom-5 duration-200 ${s.wrap}`}
            >
              <div className="mt-0.5">{s.icon}</div>
              <p className="text-sm font-medium flex-1 leading-snug">{item.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
                className="p-1 -m-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog (Bottom Sheet on Mobile) */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-navy-950/75 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => handleConfirmResult(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
        >
          <div
            className="w-full max-w-md bg-white dark:bg-navy-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-navy-700 shadow-2xl overflow-hidden mobile-sheet-up sm:animate-in sm:zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    confirmState.options.variant === "danger"
                      ? "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60"
                      : "bg-slate-100 dark:bg-navy-800 text-navy-950 dark:text-white border border-slate-200 dark:border-navy-700"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 id="admin-confirm-title" className="text-base font-bold text-navy-950 dark:text-white">
                    {confirmState.options.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {confirmState.options.message}
                  </p>
                </div>
              </div>
            </div>
            <div className="px-5 sm:px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-slate-50 dark:bg-navy-950/60 border-t border-slate-200 dark:border-navy-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleConfirmResult(false)}
                className="min-h-[44px] sm:min-h-0 px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
              >
                {confirmState.options.cancelLabel || "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmResult(true)}
                className={`min-h-[44px] sm:min-h-0 px-4 py-2 text-sm font-semibold rounded-xl text-white transition-colors shadow-sm ${
                  confirmState.options.variant === "danger"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-navy-950 hover:bg-navy-900 dark:bg-red-600 dark:hover:bg-red-700"
                }`}
              >
                {confirmState.options.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminFeedbackContext.Provider>
  );
}

export function useAdminFeedback(): AdminFeedbackContextValue {
  const ctx = useContext(AdminFeedbackContext);
  if (!ctx) {
    throw new Error("useAdminFeedback must be used within AdminFeedbackProvider");
  }
  return ctx;
}
