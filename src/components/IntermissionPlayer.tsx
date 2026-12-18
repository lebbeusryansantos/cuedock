"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  ListEnd,
  ListMusic,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  RotateCcw,
  RotateCw,
  Shuffle,
  SkipBack,
  SkipForward,
  Upload,
  X,
} from "lucide-react";
import type { IntermissionTrack, SpotifyPlaylistLink } from "@/types/audio";
import { clamp, formatRemaining, formatTime } from "@/utils/format";

interface IntermissionPlayerProps {
  mediaRef: React.RefObject<HTMLAudioElement | null>;
  tracks: IntermissionTrack[];
  currentTrack: IntermissionTrack | null;
  currentTrackIndex: number;
  onSelectTrack: (index: number, autoStart?: boolean) => void;
  onPreviousTrack: () => void;
  onNextTrack: () => void;
  isPlaying: boolean;
  isDucked: boolean;
  isFadingOut: boolean;
  currentTime: number;
  duration: number;
  playerError: string | null;
  onTogglePlay: () => void;
  onSeek: (seconds: number, autoStart?: boolean) => void;
  onSkipBy: (deltaSeconds: number) => void;
  shuffle: boolean;
  onToggleShuffle: () => void;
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
  onPreviousTrack,
  onNextTrack,
  isPlaying,
  isDucked,
  isFadingOut,
  currentTime,
  duration,
  playerError,
  onTogglePlay,
  onSeek,
  onSkipBy,
  shuffle,
  onToggleShuffle,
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
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Drag-and-drop local audio files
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

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label="Audio queue player"
      className="relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 dark:border-zinc-800/90 bg-white/90 dark:bg-zinc-900/85 shadow-sm"
    >
      {/* Pure HTML5 Audio Element (strictly zero video) */}
      <audio
        ref={mediaRef}
        src={currentTrack?.src}
        preload="metadata"
        {...mediaEventHandlers}
      />

      {/* Hidden local audio-only file picker (supports selecting multiple files) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg"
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
            Drop audio files (.mp3, .wav, .m4a, .ogg)
          </p>
          <p className="mt-0.5 text-[12px] text-zinc-600 dark:text-zinc-300">
            Added to your queue in temporary browser memory
          </p>
        </div>
      )}

      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200/70 dark:border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-400">
            <ListMusic className="h-4 w-4" />
          </span>
          <h2 className="text-[13.5px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Audio Queue
          </h2>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Queue one or more local audio files (.mp3, .wav, .m4a, .ogg)"
          className="inline-flex items-center gap-1 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 bg-zinc-100/80 dark:bg-zinc-800/80 px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Local File</span>
        </button>
      </div>

      {/* Now Playing Audio Stage */}
      <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 via-slate-900 to-zinc-950 px-5 py-6 text-center">
        {/* Live Status Pills */}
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

