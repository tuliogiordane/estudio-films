// Ep. 02 v2 — Reels da catarata com o elenco 3D (Blender). Same narration, voice, timeline (TR), SFX,
// callouts and overlays as v1 (../catarata); only the scenes with the patient / the team change:
//  - clinic (eye chart, glasses, reaction, shield, CTA) and operating room (awake, drops, microscope, dive)
//    use the Blender Nico in a patient gown (NicoPatient) and the lilac glove (Cast3D "maos");
//  - the eye cross-section (EyeWorld) is reused unchanged.
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { clamp, tween, type V3 } from "../../common/anim";
import { projectToScreen } from "../../common/three-helpers";
import type { Cam } from "../../cataract/ClinicWorld";
import { eyeCamera, EyeWorld } from "../../cataract/EyeWorld";
import { TLProvider } from "../../cataract/tl";
import { drift, Hit, Segment, segmentsOf, sfx, type Seg } from "../../reels/reelsKit";
import { H, W } from "../../reels/reelsTimeline";
import { FrontView, RewindFX, TooBigFX, VisionGauge } from "../catarata/overlays";
import { beat, tl, TR } from "../catarata/timeline";
import type { EpisodeDef } from "../types";
import { mixFaces } from "./NicoPatient";
import { CHART, Clinic3D, EYE_LIE, EYE_STAND, FACE_LIE, OR3D } from "./Worlds3D";

const SEGMENTS = segmentsOf(tl);

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- Cameras (metres) ----------
/** POV from his right eye to the chart. */
const POV0: V3 = add(EYE_STAND, [0, 0, -0.3]);
const POV1: V3 = add(EYE_STAND, [0, 0, -0.6]);
/** Lying: looking down at his face from above his chest (face upright on screen). */
export const FACE_CAM: Cam = { position: add(FACE_LIE, [0.04, 1.12, 0.86]), target: add(FACE_LIE, [0, -0.03, -0.02]), fov: 40 };
const FACE_CAM0: Cam = { position: add(FACE_LIE, [0.06, 1.3, 1.02]), target: add(FACE_LIE, [0, -0.03, -0.05]), fov: 42 };

const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
  position: [a.position[0] + (b.position[0] - a.position[0]) * t, a.position[1] + (b.position[1] - a.position[1]) * t, a.position[2] + (b.position[2] - a.position[2]) * t],
  target: [a.target[0] + (b.target[0] - a.target[0]) * t, a.target[1] + (b.target[1] - a.target[1]) * t, a.target[2] + (b.target[2] - a.target[2]) * t],
  fov: a.fov + (b.fov - a.fov) * t,
});
const segCam = (seg: Seg, a: Cam, b: Cam) => (f: number) => lerpCam(a, b, tween(f, seg.start, seg.end, 0, 1));

// ---------- Arm poses (IK, model space: x = his left, y up, z his front) ----------
const REST_R = { target: [-0.24, 0.76, 0.02] as V3, pole: [-0.3, 1.1, -0.3] as V3 };
const mixIk = (a: { target: V3; pole: V3 }, b: { target: V3; pole: V3 }, t: number) => ({
  target: [a.target[0] + (b.target[0] - a.target[0]) * t, a.target[1] + (b.target[1] - a.target[1]) * t, a.target[2] + (b.target[2] - a.target[2]) * t] as V3,
  pole: b.pole,
});
/** Right hand at the right temple of the glasses. */
const GLASSES_R = { target: [-0.175, 1.55, 0.1] as V3, pole: [-0.35, 0.9, 0.35] as V3 };
/** Right hand raised in front of the chest, open towards the viewer ("and you?"). */
const ASK_R = { target: [-0.2, 1.28, 0.3] as V3, pole: [-0.45, 0.9, 0.0] as V3 };

