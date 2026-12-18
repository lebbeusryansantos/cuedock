"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Film,
  ListMusic,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  RotateCcw,
  RotateCw,
  SkipForward,
  Square,
  Trash2,
  TrendingDown,
  Tv,
  Upload,
} from "lucide-react";
import type { IntermissionTrack, SpotifyPlaylistLink } from "@/types/audio";
import { clamp, formatRemaining, formatTime } from "@/utils/format";

interface IntermissionPlayerProps {
  mediaRef: React.RefObject<HTMLVideoElement | null>;
  tracks: IntermissionTrack[];
  currentTrack: IntermissionTrack | null;
  currentTrackIndex: number;
  onSelectTrack: (index: number, autoStart?: boolean) => void;
  isPlaying: boolean;
  isDucked: boolean;
  isFadingOut: boolean;
  currentTime: number;
  duration: number;
  playerError: string | null;
  onTogglePlay: () => void;
  onSeek: (seconds: number, autoStart?: boolean) => void;
  onSkipBy: (deltaSeconds: number) => void;
  onFadeOut: () => void;
  onStopAll: () => void;
  loopTrack: boolean;
  onToggleLoopTrack: () => void;
  loopPlaylist: boolean;
  onToggleLoopPlaylist: () => void;
  autoNext: boolean;
  onToggleAutoNext: () => void;
  onAddLocalFiles: (files: FileList | File[]) => void;
  onRemoveLocalTrack: (trackId: string) => void;
  spotifyPlaylists?: SpotifyPlaylistLink[];
  mediaEventHandlers: {
    onTimeUpdate: () => void;
    onLoadedMetadata: () => void;
    onPlay: () => void;
    onPause: () => void;
    onEnded: () => void;
    onError: () => void;
  };
}