        {playerError ? (
          <div className="flex flex-col items-center justify-center py-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/25">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-[13.5px] font-semibold text-white">
              Soundtrack file not added yet
            </p>
            <p className="mt-1 max-w-xs break-all font-mono text-[11px] text-zinc-400">
              {playerError}
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
            >
              <Upload className="h-3.5 w-3.5" />
              Queue Local Audio (.mp3 / .wav)
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-1">
            <div
              className={[
                "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/25 via-indigo-500/25 to-rose-500/20 ring-1 ring-white/15 backdrop-blur-xl transition-transform duration-500",
                isPlaying ? "scale-105" : "scale-100",
              ].join(" ")}
            >
              <Music className="h-6 w-6 text-sky-300" />
            </div>
            <p className="mt-3 max-w-full truncate text-[15px] font-semibold tracking-tight text-white">
              {currentTrack?.title ?? "No Track Selected"}
            </p>
            {currentTrack?.artist && (
              <p className="mt-0.5 max-w-full truncate text-[12px] text-zinc-400">
                {currentTrack.artist}
              </p>
            )}
            {/* Subtle animated bars while playing */}
            <div className="mt-3 flex h-4 items-end gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((bar) => (
                <span
                  key={bar}
                  className={[
                    "w-1 rounded-full bg-sky-400/85 transition-all",
                    isPlaying
                      ? bar % 3 === 0
                        ? "animate-eq-1"
                        : bar % 3 === 1
                          ? "animate-eq-2"
                          : "animate-eq-3"
                      : "h-1 opacity-35",
                  ].join(" ")}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Controls & Queue Body */}
      <div className="flex flex-col gap-3.5 p-4">
        {/* Interactive Scrub Bar + Time Readouts */}
        <div>
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={Math.max(effectiveDuration, 1)}
              step={effectiveDuration > 600 ? 1 : 0.1}
              value={clamp(currentTime, 0, Math.max(effectiveDuration, 1))}
              onChange={(e) => onSeek(Number.parseFloat(e.target.value), false)}
              aria-label="Seek current audio track"
              className="ios-slider relative z-10 w-full"
            />
            {/* Visual cue ticks */}
            {effectiveDuration > 0 &&
              currentTrack &&
              currentTrack.cues.length > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1.5 top-1/2 -translate-y-1/2"
                >
                  {currentTrack.cues.map((cue) => {
                    const pct = clamp(
                      (cue.time / effectiveDuration) * 100,
                      0,
                      100
                    );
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

          {/* Elapsed / Total / Remaining Readouts */}
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            <span>{formatTime(currentTime)}</span>
            <span className="text-[10.5px] opacity-80">
              Total {formatTime(effectiveDuration)} · {Math.round(progressPct)}%
            </span>
            <span>{formatRemaining(currentTime, effectiveDuration)}</span>
          </div>
        </div>

        {/* Clickable Named Timestamp Cue Chips (rendered whenever a track has cues) */}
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

        {/* Primary Spotify/YouTube-Style Transport Row */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onSkipBy(-10)}
            aria-label="Rewind 10 seconds"
            title="Rewind 10 seconds"
            className="inline-flex h-10 items-center gap-1 rounded-xl border border-zinc-200/85 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-800/80 px-2.5 text-[11.5px] font-semibold text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>10s</span>
          </button>

          <button
            type="button"
            onClick={onPreviousTrack}
            aria-label="Previous track"
            title="Previous track — restarts at 0:00 if past 3s (Shift+←)"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/85 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-100 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
          >
            <SkipBack className="h-4 w-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause audio" : "Play audio"}
            title="Play / Pause (Space)"
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-sm transition-transform hover:scale-[1.03] active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Next track"
            title="Next track in queue (Shift+→)"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/85 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-100 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
          >
            <SkipForward className="h-4 w-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={() => onSkipBy(10)}
            aria-label="Forward 10 seconds"
            title="Forward 10 seconds"
            className="inline-flex h-10 items-center gap-1 rounded-xl border border-zinc-200/85 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-800/80 px-2.5 text-[11.5px] font-semibold text-zinc-700 dark:text-zinc-200 transition-all hover:bg-zinc-200/80 dark:hover:bg-zinc-700 active:scale-95"
          >
            <span>10s</span>
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Playback Mode Toggles (Shuffle, Loop Track, Loop Queue, Auto-Next) */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-pressed={shuffle}
            title="Shuffle queue order"
            className={[
              "inline-flex h-8 items-center justify-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
              shuffle
                ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
            ].join(" ")}
          >
            <Shuffle className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Shuffle</span>
          </button>

          <button
            type="button"
            onClick={onToggleLoopTrack}
            aria-pressed={loopTrack}
            title="Loop current track"
            className={[
              "inline-flex h-8 items-center justify-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
              loopTrack
                ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
            ].join(" ")}
          >
            <Repeat1 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Loop</span>
          </button>

          <button
            type="button"
            onClick={onToggleLoopPlaylist}
            aria-pressed={loopPlaylist}
            title="Loop entire queue"
            className={[
              "inline-flex h-8 items-center justify-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
              loopPlaylist
                ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
            ].join(" ")}
          >
            <Repeat className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Queue</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoNext}
            aria-pressed={autoNext}
            title="Automatically play next track in queue"
            className={[
              "inline-flex h-8 items-center justify-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-all active:scale-95",
              autoNext
                ? "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                : "border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200",
            ].join(" ")}
          >
            <ListEnd className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Auto</span>
          </button>
        </div>

        {/* Compact Queue / Up Next List */}
        <div className="border-t border-zinc-200/75 dark:border-zinc-800/80 pt-3">
          <div className="mb-2 flex items-center justify-between text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
            <span>Queue / Up Next ({tracks.length})</span>
            <span className="text-[10.5px]">Drop .mp3 / .wav / .m4a here</span>
          </div>

          <div className="max-h-48 space-y-1 overflow-y-auto pr-0.5">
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
                      <Music className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-semibold leading-tight">
                          {track.title}
                        </span>
                        {track.isLocalTemporary && (
                          <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.2 text-[9.5px] font-semibold text-amber-700 dark:text-amber-300">
                            Local
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span className="truncate">
                          {track.isLocalTemporary
                            ? "Temporary browser audio"
                            : track.artist || "Default soundtrack"}
                        </span>
                        {track.cues.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="shrink-0">
                              {track.cues.length} cues
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  {track.isLocalTemporary && (
                    <button
                      type="button"
                      onClick={() => onRemoveLocalTrack(track.id)}
                      aria-label={`Remove local audio ${track.title}`}
                      title="Remove from queue"
                      className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Spotify Quick Launch (rendered only when playlists are configured) */}
        {spotifyPlaylists.length > 0 && (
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
