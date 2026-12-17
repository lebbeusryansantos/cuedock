"use client";

import { AlertTriangle, Info, X } from "lucide-react";
import type { ToastMessage } from "@/types/audio";

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-3 top-16 z-50 flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 sm:right-5 sm:top-20"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-start gap-2.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/80 bg-white/95 dark:bg-zinc-900/95 p-3 shadow-lg backdrop-blur-xl animate-toast-in"
        >
          <span
            className={[
              "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
              toast.tone === "warning"
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : toast.tone === "error"
                  ? "bg-red-500/15 text-red-600 dark:text-red-400"
                  : "bg-sky-500/15 text-sky-600 dark:text-sky-400",
            ].join(" ")}
          >
            {toast.tone === "info" ? (
              <Info className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
              {toast.title}
            </p>
            {toast.detail && (
              <p className="mt-0.5 break-words text-[11.5px] leading-snug text-zinc-500 dark:text-zinc-400">
                {toast.detail}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
