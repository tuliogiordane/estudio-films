// Overlays shared by every Reels/Shorts episode. Episode-specific HUDs live in
// src/episodes/<id>/ (e.g. the cataract VisionGauge).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, tween, window01 } from "../common/anim";
import { FONT } from "../common/fonts";
import type { EpisodeDef } from "../episodes/types";
import { LEAD, W, estimateSeconds, FPS, type Lang, type ReelTimeline } from "./reelsTimeline";

export const MINT = "#5fe3b5";
export const YELLOW = "#ffd23f";
export const outline =
  "0 0 3px #071e21, 0 0 3px #071e21, 0 5px 0 #071e21, 4px 4px 0 #071e21, -4px 4px 0 #071e21, 4px -4px 0 #071e21, -4px -4px 0 #071e21, 0 10px 26px rgba(0,0,0,0.5)";

export type VoiceDurations = Partial<Record<string, number>>; // seconds per beat id

/** Word-by-word captions (one word at a time, centre-low), synced to the line. */
export const WordCaptions: React.FC<{ lang: Lang; durations: VoiceDurations; tl: ReelTimeline }> = ({ lang, durations, tl }) => {
  const frame = useCurrentFrame();
  const b = tl.beats.find((x) => frame >= x.start && frame < x.end);
  if (!b) return null;
  const text: string = b[lang];
  const words = text.split(/\s+/).filter(Boolean);
  const speech = (durations[b.id] ?? estimateSeconds(text)) * FPS;
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  const t0 = b.start + LEAD;
  const starts = words.map((w) => {
    const st = t0 + (acc / total) * speech;
    acc += w.length + 1;
    return st;
  });
  let i = -1;
  for (let k = 0; k < words.length; k++) if (frame >= starts[k]) i = k;
  if (i < 0) return null;
  const local = frame - starts[i];
  const pop = interpolate(local, [0, 3, 6], [0.82, 1.08, 1], clamp);
  const word = words[i].replace(/^[.…]+|[.,!?…:;]+$/g, "");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start" }}>
      <div
        style={{
          position: "absolute",
          top: 1240,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 112,
          color: "white",
          textShadow: outline,
          scale: String(pop),
          letterSpacing: -1,
          whiteSpace: "nowrap",
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

/** Yellow keyword callouts (technical names). Position comes from the episode (3D point or fixed px). */
export const Callouts: React.FC<{ lang: Lang; ep: EpisodeDef }> = ({ lang, ep }) => {
  const frame = useCurrentFrame();
  const b = ep.tl.beats.find((x) => frame >= x.start && frame < x.end);
  if (!b || !b.callout) return null;
  const callout = b.callout;
  const first = b.index === 0;
  const appear = b.start + (ep.calloutDelay?.(b) ?? (first ? 6 : 10));
  const o = window01(frame, appear, b.end, 6);
  const sc = interpolate(frame - appear, [0, 5, 9], [0.6, 1.12, 1], clamp);
  const pos = ep.calloutPosition?.(b, frame, callout[lang]) ?? { left: W / 2, top: 400 };
  return (
    <div
      style={{
        position: "absolute",
        left: pos.left,
        top: pos.top,
        translate: "-50% 0",
        scale: String(sc),
        opacity: o,
        maxWidth: 980,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: first ? 84 : 76,
        lineHeight: 1.05,
        color: YELLOW,
        textShadow: outline,
        rotate: "-3deg",
      }}
    >
      {callout[lang]}
    </div>
  );
};

/** Short end card: the episode word, typed, with the wavy underline (loops into the start). */
export const EndCard: React.FC<{ tl: ReelTimeline; word: string }> = ({ tl, word }) => {
  const frame = useCurrentFrame();
  const [a, b] = tl.endCard;
  if (frame < a) return null;
  const typed = Math.min(word.length, Math.floor((frame - a - 4) / 3) + 1);
  const wave = tween(frame, a + 30, a + 50, 0, 1, Easing.out(Easing.cubic));
  const len = 900;
  return (
    <AbsoluteFill style={{ background: "#0b4a50", alignItems: "center", justifyContent: "center", opacity: tween(frame, a, a + 6, 0, 1) * tween(frame, b - 8, b, 1, 0.6) }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: "white", textShadow: outline }}>{frame >= a + 4 ? word.slice(0, typed) : ""}</div>
      <svg width="900" height="60" viewBox="0 0 900 60">
        <path d="M 20 30 Q 66 6 112 30 T 204 30 T 296 30 T 388 30 T 480 30 T 572 30 T 664 30 T 756 30 T 848 30 T 880 30" fill="none" stroke={MINT} strokeWidth="11" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - wave)} opacity={wave > 0.01 ? 1 : 0} />
      </svg>
    </AbsoluteFill>
  );
};
