"use client";

import type { FallbackSynthPreset } from "@/types/audio";
import { clamp } from "@/utils/format";

export interface FallbackPlaybackHandle {
  stop: () => void;
  setVolume: (volume: number) => void;
  durationSec: number;
}

let sharedCtx: AudioContext | null = null;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

export function unlockWebAudio(): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
}

interface NoteSpec {
  freq: number;
  start: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  endFreq?: number;
}

function buildPresetNotes(
  preset: FallbackSynthPreset,
  totalDuration: number
): NoteSpec[] {
  const d = clamp(totalDuration, 0.8, 4.0);
  switch (preset) {
    case "trombone":
      return [
        { freq: 311.13, start: 0.0, duration: 0.36, type: "triangle", gain: 0.45 },
        { freq: 293.66, start: 0.4, duration: 0.36, type: "triangle", gain: 0.45 },
        { freq: 277.18, start: 0.8, duration: 0.36, type: "triangle", gain: 0.45 },
        {
          freq: 261.63,
          endFreq: 225,
          start: 1.2,
          duration: Math.max(0.6, d - 1.25),
          type: "triangle",
          gain: 0.45,
        },
      ];
    case "drumroll": {
      const notes: NoteSpec[] = [];
      const hits = 16;
      const rollEnd = d * 0.78;
      for (let i = 0; i < hits; i++) {
        const t = (i / hits) * rollEnd;
        notes.push({
          freq: 140 + (i % 2) * 35 + i * 3,
          start: t,
          duration: 0.06,
          type: "triangle",
          gain: 0.22 + (i / hits) * 0.25,
        });
      }
      notes.push({
        freq: 523.25,
        start: rollEnd + 0.04,
        duration: Math.max(0.25, d - rollEnd - 0.06),
        type: "sine",
        gain: 0.5,
      });
      return notes;
    }
    case "rimshot":
      return [
        { freq: 220, start: 0.0, duration: 0.14, type: "triangle", gain: 0.45 },
        { freq: 165, start: 0.22, duration: 0.16, type: "triangle", gain: 0.48 },
        { freq: 880, endFreq: 660, start: 0.48, duration: 0.55, type: "sine", gain: 0.32 },
      ];
    case "airhorn":
      return [
        { freq: 440, start: 0.0, duration: 0.16, type: "sawtooth", gain: 0.22 },
        { freq: 554.37, start: 0.0, duration: 0.16, type: "sawtooth", gain: 0.16 },
        { freq: 440, start: 0.22, duration: 0.16, type: "sawtooth", gain: 0.22 },
        { freq: 554.37, start: 0.22, duration: 0.16, type: "sawtooth", gain: 0.16 },
        { freq: 440, start: 0.44, duration: Math.max(0.5, d - 0.5), type: "sawtooth", gain: 0.24 },
        { freq: 554.37, start: 0.44, duration: Math.max(0.5, d - 0.5), type: "sawtooth", gain: 0.18 },
      ];
    case "buzzer":
      return [
        { freq: 138, start: 0.0, duration: Math.min(0.95, d - 0.1), type: "sawtooth", gain: 0.28 },
        { freq: 146, start: 0.0, duration: Math.min(0.95, d - 0.1), type: "square", gain: 0.14 },
      ];
    case "ding":
      return [
        { freq: 880, start: 0.0, duration: 0.16, type: "sine", gain: 0.4 },
        { freq: 1318.5, start: 0.14, duration: Math.max(0.6, d - 0.2), type: "sine", gain: 0.42 },
      ];
    case "bells":
      return [
        { freq: 1046.5, start: 0.0, duration: 0.28, type: "sine", gain: 0.32 },
        { freq: 1318.5, start: 0.18, duration: 0.28, type: "sine", gain: 0.32 },
        { freq: 1567.98, start: 0.36, duration: 0.32, type: "sine", gain: 0.34 },
        { freq: 2093.0, start: 0.56, duration: 0.75, type: "sine", gain: 0.28 },
      ];
    case "cheer":
    case "applause":
      return [
        { freq: 392.0, start: 0.0, duration: 0.25, type: "sine", gain: 0.3 },
        { freq: 493.88, start: 0.16, duration: 0.3, type: "sine", gain: 0.32 },
        { freq: 587.33, start: 0.32, duration: 0.4, type: "sine", gain: 0.34 },
        { freq: 783.99, start: 0.5, duration: Math.max(0.6, d - 0.55), type: "sine", gain: 0.36 },
      ];
    case "laugh":
      return [
        { freq: 523.25, start: 0.0, duration: 0.14, type: "sine", gain: 0.32 },
        { freq: 493.88, start: 0.18, duration: 0.14, type: "sine", gain: 0.32 },
        { freq: 440.0, start: 0.36, duration: 0.14, type: "sine", gain: 0.3 },
        { freq: 392.0, start: 0.54, duration: 0.22, type: "sine", gain: 0.28 },
      ];
    case "chime":
    default:
      return [
        { freq: 587.33, start: 0.0, duration: 0.3, type: "sine", gain: 0.32 },
        { freq: 880.0, start: 0.2, duration: 0.7, type: "sine", gain: 0.34 },
      ];
  }
}

export function playFallbackSynth(
  preset: FallbackSynthPreset = "chime",
  durationSec = 1.6,
  volume = 0.8,
  destinationNode?: AudioNode | null
): FallbackPlaybackHandle {
  const safeDuration = clamp(durationSec, 0.8, 4.0);
  const ctx = getSharedAudioContext();

  if (!ctx) {
    return {
      stop: () => {},
      setVolume: () => {},
      durationSec: safeDuration,
    };
  }

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  const baseScale = 0.22; // Keep placeholder tones gentle and unobtrusive
  masterGain.gain.setValueAtTime(clamp(volume, 0, 1) * baseScale, now);
  masterGain.connect(destinationNode ?? ctx.destination);

  const oscillators: OscillatorNode[] = [];
  const notes = buildPresetNotes(preset, safeDuration);

  for (const note of notes) {
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.type = note.type ?? "sine";
    const startAt = now + note.start;
    const stopAt = startAt + note.duration;

    osc.frequency.setValueAtTime(note.freq, startAt);
    if (note.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, note.endFreq),
        stopAt
      );
    }

    const peak = note.gain ?? 0.35;
    noteGain.gain.setValueAtTime(0.0001, startAt);
    noteGain.gain.linearRampToValueAtTime(peak, startAt + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    osc.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(startAt);
    osc.stop(stopAt + 0.02);
    oscillators.push(osc);
  }

  let stopped = false;

  return {
    durationSec: safeDuration,
    setVolume: (nextVol: number) => {
      if (stopped) return;
      const t = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(t);
      masterGain.gain.setTargetAtTime(clamp(nextVol, 0, 1) * baseScale, t, 0.03);
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setValueAtTime(masterGain.gain.value, t);
        masterGain.gain.linearRampToValueAtTime(0.0001, t + 0.025);
        for (const osc of oscillators) {
          try {
            osc.stop(t + 0.03);
          } catch {
            // Oscillator may have already finished
          }
        }
      } catch {
        // Ignore teardown errors
      }
    },
  };
}
