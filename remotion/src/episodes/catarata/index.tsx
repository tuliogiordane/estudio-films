// Ep. 02 — Reels da catarata (behaviour identical to the original src/reels/ReelsEpisode.tsx).
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { clamp, keyNum, keyV3, type V3 } from "../../common/anim";
import { projectToScreen } from "../../common/three-helpers";
import { ClinicWorld, type Cam } from "../../cataract/ClinicWorld";
import { eyeCamera, EyeWorld } from "../../cataract/EyeWorld";
import { LYING_EYE, SurgeryWorld } from "../../cataract/SurgeryWorld";
import { TLProvider } from "../../cataract/tl";
import { drift, fixed, Hit, Segment, segmentsOf, sfx, type Seg } from "../../reels/reelsKit";
import { H, W } from "../../reels/reelsTimeline";
import type { EpisodeDef } from "../types";
import { FrontView, RewindFX, TooBigFX, VisionGauge } from "./overlays";
import { beat, tl, TR } from "./timeline";

const SEGMENTS = segmentsOf(tl);

const POV: V3 = [0.12, 1.8, -0.4];
const CHART: V3 = [0, 1.95, -4.2];
const FACE_UP: V3 = [0.16, 2.05, 0.5];

const SceneFor: React.FC<{ seg: Seg }> = ({ seg }) => {
  const frame = useCurrentFrame();
  switch (seg.scene) {
    case "or-face":
      return (
        <Segment seg={seg}>
          <SurgeryWorld cam={drift(seg, [0.16, 2.15, 0.45], FACE_UP, LYING_EYE, 46, 40)} />
        </Segment>
      );
    case "or-wide":
      return (
        <Segment seg={seg}>
          <SurgeryWorld cam={drift(seg, [2.3, 2.7, -2.4], [1.7, 2.5, -2.8], [0, 1.0, 0.2], 52, 50)} />
        </Segment>
      );
    case "or-drops":
      return (
        <Segment seg={seg}>
          <SurgeryWorld cam={fixed(FACE_UP, LYING_EYE, 44)} />
        </Segment>
      );
    case "or-dive": {
      const cam = (f: number): Cam => ({
        position: keyV3(f, [
          [seg.start, FACE_UP],
          [seg.end - 30, [0.15, 1.95, 0.6]],
          [seg.end, [LYING_EYE[0], LYING_EYE[1] + 0.14, LYING_EYE[2] - 0.05]],
        ]),
        target: LYING_EYE,
        fov: keyNum(f, [
          [seg.start, 44],
          [seg.end, 18],
        ]),
      });
      return (
        <Segment seg={seg}>
          <SurgeryWorld cam={cam} />
        </Segment>
      );
    }
    case "clinic-pov": {
      const rewindFlash = frame < seg.start + 26 ? 1 : 0;
      return (
        <Segment seg={seg} blur={14}>
          <ClinicWorld part="intro" cam={drift(seg, POV, [0.12, 1.8, -0.7], CHART, 44, 40)} />
          {rewindFlash ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.06)" }} /> : null}
        </Segment>
      );
    }
    case "clinic-glasses":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="intro" glasses cam={drift(seg, [0.9, 1.75, -3.3], [0.55, 1.78, -2.3], [0.04, 1.6, 0], 44, 40)} />
        </Segment>
      );
    case "react":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="intro" mouth="open" highlight={0} cam={drift(seg, [0.3, 1.82, -2.3], [0.2, 1.82, -1.8], [0.04, 1.74, 0], 38, 36)} />
        </Segment>
      );
    case "clinic-shield":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="recovery" shield={1} cam={drift(seg, [0.8, 1.8, -2.6], [0.45, 1.8, -1.8], [0.04, 1.7, 0], 40, 36)} />
        </Segment>
      );
    case "clinic-sharp":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="recovery" shield={0} cam={drift(seg, [0.12, 1.8, -0.7], POV, CHART, 40, 44)} />
        </Segment>
      );
    case "clinic-cta":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="recovery" shield={0} mouth={frame < beat("share").start ? "open" : "smile"} cam={drift(seg, [0.5, 1.8, -3.0], [0.32, 1.8, -2.3], [0.04, 1.66, 0], 40, 38)} />
        </Segment>
      );
    case "eye":
      return (
        <Segment seg={seg}>
          <EyeWorld />
        </Segment>
      );
    default:
      return null;
  }
};

const Scenes: React.FC = () => (
  <TLProvider value={TR}>
    {SEGMENTS.map((seg) => (
      <SceneFor key={seg.start} seg={seg} />
    ))}
  </TLProvider>
);

const Overlays: React.FC<{ lang: "pt" | "en" }> = ({ lang }) => (
  <>
    <RewindFX />
    <TooBigFX />
    <VisionGauge lang={lang} />
    <FrontView lang={lang} />
  </>
);

const Phaco: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return <Audio src={sfx("phaco")} volume={interpolate(f, [0, 10, dur - 10, dur], [0, 0.22, 0.22, 0], clamp)} />;
};

const Sfx: React.FC = () => {
  const phacoDur = TR.emulsify[1] - TR.emulsify[0];
  return (
    <>
      <Hit at={beat("rewind").start} name="rewind" volume={0.55} dur={40} />
      <Hit at={TR.raysCloudy[0]} name="shimmer-dull" volume={0.4} />
      <Hit at={TR.drop[1]} name="drip" volume={0.5} dur={20} />
      <Hit at={TR.keratomeIn[1] - 4} name="tap" volume={0.5} dur={20} />
      <Hit at={TR.gelIn[0]} name="gel" volume={0.35} dur={80} />
      <Hit at={TR.rhexis[0]} name="tap" volume={0.4} dur={20} />
      <Hit at={TR.fluid[0]} name="gel" volume={0.3} dur={80} />
      <Hit at={beat("tooBig").start + 30} name="error" volume={0.45} dur={30} />
      <Sequence from={TR.emulsify[0]} durationInFrames={phacoDur} name="sfx: phaco" layout="none">
        <Phaco dur={phacoDur} />
      </Sequence>
      <Hit at={TR.iolUnfold[0]} name="unfold" volume={0.5} />
      <Hit at={TR.pulse[0]} name="chime" volume={0.5} dur={70} />
      <Hit at={TR.raysClear[0]} name="shimmer" volume={0.45} />
      <Hit at={beat("clear").start + 70} name="ding" volume={0.45} dur={40} />
      <Hit at={beat("days").start} name="shimmer" volume={0.35} />
    </>
  );
};

export const catarata: EpisodeDef = {
  id: "catarata",
  tl,
  voiceDir: "voice",
  endCardWord: { pt: "CATARATA", en: "CATARACT" },
  Scenes,
  Overlays,
  Sfx,
  whooshFor: (scene) => (scene === "eye" ? "whoosh-low" : "whoosh"),
  // Callouts with a 3D point follow the structure in the eye scene.
  calloutPosition: (b, frame, text) => {
    const point = b.point as V3 | undefined;
    if (!point || b.scene !== "eye") return null;
    const p = projectToScreen(point, eyeCamera(frame, TR, true), W, H);
    const hw = Math.min(490, (text.length * 76 * 0.62) / 2);
    return { left: Math.min(W - hw - 30, Math.max(hw + 30, p.x)), top: p.y - 170 };
  },
};
