export type AccentColor =
  | "rose"
  | "amber"
  | "emerald"
  | "sky"
  | "violet"
  | "red"
  | "indigo"
  | "teal"
  | "orange"
  | "pink";

export type ChannelMode = "auto-duck" | "strict-cut";

export type PadLoadStatus = "loading" | "ready" | "missing";

export type FallbackSynthPreset =
  | "chime"
  | "laugh"
  | "trombone"
  | "drumroll"
  | "rimshot"
  | "applause"
  | "airhorn"
  | "buzzer"
  | "cheer"
  | "bells"
  | "ding";

export interface SoundPadItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  /** Local path under public/ (e.g. "/audio/sfx/reactions/laugh-track.mp3") or external https:// URL */
  src: string;
  /** Single key shortcut on desktop (e.g. "1".."9") */
  hotkey?: string;
  /** Accent color token for pad ring, progress bar, and icon tint */
  accentColor?: AccentColor;
  /** Lucide icon name (falls back to Volume2 if omitted/unknown) */
  icon?: string;
  /** Optional per-pad volume multiplier (0.0 - 1.0), defaults to 1.0 */
  defaultVolume?: number;
  /** Optional synth preset & duration used only when the media file is missing */
  fallbackPreset?: FallbackSynthPreset;
  fallbackDurationSec?: number;
  /** Marks pad as a Special / Risky sound rendered separately and hidden in Safe Mode */
  isSpecial?: boolean;
  /** If true, intercepts clicks and hotkeys with a confirmation modal before playback */
  requiresWarning?: boolean;
  warningBadge?: string;
  warningTitle?: string;
  warningMessage?: string;
}

export interface TimestampCue {
  label: string;
  /** Timestamp in seconds */
  time: number;
}

export interface IntermissionTrack {
  id: string;
  title: string;
  artist?: string;
  category?: string;
  /** Local audio path under public/audio/ (e.g. "/audio/soundtracks/main-soundtrack.mp3") or external https:// audio URL */
  src: string;
  /** Optional per-track volume multiplier (0.0 - 1.0), defaults to 1.0 */
  defaultVolume?: number;
  /** Optional fallback duration hint (seconds) before metadata loads */
  durationHintSec?: number;
  /** Clickable named timestamp cues for instant jumping */
  cues: TimestampCue[];
  /** True for runtime local audio files added via drag-and-drop / file picker */
  isLocalTemporary?: boolean;
}

export interface SpotifyPlaylistLink {
  id: string;
  title: string;
  subtitle?: string;
  url: string;
}

export interface EventConfig {
  eventTitle: string;
  eventSubtitle?: string;
  categories?: string[];
  sfxPads: SoundPadItem[];
  intermissionTracks: IntermissionTrack[];
  spotifyPlaylists?: SpotifyPlaylistLink[];
}

export interface ActiveSfxState {
  id: string;
  title: string;
  currentTime: number;
  duration: number;
  progress: number;
  isFallback: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: "info" | "warning" | "error";
}