export function IntermissionPlayer({
  mediaRef,
  tracks,
  currentTrack,
  currentTrackIndex,
  onSelectTrack,
  isPlaying,
  isDucked,
  isFadingOut,
  currentTime,
  duration,
  playerError,
  onTogglePlay,
  onSeek,
  onSkipBy,
  onFadeOut,
  onStopAll,
  loopTrack,
  onToggleLoopTrack,
  loopPlaylist,
  onToggleLoopPlaylist,
  autoNext,
  onToggleAutoNext,
  onAddLocalFiles,
  onRemoveLocalTrack,
  spotifyPlaylists = [],
  mediaEventHandlers,
}: IntermissionPlayerProps) {
  const [isTvMode, setIsTvMode] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [tvHudVisible, setTvHudVisible] = useState(true);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const tvContainerRef = useRef<HTMLDivElement | null>(null);
  const hudTimerRef = useRef<number | null>(null);

  const effectiveDuration =
    duration > 0 ? duration : currentTrack?.durationHintSec ?? 0;
  const progressPct =
    effectiveDuration > 0
      ? clamp((currentTime / effectiveDuration) * 100, 0, 100)
      : 0;

  // Determine active cue index (latest cue <= currentTime)
  let activeCueIndex = -1;
  if (currentTrack && currentTrack.cues.length > 0) {
    for (let i = 0; i < currentTrack.cues.length; i++) {
      if (currentTime >= currentTrack.cues[i].time - 0.25) {
        activeCueIndex = i;
      }
    }
  }

  // Sync native fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Auto-hide TV mode HUD after inactivity when playing
  const bumpTvHud = useCallback(() => {
    setTvHudVisible(true);
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
    }
    if (isTvMode && isPlaying) {
      hudTimerRef.current = window.setTimeout(() => {
        setTvHudVisible(false);
      }, 3200);
    }
  }, [isTvMode, isPlaying]);

  useEffect(() => {
    if (!isTvMode) {
      setTvHudVisible(true);
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
      return;
    }
    bumpTvHud();
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
    };
  }, [isTvMode, isPlaying, bumpTvHud]);

  const enterTvMode = useCallback(() => {
    setIsTvMode(true);
    setTvHudVisible(true);
  }, []);

  const exitTvMode = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setIsTvMode(false);
  }, []);

  const toggleNativeFullscreen = useCallback(async () => {
    const el = tvContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Browser may block fullscreen on some mobile Safari versions; TV overlay still works cleanly
    }
  }, []);

  // Drag-and-drop local files
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddLocalFiles(e.dataTransfer.files);
    }
  };

  const isVideoTrack = currentTrack?.type === "video";

  return (
    <section
      ref={tvContainerRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onMouseMove={isTvMode ? bumpTvHud : undefined}
      onClick={isTvMode ? bumpTvHud : undefined}
      className={
        isTvMode
          ? "fixed inset-0 z-50 flex flex-col bg-black text-white"
          : "relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 dark:border-zinc-800/90 bg-white/90 dark:bg-zinc-900/85 shadow-sm"
      }
    >
      {/* Hidden local file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,video/*,.mp3,.wav,.m4a,.mp4,.webm"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddLocalFiles(e.target.files);
            e.target.value = "";
          }
        }}
        className="hidden"
      />

      {/* Drag & Drop Overlay */}
      {isDraggingOver && (
        <div className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-sky-500 bg-sky-500/15 backdrop-blur-md">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-lg">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-3 text-[15px] font-semibold text-zinc-900 dark:text-white">
            Drop .mp3 (or .mp4) to play now
          </p>
          <p className="mt-0.5 text-[12px] text-zinc-600 dark:text-zinc-300">
            Stored temporarily in browser memory · resets on refresh
          </p>
        </div>
      )}

      {/* Standard Card Header (hidden in TV Mode) */}
      {!isTvMode && (
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200/70 dark:border-zinc-800/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-400">
              <ListMusic className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[13.5px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Intermission Player
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Load a local .mp3 (or .mp4) temporarily"
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 bg-zinc-100/80 dark:bg-zinc-800/80 px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Local File</span>
            </button>
            <button
              type="button"
              onClick={enterTvMode}
              title="Open clean Fullscreen / TV Mode"
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 bg-zinc-100/80 dark:bg-zinc-800/80 px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
            >
              <Tv className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">TV Mode</span>
            </button>
          </div>
        </div>
      )}

      {/* TV Mode Top Bar */}
      {isTvMode && (
        <div
          className={[
            "pointer-events-auto absolute inset-x-0 top-0 z-30 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent px-5 py-4 transition-opacity duration-300",
            tvHudVisible ? "opacity-100" : "pointer-events-none opacity-0",
          ].join(" ")}
        >
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold text-white">
              {currentTrack?.title ?? "Intermission"}
            </p>
            {currentTrack?.artist && (
              <p className="truncate text-[12.5px] text-zinc-300">
                {currentTrack.artist}
                {currentTrack.isLocalTemporary
                  ? " · Temporary local file"
                  : ""}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void toggleNativeFullscreen();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-[12.5px] font-medium text-white backdrop-blur-md transition hover:bg-white/25"
            >
              {isNativeFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {isNativeFullscreen ? "Windowed" : "Fullscreen"}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                exitTvMode();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3.5 py-2 text-[12.5px] font-semibold text-white backdrop-blur-md transition hover:bg-white/30"
            >
              Exit TV Mode
            </button>
          </div>
        </div>
      )}

      {/* Media Visual Stage (always keeps the same <video> element mounted!) */}
      <div
        className={
          isTvMode
            ? "relative flex flex-1 items-center justify-center overflow-hidden bg-black"
            : "relative aspect-video w-full overflow-hidden bg-zinc-950"
        }
      >
        <video
          ref={mediaRef}
          src={currentTrack?.src}
          preload="metadata"
          playsInline
          {...mediaEventHandlers}
          className={
            isVideoTrack && !playerError
              ? isTvMode
                ? "h-full w-full object-contain"
                : "h-full w-full object-cover"
              : "pointer-events-none absolute h-0 w-0 opacity-0"
          }
        />

        {/* Audio Visualizer / Ambient Backdrop when track is Audio */}
        {!isVideoTrack && !playerError && (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-slate-900 to-zinc-950 p-6 text-center">
            <div
              className={[
                "flex items-center justify-center rounded-3xl bg-gradient-to-br from-rose-500/25 via-amber-500/20 to-sky-500/25 ring-1 ring-white/15 backdrop-blur-xl transition-transform duration-500",
                isTvMode ? "h-32 w-32" : "h-16 w-16",
                isPlaying ? "scale-105" : "scale-100",
              ].join(" ")}
            >
              <Music
                className={[
                  "text-amber-300",
                  isTvMode ? "h-14 w-14" : "h-7 w-7",
                ].join(" ")}
              />
            </div>
            <p
              className={[
                "mt-3 max-w-md truncate font-semibold tracking-tight text-white",
                isTvMode ? "text-2xl" : "text-[15px]",
              ].join(" ")}
            >
              {currentTrack?.title ?? "No Track Selected"}
            </p>
            {currentTrack?.artist && (
              <p
                className={[
                  "mt-0.5 text-zinc-400",
                  isTvMode ? "text-[15px]" : "text-[12px]",
                ].join(" ")}
              >
                {currentTrack.artist}
              </p>
            )}
            {/* Subtle animated bars when playing */}
            <div className="mt-3 flex h-4 items-end gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((bar) => (
                <span
                  key={bar}
                  className={[
                    "w-1 rounded-full bg-amber-400/80 transition-all",
                    isPlaying
                      ? bar % 3 === 0
                        ? "animate-eq-1"
                        : bar % 3 === 1
                          ? "animate-eq-2"
                          : "animate-eq-3"
                      : "h-1 opacity-40",
                  ].join(" ")}
                />
              ))}
            </div>
          </div>
        )}

        {/* Graceful Missing-File Placeholder Card inside Stage */}
        {playerError && (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/25">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-[13.5px] font-semibold text-white">
              Media file not found yet
            </p>
            <p className="mt-1 max-w-xs break-all font-mono text-[11px] text-zinc-400">
              {playerError}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
            >
              <Upload className="h-3.5 w-3.5" />
              Drop or Pick Local .mp3
            </button>
          </div>
        )}

        {/* Live status pills in top-left of visual stage (non-TV mode) */}
        {!isTvMode && (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            {currentTrack?.isLocalTemporary && (
              <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-zinc-950 shadow-xs">
                Local · Resets on refresh
              </span>
            )}
            {isDucked && isPlaying && (
              <span className="rounded-full bg-sky-500/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-white shadow-xs">
                Auto-Ducked 25%
              </span>
            )}
            {isFadingOut && (
              <span className="rounded-full bg-violet-500/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-white shadow-xs">
                Fading Out…
              </span>
            )}
          </div>
        )}
      </div>

      {/* Controls Area (either floating TV HUD or standard card body) */}
      <div
        onClick={isTvMode ? (e) => e.stopPropagation() : undefined}
        className={
          isTvMode
            ? [
                "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-5 pb-6 pt-10 transition-opacity duration-300",
                tvHudVisible ? "opacity-100" : "pointer-events-none opacity-0",
              ].join(" ")
            : "flex flex-col gap-3.5 p-4"
        }
      >
        {/* Scrub Bar + Time Readouts */}
        <div>
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={Math.max(effectiveDuration, 1)}
              step={0.1}
              value={clamp(currentTime, 0, Math.max(effectiveDuration, 1))}
              onChange={(e) => onSeek(Number.parseFloat(e.target.value), false)}
              aria-label="Seek intermission track"
              className="ios-slider relative z-10 w-full"
            />
            {/* Visual cue ticks */}
            {effectiveDuration > 0 && currentTrack && currentTrack.cues.length > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1.5 top-1/2 -translate-y-1/2"
              >
                {currentTrack.cues.map((cue) => {
                  const pct = clamp((cue.time / effectiveDuration) * 100, 0, 100);
                  return (
                    <span
                      key={`${cue.label}-${cue.time}`}
                      style={{ left: `${pct}%` }}
                      className="absolute top-1/2 h-2.5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/90"
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Current / Total / Remaining Time */}
          <div
            className={[
              "mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums",
              isTvMode ? "text-zinc-300" : "text-zinc-500 dark:text-zinc-400",
            ].join(" ")}
          >
            <span>{formatTime(currentTime)}</span>
            <span className="text-[10.5px] opacity-80">
              Total {formatTime(effectiveDuration)} · {Math.round(progressPct)}%
            </span>
            <span>{formatRemaining(currentTime, effectiveDuration)}</span>
          </div>
        </div>

        {/* Named Timestamp Cue Chips */}
        {currentTrack && currentTrack.cues.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {currentTrack.cues.map((cue, idx) => {
              const isCurrentCue = idx === activeCueIndex && isPlaying;
              return (
                <button
                  key={`${cue.label}-${cue.time}`}
                  type="button"
                  onClick={() => onSeek(cue.time, true)}
                  className={[
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-all active:scale-95",
                    isCurrentCue
                      ? "border-sky-500/60 bg-sky-500/15 text-sky-600 dark:text-sky-300"
                      : isTvMode
                        ? "border-white/15 bg-white/10 text-zinc-200 hover:bg-white/20"
                        : "border-zinc-200/85 dark:border-zinc-700/80 bg-zinc-100/75 dark:bg-zinc-800/75 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/80 dark:hover:bg-zinc-700",
                  ].join(" ")}
                >
                  <span className="font-mono text-[10.5px] tabular-nums opacity-75">
                    {formatTime(cue.time)}
                  </span>
                  <span>{cue.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Transport Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSkipBy(-10)}
              aria-label="Skip back 10 seconds"
              className={[
                "inline-flex h-10 items-center gap-1 rounded-xl border px-2.5 text-[12px] font-semibold transition-all active:scale-95",
                isTvMode
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-zinc-200/85 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/80 dark:hover:bg-zinc-700",
              ].join(" ")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>10s</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause intermission" : "Play intermission"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-sm transition-transform hover:scale-[1.03] active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkipBy(10)}
              aria-label="Skip forward 10 seconds"
              className={[
                "inline-flex h-10 items-center gap-1 rounded-xl border px-2.5 text-[12px] font-semibold transition-all active:scale-95",
                isTvMode
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-zinc-200/85 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/80 dark:hover:bg-zinc-700",
              ].join(" ")}
            >
              <span>10s</span>
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Playback Modes (Loop, Loop Playlist, Auto-Next) or TV Fade/Stop */}
          {isTvMode ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onFadeOut}
                disabled={!isPlaying || isFadingOut}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-[12px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25 disabled:opacity-40"
              >
                <TrendingDown className="h-4 w-4" />
                <span>Fade 1.5s</span>
              </button>
              <button
                type="button"
                onClick={onStopAll}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-600 px-3.5 text-[12px] font-semibold text-white transition hover:bg-red-500"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop All</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleLoopTrack}
                aria-pressed={loopTrack}
                title="Loop current track"
                className={[
                  "inline-flex h-9 items-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
                  loopTrack
                    ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                    : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
                ].join(" ")}
              >
                <Repeat1 className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Loop</span>
              </button>

              <button
                type="button"
                onClick={onToggleLoopPlaylist}
                aria-pressed={loopPlaylist}
                title="Loop entire playlist"
                className={[
                  "inline-flex h-9 items-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
                  loopPlaylist
                    ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                    : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
                ].join(" ")}
              >
                <Repeat className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Playlist</span>
              </button>

              <button
                type="button"
                onClick={onToggleAutoNext}
                aria-pressed={autoNext}
                title="Auto-Next when track finishes"
                className={[
                  "inline-flex h-9 items-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
                  autoNext
                    ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                    : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
                ].join(" ")}
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Auto-Next</span>
              </button>
            </div>
          )}
        </div>

        {/* Compact Playlist Switcher (hidden in TV Mode) */}
        {!isTvMode && (
          <div className="border-t border-zinc-200/75 dark:border-zinc-800/80 pt-3">
            <div className="mb-2 flex items-center justify-between text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
              <span>Playlist ({tracks.length})</span>
              <span className="text-[10.5px]">Drag & drop .mp3 here</span>
            </div>

            <div className="max-h-44 space-y-1 overflow-y-auto pr-0.5">
              {tracks.map((track, idx) => {
                const isSelected = idx === currentTrackIndex;
                return (
                  <div
                    key={track.id}
                    className={[
                      "group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors",
                      isSelected
                        ? "bg-sky-500/12 text-sky-900 dark:text-sky-100 ring-1 ring-sky-500/30"
                        : "hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 text-zinc-800 dark:text-zinc-200",
                    ].join(" ")}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTrack(idx, true)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className={[
                          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                          isSelected
                            ? "bg-sky-500 text-white"
                            : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400",
                        ].join(" ")}
                      >
                        {track.type === "video" ? (
                          <Film className="h-3.5 w-3.5" />
                        ) : (
                          <Music className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[12.5px] font-semibold leading-tight">
                            {track.title}
                          </span>
                          {track.isLocalTemporary && (
                            <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.2 text-[9.5px] font-semibold text-amber-700 dark:text-amber-300">
                              Local · Temp
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                          <span className="uppercase">{track.type}</span>
                          {track.cues.length > 0 && (
                            <>
                              <span>·</span>
                              <span>{track.cues.length} cues</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    {track.isLocalTemporary && (
                      <button
                        type="button"
                        onClick={() => onRemoveLocalTrack(track.id)}
                        aria-label={`Remove temporary file ${track.title}`}
                        title="Remove temporary track"
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Optional Spotify Quick Launch (rendered only when playlists are configured) */}
        {!isTvMode && spotifyPlaylists.length > 0 && (
          <div className="border-t border-zinc-200/75 dark:border-zinc-800/80 pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-600 dark:text-zinc-300">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-emerald-500"
                />
                Spotify Quick Launch
              </span>
              <span
                title="External Spotify tabs play outside the in-app Auto-Duck and Stop All controls."
                className="text-[10.5px] text-zinc-400 dark:text-zinc-500"
              >
                External tab · no Auto-Duck
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {spotifyPlaylists.map((playlist) => (
                <a
                  key={playlist.id}
                  href={playlist.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${playlist.title}${playlist.subtitle ? ` — ${playlist.subtitle}` : ""} (Opens in Spotify outside in-app Auto-Duck / Stop All)`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300 transition-all hover:bg-emerald-500/18 active:scale-95"
                >
                  <span className="max-w-[170px] truncate">{playlist.title}</span>
                  {playlist.subtitle && (
                    <span className="hidden sm:inline text-[10.5px] opacity-75">
                      · {playlist.subtitle}
                    </span>
                  )}
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
