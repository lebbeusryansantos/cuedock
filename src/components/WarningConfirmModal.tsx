"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Volume2, X } from "lucide-react";
import type { SoundPadItem } from "@/types/audio";

interface WarningConfirmModalProps {
  pad: SoundPadItem | null;
  onCancel: () => void;
  onConfirm: (pad: SoundPadItem, skipForSession: boolean) => void;
}

export function WarningConfirmModal({
  pad,
  onCancel,
  onConfirm,
}: WarningConfirmModalProps) {
  const [skipForSession, setSkipForSession] = useState(false);

  // Reset checkbox to unchecked every time the modal opens
  useEffect(() => {
    if (pad) {
      setSkipForSession(false);
    }
  }, [pad]);

  // Close cleanly on Escape while modal is open
  useEffect(() => {
    if (!pad) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [pad, onCancel]);

  if (!pad) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="risky-sfx-modal-title"
      aria-describedby="risky-sfx-modal-desc"
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-amber-500/35 dark:border-rose-500/35 bg-white/95 dark:bg-zinc-900/95 p-5 shadow-2xl backdrop-blur-xl animate-toast-in"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/25 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/30">
              <AlertTriangle className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Special · {pad.warningBadge || "Risky Clip"}
              </span>
              <h2
                id="risky-sfx-modal-title"
                className="mt-1 text-[16px] font-bold tracking-tight text-zinc-950 dark:text-white"
              >
                {pad.warningTitle || "Check the room first!"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close warning"
            className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Warning Body */}
        <p
          id="risky-sfx-modal-desc"
          className="mt-3.5 text-[13.5px] leading-relaxed text-zinc-600 dark:text-zinc-300"
        >
          {pad.warningMessage ||
            `You are about to play "${pad.title}". Make sure the room is appropriate before firing this clip.`}
        </p>

        {/* Session-Only Skip Checkbox (never stored in localStorage) */}
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/85 dark:bg-zinc-950/60 p-3 select-none">
          <input
            type="checkbox"
            checked={skipForSession}
            onChange={(e) => setSkipForSession(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-rose-600 focus:ring-rose-500 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <span className="text-[12.5px] leading-snug text-zinc-700 dark:text-zinc-200">
            <strong className="font-semibold">
              Skip warning for this session
            </strong>
            <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
              Applies only to &ldquo;{pad.title}&rdquo; · resets on page refresh.
            </span>
          </span>
        </label>

        {/* Action Buttons */}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-zinc-200/90 dark:border-zinc-700/80 bg-zinc-100/85 dark:bg-zinc-800/85 px-4 text-[13px] font-semibold text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(pad, skipForSession)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 text-[13px] font-semibold text-white shadow-sm shadow-red-600/25 transition-all hover:bg-red-500 active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
            <span>Play Anyway</span>
          </button>
        </div>
      </div>
    </div>
  );
}
