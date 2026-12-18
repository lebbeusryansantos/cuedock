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
}

export const ACCENT_STYLES: Record<AccentColor, AccentStyle> = {
  rose: {
    ring: "ring-rose-500/70 dark:ring-rose-400/75 shadow-rose-500/20",
    fill: "bg-rose-500/15 dark:bg-rose-400/20",
    iconBg: "bg-rose-500/12 dark:bg-rose-500/20",
    iconText: "text-rose-600 dark:text-rose-400",
    barColor: "bg-rose-500 dark:bg-rose-400",
    badgeText: "text-rose-600 dark:text-rose-300",
  },
  amber: {
    ring: "ring-amber-500/70 dark:ring-amber-400/75 shadow-amber-500/20",
    fill: "bg-amber-500/15 dark:bg-amber-400/20",
    iconBg: "bg-amber-500/12 dark:bg-amber-500/20",
    iconText: "text-amber-600 dark:text-amber-400",
    barColor: "bg-amber-500 dark:bg-amber-400",
    badgeText: "text-amber-700 dark:text-amber-300",
  },
  emerald: {
    ring: "ring-emerald-500/70 dark:ring-emerald-400/75 shadow-emerald-500/20",
    fill: "bg-emerald-500/15 dark:bg-emerald-400/20",
    iconBg: "bg-emerald-500/12 dark:bg-emerald-500/20",
    iconText: "text-emerald-600 dark:text-emerald-400",
    barColor: "bg-emerald-500 dark:bg-emerald-400",
    badgeText: "text-emerald-700 dark:text-emerald-300",
  },
  sky: {
    ring: "ring-sky-500/70 dark:ring-sky-400/75 shadow-sky-500/20",
    fill: "bg-sky-500/15 dark:bg-sky-400/20",
    iconBg: "bg-sky-500/12 dark:bg-sky-500/20",
    iconText: "text-sky-600 dark:text-sky-400",
    barColor: "bg-sky-500 dark:bg-sky-400",
    badgeText: "text-sky-700 dark:text-sky-300",
  },
  violet: {
    ring: "ring-violet-500/70 dark:ring-violet-400/75 shadow-violet-500/20",
    fill: "bg-violet-500/15 dark:bg-violet-400/20",
    iconBg: "bg-violet-500/12 dark:bg-violet-500/20",
    iconText: "text-violet-600 dark:text-violet-400",
    barColor: "bg-violet-500 dark:bg-violet-400",
    badgeText: "text-violet-700 dark:text-violet-300",
  },
  red: {
    ring: "ring-red-500/70 dark:ring-red-400/75 shadow-red-500/20",
    fill: "bg-red-500/15 dark:bg-red-400/20",
    iconBg: "bg-red-500/12 dark:bg-red-500/20",
    iconText: "text-red-600 dark:text-red-400",
    barColor: "bg-red-500 dark:bg-red-400",
    badgeText: "text-red-600 dark:text-red-300",
  },
  indigo: {
    ring: "ring-indigo-500/70 dark:ring-indigo-400/75 shadow-indigo-500/20",
    fill: "bg-indigo-500/15 dark:bg-indigo-400/20",
    iconBg: "bg-indigo-500/12 dark:bg-indigo-500/20",
    iconText: "text-indigo-600 dark:text-indigo-400",
    barColor: "bg-indigo-500 dark:bg-indigo-400",
    badgeText: "text-indigo-700 dark:text-indigo-300",
  },
  teal: {
    ring: "ring-teal-500/70 dark:ring-teal-400/75 shadow-teal-500/20",
    fill: "bg-teal-500/15 dark:bg-teal-400/20",
    iconBg: "bg-teal-500/12 dark:bg-teal-500/20",
    iconText: "text-teal-600 dark:text-teal-400",
    barColor: "bg-teal-500 dark:bg-teal-400",
    badgeText: "text-teal-700 dark:text-teal-300",
  },
  orange: {
    ring: "ring-orange-500/70 dark:ring-orange-400/75 shadow-orange-500/20",
    fill: "bg-orange-500/15 dark:bg-orange-400/20",
    iconBg: "bg-orange-500/12 dark:bg-orange-500/20",
    iconText: "text-orange-600 dark:text-orange-400",
    barColor: "bg-orange-500 dark:bg-orange-400",
    badgeText: "text-orange-700 dark:text-orange-300",
  },
  pink: {
    ring: "ring-pink-500/70 dark:ring-pink-400/75 shadow-pink-500/20",
    fill: "bg-pink-500/15 dark:bg-pink-400/20",
    iconBg: "bg-pink-500/12 dark:bg-pink-500/20",
    iconText: "text-pink-600 dark:text-pink-400",
    barColor: "bg-pink-500 dark:bg-pink-400",
    badgeText: "text-pink-700 dark:text-pink-300",
  },
};

export function getAccentStyle(color?: AccentColor): AccentStyle {
  if (!color || !(color in ACCENT_STYLES)) {
    return ACCENT_STYLES.sky;
  }
  return ACCENT_STYLES[color];
}