const SceneFor: React.FC<{ seg: Seg }> = ({ seg }) => {
  const frame = useCurrentFrame();
  switch (seg.scene) {
    // =========================== OPERATING ROOM ===========================
    case "or-face": {
      const isHook = seg.beats[0] === "hook";
      const swing = isHook ? 0 : tween(frame, seg.start + 4, seg.start + 30, 0, 1);
      const light = isHook ? 0 : tween(frame, seg.start + 22, seg.start + 34, 0, 1);
      // hook: awake, a bit anxious, mint ring on the eye that gets operated. noPain: calm, the light makes him squint.
      const face = isHook ? mixFaces("worried", "surprised", 0.45, { open: -0.6, small: 0.6 }) : mixFaces("neutral", "happy", tween(frame, seg.start + 30, seg.start + 60, 0, 1), { squint: 0.35 * light });
      const highlight = isHook ? tween(frame, seg.start + 18, seg.start + 30, 0, 1) * tween(frame, seg.end - 12, seg.end - 2, 1, 0) : 0;
      return (
        <Segment seg={seg}>
          <OR3D cam={segCam(seg, FACE_CAM0, FACE_CAM)(frame)} nico={{ frame, expression: "neutral", morphs: face, highlight }} scopeOver={swing} scopeLight={light} />
        </Segment>
      );
    }
    case "or-wide":
      return (
        <Segment seg={seg}>
          <OR3D
            cam={segCam(seg, { position: [0.2, 4.9, 0.95], target: [0.12, 0.9, -0.02], fov: 40 }, { position: [0.18, 4.6, 0.85], target: [0.12, 0.9, -0.05], fov: 40 })(frame)}
            nico={{ frame, expression: "happy" }}
          />
        </Segment>
      );
    case "or-drops": {
      const dropper = tween(frame, TR.dropperIn[0], TR.dropperIn[1], 0, 1) * tween(frame, TR.dropperOut[0], TR.dropperOut[1], 1, 0);
      const drop = frame >= TR.drop[0] && frame < TR.drop[1] ? (frame - TR.drop[0]) / (TR.drop[1] - TR.drop[0]) : -1;
      const ripple = frame >= TR.drop[1] ? (frame - TR.drop[1]) / 22 : -1;
      // reflex blink of the right eye when the drop lands, then he relaxes (numb)
      const reflex = interpolate(frame, [TR.drop[1], TR.drop[1] + 3, TR.drop[1] + 14, TR.drop[1] + 20], [0, 1, 1, 0], clamp);
      const relax = tween(frame, TR.drop[1] + 20, TR.drop[1] + 50, 0, 1);
      const face = mixFaces("neutral", "happy", relax, { wide: 0.5 * (1 - relax), blinkR: reflex, squint: 0.3 * reflex });
      return (
        <Segment seg={seg}>
          <OR3D cam={FACE_CAM} nico={{ frame, expression: "neutral", morphs: face, noAutoBlink: frame > TR.drop[0] - 20 && frame < TR.drop[1] + 25 }} dropper={dropper} drop={drop} ripple={ripple} />
        </Segment>
      );
    }
    case "or-dive": {
      const end: Cam = { position: add(EYE_LIE, [0.0, 0.36, 0.13]), target: EYE_LIE, fov: 30 };
      const cam = (f: number): Cam => {
        const t = tween(f, seg.start, seg.end, 0, 1);
        const a = FACE_CAM;
        const mid: Cam = { position: add(FACE_LIE, [0.0, 0.7, 0.5]), target: add(EYE_LIE, [0, 0, 0.02]), fov: 36 };
        return t < 0.55 ? lerpCam(a, mid, tween(f, seg.start, seg.start + (seg.end - seg.start) * 0.55, 0, 1)) : lerpCam(mid, end, tween(f, seg.start + (seg.end - seg.start) * 0.55, seg.end, 0, 1));
      };
      // "sem estragar nada?" → a little worried, eyes on the light
      const face = mixFaces("neutral", "worried", tween(frame, seg.start + 40, seg.start + 70, 0, 0.7), { squint: 0.3 });
      return (
        <Segment seg={seg}>
          <OR3D cam={cam(frame)} nico={{ frame, expression: "neutral", morphs: face }} scopeOver={1} scopeLight={1} />
        </Segment>
      );
    }
    // =========================== CLINIC ===========================
    case "clinic-pov": {
      const rewindFlash = frame < seg.start + 26 ? 1 : 0;
      return (
        <Segment seg={seg} blur={14}>
          <Clinic3D cam={drift(seg, POV0, POV1, CHART, 44, 40)(frame)} nico={null} />
          {rewindFlash ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.06)" }} /> : null}
        </Segment>
      );
    }
    case "clinic-glasses": {
      // he pushes the glasses up and squints: they don't help
      const up = tween(frame, seg.start + 12, seg.start + 30, 0, 1) * tween(frame, seg.end - 26, seg.end - 6, 1, 0);
      const face = mixFaces("neutral", "worried", tween(frame, seg.start + 10, seg.start + 30, 0, 1), { squint: 0.75, browDown: 0.3 });
      return (
        <Segment seg={seg}>
          <Clinic3D
            cam={segCam(seg, { position: [0.42, 1.6, -1.75], target: [0.02, 1.47, 0], fov: 36 }, { position: [0.3, 1.6, -1.45], target: [0.02, 1.48, 0], fov: 36 })(frame)}
            nico={{ frame, expression: "neutral", morphs: face, glasses: true, ik: { "hand.R": mixIk(REST_R, GLASSES_R, up) } }}
          />
        </Segment>
      );
    }
    case "react": {
      const t = tween(frame, seg.start + 78, seg.start + 96, 0, 1); // "Então vem a parte mais genial"
      const face = mixFaces("surprised", "laugh", t);
      return (
        <Segment seg={seg}>
          <Clinic3D cam={segCam(seg, { position: [0.18, 1.6, -1.4], target: [0.01, 1.52, 0], fov: 36 }, { position: [0.12, 1.6, -1.18], target: [0.01, 1.52, 0], fov: 36 })(frame)} nico={{ frame, expression: "neutral", morphs: face }} />
        </Segment>
      );
    }
    case "clinic-shield":
      return (
        <Segment seg={seg}>
          <Clinic3D
            cam={segCam(seg, { position: [0.5, 1.58, -1.85], target: [0.02, 1.46, 0], fov: 36 }, { position: [0.32, 1.6, -1.45], target: [0.02, 1.48, 0], fov: 36 })(frame)}
            nico={{ frame, expression: "happy", shield: 1, cloudy: false }}
          />
        </Segment>
      );
    case "clinic-sharp":
      return (
        <Segment seg={seg}>
          <Clinic3D cam={drift(seg, POV1, POV0, CHART, 40, 44)(frame)} nico={null} />
        </Segment>
      );
    case "clinic-cta": {
      const share = beat("share").start;
      const raise = tween(frame, seg.start + 10, seg.start + 28, 0, 1);
      const face = frame < share ? mixFaces("surprised", "happy", 0.35, { open: -0.5, openSmall: 0.4 }) : mixFaces("happy", "wink", tween(frame, share + 20, share + 30, 0, 1) * tween(frame, share + 60, share + 70, 1, 0));
      return (
        <Segment seg={seg}>
          <Clinic3D
            cam={segCam(seg, { position: [0.42, 1.62, -2.35], target: [0.02, 1.58, 0], fov: 38 }, { position: [0.3, 1.62, -2.0], target: [0.02, 1.56, 0], fov: 38 })(frame)}
            nico={{ frame, expression: "neutral", morphs: face, cloudy: false, ik: { "hand.R": mixIk(REST_R, ASK_R, raise) } }}
          />
        </Segment>
      );
    }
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

/** Identical to v1 (../catarata/index.tsx). */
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

export const catarata3d: EpisodeDef = {
  id: "catarata3d",
  tl,
  voiceDir: "voice",
  endCardWord: { pt: "CATARATA", en: "CATARACT" },
  Scenes,
  Overlays,
  Sfx,
  whooshFor: (scene) => (scene === "eye" ? "whoosh-low" : "whoosh"),
  calloutPosition: (b, frame, text) => {
    const point = b.point as V3 | undefined;
    // drops: the glove and the bottle come in from the top, so the callout sits low, over the drape
    if (b.id === "drops") return { left: W / 2, top: 1460 };
    if (!point || b.scene !== "eye") return null;
    const p = projectToScreen(point, eyeCamera(frame, TR, true), W, H);
    const hw = Math.min(490, (text.length * 76 * 0.62) / 2);
    return { left: Math.min(W - hw - 30, Math.max(hw + 30, p.x)), top: p.y - 170 };
  },
};

