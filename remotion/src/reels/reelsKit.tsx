// Small building blocks shared by every Reels/Shorts episode (scenes and sound).
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { keyNum, keyV3, type V3 } from "../common/anim";
import { FONT } from "../common/fonts";
import type { Cam } from "../cataract/ClinicWorld";
import type { ReelTimeline } from "./reelsTimeline";

// ---------- Scene segments (consecutive beats sharing a scene) ----------
export type Seg = { scene: string; start: number; end: number; beats: string[] };
export const segmentsOf = (tl: ReelTimeline): Seg[] =>
  tl.beats.reduce<Seg[]>((acc, b) => {
    const last = acc[acc.length - 1];
    if (last && last.scene === b.scene) {
      last.end = b.end;
      last.beats.push(b.id);
    } else acc.push({ scene: b.scene, start: b.start, end: b.end, beats: [b.id] });
    return acc;
  }, []);

export const fixed = (position: V3, target: V3, fov: number) => (): Cam => ({ position, target, fov });
export const drift = (seg: Seg, p0: V3, p1: V3, target: V3, fov0: number, fov1: number) => (f: number): Cam => ({
  position: keyV3(f, [
    [seg.start, p0],
    [seg.end, p1],
  ]),
  target,
  fov: keyNum(f, [
    [seg.start, fov0],
    [seg.end, fov1],
  ]),
});

export const Segment: React.FC<{ seg: Seg; children: React.ReactNode; blur?: number }> = ({ seg, children, blur = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < seg.start - 1 || frame >= seg.end + 1) return null;
  return <AbsoluteFill style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

/** Stand-in for a scene that has not been modelled yet: brand colour + scene name. */
export const PlaceholderScene: React.FC<{ seg: Seg }> = ({ seg }) => (
  <Segment seg={seg}>
    <AbsoluteFill style={{ background: "#0b4a50", alignItems: "center", justifyContent: "center", gap: 24 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#5fe3b5", letterSpacing: -1 }}>{seg.scene}</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,0.75)" }}>{seg.beats.join(" · ")}</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,0.45)" }}>cena a modelar</div>
    </AbsoluteFill>
  </Segment>
);

// ---------- Sound ----------
export const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
export const Hit: React.FC<{ at: number; name: string; volume?: number; dur?: number }> = ({ at, name, volume = 0.6, dur = 90 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur} name={`sfx: ${name}`} layout="none">
    <Audio src={sfx(name)} volume={volume} />
  </Sequence>
);
