"use client";

import { PadIcon } from "@/components/PadIcon";
import type { ActiveSfxState, PadLoadStatus, SoundPadItem } from "@/types/audio";
import { formatRemaining, getAccentStyle } from "@/utils/format";

interface SoundPadProps {
  pad: SoundPadItem;
  activeSfx: ActiveSfxState | null;
  loadStatus?: PadLoadStatus;
  onTrigger: (pad: SoundPadItem) => void;
}

export function SoundPad({
  pad,
  activeSfx,
  loadStatus = "ready",
  onTrigger,
}: SoundPadProps) {
  const isActive = activeSfx?.id === pad.id;
  const isLoading = loadStatus === "loading";
  const progressPct = isActive ? Math.round(activeSfx.progress * 1000) / 10 : 0;
  const accent = getAccentStyle(pad.accentColor);

  return (
    <button
      type="button"
      onClick={() => onTrigger(pad)}
      aria-pressed={isActive}
      className={[
        "group relative flex min-h-[94px] sm:min-h-[100px] w-full flex-col justify-between overflow-hidden rounded-2xl p-3 text-left select-none touch-manipulation",
        "border transition-all duration-150 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
        "bg-white/90 dark:bg-zinc-900/85",
        isActive
          ? `border-transparent ring-2 shadow-lg ${accent.ring}`
          : "border-zinc-200/80 dark:border-zinc-800/90 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-white dark:hover:bg-zinc-900",
      ].join(" ")}
    >
      {/* Live horizontal background progress fill */}
      <div
        aria-hidden="true"
        className={[
          "pointer-events-none absolute inset-y-0 left-0 transition-[opacity] duration-150",
          accent.fill,
          isActive ? "opacity-100" : "opacity-0",
        ].join(" ")}
        style={{ width: `${progressPct}%` }}
      />

      {/* Bottom hairline progress bar */}
      {isActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-black/5 dark:bg-white/10"
        >
          <div
            className={`h-full ${accent.barColor}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Top Row: Icon + Loading Dot / Hotkey / Live Equalizer */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <span
          className={[
            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-150",
            accent.iconBg,
            accent.iconText,
            isActive ? "scale-105" : "group-hover:scale-105",
          ].join(" ")}
        >
          <PadIcon
            name={pad.icon}
            className="h-[18px] w-[18px]"
            strokeWidth={2.1}
          />
        </span>

        <div className="flex items-center gap-1.5">
          {!isActive && isLoading && (
            <span
              title="Preloading audio buffer…"
              aria-label="Preloading audio"
              className="inline-block h-2 w-2 rounded-full bg-amber-400/90 animate-pulse"
            />
          )}

          {isActive ? (
            <div className="flex items-center gap-1.5 rounded-full bg-zinc-900/8 dark:bg-white/10 px-2 py-0.5">
              {/* Tiny animated level indicator */}
              <span
                aria-hidden="true"
                className="flex h-3 items-end gap-[2px]"
              >
                <span
                  className={`w-[2.5px] rounded-full ${accent.barColor} animate-eq-1`}
                />
                <span
                  className={`w-[2.5px] rounded-full ${accent.barColor} animate-eq-2`}
                />
                <span
                  className={`w-[2.5px] rounded-full ${accent.barColor} animate-eq-3`}
                />
              </span>
              <span
                className={`font-mono text-[11px] font-semibold tabular-nums ${accent.badgeText}`}
              >
                {formatRemaining(activeSfx.currentTime, activeSfx.duration)}
              </span>
            </div>
          ) : (
            pad.hotkey && (
              <kbd
                className="hidden md:inline-flex min-w-[22px] items-center justify-center rounded-md border border-zinc-200/90 dark:border-zinc-700/80 bg-zinc-100/80 dark:bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 shadow-[0_1px_0_rgba(0,0,0,0.06)]"
                title={`Shortcut: ${pad.hotkey.toUpperCase()}`}
              >
                {pad.hotkey.toUpperCase()}
              </kbd>
            )
          )}
        </div>
      </div>

      {/* Bottom Row: Title & Subtitle */}
      <div className="relative z-10 mt-2.5">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${accent.barColor} opacity-80`}
          />
          <span className="truncate text-[13.5px] font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">
            {pad.title}
          </span>
        </div>
        {pad.subtitle && (
          <div className="mt-0.5 truncate pl-3 text-[11.5px] text-zinc-500 dark:text-zinc-400">
            {pad.subtitle}
          </div>
        )}
      </div>
    </button>
  );
}
