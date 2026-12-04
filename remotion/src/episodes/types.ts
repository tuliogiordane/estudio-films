import type React from "react";
import type { Beat, Lang, ReelTimeline } from "../reels/reelsTimeline";

/**
 * One vertical (Reels/Shorts) episode. The generic shell in src/reels/ReelsEpisode.tsx
 * draws captions, callouts, end card, music, voice and the default sound hits;
 * everything specific to the episode comes from here.
 */
export type EpisodeDef = {
  id: string;
  /** Slots per beat, built from the episode's narration file. */
  tl: ReelTimeline;
  /** Folder under public/ with <lang>/<beat>.mp3 and manifest.json (written by scripts/voice/generate-voice.mjs). */
  voiceDir: string;
  /** Word typed on the 3 s end card. */
  endCardWord: Record<Lang, string>;
  /** All 3D/2D scene layers of the episode (one segment per run of beats sharing a scene). */
  Scenes: React.FC;
  /** Episode-specific HUD/FX drawn above the scenes and below the callouts. */
  Overlays?: React.FC<{ lang: Lang }>;
  /** Episode-specific sound hits (the shell already adds whoosh per scene change, pop per callout and end-card typing). */
  Sfx?: React.FC;
  /** Callout position in px; return null to use the default (centred, top 400). */
  calloutPosition?: (b: Beat, frame: number, text: string) => { left: number; top: number } | null;
  /** Whoosh used when the scene changes into `scene`, whose first beat is `beatId` (default "whoosh"). */
  whooshFor?: (scene: string, beatId: string) => string;
  /** Frames after the beat start when its callout (and pop) appears; null = default (6 on beat 0, else 10). */
  calloutDelay?: (b: Beat) => number | null;
};
