"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Disc3, Grid2x2, Search, X } from "lucide-react";
import { BottomDock } from "@/components/BottomDock";
import { Header } from "@/components/Header";
import { IntermissionPlayer } from "@/components/IntermissionPlayer";
import { SoundPad } from "@/components/SoundPad";
import { isRiskyPad, useGlobalAudio } from "@/context/AudioEngineContext";
import type { EventConfig, SoundPadItem } from "@/types/audio";

const THEME_STORAGE_KEY = "cuedock:theme";

interface SoundboardAppProps {
  config: EventConfig;
}

function getGroupDotClass(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes("comedy") || lower.includes("reaction")) {
    return "bg-amber-500 dark:bg-amber-400";
  }
  if (lower.includes("crowd") || lower.includes("hype")) {
    return "bg-emerald-500 dark:bg-emerald-400";
  }
  if (lower.includes("game") || lower.includes("suspense")) {
    return "bg-indigo-500 dark:bg-indigo-400";
  }
  if (lower.includes("special")) {
    return "bg-rose-500 dark:bg-rose-400";
  }
  return "bg-sky-500 dark:bg-sky-400";
}

function formatHotkeyRange(pads: SoundPadItem[]): string | null {
  const keys = pads
    .map((p) => p.hotkey?.toUpperCase())
    .filter((k): k is string => Boolean(k));
  if (keys.length === 0) return null;
  if (keys.length === 1) return `Key ${keys[0]}`;
  const allSingleDigits = keys.every((k) => /^[1-9]$/.test(k));
  if (allSingleDigits) {
    const nums = keys.map((k) => Number.parseInt(k, 10));
    const isContiguous = nums.every((n, i) => i === 0 || n === nums[i - 1] + 1);
    if (isContiguous) {
      return `Keys ${keys[0]}–${keys[keys.length - 1]}`;
    }
  }
  return `Keys ${keys.join(", ")}`;
}

