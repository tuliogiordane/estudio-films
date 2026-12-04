// Frame → state for ep. 04 v2 (3D cast). Same timeline, voice, SFX and offsets as v1 (../vesicula/story.ts);
// the close-up anatomy (GallbladderWorld: stones, pain A, lupa window, clip, risk) is reused as is.
// Only the scenes with Nico, the belly and the Lupa are re-staged here for the Blender cast.
import { Easing } from "remotion";
import { tween, type V3 } from "../../common/anim";
import { projectToScreen } from "../../common/three-helpers";
import type { Cam } from "../../cataract/ClinicWorld";
import { H, W, type ReelTimeline } from "../../reels/reelsTimeline";
import { makeStory } from "../vesicula/story";
import { portModel, type BellyProps, type LupaState, type PortId } from "./BellyWorld3D";
import type { IK, NicoProps } from "./NicoWorld3D";
import { S, toWorld } from "./rig";
import * as THREE from "three";

const mixCam = (a: Cam, b: Cam, t: number): Cam => {
  const m = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
  return { position: m(a.position, b.position), target: m(a.target, b.target), fov: a.fov + (b.fov - a.fov) * t };
};
const lerpV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * Camera that puts MODEL heights yTop / yBot (at model x, z) on screen rows pxTop / pxBot, looking from `dir`
 * (world). The 3D cast is framed by body landmarks, so callouts, captions and the subject band stay clear.
 */
export const fitCam = (x: number, z: number, yTop: number, yBot: number, pxTop: number, pxBot: number, fov: number, dir: V3): Cam => {
  const ppu = (pxBot - pxTop) / ((yTop - yBot) * S);
  const dist = H / (2 * Math.tan(((fov / 2) * Math.PI) / 180) * ppu);
  const cy = yTop * S - (H / 2 - pxTop) / ppu;
  const t = toWorld([x, 0, z]);
  const target: V3 = [t[0], cy, t[2]];
  const d = new THREE.Vector3(...dir).normalize().multiplyScalar(dist);
  return { position: [target[0] + d.x, target[1] + d.y, target[2] + d.z], target, fov };
};

