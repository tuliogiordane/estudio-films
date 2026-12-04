// Reels timeline: every beat (one narration line) gets a fixed slot, so the
// narrated version, the captions-only version and a later dub all share timing.
// Generic for every episode: each episode builds its own timeline from its own
// narration file (see src/episodes/).
import { T, type Timeline } from "../cataract/timeline";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export type Lang = "pt" | "en";
export type Callout = { pt: string; en: string };
export type NarrationBeat = {
  id: string;
  scene: string;
  pt: string;
  en: string;
  callout?: Callout;
  point?: readonly number[];
  /** Extra seconds for a line whose pauses the CPS estimate misses (e.g. "...? ...:"). Default 0. */
  slotExtra?: number;
};
export type Narration = { voices: Record<Lang, string>; baseRate: string; beats: readonly NarrationBeat[] };

export type Beat = NarrationBeat & {
  start: number;
  end: number;
  index: number;
};

export type ReelTimeline = {
  beats: Beat[];
  endCard: readonly [number, number];
  duration: number;
  beat: (id: string) => Beat;
};

// Speech-rate estimate used for slots (chars per second at the base rate).
// Must match scripts/voice/generate-voice.mjs and scripts/publish/validate.mjs.
export const CPS = 15;
export const LEAD = 4; // frames of silence before each line
const PAD = 0.35; // seconds after each line
const MIN = 2.6;
const END_CARD_SECONDS = 3;

export const estimateSeconds = (text: string) => text.length / CPS;

export const buildReelTimeline = (narration: Narration): ReelTimeline => {
  let cursor = 0;
  const beats: Beat[] = narration.beats.map((b, index) => {
    const sec = Math.max(MIN, Math.max(estimateSeconds(b.pt), estimateSeconds(b.en)) + PAD) + (b.slotExtra ?? 0);
    const len = Math.round(sec * FPS) + LEAD;
    const beat = { ...b, start: cursor, end: cursor + len, index };
    cursor += len;
    return beat;
  });
  const endCard = [cursor, cursor + END_CARD_SECONDS * FPS] as const;
  return {
    beats,
    endCard,
    duration: endCard[1],
    beat: (id: string) => {
      const b = beats.find((x) => x.id === id);
      if (!b) throw new Error(`Unknown beat ${id}`);
      return b;
    },
  };
};

// ---------- Timeline for the shared 3D worlds (src/cataract/*) ----------
export type R = readonly [number, number];
export const NEVER: R = [-99999, -99998];

/** A copy of the cataract world timeline with every event switched off. */
export const blankTimeline = (): Timeline => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(T)) {
    if (typeof v === "number") out[k] = -99999;
    else if (Array.isArray(v) && typeof v[0] === "number") out[k] = NEVER;
    else if (Array.isArray(v)) out[k] = [];
    else out[k] = Object.fromEntries(Object.keys(v as object).map((kk) => [kk, NEVER]));
  }
  return out as Timeline;
};