export function SoundboardApp({ config }: SoundboardAppProps) {
  const {
    audio,
    wakeLock,
    allTracks,
    safeMode,
    setSafeMode,
    triggerSfx,
    stopSfxOnly,
    handleAddLocalFiles,
    handleRemoveLocalTrack,
    setVisibleSfxPads,
  } = useGlobalAudio();

  // Theme state (defaults to dark for dim venues, synced with localStorage)
  const [isDark, setIsDark] = useState(true);

  // Mobile tab view switch ("soundboard" | "player")
  const [mobileTab, setMobileTab] = useState<"soundboard" | "player">(
    "soundboard"
  );

  // Soundboard category & search filters
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Hydrate theme from DOM / localStorage
  useEffect(() => {
    const currentlyDark = document.documentElement.classList.contains("dark");
    setIsDark(currentlyDark);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  // Pads allowed under current Safe Mode setting
  const availablePads = useMemo(
    () =>
      safeMode
        ? config.sfxPads.filter((pad) => !isRiskyPad(pad))
        : config.sfxPads,
    [config.sfxPads, safeMode]
  );

  // Dynamic category pills generated strictly from currently allowed pads
  const categories = useMemo(() => {
    const padCategorySet = new Set(
      availablePads.map((pad) => pad.category).filter(Boolean)
    );
    const ordered: string[] = ["All"];
    const seen = new Set<string>(["All"]);

    if (config.categories) {
      for (const cat of config.categories) {
        if (cat && padCategorySet.has(cat) && !seen.has(cat)) {
          seen.add(cat);
          ordered.push(cat);
        }
      }
    }

    for (const pad of availablePads) {
      if (pad.category && !seen.has(pad.category)) {
        seen.add(pad.category);
        ordered.push(pad.category);
      }
    }

    return ordered;
  }, [availablePads, config.categories]);

  // If Safe Mode hides the currently selected category (e.g. "Special"), reset to "All"
  useEffect(() => {
    if (selectedCategory !== "All" && !categories.includes(selectedCategory)) {
      setSelectedCategory("All");
    }
  }, [categories, selectedCategory]);

  // Visible SFX pads matching Safe Mode + selected category + search query
  const visiblePads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availablePads.filter((pad) => {
      const catMatch =
        selectedCategory === "All" || pad.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        pad.title.toLowerCase().includes(q) ||
        (pad.subtitle?.toLowerCase().includes(q) ?? false) ||
        pad.category.toLowerCase().includes(q) ||
        (pad.hotkey?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [availablePads, selectedCategory, searchQuery]);

  // Sync visible pads into global audio context (clear on unmount so hotkeys don't fire on /about)
  useEffect(() => {
    setVisibleSfxPads(visiblePads);
  }, [visiblePads, setVisibleSfxPads]);

  useEffect(() => {
    return () => {
      setVisibleSfxPads([]);
    };
  }, [setVisibleSfxPads]);

  // Grouped view when "All" is selected and search is empty
  const showGroupedView =
    selectedCategory === "All" && searchQuery.trim().length === 0;

  const { coreGroups, specialPads } = useMemo(() => {
    if (!showGroupedView) {
      return {
        coreGroups: [] as Array<{ category: string; pads: SoundPadItem[] }>,
        specialPads: [] as SoundPadItem[],
      };
    }
    const special = availablePads.filter((pad) => isRiskyPad(pad));
    const core = categories
      .filter((cat) => cat !== "All")
      .map((category) => ({
        category,
        pads: availablePads.filter(
          (pad) => pad.category === category && !isRiskyPad(pad)
        ),
      }))
      .filter((group) => group.pads.length > 0);
    return { coreGroups: core, specialPads: special };
  }, [availablePads, categories, showGroupedView]);

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header
        eventTitle={config.eventTitle}
        eventSubtitle={config.eventSubtitle}
        channelMode={audio.channelMode}
        onChannelModeChange={audio.setChannelMode}
        sfxVolume={audio.sfxVolume}
        onSfxVolumeChange={audio.setSfxVolume}
        playerVolume={audio.playerVolume}
        onPlayerVolumeChange={audio.setPlayerVolume}
        fallbackSynthEnabled={audio.fallbackSynthEnabled}
        onFallbackSynthChange={audio.setFallbackSynthEnabled}
        safeMode={safeMode}
        onSafeModeChange={setSafeMode}
        wakeLockSupported={wakeLock.isSupported}
        wakeLockEnabled={wakeLock.isEnabled}
        wakeLockActive={wakeLock.isActive}
        onToggleWakeLock={() => void wakeLock.toggleWakeLock()}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Mobile View Switcher */}
      <div className="mx-auto w-full max-w-7xl px-3 pt-3 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile view switch"
          className="grid grid-cols-2 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-200/65 dark:bg-zinc-900 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "soundboard"}
            onClick={() => setMobileTab("soundboard")}
            className={[
              "inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-semibold transition-all",
              mobileTab === "soundboard"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-600 dark:text-zinc-400",
            ].join(" ")}
          >
            <Grid2x2 className="h-4 w-4" />
            <span>Soundboard</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "player"}
            onClick={() => setMobileTab("player")}
            className={[
              "inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-semibold transition-all",
              mobileTab === "player"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-600 dark:text-zinc-400",
            ].join(" ")}
          >
            <Disc3
              className={[
                "h-4 w-4",
                audio.isPlayerPlaying
                  ? "animate-spin [animation-duration:4s] text-sky-500"
                  : "",
              ].join(" ")}
            />
            <span>Audio Queue</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Two-Pane Workspace */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-3 pb-28 pt-3.5 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6 lg:pt-5 xl:grid-cols-[minmax(0,1fr)_430px]">
        {/* Left Pane: SFX Soundboard */}
        <section
          aria-label="Soundboard pads"
          className={mobileTab === "soundboard" ? "block" : "hidden lg:block"}
        >
          {/* Category Filter Pills + Compact Search Bar */}
          <div className="mb-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none]">
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={[
                      "shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all active:scale-95",
                      active
                        ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950 shadow-xs"
                        : "border-zinc-200/85 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800",
                    ].join(" ")}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Compact Search */}
            <div className="relative w-full sm:w-52 shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SFX..."
                aria-label="Search sound effects"
                className="h-9 w-full rounded-xl border border-zinc-200/85 dark:border-zinc-800 bg-white/85 dark:bg-zinc-900/85 pl-8.5 pr-8 text-[12.5px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-sky-500/60 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Tactile Squircle Pad Grid (3 core groups + dedicated Special · Risky section on "All") */}
          {visiblePads.length > 0 ? (
            showGroupedView ? (
              <div className="space-y-3.5">
                {coreGroups.map((group) => {
                  const keyRange = formatHotkeyRange(group.pads);
                  return (
                    <div key={group.category}>
                      <div className="mb-1.5 flex items-center justify-between px-0.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className={`inline-block h-1.5 w-1.5 rounded-full ${getGroupDotClass(group.category)}`}
                          />
                          <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            {group.category}
                          </h3>
                        </div>
                        <span className="font-mono text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                          {keyRange ? `${keyRange} · ` : ""}
                          {group.pads.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-2.5">
                        {group.pads.map((pad) => (
                          <SoundPad
                            key={pad.id}
                            pad={pad}
                            activeSfx={audio.activeSfx}
                            loadStatus={audio.sfxLoadStatus[pad.id]}
                            onTrigger={triggerSfx}
                            onStopSfx={stopSfxOnly}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}

                {/* Separate Special · Risky Section below the 3x3 core grid */}
                {specialPads.length > 0 && (
                  <div className="border-t border-dashed border-amber-500/30 dark:border-rose-500/30 pt-3.5">
                    <div className="mb-1.5 flex items-center justify-between px-0.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400"
                        />
                        <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                          SPECIAL · RISKY
                        </h3>
                      </div>
                      <span className="font-mono text-[10px] font-medium text-amber-700/80 dark:text-amber-300/80">
                        {formatHotkeyRange(specialPads)
                          ? `${formatHotkeyRange(specialPads)} · `
                          : ""}
                        {specialPads.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-2.5">
                      {specialPads.map((pad) => (
                        <SoundPad
                          key={pad.id}
                          pad={pad}
                          activeSfx={audio.activeSfx}
                          loadStatus={audio.sfxLoadStatus[pad.id]}
                          onTrigger={triggerSfx}
                          onStopSfx={stopSfxOnly}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                {visiblePads.map((pad) => (
                  <SoundPad
                    key={pad.id}
                    pad={pad}
                    activeSfx={audio.activeSfx}
                    loadStatus={audio.sfxLoadStatus[pad.id]}
                    onTrigger={triggerSfx}
                    onStopSfx={stopSfxOnly}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 py-14 text-center">
              <p className="text-[14px] font-semibold text-zinc-700 dark:text-zinc-300">
                No matching sound pads
              </p>
              <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-400">
                Try another category or clear your search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="mt-3 rounded-xl bg-zinc-900 dark:bg-white px-3.5 py-1.5 text-[12px] font-semibold text-white dark:text-zinc-950"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>

        {/* Right Pane: Audio Queue Player */}
        <aside
          className={[
            "lg:sticky lg:top-20",
            mobileTab === "player" ? "block" : "hidden lg:block",
          ].join(" ")}
        >
          <IntermissionPlayer
            tracks={allTracks}
            currentTrack={audio.currentTrack}
            currentTrackIndex={audio.currentTrackIndex}
            onSelectTrack={audio.selectTrack}
            onPreviousTrack={audio.previousTrack}
            onNextTrack={audio.nextTrack}
            isPlaying={audio.isPlayerPlaying}
            isDucked={audio.isPlayerDucked}
            isFadingOut={audio.isFadingOut}
            currentTime={audio.playerCurrentTime}
            duration={audio.playerDuration}
            playerError={audio.playerError}
            onTogglePlay={audio.togglePlayIntermission}
            onSeek={audio.seekIntermission}
            onSkipBy={audio.skipIntermissionBy}
            shuffle={audio.shuffle}
            onToggleShuffle={() => audio.setShuffle((v) => !v)}
            loopTrack={audio.loopTrack}
            onToggleLoopTrack={() => audio.setLoopTrack((v) => !v)}
            loopPlaylist={audio.loopPlaylist}
            onToggleLoopPlaylist={() => audio.setLoopPlaylist((v) => !v)}
            autoNext={audio.autoNext}
            onToggleAutoNext={() => audio.setAutoNext((v) => !v)}
            onAddLocalFiles={handleAddLocalFiles}
            onRemoveLocalTrack={handleRemoveLocalTrack}
            spotifyPlaylists={config.spotifyPlaylists ?? []}
          />
        </aside>
      </main>

      <BottomDock
        activeSfx={audio.activeSfx}
        currentTrack={audio.currentTrack}
        isPlayerPlaying={audio.isPlayerPlaying}
        isPlayerDucked={audio.isPlayerDucked}
        isFadingOut={audio.isFadingOut}
        onTogglePlay={audio.togglePlayIntermission}
        onStopSfx={stopSfxOnly}
        onFadeOut={() => audio.fadeOutPlayer(1500)}
        onStopAll={audio.stopAll}
      />
    </div>
  );
}
