"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Info,
  Keyboard,
  Moon,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  Music2,
  X,
} from "lucide-react";
import type { ChannelMode } from "@/types/audio";

interface HeaderProps {
  eventTitle: string;
  eventSubtitle?: string;
  channelMode: ChannelMode;
  onChannelModeChange: (mode: ChannelMode) => void;
  masterVolume: number;
  onMasterVolumeChange: (v: number) => void;
  sfxVolume: number;
  onSfxVolumeChange: (v: number) => void;
  playerVolume: number;
  onPlayerVolumeChange: (v: number) => void;
  onResetMixer: () => void;
  fallbackSynthEnabled: boolean;
  onFallbackSynthChange: (enabled: boolean) => void;
  safeMode: boolean;
  onSafeModeChange: (enabled: boolean) => void;
  wakeLockSupported: boolean;
  wakeLockEnabled: boolean;
  wakeLockActive: boolean;
  onToggleWakeLock: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isOnAir: boolean;
  isDucked: boolean;
}

export function Header({
  eventTitle,
  eventSubtitle,
  channelMode,
  onChannelModeChange,
  masterVolume,
  onMasterVolumeChange,
  sfxVolume,
  onSfxVolumeChange,
  playerVolume,
  onPlayerVolumeChange,
  onResetMixer,
  fallbackSynthEnabled,
  onFallbackSynthChange,
  safeMode,
  onSafeModeChange,
  wakeLockSupported,
  wakeLockEnabled,
  wakeLockActive,
  onToggleWakeLock,
  isDark,
  onToggleTheme,
  isOnAir,
  isDucked,
}: HeaderProps) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!controlsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setControlsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [controlsOpen]);

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-zinc-200/80 dark:border-white/[0.07] bg-white/80 dark:bg-[#0b0d14]/82 backdrop-blur-2xl min-[720px]:relative">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 xl:h-15 sm:px-5">
        {/* Brand / Event Title + Console Status LED */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 text-white shadow-[0_2px_10px_rgba(244,63,94,0.32)] ring-1 ring-white/25">
            <Radio className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-[16px]">
                {eventTitle}
              </h1>
              {/* Live Console Status LED Pill */}
              <span
                title={
                  isDucked
                    ? "Background audio is auto-ducked to 25% for active SFX"
                    : isOnAir
                      ? "Audio output active"
                      : "Console ready on standby"
                }
                className={[
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider transition-all",
                  isDucked
                    ? "border-cyan-500/45 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.22)]"
                    : isOnAir
                      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.22)]"
                      : "border-zinc-300/80 dark:border-white/10 bg-zinc-100/90 dark:bg-white/[0.05] text-zinc-500 dark:text-zinc-400",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className={[
                    "h-1.5 w-1.5 rounded-full",
                    isDucked
                      ? "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)] animate-pulse"
                      : isOnAir
                        ? "bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse"
                        : "bg-zinc-400 dark:bg-zinc-600",
                  ].join(" ")}
                />
                <span>
                  {isDucked ? "DUCKED" : isOnAir ? "ON AIR" : "STANDBY"}
                </span>
              </span>
            </div>
            {eventSubtitle && (
              <p className="hidden truncate text-[11.5px] text-zinc-500 dark:text-zinc-400 sm:block">
                {eventSubtitle}
              </p>
            )}
          </div>
        </div>

        {/* Desktop Channel Mode Segmented Control */}
        <div
          role="group"
          aria-label="Audio channel mixing mode"
          className="hidden items-center rounded-xl border border-zinc-200/90 dark:border-white/[0.08] bg-zinc-200/65 dark:bg-[#11141d] p-1 lg:flex shadow-inner"
        >
          <button
            type="button"
            onClick={() => onChannelModeChange("auto-duck")}
            className={[
              "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
              channelMode === "auto-duck"
                ? "bg-white dark:bg-[#1d2230] text-zinc-900 dark:text-white shadow-xs ring-1 ring-black/5 dark:ring-white/10"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200",
            ].join(" ")}
          >
            Overlay + Auto-Duck
          </button>
          <button
            type="button"
            onClick={() => onChannelModeChange("strict-cut")}
            className={[
              "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
              channelMode === "strict-cut"
                ? "bg-white dark:bg-[#1d2230] text-zinc-900 dark:text-white shadow-xs ring-1 ring-black/5 dark:ring-white/10"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200",
            ].join(" ")}
          >
            Strict Cut
          </button>
        </div>

        {/* Right Controls */}
        <div className="relative flex items-center gap-1.5 sm:gap-2">
          {/* About Showcase Link */}
          <Link
            href="/about"
            title="About this project & tech stack"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/90 px-2.5 text-[12.5px] font-medium text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/70 dark:hover:bg-zinc-800 active:scale-95"
          >
            <Info className="h-4 w-4" />
            <span className="hidden sm:inline">About</span>
          </Link>

          {/* Volume & Mixer Drawer Toggle */}
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setControlsOpen((v) => !v)}
            aria-expanded={controlsOpen}
            aria-label="Open mixer and audio controls"
            className={[
              "inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-[12.5px] font-medium transition-all active:scale-95",
              controlsOpen
                ? "border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-300"
                : "border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800",
            ].join(" ")}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Mixer</span>
          </button>

          {/* Screen Wake Lock Toggle */}
          <button
            type="button"
            onClick={onToggleWakeLock}
            disabled={!wakeLockSupported}
            title={
              !wakeLockSupported
                ? "Screen Wake Lock is not supported in this browser"
                : wakeLockEnabled
                  ? "Screen will stay awake — click to release"
                  : "Keep screen awake during the event"
            }
            aria-pressed={wakeLockEnabled}
            aria-label="Toggle Keep Screen Awake"
            className={[
              "inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-[12.5px] font-medium transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-45",
              wakeLockEnabled && wakeLockActive
                ? "border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : "border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800",
            ].join(" ")}
          >
            {wakeLockEnabled && wakeLockActive ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
            <span className="hidden md:inline">
              {wakeLockEnabled && wakeLockActive ? "Awake" : "Keep Awake"}
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/70 dark:hover:bg-zinc-800 active:scale-95"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Collapsible Controls Popover */}
          {controlsOpen && (
            <div
              ref={popoverRef}
              className="absolute right-0 top-12 z-50 w-[min(92vw,340px)] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-4 shadow-2xl backdrop-blur-2xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Audio Mixer & Channels
                </span>
                <button
                  type="button"
                  onClick={() => setControlsOpen(false)}
                  aria-label="Close mixer"
                  className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Channel Mode Segmented Toggle */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
                  Channel Behavior
                </label>
                <div className="grid grid-cols-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/90 p-1">
                  <button
                    type="button"
                    onClick={() => onChannelModeChange("auto-duck")}
                    className={[
                      "rounded-lg px-2 py-1.5 text-[12px] font-medium transition-all",
                      channelMode === "auto-duck"
                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400",
                    ].join(" ")}
                  >
                    Overlay + Duck
                  </button>
                  <button
                    type="button"
                    onClick={() => onChannelModeChange("strict-cut")}
                    className={[
                      "rounded-lg px-2 py-1.5 text-[12px] font-medium transition-all",
                      channelMode === "strict-cut"
                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400",
                    ].join(" ")}
                  >
                    Strict Cut
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                  {channelMode === "auto-duck"
                    ? "SFX plays over music while dipping the Intermission Player to 25%, then ramps smoothly back up."
                    : "Triggering any SFX immediately cuts off both previous SFX and the Intermission Player."}
                </p>
              </div>

              {/* Independent Volume Sliders (synced live with docked DJ Mixer) */}
              <div className="space-y-3 border-t border-zinc-200/80 dark:border-zinc-800 pt-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Channel Levels
                  </span>
                  <button
                    type="button"
                    onClick={onResetMixer}
                    className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-600 dark:text-sky-400 hover:bg-sky-500/10"
                  >
                    Reset Mixer
                  </button>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-500" />
                      Master Volume
                    </span>
                    <span className="font-mono text-[11.5px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {Math.round(masterVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={masterVolume}
                    onChange={(e) =>
                      onMasterVolumeChange(Number.parseFloat(e.target.value))
                    }
                    aria-label="Master volume"
                    style={
                      {
                        "--slider-pct": `${Math.round(masterVolume * 100)}%`,
                        "--slider-color": "#10b981",
                      } as CSSProperties
                    }
                    className="ios-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
                      <Volume2 className="h-3.5 w-3.5 text-amber-500" />
                      SFX Volume
                    </span>
                    <span className="font-mono text-[11.5px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {Math.round(sfxVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={sfxVolume}
                    onChange={(e) =>
                      onSfxVolumeChange(Number.parseFloat(e.target.value))
                    }
                    aria-label="SFX master volume"
                    style={
                      {
                        "--slider-pct": `${Math.round(sfxVolume * 100)}%`,
                        "--slider-color": "#f59e0b",
                      } as CSSProperties
                    }
                    className="ios-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
                      <Music2 className="h-3.5 w-3.5 text-sky-500" />
                      Player Volume
                    </span>
                    <span className="font-mono text-[11.5px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {Math.round(playerVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={playerVolume}
                    onChange={(e) =>
                      onPlayerVolumeChange(Number.parseFloat(e.target.value))
                    }
                    aria-label="Intermission player volume"
                    style={
                      {
                        "--slider-pct": `${Math.round(playerVolume * 100)}%`,
                        "--slider-color": "#0ea5e9",
                      } as CSSProperties
                    }
                    className="ios-slider w-full"
                  />
                </div>
              </div>

              {/* Safe Mode (Hide Risky Pads) Toggle */}
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-zinc-200/80 dark:border-zinc-800 pt-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    Safe Mode (Hide Risky)
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Hide risky pads &amp; disable keys 0, -, =
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={safeMode}
                  onClick={() => onSafeModeChange(!safeMode)}
                  className={[
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                    safeMode
                      ? "bg-emerald-500"
                      : "bg-zinc-300 dark:bg-zinc-700",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform",
                      safeMode ? "translate-x-5.5" : "translate-x-0.5",
                    ].join(" ")}
                  />
                </button>
              </div>

              {/* Missing File Demo Synth Toggle */}
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-zinc-200/80 dark:border-zinc-800 pt-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
                    <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                    Placeholder Synth
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Play subtle tone if SFX file is missing
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={fallbackSynthEnabled}
                  onClick={() => onFallbackSynthChange(!fallbackSynthEnabled)}
                  className={[
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                    fallbackSynthEnabled
                      ? "bg-emerald-500"
                      : "bg-zinc-300 dark:bg-zinc-700",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform",
                      fallbackSynthEnabled ? "translate-x-5.5" : "translate-x-0.5",
                    ].join(" ")}
                  />
                </button>
              </div>

              {/* Keyboard Shortcuts Hint (Desktop) */}
              <div className="mt-3.5 hidden border-t border-zinc-200/80 dark:border-zinc-800 pt-3 md:block">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  <Keyboard className="h-3.5 w-3.5" />
                  Keyboard Shortcuts
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                  <span>
                    <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 font-mono text-[10px]">
                      {safeMode ? "1–9" : "1–9, 0, -, ="}
                    </kbd>{" "}
                    Trigger SFX
                  </span>
                  <span>
                    <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 font-mono text-[10px]">
                      Space
                    </kbd>{" "}
                    Play/Pause
                  </span>
                  <span>
                    <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 font-mono text-[10px]">
                      Shift+←/→
                    </kbd>{" "}
                    Prev/Next
                  </span>
                  <span>
                    <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 font-mono text-[10px]">
                      Backspace
                    </kbd>{" "}
                    Stop SFX
                  </span>
                  <span>
                    <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 font-mono text-[10px]">
                      Esc
                    </kbd>{" "}
                    Stop All
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
