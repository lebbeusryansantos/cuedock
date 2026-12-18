"use client";

import { AlertTriangle, Square, Volume2 } from "lucide-react";
import { PadIcon } from "@/components/PadIcon";
import type { ActiveSfxState, PadLoadStatus, SoundPadItem } from "@/types/audio";
import { formatRemaining, getAccentStyle } from "@/utils/format";

interface SoundPadProps {
  pad: SoundPadItem;
  activeSfx: ActiveSfxState | null;
  loadStatus?: PadLoadStatus;
  spanFullMobile?: boolean;
  onTrigger: (pad: SoundPadItem) => void;
  onStopSfx: () => void;
}

export function SoundPad({
  pad,
  activeSfx,
  loadStatus = "ready",
  spanFullMobile = false,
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
        "pad-cap group relative w-full overflow-hidden rounded-2xl text-left select-none touch-manipulation",
        "border transition-all duration-150 ease-out has-[>button[data-pad-trigger]:active]:scale-[0.97] has-[>button[data-pad-trigger]:active]:brightness-95",
        spanFullMobile
          ? "max-[719px]:col-span-2 min-h-[70px] px-3.5 py-2.5 lg:min-h-[104px] lg:p-3.5"
          : "min-h-[96px] p-3 min-[720px]:min-h-[68px] min-[720px]:px-3.5 min-[720px]:py-2.5 lg:min-h-[104px] lg:p-3.5",
        isRisky
          ? "bg-gradient-to-b from-amber-50/95 via-white to-rose-50/90 dark:from-[#211518] dark:via-[#16131a] dark:to-[#131017]"
          : "bg-gradient-to-b from-white via-[#fafbfe] to-[#f4f6fa] dark:from-[#181b24] dark:via-[#141720] dark:to-[#10131b]",
        isActive
          ? `border-transparent ring-2 shadow-xl ${accent.ring}`
          : isRisky
            ? "border-amber-500/45 dark:border-rose-500/40 hover:border-rose-500/70 dark:hover:border-amber-400/65"
            : "border-zinc-200/90 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/[0.16]",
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

      {/* Slim left LED edge accent strip */}
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full transition-all duration-200",
          accent.barColor,
          isActive
            ? `opacity-100 ${accent.ledGlow}`
            : "opacity-45 group-hover:opacity-80",
        ].join(" ")}
      />

      {/* Subtle hazard hairline accent at top edge for Special · Risky pads */}
      {isRisky && (
        <span
          aria-hidden="true"
          className="hazard-stripe pointer-events-none absolute inset-x-0 top-0 h-[2.5px] opacity-75"
        />
      )}

      {/* Radial color bloom behind the icon when active */}
      <div
        aria-hidden="true"
        className={[
          "pointer-events-none absolute -left-6 -top-6 h-28 w-28 rounded-full blur-2xl transition-opacity duration-200",
          accent.bloomBg,
          isActive ? "opacity-90" : "opacity-0 group-hover:opacity-35",
        ].join(" ")}
      />

      {/* Live luminous glass horizontal progress fill */}
      <div
        aria-hidden="true"
        className={[
          "pointer-events-none absolute inset-y-0 left-0 transition-[opacity] duration-150",
          accent.fill,
          isActive ? "opacity-100" : "opacity-0",
        ].join(" ")}
        style={{ width: `${progressPct}%` }}
      />

      {/* Bottom LED hairline progress bar */}
      {isActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-black/10 dark:bg-white/10"
        >
          <div
            className={`h-full ${accent.barColor} ${accent.ledGlow}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Responsive Pad Content Grid:
          - Phone (<720px): 2-row Launchpad cap (or compact horizontal bar when spanFullMobile)
          - iPad Portrait (720px–1023px): sleek 1x1 horizontal Launchpad strip across all pads
          - iPad Landscape & Desktop (1024px+): uniform 2-row Launchpad cap in 3-col grid */}
      <div
        className={[
          "pointer-events-none relative z-20 grid h-full",
          spanFullMobile
            ? "grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 lg:grid-cols-[auto_1fr] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-2 lg:gap-y-2.5"
            : "grid-cols-[auto_1fr] grid-rows-[auto_1fr] items-start gap-x-2 gap-y-2.5 min-[720px]:grid-cols-[auto_minmax(0,1fr)_auto] min-[720px]:grid-rows-1 min-[720px]:items-center min-[720px]:gap-x-3 min-[720px]:gap-y-0 lg:grid-cols-[auto_1fr] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-2 lg:gap-y-2.5",
        ].join(" ")}
      >
        {/* Cell 1: Backlit Icon Housing */}
        <span
          className={[
            "col-start-1 row-start-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-150",
            isRisky
              ? "bg-gradient-to-br from-amber-500/20 to-rose-500/20 text-rose-600 dark:text-rose-400 ring-1 ring-amber-500/30"
              : `${accent.iconBg} ${accent.iconText} ring-1 ring-black/5 dark:ring-white/10`,
            isActive ? `scale-105 ${accent.ledGlow}` : "group-hover:scale-105",
          ].join(" ")}
        >
          <PadIcon
            name={pad.icon}
            className="h-[18px] w-[18px]"
            strokeWidth={2.1}
          />
        </span>

        {/* Cell 2: Risky Badge / Loading Dot / Hardware Keycap / Inline Stop SFX Button */}
        <div
          className={[
            "row-start-1 flex items-center gap-1.5 justify-self-end",
            spanFullMobile
              ? "col-start-3 lg:col-start-2"
              : "col-start-2 min-[720px]:col-start-3 lg:col-start-2",
          ].join(" ")}
        >
          {!isActive && isRisky && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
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
              className="pointer-events-auto group/stop -mr-1 -mt-0.5 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-black/12 dark:border-white/18 bg-white/85 dark:bg-zinc-950/75 px-2.5 py-1 shadow-xs backdrop-blur-md transition-all hover:border-red-500/55 hover:bg-red-500/15 dark:hover:bg-red-500/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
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
                className="hardware-keycap hidden md:inline-flex min-w-[23px] items-center justify-center rounded-md border border-zinc-300/90 dark:border-white/12 bg-zinc-100/90 dark:bg-[#0c0e14] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 dark:text-zinc-300"
                title={`Shortcut: ${pad.hotkey.toUpperCase()}`}
              >
                {pad.hotkey.toUpperCase()}
              </kbd>
            )
          )}
        </div>

        {/* Cell 3: Pad Title & Subtitle */}
        <div
          className={[
            "min-w-0",
            spanFullMobile
              ? "col-start-2 row-start-1 lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:self-end"
              : "col-span-2 col-start-1 row-start-2 self-end min-[720px]:col-span-1 min-[720px]:col-start-2 min-[720px]:row-start-1 min-[720px]:self-center lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:self-end",
          ].join(" ")}
        >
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
                className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${accent.barColor} opacity-85`}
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
    </div>
  );
}
