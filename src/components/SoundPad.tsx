"use client";

import { AlertTriangle, Square, Volume2 } from "lucide-react";
import { PadIcon } from "@/components/PadIcon";
import type { ActiveSfxState, PadLoadStatus, SoundPadItem } from "@/types/audio";
import { formatRemaining, getAccentStyle } from "@/utils/format";

interface SoundPadProps {
  pad: SoundPadItem;
  activeSfx: ActiveSfxState | null;
  loadStatus?: PadLoadStatus;
  onTrigger: (pad: SoundPadItem) => void;
  onStopSfx: () => void;
}

export function SoundPad({
  pad,
  activeSfx,
  loadStatus = "ready",
  onTrigger,
  onStopSfx,
}: SoundPadProps) {
  const isActive = activeSfx?.id === pad.id;
  const isLoading = loadStatus === "loading";
  const isRisky = Boolean(pad.isSpecial || pad.requiresWarning);
  const badgeLabel = pad.warningBadge?.trim() || "Risky";
  const isLoudPrank = badgeLabel.toUpperCase().includes("LOUD");
  const progressPct = isActive ? Math.round(activeSfx.progress * 1000) / 10 : 0;
  const accent = getAccentStyle(pad.accentColor);

  return (
    <div
      className={[
        "group relative flex min-h-[94px] sm:min-h-[100px] w-full flex-col justify-between overflow-hidden rounded-2xl p-3 text-left select-none touch-manipulation",
        "border transition-all duration-150 ease-out has-[>button[data-pad-trigger]:active]:scale-95",
        isRisky
          ? "bg-gradient-to-br from-amber-50/90 via-white/95 to-rose-50/90 dark:from-amber-950/35 dark:via-zinc-900/90 dark:to-rose-950/35"
          : "bg-white/90 dark:bg-zinc-900/85",
        isActive
          ? `border-transparent ring-2 shadow-lg ${accent.ring}`
          : isRisky
            ? "border-amber-500/45 dark:border-rose-500/45 shadow-xs hover:border-rose-500/65 dark:hover:border-amber-400/65"
            : "border-zinc-200/80 dark:border-zinc-800/90 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-white dark:hover:bg-zinc-900",
      ].join(" ")}
    >
      {/* Full-pad click/tap trigger (restarts from 0:00 if already playing) */}
      <button
        type="button"
        data-pad-trigger
        onClick={() => onTrigger(pad)}
        aria-pressed={isActive}
        aria-label={
          isActive ? `Restart ${pad.title} from beginning` : `Play ${pad.title}`
        }
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
      />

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

      {/* Top Row: Icon + Risky Badge / Loading Dot / Hotkey / Inline Stop SFX Button */}
      <div className="pointer-events-none relative z-20 flex items-start justify-between gap-2">
        <span
          className={[
            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-150",
            isRisky
              ? "bg-gradient-to-br from-amber-500/20 to-rose-500/20 text-rose-600 dark:text-rose-400 ring-1 ring-amber-500/25"
              : `${accent.iconBg} ${accent.iconText}`,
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
          {!isActive && isRisky && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              {isLoudPrank ? (
                <Volume2 className="h-2.5 w-2.5 shrink-0" />
              ) : (
                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
              )}
              <span>{badgeLabel}</span>
            </span>
          )}

          {!isActive && isLoading && (
            <span
              title="Preloading audio buffer…"
              aria-label="Preloading audio"
              className="inline-block h-2 w-2 rounded-full bg-amber-400/90 animate-pulse"
            />
          )}

          {isActive ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStopSfx();
              }}
              aria-label="Stop sound effect"
              title="Stop SFX only (Backspace)"
              className="pointer-events-auto group/stop -mr-1 -mt-1 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 bg-zinc-900/10 dark:bg-white/14 px-2.5 py-1 transition-all hover:border-red-500/45 hover:bg-red-500/15 dark:hover:bg-red-500/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400 transition-colors group-hover/stop:bg-red-600 group-hover/stop:text-white">
                <Square className="h-2 w-2 fill-current" />
              </span>
              <span
                className={`font-mono text-[11px] font-semibold tabular-nums group-hover/stop:text-red-700 dark:group-hover/stop:text-red-200 ${accent.badgeText}`}
              >
                {formatRemaining(activeSfx.currentTime, activeSfx.duration)}
              </span>
            </button>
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
      <div className="pointer-events-none relative z-20 mt-2.5">
        <div className="flex items-center gap-1.5">
          {isActive ? (
            <span
              aria-hidden="true"
              className="flex h-3 shrink-0 items-end gap-[2px]"
            >
              <span
                className={`w-[2px] rounded-full ${accent.barColor} animate-eq-1`}
              />
              <span
                className={`w-[2px] rounded-full ${accent.barColor} animate-eq-2`}
              />
              <span
                className={`w-[2px] rounded-full ${accent.barColor} animate-eq-3`}
              />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${accent.barColor} opacity-80`}
            />
          )}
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
    </div>
  );
}
