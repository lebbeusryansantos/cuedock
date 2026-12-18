"use client";

import {
  Disc3,
  Pause,
  Play,
  Square,
  TrendingDown,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ActiveSfxState, IntermissionTrack } from "@/types/audio";
import { formatRemaining } from "@/utils/format";

interface BottomDockProps {
  activeSfx: ActiveSfxState | null;
  currentTrack: IntermissionTrack | null;
  isPlayerPlaying: boolean;
  isPlayerDucked: boolean;
  isFadingOut: boolean;
  onTogglePlay: () => void;
  onStopSfx: () => void;
  onFadeOut: () => void;
  onStopAll: () => void;
}

export function BottomDock({
  activeSfx,
  currentTrack,
  isPlayerPlaying,
  isPlayerDucked,
  isFadingOut,
  onTogglePlay,
  onStopSfx,
  onFadeOut,
  onStopAll,
}: BottomDockProps) {
  const anythingActive = Boolean(activeSfx) || isPlayerPlaying;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 shrink-0 border-t border-zinc-200/85 dark:border-white/[0.08] bg-white/88 dark:bg-[#0b0d14]/88 shadow-[0_-8px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_-10px_32px_rgba(0,0,0,0.55)] backdrop-blur-2xl pb-[max(0.6rem,env(safe-area-inset-bottom))] min-[720px]:static min-[720px]:z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 pt-2.5 sm:gap-4 sm:px-5">
        {/* Mini Now Playing Status */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div
            className={[
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors",
              anythingActive
                ? "border-sky-500/30 bg-sky-500/12 text-sky-600 dark:text-sky-400"
                : "border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900 text-zinc-400",
            ].join(" ")}
          >
            {activeSfx ? (
              <Volume2 className="h-[18px] w-[18px] animate-pulse" />
            ) : (
              <Disc3
                className={[
                  "h-[18px] w-[18px]",
                  isPlayerPlaying ? "animate-spin [animation-duration:4s]" : "",
                ].join(" ")}
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {activeSfx ? (
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">
                  {activeSfx.title}
                </span>
                <span className="shrink-0 rounded-md bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                  SFX {formatRemaining(activeSfx.currentTime, activeSfx.duration)}
                </span>
              </div>
            ) : (
              <div className="truncate text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">
                {currentTrack ? currentTrack.title : "Ready"}
              </div>
            )}

            <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-zinc-500 dark:text-zinc-400">
              {isPlayerPlaying ? (
                <>
                  <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate">
                    {activeSfx && currentTrack
                      ? `BG: ${currentTrack.title}`
                      : "Audio deck playing"}
                  </span>
                  {isPlayerDucked && (
                    <span className="shrink-0 rounded-full bg-sky-500/15 px-1.5 py-0.2 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                      Ducked 25%
                    </span>
                  )}
                  {isFadingOut && (
                    <span className="shrink-0 rounded-full bg-violet-500/15 px-1.5 py-0.2 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                      Fading…
                    </span>
                  )}
                </>
              ) : (
                <span className="truncate">
                  {activeSfx
                    ? activeSfx.isFallback
                      ? "Demo synth preview"
                      : "SFX channel active"
                    : "Audio deck paused"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Transport & Safety Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Quick Intermission Play/Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={
              isPlayerPlaying ? "Pause audio deck" : "Play audio deck"
            }
            title="Play / Pause Audio Deck (Space)"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-100/90 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-800 active:scale-95"
          >
            {isPlayerPlaying ? (
              <Pause className="h-[18px] w-[18px] fill-current" />
            ) : (
              <Play className="ml-0.5 h-[18px] w-[18px] fill-current" />
            )}
          </button>

          {/* Stop SFX Only (keeps Audio Queue playing & recovers auto-duck) */}
          <button
            type="button"
            onClick={onStopSfx}
            disabled={!activeSfx}
            aria-label="Stop active sound effect only"
            title="Stop active SFX only — keeps background music playing (Backspace)"
            className={[
              "h-11 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-[12.5px] font-semibold transition-all active:scale-95",
              activeSfx
                ? "inline-flex border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-200 hover:bg-amber-500/25 ring-1 ring-amber-500/30"
                : "hidden sm:inline-flex border-zinc-200/90 dark:border-zinc-800 bg-zinc-100/90 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:cursor-not-allowed disabled:opacity-45",
            ].join(" ")}
          >
            <VolumeX className="h-4 w-4 shrink-0" />
            <span>Stop SFX</span>
          </button>

          {/* Compact Fade Out (1.5s) */}
          <button
            type="button"
            onClick={onFadeOut}
            disabled={!isPlayerPlaying || isFadingOut}
            title="Smoothly fade out & pause Audio Deck over 1.5s"
            className={[
              "inline-flex h-11 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-[12.5px] font-semibold transition-all active:scale-95",
              isFadingOut
                ? "border-violet-500/50 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                : "border-zinc-200/90 dark:border-zinc-800 bg-zinc-100/90 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45",
            ].join(" ")}
          >
            <TrendingDown className="h-4 w-4 shrink-0" />
            <span className="hidden xs:inline sm:inline">
              {isFadingOut ? "Fading…" : "Fade 1.5s"}
            </span>
          </button>

          {/* Prominent Red Stop All Panic Button */}
          <button
            type="button"
            onClick={onStopAll}
            title="Stop All audio immediately (Esc)"
            className={[
              "inline-flex h-11 min-w-[88px] sm:min-w-[114px] items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 text-[13px] font-semibold text-white shadow-sm transition-all active:scale-95",
              anythingActive
                ? "bg-red-600 hover:bg-red-500 shadow-red-600/30 ring-2 ring-red-500/30"
                : "bg-red-600/90 hover:bg-red-600",
            ].join(" ")}
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop All</span>
          </button>
        </div>
      </div>
    </div>
  );
}
