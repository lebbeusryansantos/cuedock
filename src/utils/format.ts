import type { AccentColor } from "@/types/audio";

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const totalSec = Math.floor(seconds);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatRemaining(current: number, duration: number): string {
  if (!Number.isFinite(duration) || duration <= 0) return "-0:00";
  const rem = Math.max(0, Math.ceil(duration - current));
  const hrs = Math.floor(rem / 3600);
  const mins = Math.floor((rem % 3600) / 60);
  const secs = rem % 60;
  if (hrs > 0) {
    return `-${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `-${mins}:${secs.toString().padStart(2, "0")}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function describeMissingMediaPath(src: string): string {
  if (src.startsWith("/")) {
    return `public${src}`;
  }
  return src;
}

export interface AccentStyle {
  ring: string;
  fill: string;
  iconBg: string;
  iconText: string;
  barColor: string;
  badgeText: string;
  ledGlow: string;
  bloomBg: string;
}

export const ACCENT_STYLES: Record<AccentColor, AccentStyle> = {
  rose: {
    ring: "ring-rose-500/75 dark:ring-rose-400/80 shadow-rose-500/25",
    fill: "bg-gradient-to-r from-rose-500/20 via-rose-500/14 to-rose-400/5 dark:from-rose-500/28 dark:via-rose-400/18 dark:to-rose-400/5",
    iconBg: "bg-rose-500/12 dark:bg-rose-500/20",
    iconText: "text-rose-600 dark:text-rose-400",
    barColor: "bg-rose-500 dark:bg-rose-400",
    badgeText: "text-rose-600 dark:text-rose-300",
    ledGlow: "shadow-[0_0_10px_rgba(244,63,94,0.75)]",
    bloomBg: "bg-rose-500/25 dark:bg-rose-500/30",
  },
  amber: {
    ring: "ring-amber-500/75 dark:ring-amber-400/80 shadow-amber-500/25",
    fill: "bg-gradient-to-r from-amber-500/20 via-amber-500/14 to-amber-400/5 dark:from-amber-500/28 dark:via-amber-400/18 dark:to-amber-400/5",
    iconBg: "bg-amber-500/12 dark:bg-amber-500/20",
    iconText: "text-amber-600 dark:text-amber-400",
    barColor: "bg-amber-500 dark:bg-amber-400",
    badgeText: "text-amber-700 dark:text-amber-300",
    ledGlow: "shadow-[0_0_10px_rgba(245,158,11,0.75)]",
    bloomBg: "bg-amber-500/25 dark:bg-amber-400/30",
  },
  emerald: {
    ring: "ring-emerald-500/75 dark:ring-emerald-400/80 shadow-emerald-500/25",
    fill: "bg-gradient-to-r from-emerald-500/20 via-emerald-500/14 to-emerald-400/5 dark:from-emerald-500/28 dark:via-emerald-400/18 dark:to-emerald-400/5",
    iconBg: "bg-emerald-500/12 dark:bg-emerald-500/20",
    iconText: "text-emerald-600 dark:text-emerald-400",
    barColor: "bg-emerald-500 dark:bg-emerald-400",
    badgeText: "text-emerald-700 dark:text-emerald-300",
    ledGlow: "shadow-[0_0_10px_rgba(16,185,129,0.75)]",
    bloomBg: "bg-emerald-500/25 dark:bg-emerald-400/30",
  },
  sky: {
    ring: "ring-sky-500/75 dark:ring-sky-400/80 shadow-sky-500/25",
    fill: "bg-gradient-to-r from-sky-500/20 via-sky-500/14 to-sky-400/5 dark:from-sky-500/28 dark:via-sky-400/18 dark:to-sky-400/5",
    iconBg: "bg-sky-500/12 dark:bg-sky-500/20",
    iconText: "text-sky-600 dark:text-sky-400",
    barColor: "bg-sky-500 dark:bg-sky-400",
    badgeText: "text-sky-700 dark:text-sky-300",
    ledGlow: "shadow-[0_0_10px_rgba(14,165,233,0.75)]",
    bloomBg: "bg-sky-500/25 dark:bg-sky-400/30",
  },
  violet: {
    ring: "ring-violet-500/75 dark:ring-violet-400/80 shadow-violet-500/25",
    fill: "bg-gradient-to-r from-violet-500/20 via-violet-500/14 to-violet-400/5 dark:from-violet-500/28 dark:via-violet-400/18 dark:to-violet-400/5",
    iconBg: "bg-violet-500/12 dark:bg-violet-500/20",
    iconText: "text-violet-600 dark:text-violet-400",
    barColor: "bg-violet-500 dark:bg-violet-400",
    badgeText: "text-violet-700 dark:text-violet-300",
    ledGlow: "shadow-[0_0_10px_rgba(139,92,246,0.75)]",
    bloomBg: "bg-violet-500/25 dark:bg-violet-400/30",
  },
  red: {
    ring: "ring-red-500/75 dark:ring-red-400/80 shadow-red-500/25",
    fill: "bg-gradient-to-r from-red-500/20 via-red-500/14 to-red-400/5 dark:from-red-500/28 dark:via-red-400/18 dark:to-red-400/5",
    iconBg: "bg-red-500/12 dark:bg-red-500/20",
    iconText: "text-red-600 dark:text-red-400",
    barColor: "bg-red-500 dark:bg-red-400",
    badgeText: "text-red-600 dark:text-red-300",
    ledGlow: "shadow-[0_0_10px_rgba(239,68,68,0.75)]",
    bloomBg: "bg-red-500/25 dark:bg-red-400/30",
  },
  indigo: {
    ring: "ring-indigo-500/75 dark:ring-indigo-400/80 shadow-indigo-500/25",
    fill: "bg-gradient-to-r from-indigo-500/20 via-indigo-500/14 to-indigo-400/5 dark:from-indigo-500/28 dark:via-indigo-400/18 dark:to-indigo-400/5",
    iconBg: "bg-indigo-500/12 dark:bg-indigo-500/20",
    iconText: "text-indigo-600 dark:text-indigo-400",
    barColor: "bg-indigo-500 dark:bg-indigo-400",
    badgeText: "text-indigo-700 dark:text-indigo-300",
    ledGlow: "shadow-[0_0_10px_rgba(99,102,241,0.75)]",
    bloomBg: "bg-indigo-500/25 dark:bg-indigo-400/30",
  },
  teal: {
    ring: "ring-teal-500/75 dark:ring-teal-400/80 shadow-teal-500/25",
    fill: "bg-gradient-to-r from-teal-500/20 via-teal-500/14 to-teal-400/5 dark:from-teal-500/28 dark:via-teal-400/18 dark:to-teal-400/5",
    iconBg: "bg-teal-500/12 dark:bg-teal-500/20",
    iconText: "text-teal-600 dark:text-teal-400",
    barColor: "bg-teal-500 dark:bg-teal-400",
    badgeText: "text-teal-700 dark:text-teal-300",
    ledGlow: "shadow-[0_0_10px_rgba(20,184,166,0.75)]",
    bloomBg: "bg-teal-500/25 dark:bg-teal-400/30",
  },
  orange: {
    ring: "ring-orange-500/75 dark:ring-orange-400/80 shadow-orange-500/25",
    fill: "bg-gradient-to-r from-orange-500/20 via-orange-500/14 to-orange-400/5 dark:from-orange-500/28 dark:via-orange-400/18 dark:to-orange-400/5",
    iconBg: "bg-orange-500/12 dark:bg-orange-500/20",
    iconText: "text-orange-600 dark:text-orange-400",
    barColor: "bg-orange-500 dark:bg-orange-400",
    badgeText: "text-orange-700 dark:text-orange-300",
    ledGlow: "shadow-[0_0_10px_rgba(249,115,22,0.75)]",
    bloomBg: "bg-orange-500/25 dark:bg-orange-400/30",
  },
  pink: {
    ring: "ring-pink-500/75 dark:ring-pink-400/80 shadow-pink-500/25",
    fill: "bg-gradient-to-r from-pink-500/20 via-pink-500/14 to-pink-400/5 dark:from-pink-500/28 dark:via-pink-400/18 dark:to-pink-400/5",
    iconBg: "bg-pink-500/12 dark:bg-pink-500/20",
    iconText: "text-pink-600 dark:text-pink-400",
    barColor: "bg-pink-500 dark:bg-pink-400",
    badgeText: "text-pink-700 dark:text-pink-300",
    ledGlow: "shadow-[0_0_10px_rgba(236,72,153,0.75)]",
    bloomBg: "bg-pink-500/25 dark:bg-pink-400/30",
  },
};

export function getAccentStyle(color?: AccentColor): AccentStyle {
  if (!color || !(color in ACCENT_STYLES)) {
    return ACCENT_STYLES.sky;
  }
  return ACCENT_STYLES[color];
}