export const makeStory3D = (tl: ReelTimeline) => {
  const v1 = makeStory(tl);
  const { hook, treatment, gas, lupa, pain, shoulder, comment, share } = v1.beats;

  // =====================================================================================
  // belly-holes (hook) + belly-gas-tent (treatment, gas). Camera in front of Nico = world -z.
  // =====================================================================================
  const FRONT: V3 = [0, 0.06, -1];
  /** Head to hips in the subject band (the callout sits above his hair). */
  const torsoWide = fitCam(0, 0, 1.8, 0.8, 340, 1190, 30, FRONT);
  const PORT_ORDER: PortId[] = ["umb", "epi", "mcl", "aal"];

  const HOOK_PUSH = hook.start + 69; // "furinhos": push-in (tick)
  const hookClose = fitCam(-0.05, 0.1, 1.22, 0.9, 560, 1150, 30, FRONT);
  const hookCam = (f: number): Cam => mixCam(torsoWide, hookClose, tween(f, HOOK_PUSH, HOOK_PUSH + 10, 0, 1, Easing.out(Easing.cubic)));
  const hookBelly = (f: number): BellyProps => {
    const t = f - hook.start;
    const ports: BellyProps["ports"] = {};
    PORT_ORDER.forEach((id, i) => {
      const k = tween(t, 40 + i * 4, 46 + i * 4, 0, 1);
      ports[id] = { hole: k, light: k };
    });
    const push = tween(f, HOOK_PUSH, HOOK_PUSH + 10, 0, 1);
    return {
      cam: hookCam(f),
      frame: f,
      // the gallbladder (subject of the question) shows through the skin; other organs very faint
      body: 0.4,
      skin: 0.14,
      muscle: 0.04,
      liver: 0.38,
      others: 0.12,
      gb: 1,
      incision: { draw: tween(t, 10, 30, 0, 1), ghost: tween(t, 44, 58, 0, 1) },
      ports,
      portSize: 2.1 - 0.8 * push,
      expression: "neutral",
    };
  };

  const TR_MED = treatment.start + 63;
  const TR_CLOSE = treatment.start + 138;
  const treatCam = (f: number): Cam => {
    if (f < TR_MED) return mixCam(torsoWide, fitCam(0, 0, 1.62, 0.82, 470, 1190, 30, FRONT), tween(f, treatment.start, TR_MED, 0, 1));
    if (f < TR_CLOSE) return mixCam(fitCam(-0.06, 0.05, 1.16, 0.98, 560, 1150, 30, FRONT), fitCam(-0.065, 0.05, 1.15, 0.99, 560, 1150, 30, FRONT), tween(f, TR_MED, TR_CLOSE, 0, 1));
    return mixCam(fitCam(-0.01, 0.1, 1.08, 0.88, 560, 1150, 30, FRONT), fitCam(-0.01, 0.1, 1.07, 0.89, 560, 1150, 30, FRONT), tween(f, TR_CLOSE, treatment.end, 0, 1));
  };
  const treatBelly = (f: number): BellyProps => {
    const med = f >= TR_MED && f < TR_CLOSE;
    const close = f >= TR_CLOSE;
    const umb = tween(f, TR_CLOSE, TR_CLOSE + 6, 0, 1);
    const scopeOut = portModel("umb", 0, 0.07);
    const scopeIn = portModel("umb", 0, -0.015);
    return {
      cam: treatCam(f),
      frame: f,
      body: close ? 0.5 : 0.3,
      skin: close ? 0.3 : 0.12,
      muscle: close ? 0.08 : 0.04,
      liver: med ? 0.35 : 0.85,
      others: med ? 0.08 : 0.7,
      gb: 1,
      stones: true,
      ports: close ? { umb: { hole: umb, light: umb } } : {},
      portSize: 1.2,
      scope: close ? lerpV(scopeOut, scopeIn, tween(f, TR_CLOSE + 8, treatment.end - 6, 0, 1)) : null,
      expression: "neutral",
    };
  };

  // gas: slow orbit front → 60° towards Nico's right (world +x) so the dome's arc stands against the
  // background, outside the trunk; then a push towards the camera port.
  const GAS_PUSH = gas.start + 114;
  const ANG = (60 * Math.PI) / 180;
  const gasDir = (a: number): V3 => [Math.sin(a), 0.06 + 0.1 * (a / ANG), -Math.cos(a)];
  const gasCam = (f: number): Cam => {
    const a = tween(f, gas.start, gas.start + 100, 0, ANG, Easing.inOut(Easing.sin));
    const dir = gasDir(a);
    // head to hips (callout above his hair), then a 1.2x push onto the belly for the camera port
    const wide = fitCam(0, 0, 1.8, 0.8, 340, 1190, 30, dir);
    const push = fitCam(-0.02, 0.05, 1.75, 0.92, 340, 1190, 30, dir);
    return mixCam(wide, push, tween(f, GAS_PUSH, GAS_PUSH + 14, 0, 1));
  };
  const tentAt = (f: number) => tween(f, gas.start + 45, gas.start + 110, 0, 1, Easing.inOut(Easing.sin));
  const SCOPE_IN: [number, number] = [gas.start + 115, gas.start + 140];
  const scopeAt = (f: number): V3 => {
    const tent = tentAt(f);
    const out = portModel("umb", tent, 0.06);
    const at = portModel("umb", tent, 0.0);
    const inside = portModel("umb", tent, -0.03);
    const t = tween(f, SCOPE_IN[0], SCOPE_IN[1], 0, 1);
    return t < 0.6 ? lerpV(out, at, t / 0.6) : lerpV(at, inside, (t - 0.6) / 0.4);
  };
  const gasBelly = (f: number): BellyProps => {
    const lilac = tween(f, gas.start + 148, gas.start + 154, 0, 1);
    return {
      cam: gasCam(f),
      frame: f,
      body: 0.3,
      skin: 0.5,
      muscle: 0.2,
      liver: 0.55,
      others: 0.4,
      gb: 1,
      tent: tentAt(f),
      gas: tween(f, gas.start + 10, gas.start + 80, 0, 1),
      ports: {
        umb: { hole: 1, light: 1 },
        epi: { hole: 1, light: 0.35 + 0.65 * lilac, color: lilac > 0 ? "#8e9be8" : undefined },
        mcl: { hole: 1, light: 0.35 + 0.65 * lilac, color: lilac > 0 ? "#8e9be8" : undefined },
        aal: { hole: 1, light: 0.35 },
      },
      portSize: 1.5,
      scope: scopeAt(f),
      armsOut: 1,
      expression: "neutral",
    };
  };

  // =====================================================================================
  // lupa: the Lupa walks in beside Nico (gas end, frozen), raises the lens over the camera port; the
  // lens wipes into the window of the two structures (brand transition lente-lupa).
  // =====================================================================================
  const WIPE: [number, number] = [lupa.start + 16, lupa.start + 34];
  // Staged in the Lab (Vesicula3D-Lab) against LUPA_CAM: she stands at his front-right (screen right of
  // him), turned 3/4 to camera, and raises the square lens upright over his belly. World coordinates.
  const LUPA_END: V3 = [-0.0585, 0, -0.6013];
  const LUPA_RIGHT: V3 = [-0.5, 0, -0.866]; // screen-right at the 60° orbit
  const LUPA_START: V3 = [LUPA_END[0] + LUPA_RIGHT[0] * 1.4, 0, LUPA_END[2] + LUPA_RIGHT[2] * 1.4];
  /** Hand target in the Lupa's own model space (lens raised), and hanging. */
  const LENS_UP: V3 = [-0.0261, 1.0536, 0.3057];
  const LENS_DOWN: V3 = [-0.2, 0.78, 0.03];
  const LUPA_CAM = fitCam(0.0261, 0.2684, 1.8, 0.8, 420, 1150, 30, gasDir(ANG));
  const lupaCam3 = (f: number): Cam => mixCam(gasCam(gas.end - 1), LUPA_CAM, tween(f, lupa.start, lupa.start + 12, 0, 1, Easing.inOut(Easing.sin)));
  const lupaState = (f: number): LupaState => {
    const t = f - lupa.start;
    const walk = tween(t, 0, 14, 0, 1, Easing.out(Easing.quad));
    const swing = t < 14 ? Math.sin(t * 0.8) * (1 - walk * 0.7) : 0;
    const raise = tween(t, 5, 15, 0, 1, Easing.inOut(Easing.sin));
    return {
      position: lerpV(LUPA_START, LUPA_END, walk),
      rotY: 0.52 + (1.2 - 0.52) * tween(t, 8, 16, 0, 1, Easing.inOut(Easing.sin)),
      pose: {
        "thigh.L": [-24 * swing, 0, 0],
        "thigh.R": [24 * swing, 0, 0],
        "shin.L": [Math.max(0, 30 * swing), 0, 0],
        "shin.R": [Math.max(0, -30 * swing), 0, 0],
        "upperarm.L": [20 * swing, 0, 0],
        "hand.R": [90 * raise, 0, 0],
      },
      ik: { "hand.R": { target: lerpV(LENS_DOWN, LENS_UP, raise), pole: [-0.5, 0.9, -0.15] } },
      frame: f,
    };
  };
  const lupaOuter = (f: number): BellyProps => ({ ...gasBelly(gas.end - 1), cam: lupaCam3(f), frame: f, lupa: lupaState(f) });
  /** Lens on screen at WIPE[0]: Lab probe of lupa_glass (world 0.395, 1.313, -0.330) projected with LUPA_CAM.
   * Lupa nova (lupa_v3): ver GLASS_SCREEN_V3 e LUPA_V3_HAND em lupaStage.ts (medido com Lupa-Lente-Medida). */
  const GLASS_SCREEN = { x: 409, y: 915, size: 165 };
  const glassOnScreen = () => GLASS_SCREEN;

  // =====================================================================================
  // Nico scenes (pain B, gas-shoulder, consult-note). Camera in front of him (world -z).
  // =====================================================================================
  const FACE: V3 = [0.06, 0.02, -1];
  const PAIN_SLIDE = pain.start + 99; // "no meio ou à direita": hand + glow slide to his right, 1.15x pull back
  const painK = (f: number) => tween(f, PAIN_SLIDE, PAIN_SLIDE + 26, 0, 1, Easing.inOut(Easing.sin));
  /** Same contract as v1 (0 → 0.15) for the BodyMap zone. */
  const painX = (f: number) => 0.15 * painK(f);
  const painNico = (f: number): NicoProps => {
    const k = painK(f);
    const close = fitCam(0, 0, 1.82, 1.0, 430, 1180, 30, FACE);
    const back = fitCam(0, 0, 1.84, 0.92, 450, 1180, 30, FACE);
    const hand: V3 = lerpV([0.012, 1.1, 0.15], [-0.085, 1.085, 0.14], k);
    return {
      cam: mixCam(close, back, tween(f, PAIN_SLIDE, PAIN_SLIDE + 14, 0, 1)),
      frame: f,
      expression: "discomfort",
      morphs: { frown: 0.35, squint: 0.25 },
      ik: { "hand.R": { target: hand, pole: [-0.5, 1.02, -0.2] } },
      pose: { "hand.R": [0, 0, -10], head: [6, 0, 0] },
      painGlow: { p: [hand[0] + 0.01, 1.095, 0.128], o: tween(f, v1.PAIN_NICO + 2, v1.PAIN_NICO + 14, 0, 1) },
    };
  };

  const SH_CUT = shoulder.start + 81;
  const SH_PULL = shoulder.start + 147;
  const PROFILE: V3 = [1, 0.04, -0.18]; // from his right side
  const shoulderIK: IK = { "hand.L": { target: [-0.155, 1.42, 0.055], pole: [0.02, 1.12, 0.4] } };
  const shoulderNico = (f: number): NicoProps => {
    const inner = f >= SH_CUT;
    const cam = !inner
      ? mixCam(fitCam(0, 0, 1.84, 0.9, 340, 1190, 30, PROFILE), fitCam(0, 0, 1.83, 0.98, 340, 1190, 30, PROFILE), tween(f, shoulder.start, SH_CUT, 0, 1))
      : mixCam(fitCam(-0.05, 0, 1.56, 1.04, 560, 1180, 30, [1, 0.08, -0.42]), fitCam(-0.05, 0, 1.6, 0.98, 560, 1180, 30, [1, 0.08, -0.42]), tween(f, SH_PULL, SH_PULL + 14, 0, 1));
    return {
      cam,
      frame: f,
      expression: "discomfort",
      ik: shoulderIK,
      pose: { head: [0, 0, 8] },
      bodyOpacity: inner ? 0.24 : 1,
      inside: inner ? { o: 1, cloud: tween(f, SH_CUT + 5, SH_CUT + 20, 0, 1), nerve: tween(f, shoulder.start + 108, shoulder.start + 153, 0, 1) } : null,
    };
  };

  const CM_CLOSE = comment.start + 102;
  const CM_CARD = comment.start + 127;
  const SH_CLOSE = share.start + 66;
  const SH_NOTICE = share.start + 96;
  const consultWide = (f: number) => mixCam(fitCam(0, 0, 1.84, 0.98, 580, 1230, 30, FACE), fitCam(0, 0, 1.84, 1.02, 580, 1230, 30, FACE), tween(f, comment.start, share.end, 0, 1));
  const consultClose = fitCam(0, 0.05, 1.82, 1.4, 560, 1150, 26, FACE);
  const HAND_DOWN: V3 = [-0.205, 0.79, 0.015];
  const HAND_CARD: V3 = [-0.27, 1.3, 0.24];
  const raise = (f: number) => (f < CM_CARD ? 0 : tween(f, CM_CARD, CM_CARD + 16, 0, 1, Easing.out(Easing.cubic)));
  const handAt = (f: number) => lerpV(HAND_DOWN, HAND_CARD, raise(f));
  const isClose = (f: number) => (f >= CM_CLOSE && f < CM_CARD) || (f >= SH_CLOSE && f < SH_NOTICE);
  const consultNico = (f: number): NicoProps => {
    const r = raise(f);
    const ask = f >= CM_CLOSE && f < CM_CARD; // "Sabia disso?"
    const wink = f >= SH_CLOSE && f < SH_NOTICE; // "manda pra quem vai SE operar"
    return {
      cam: isClose(f) ? consultClose : consultWide(f),
      frame: f,
      expression: ask ? "surprised" : wink ? "wink" : "happy",
      ik: r > 0.001 ? { "hand.R": { target: handAt(f), pole: [-0.5, 0.95, -0.15] } } : undefined,
      pose: { "hand.R": [0, 0, 0] },
    };
  };
  /** Card state (2D, overlays.tsx): face A = BILE, face B = health notice. */
  const card = (f: number) => {
    if (f < CM_CARD + 4 || isClose(f) || f >= tl.endCard[0]) return null;
    const cam = consultWide(f);
    const hand = projectToScreen(toWorld(handAt(f)), cam, W, H);
    if (f < SH_NOTICE) {
      const pop = f < share.start ? tween(f, comment.start + 206, comment.start + 210, 1, 1.06) * tween(f, comment.start + 210, comment.start + 216, 1, 1 / 1.06) : 1;
      // held in his raised right hand (viewer's left), below the face
      const x = Math.min(800, Math.max(260, hand.x - 10));
      const y = Math.min(1030, Math.max(930, hand.y + 20));
      return { face: "word" as const, x, y, scale: tween(f, CM_CARD + 4, CM_CARD + 12, 0.6, 1, Easing.out(Easing.back(1.6))) * pop, flip: 1 };
    }
    return { face: "notice" as const, x: W / 2, y: 1055, scale: 1, flip: tween(f, SH_NOTICE, SH_NOTICE + 10, 0, 1, Easing.out(Easing.cubic)) };
  };
  const sendIcon = (f: number) => {
    const t = f - share.start;
    if (t < 18 || t > 52) return null;
    const c = card(share.start + 17);
    if (!c) return null;
    const k = tween(t, 20, 48, 0, 1, Easing.in(Easing.quad));
    return { x: c.x + 120 + k * 520, y: c.y - 40 - k * 120, o: tween(t, 18, 22, 0, 1) * tween(t, 44, 52, 1, 0) };
  };

  return {
    ...v1,
    hookBelly,
    treatBelly,
    gasBelly,
    gasCam,
    lupaOuter,
    lupaState,
    WIPE,
    glassOnScreen,
    painNico,
    painX,
    shoulderNico,
    SH_CUT,
    consultNico,
    card,
    sendIcon,
  };
};
export type Story3D = ReturnType<typeof makeStory3D>;
