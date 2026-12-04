// Frame → state of every animated thing in ep. 04 (vesícula). Beat frames come from the timeline;
// offsets follow 04-decupagem.json as approved by the Direção (05-modelos.md).
import { Easing } from "remotion";
import * as THREE from "three";
import { keyNum, tween, type V3 } from "../../common/anim";
import { projectToScreen } from "../../common/three-helpers";
import type { Cam } from "../../cataract/ClinicWorld";
import type { ArmPose } from "../../brand/Crew";
import { H, W, type ReelTimeline } from "../../reels/reelsTimeline";
import { lupaGlassWorld, portWorld, type BellyProps, type PortId } from "./BellyWorld";
import { ART_PTS, CBD_DANGER, CLIP_U, DUCT_PTS, fundusGrip, NECK, pointOn, PORT, PORT_B, type GBProps, type Tool } from "./GallbladderWorld";
import type { NicoProps } from "./NicoWorld";

// ---------- Framing helper ----------
// Every subject is framed in the band y 560–1150 px (04-decupagem.json → zonaSegura): `height` world
// units around `center` fill that band (590 px); the camera looks from `dir`.
const BAND_TOP = 560;
const BAND_BOTTOM = 1150;
export const bandCam = (center: V3, height: number, fov: number, dir: V3): Cam => {
  const ppu = (BAND_BOTTOM - BAND_TOP) / height;
  const dist = H / (2 * Math.tan(((fov / 2) * Math.PI) / 180) * ppu);
  const off = H / 2 - (BAND_TOP + BAND_BOTTOM) / 2; // subject centre sits above the frame centre
  const d = new THREE.Vector3(...dir).normalize().multiplyScalar(dist);
  const target: V3 = [center[0], center[1] - off / ppu, center[2]];
  return { position: [target[0] + d.x, target[1] + d.y, target[2] + d.z], target, fov };
};
const mixCam = (a: Cam, b: Cam, t: number): Cam => {
  const m = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
  return { position: m(a.position, b.position), target: m(a.target, b.target), fov: a.fov + (b.fov - a.fov) * t };
};
const lerpV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const towards = (from: V3, to: V3, back: number): V3 => {
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize();
  return [to[0] - d.x * back, to[1] - d.y * back, to[2] - d.z * back];
};

export const makeStory = (tl: ReelTimeline) => {
  const b = tl.beat;
  const hook = b("hook");
  const stones = b("stones");
  const pain = b("pain");
  const treatment = b("treatment");
  const gas = b("gas");
  const lupa = b("lupa");
  const clip = b("clip");
  const risk = b("risk");
  const shoulder = b("shoulder");
  const comment = b("comment");
  const share = b("share");

  // =====================================================================================
  // belly-holes (hook) + belly-gas-tent (treatment, gas)
  // =====================================================================================
  const FRONT: V3 = [0, 0.05, 1];
  const torsoWide = bandCam([0, 1.42, 0.6], 3.75, 38, FRONT);
  const PORT_ORDER: PortId[] = ["umb", "epi", "mcl", "aal"];

  const HOOK_PUSH = hook.start + 69; // "furinhos": push-in 1.5x (tick)
  const hookCam = (f: number): Cam => {
    const close = bandCam([-0.4, 1.82, 0.6], 3.75 / 1.5, 38, FRONT);
    return mixCam(torsoWide, close, tween(f, HOOK_PUSH, HOOK_PUSH + 8, 0, 1, Easing.out(Easing.cubic)));
  };
  const hookBelly = (f: number): BellyProps => {
    const t = f - hook.start;
    const ports: BellyProps["ports"] = {};
    PORT_ORDER.forEach((id, i) => {
      const k = tween(t, 40 + i * 4, 46 + i * 4, 0, 1);
      ports[id] = { hole: k, light: k };
    });
    return {
      cam: hookCam(f),
      frame: f,
      // the gallbladder (subject of the question) shows through the skin; other organs hidden
      skin: 0.6,
      muscle: 0.1,
      liver: 0.35,
      others: 0,
      gb: 0.95,
      incision: { draw: tween(t, 10, 30, 0, 1), ghost: tween(t, 44, 58, 0, 1) },
      ports,
    };
  };

  const TR_MED = treatment.start + 63;
  const TR_CLOSE = treatment.start + 138;
  const treatCam = (f: number): Cam => {
    if (f < TR_MED) return mixCam(torsoWide, bandCam([0, 1.42, 0.6], 3.45, 36, FRONT), tween(f, treatment.start, TR_MED, 0, 1));
    if (f < TR_CLOSE) return mixCam(bandCam([-0.55, 1.9, 0.4], 1.15, 34, FRONT), bandCam([-0.56, 1.9, 0.4], 1.05, 34, FRONT), tween(f, TR_MED, TR_CLOSE, 0, 1));
    return mixCam(bandCam([0, 1.18, 0.6], 0.95, 30, FRONT), bandCam([0, 1.16, 0.6], 0.82, 30, FRONT), tween(f, TR_CLOSE, treatment.end, 0, 1));
  };
  const treatBelly = (f: number): BellyProps => {
    const med = f >= TR_MED && f < TR_CLOSE;
    const close = f >= TR_CLOSE;
    const umb = tween(f, TR_CLOSE, TR_CLOSE + 6, 0, 1);
    const scopeOut = portWorld("umb", 0, 0.55);
    const scopeIn = portWorld("umb", 0, 0.05);
    return {
      cam: treatCam(f),
      frame: f,
      skin: close ? 0.75 : 0.35,
      muscle: close ? 0.2 : 0.1,
      liver: med ? 0.2 : 0.8,
      others: med ? 0.04 : 0.6,
      gb: 0.62,
      stones: true,
      ports: close ? { umb: { hole: umb, light: umb } } : {},
      scope: close ? lerpV(scopeOut, scopeIn, tween(f, TR_CLOSE + 8, treatment.end - 6, 0, 1)) : null,
    };
  };

  // gas: slow orbit front → ~35° (3/4 low) so the tent reads; push 1.2x at 3.8 s
  const GAS_PUSH = gas.start + 114;
  const ANG = (60 * Math.PI) / 180;
  const gasCam = (f: number): Cam => {
    const a = tween(f, gas.start, gas.start + 100, 0, ANG, Easing.inOut(Easing.sin));
    // orbit towards Nico's right (-x): the ports and the gallbladder side face the camera
    const dir: V3 = [-Math.sin(a), 0.05 - 0.18 * (a / ANG), Math.cos(a)];
    const wide = bandCam([0, 1.5, 0.5], 3.5, 36, dir);
    const push = bandCam([-0.1, 1.35, 0.7], 3.5 / 1.2, 36, dir);
    return mixCam(wide, push, tween(f, GAS_PUSH, GAS_PUSH + 14, 0, 1));
  };
  const tentAt = (f: number) => tween(f, gas.start + 45, gas.start + 110, 0, 1, Easing.inOut(Easing.sin));
  const SCOPE_IN: [number, number] = [gas.start + 115, gas.start + 140];
  const scopeAt = (f: number): V3 => {
    const tent = tentAt(f);
    const out = portWorld("umb", tent, 0.4);
    const at = portWorld("umb", tent, 0.0);
    const inside = portWorld("umb", tent, -0.22);
    const t = tween(f, SCOPE_IN[0], SCOPE_IN[1], 0, 1);
    return t < 0.6 ? lerpV(out, at, t / 0.6) : lerpV(at, inside, (t - 0.6) / 0.4);
  };
  const gasBelly = (f: number): BellyProps => {
    const lilac = tween(f, gas.start + 148, gas.start + 154, 0, 1);
    return {
      cam: gasCam(f),
      frame: f,
      skin: 0.5,
      muscle: 0.22,
      liver: 0.75,
      others: 0.45,
      gb: 0.9,
      tent: tentAt(f),
      gas: tween(f, gas.start + 10, gas.start + 80, 0, 1),
      ports: {
        umb: { hole: 1, light: 1 },
        epi: { hole: 1, light: 0.35 + 0.65 * lilac, color: lilac > 0 ? "#8e9be8" : undefined },
        mcl: { hole: 1, light: 0.35 + 0.65 * lilac, color: lilac > 0 ? "#8e9be8" : undefined },
        aal: { hole: 1, light: 0.35 },
      },
      scope: scopeAt(f),
    };
  };

  // =====================================================================================
  // lupa: the Lupa walks in beside the torso (gas end, frozen), raises the lens over the camera
  // port; the lens wipes into the window of the two structures (brand transition lente-lupa).
  // =====================================================================================
  const WIPE: [number, number] = [lupa.start + 16, lupa.start + 34];
  const lupaPose = (f: number) => {
    const t = f - lupa.start;
    const walk = t < 16;
    return {
      position: [keyNum(f, [[lupa.start, 3.8], [lupa.start + 16, 1.0]]), -0.70 + (walk ? Math.abs(Math.sin(t * 0.45)) * 0.06 : 0), 2.0] as V3,
      rotationY: Math.PI - ANG + 0.2,
      scale: 1.05,
      frame: f,
    };
  };
  const lupaOuter = (f: number): BellyProps => ({ ...gasBelly(gas.end - 1), frame: f, lupa: lupaPose(f) });
  const glassOnScreen = () => {
    const l = lupaPose(WIPE[0]);
    const cam = gasCam(gas.end - 1);
    const c = lupaGlassWorld(l);
    const p = projectToScreen(c, cam, W, H);
    const half = (0.36 * 1.55 * l.scale) / 2;
    const a = projectToScreen([c[0] - half, c[1], c[2]], cam, W, H);
    const bb = projectToScreen([c[0] + half, c[1], c[2]], cam, W, H);
    return { x: p.x, y: p.y, size: Math.max(60, Math.abs(bb.x - a.x)) };
  };

  // Two-tubes framing: whole pedicle + gallbladder + common bile duct, then 1.25x onto Calot's triangle.
  const VIEW: V3 = [0.08, 0.1, 1];
  const tubesWide = bandCam([0.2, -0.12, 0], 2.9, 40, VIEW);
  const tubesCalot = bandCam([-0.95, 0.3, 0], 2.9 / 1.25, 40, VIEW);
  const lupaCam = (f: number): Cam => mixCam(tubesWide, tubesCalot, tween(f, lupa.start + 51, lupa.start + 92, 0, 1));

  const graspIn = (f: number, t0: number): Tool => {
    // the grasper comes in through the port and closes on the fundus, then keeps holding it
    const t = f - t0;
    const grip = fundusGrip(0, 0, 0);
    if (t < 14) return { kind: "grasper", tip: lerpV(towards(PORT, grip, 1.2), grip, tween(t, 0, 14, 0, 1)), from: PORT, jaw: 0.85, o: tween(t, 0, 4, 0, 1) };
    return { kind: "grasper", tip: grip, from: PORT, jaw: tween(t, 14, 18, 0.85, 0.08), holdFundus: true };
  };
  /** THE single light pulse of the episode: 12 frames, beat lupa +126 (chime), after the voice line ends (~f123). */
  const pulseAt = (f: number) => tween(f, lupa.start + 126, lupa.start + 138, 0, 1, (x) => x);
  const tubesLupa = (f: number): GBProps => {
    const t = f - lupa.start;
    return {
      cam: lupaCam(f),
      surround: tween(t, 34, 54, 1, 0.12),
      fundusLift: tween(t, 40, 58, 0, 1, Easing.inOut(Easing.sin)),
      revealDuct: tween(t, 56, 68, 0, 1),
      revealArtery: tween(t, 70, 82, 0, 1),
      cbd: 1,
      pulse: pulseAt(f),
      tools: t >= 22 ? [graspIn(f, lupa.start + 22)] : [],
    };
  };
  /** Label visibility (0..1) for the two structures, one at a time, cleared after the pulse. */
  const labelsAt = (f: number) => {
    const t = f - lupa.start;
    const out = tween(t, 138, 148, 1, 0);
    return { duct: tween(t, 62, 68, 0, 1) * out, artery: tween(t, 76, 82, 0, 1) * out };
  };
  const LABEL_ANCHOR = { duct: pointOn(DUCT_PTS, 0.55), artery: pointOn(ART_PTS, 0.62) };

  // =====================================================================================
  // clip-lift-out (clip): fixed camera; clip, clip, cut between (visual only), detach, out by the port.
  // =====================================================================================
  const clipCam = bandCam([0.25, -0.05, 0], 3.05, 40, VIEW);
  const at = (pts: V3[], u: number, dz = 0): V3 => {
    const p = pointOn(pts, u);
    return [p[0], p[1], p[2] + dz];
  };
  const C = clip.start;
  // key path of the clip applier (frame → tip) and of the scissors
  const clipperPath: [number, V3][] = [
    [C + 4, towards(PORT_B, at(DUCT_PTS, CLIP_U.duct.prox), 1.6)],
    [C + 16, at(DUCT_PTS, CLIP_U.duct.prox)],
    [C + 26, at(DUCT_PTS, CLIP_U.duct.prox)],
    [C + 28, at(DUCT_PTS, CLIP_U.duct.dist)],
    [C + 35, at(DUCT_PTS, CLIP_U.duct.dist)],
    [C + 45, at(ART_PTS, CLIP_U.artery.prox)],
    [C + 52, at(ART_PTS, CLIP_U.artery.prox)],
    [C + 55, at(ART_PTS, CLIP_U.artery.dist)],
    [C + 62, at(ART_PTS, CLIP_U.artery.dist)],
    [C + 72, towards(PORT_B, at(ART_PTS, CLIP_U.artery.dist), 1.8)],
  ];
  const pathAt = (f: number, keys: [number, V3][]): V3 => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [f0, a] = keys[i];
      const [f1, bb] = keys[i + 1];
      if (f <= f1) return lerpV(a, bb, tween(f, f0, f1, 0, 1));
    }
    return keys[keys.length - 1][1];
  };
  // jaw closes on each clip: prox duct 18–24, dist duct 29–33, prox artery 46–50, dist artery 56–60
  const CLOSES: [number, number][] = [
    [C + 18, C + 24],
    [C + 29, C + 33],
    [C + 46, C + 50],
    [C + 56, C + 60],
  ];
  const clipperJaw = (f: number) => {
    for (const [a, bb] of CLOSES) if (f >= a - 6 && f <= bb + 2) return f < a ? 0.7 : tween(f, a, bb, 0.7, 0.05);
    return 0.7;
  };
  const scissorsPath: [number, V3][] = [
    [C + 66, towards(PORT_B, at(DUCT_PTS, CLIP_U.duct.cut), 1.6)],
    [C + 75, at(DUCT_PTS, CLIP_U.duct.cut)],
    [C + 80, at(DUCT_PTS, CLIP_U.duct.cut)],
    [C + 85, at(ART_PTS, CLIP_U.artery.cut)],
    [C + 90, at(ART_PTS, CLIP_U.artery.cut)],
    [C + 99, towards(PORT_B, at(ART_PTS, CLIP_U.artery.cut), 1.8)],
  ];
  const tubesClip = (f: number): GBProps => {
    const clipsDuct = tween(f, C + 18, C + 24, 0, 1) + tween(f, C + 29, C + 33, 0, 1);
    const clipsArt = tween(f, C + 46, C + 50, 0, 1) + tween(f, C + 56, C + 60, 0, 1);
    const exit = tween(f, C + 112, C + 150, 0, 1, Easing.inOut(Easing.sin));
    const tools: Tool[] = [];
    tools.push({ kind: "grasper", tip: [0, 0, 0], from: PORT, jaw: 0.08, holdFundus: true, o: exit > 0.9 ? tween(exit, 0.9, 0.98, 1, 0) : 1 });
    if (f >= C + 4 && f <= C + 72) {
      const holding = f < C + 18 || (f > C + 26 && f < C + 29) || (f > C + 35 && f < C + 46) || (f > C + 52 && f < C + 56);
      tools.push({ kind: "clipper", tip: pathAt(f, clipperPath), from: PORT_B, jaw: clipperJaw(f), withClip: holding, o: tween(f, C + 4, C + 8, 0, 1) * tween(f, C + 66, C + 72, 1, 0) });
    }
    if (f >= C + 66 && f <= C + 99) {
      const jaw = f < C + 76 ? 0.7 : f < C + 80 ? tween(f, C + 76, C + 80, 0.7, 0) : f < C + 86 ? tween(f, C + 80, C + 84, 0, 0.7) : tween(f, C + 86, C + 90, 0.7, 0);
      tools.push({ kind: "scissors", tip: pathAt(f, scissorsPath), from: PORT_B, jaw, o: tween(f, C + 66, C + 70, 0, 1) * tween(f, C + 94, C + 99, 1, 0) });
    }
    return {
      cam: clipCam,
      surround: 0.12,
      fundusLift: 1,
      revealDuct: 1,
      revealArtery: 1,
      cbd: 1,
      clips: { duct: clipsDuct, artery: clipsArt },
      cutDuct: tween(f, C + 77, C + 81, 0, 1),
      cutArtery: tween(f, C + 87, C + 91, 0, 1),
      detach: tween(f, C + 92, C + 114, 0, 1, Easing.inOut(Easing.sin)),
      exit,
      port: tween(f, C + 88, C + 100, 0, 1),
      tools,
    };
  };

  // =====================================================================================
  // risk: back to the window BEFORE the clips; the common bile duct gets a steady white outline;
  // a ghost clip approaches it and stops short (concept: confusing the tubes); then 1.3x pull back.
  // =====================================================================================
  const R0 = risk.start;
  const RISK_PULL = R0 + 75;
  const riskCam = (f: number): Cam => {
    if (f < RISK_PULL) return mixCam(bandCam([-1.25, 0.05, 0], 2.25, 28, VIEW), bandCam([-1.25, 0.05, 0], 2.15, 28, VIEW), tween(f, R0, RISK_PULL, 0, 1));
    return mixCam(bandCam([-0.7, -0.05, 0], 2.25 * 1.3, 32, VIEW), bandCam([-0.7, -0.05, 0], 2.25 * 1.34, 32, VIEW), tween(f, RISK_PULL, risk.end, 0, 1));
  };
  const ghostNear = towards(PORT_B, CBD_DANGER, 0.3);
  const ghostFar = towards(PORT_B, CBD_DANGER, 2.4);
  const tubesRisk = (f: number): GBProps => {
    const t = f - R0;
    const tip = t < 62 ? lerpV(ghostFar, ghostNear, tween(t, 30, 62, 0, 1, Easing.out(Easing.cubic))) : lerpV(ghostNear, ghostFar, tween(t, 70, 92, 0, 1, Easing.in(Easing.quad)));
    return {
      cam: riskCam(f),
      surround: 0.12,
      fundusLift: 1,
      revealDuct: 1,
      revealArtery: 1,
      cbd: 1,
      cbdHighlight: tween(t, 6, 26, 0, 1),
      tools: [{ kind: "grasper", tip: [0, 0, 0], from: PORT, jaw: 0.08, holdFundus: true }],
      ghost: { tip, o: tween(t, 28, 36, 0, 1) * tween(t, 84, 94, 1, 0), ring: tween(t, 50, 62, 0, 1) * tween(t, 80, 94, 1, 0) },
    };
  };

  // =====================================================================================
  // pear-stalk-cut (stones, pain A): cutaway, bile rises, stones settle, one lodges in the neck.
  // =====================================================================================
  const S0 = stones.start;
  const STONES_CUT = S0 + 72;
  const LAND = [70, 82, 94, 108, 118];
  const GB_VIEW: V3 = [0.05, 0.06, 1];
  const stonesCam = (f: number): Cam => {
    if (f < STONES_CUT) return mixCam(bandCam([0.45, -0.3, 0], 3.1, 40, GB_VIEW), bandCam([0.55, -0.35, 0], 3.1 / 1.15, 34, GB_VIEW), tween(f, S0, STONES_CUT, 0, 1));
    return mixCam(bandCam([1.2, -0.65, 0], 1.85, 34, GB_VIEW), bandCam([1.15, -0.6, 0], 1.72, 34, GB_VIEW), tween(f, STONES_CUT, stones.end, 0, 1));
  };
  // no fat here: the stalk with its two thin tubes (still neutral, not named) is part of the picture
  const stonesGB = (f: number): GBProps => ({
    cam: stonesCam(f),
    cutaway: true,
    bile: tween(f, S0 + 2, S0 + 60, 0, 1, Easing.inOut(Easing.sin)),
    stones: LAND.map((l) => tween(f, S0 + l - 16, S0 + l, 0, 1, Easing.out(Easing.quad))),
    surround: 0,
    revealDuct: 0.25,
    revealArtery: 0.25,
    cbd: 0.8,
  });
  const PAIN_NICO = pain.start + 42;
  const painGB = (f: number): GBProps => ({
    cam: mixCam(bandCam([-0.1, 0.05, 0], 1.95, 28, GB_VIEW), bandCam([-0.14, 0.08, 0], 1.85, 28, GB_VIEW), tween(f, pain.start, PAIN_NICO, 0, 1)),
    cutaway: true,
    bile: 1,
    stones: [1, 1, 1, 1, 1],
    lodge: tween(f, pain.start + 2, pain.start + 22, 0, 1, Easing.in(Easing.quad)),
    surround: 0,
    revealDuct: 0.25,
    revealArtery: 0.25,
    cbd: 0.8,
  });

  // =====================================================================================
  // Nico scenes (pain B, gas-shoulder, consult-note)
  // =====================================================================================
  const FACE: V3 = [0.06, 0, -1]; // camera in front of Nico (he faces -z)
  const PAIN_SLIDE = pain.start + 99; // "no meio ou à direita": hand + glow slide to his right, 1.15x pull back
  const painX = (f: number) => tween(f, PAIN_SLIDE, PAIN_SLIDE + 26, 0, 0.15, Easing.inOut(Easing.sin));
  const painNico = (f: number): NicoProps => {
    const x = painX(f);
    // Direção 3: hand and glow lowered from y 1.30 (read as chest/heart) to the upper belly (1.15),
    // elbow out at the side so the forearm runs across the belly; camera follows down 0.08.
    const close = bandCam([0, 1.54, 0], 0.98, 30, FACE);
    const back = bandCam([0, 1.5, 0], 0.98 * 1.15, 30, FACE);
    return {
      cam: mixCam(close, back, tween(f, PAIN_SLIDE, PAIN_SLIDE + 14, 0, 1)),
      frame: f,
      mouth: "small",
      browTilt: 0.28,
      armR: { elbow: [0.46, 1.1, -0.12], hand: [x + 0.04, 1.15, -0.25] },
      painGlow: { x, o: tween(f, PAIN_NICO + 2, PAIN_NICO + 14, 0, 1) },
    };
  };

  const SH_CUT = shoulder.start + 81;
  const SH_PULL = shoulder.start + 147;
  const PROFILE: V3 = [1, 0.04, -0.18]; // from his right side
  const shoulderNico = (f: number): NicoProps => {
    const inner = f >= SH_CUT;
    // left hand across the chest onto the top of the right shoulder
    const arm: ArmPose = { elbow: [-0.04, 1.24, -0.3], hand: [0.34, 1.58, -0.04] };
    // close: shoulder ~600 px and diaphragm ~950 px; the head sits behind the callout band
    const cam = !inner
      ? mixCam(bandCam([0, 1.5, 0], 1.5, 34, PROFILE), bandCam([0, 1.52, 0], 1.4, 34, PROFILE), tween(f, shoulder.start, SH_CUT, 0, 1))
      : mixCam(bandCam([0.12, 1.3, 0], 0.6, 30, [1, 0.08, -0.3]), bandCam([0.12, 1.32, 0], 0.6 * 1.15, 30, [1, 0.08, -0.3]), tween(f, SH_PULL, SH_PULL + 14, 0, 1));
    return {
      cam,
      frame: f,
      mouth: "small",
      browTilt: 0.28,
      armL: arm,
      bodyOpacity: inner ? 0.26 : undefined,
      inside: inner ? { o: 1, cloud: tween(f, SH_CUT + 5, SH_CUT + 20, 0, 1), nerve: tween(f, shoulder.start + 108, shoulder.start + 153, 0, 1) } : null,
    };
  };

  const CM_CLOSE = comment.start + 102;
  const CM_CARD = comment.start + 127;
  const SH_CLOSE = share.start + 66;
  const SH_NOTICE = share.start + 96;
  const consultWide = (f: number) => mixCam(bandCam([0, 1.6, 0], 1.45, 36, FACE), bandCam([0.02, 1.62, 0], 1.33, 36, FACE), tween(f, comment.start, share.end, 0, 1));
  const consultClose = bandCam([0, 1.86, 0], 0.72, 26, FACE);
  const armDown: ArmPose = { elbow: [0.42, 1.2, 0.0], hand: [0.42, 0.88, 0.0] };
  const armCard: ArmPose = { elbow: [0.46, 1.22, -0.18], hand: [0.3, 1.46, -0.4] };
  const mixArm = (a: ArmPose, c: ArmPose, t: number): ArmPose => ({ elbow: lerpV(a.elbow, c.elbow, t), hand: lerpV(a.hand, c.hand, t) });
  const raise = (f: number) => (f < CM_CARD ? 0 : tween(f, CM_CARD, CM_CARD + 16, 0, 1, Easing.out(Easing.cubic)));
  const isClose = (f: number) => (f >= CM_CLOSE && f < CM_CARD) || (f >= SH_CLOSE && f < SH_NOTICE);
  const consultNico = (f: number): NicoProps => ({
    cam: isClose(f) ? consultClose : consultWide(f),
    frame: f,
    mouth: f >= CM_CLOSE && f < CM_CARD ? "open" : f >= SH_CLOSE && f < SH_NOTICE ? "small" : "smile",
    armR: mixArm(armDown, armCard, raise(f)),
  });
  /** Card state (2D, overlays.tsx): face A = BILE, face B = health notice. */
  const card = (f: number) => {
    if (f < CM_CARD + 4 || isClose(f) || f >= tl.endCard[0]) return null;
    const cam = consultWide(f);
    const hand = projectToScreen(mixArm(armDown, armCard, raise(f)).hand, cam, W, H);
    if (f < SH_NOTICE) {
      const pop = f < share.start ? tween(f, comment.start + 206, comment.start + 210, 1, 1.06) * tween(f, comment.start + 210, comment.start + 216, 1, 1 / 1.06) : 1;
      // held at chest height on his right (viewer's left), below the face
      const x = Math.min(800, Math.max(260, hand.x - 40));
      const y = Math.min(1030, Math.max(960, hand.y + 50));
      return { face: "word" as const, x, y, scale: tween(f, CM_CARD + 4, CM_CARD + 12, 0.6, 1, Easing.out(Easing.back(1.6))) * pop, flip: 1 };
    }
    return { face: "notice" as const, x: W / 2, y: 1000, scale: 1, flip: tween(f, SH_NOTICE, SH_NOTICE + 10, 0, 1, Easing.out(Easing.cubic)) };
  };
  /** Send icon leaving the card to the right ("manda pra quem vai SE operar"). */
  const sendIcon = (f: number) => {
    const t = f - share.start;
    if (t < 18 || t > 52) return null;
    const c = card(share.start + 17);
    if (!c) return null;
    const k = tween(t, 20, 48, 0, 1, Easing.in(Easing.quad));
    return { x: c.x + 120 + k * 520, y: c.y - 40 - k * 120, o: tween(t, 18, 22, 0, 1) * tween(t, 44, 52, 1, 0) };
  };

  return {
    beats: { hook, stones, pain, treatment, gas, lupa, clip, risk, shoulder, comment, share },
    hookBelly,
    treatBelly,
    gasBelly,
    lupaOuter,
    WIPE,
    glassOnScreen,
    tubesLupa,
    lupaCam,
    pulseAt,
    labelsAt,
    LABEL_ANCHOR,
    tubesClip,
    tubesRisk,
    stonesGB,
    painGB,
    PAIN_NICO,
    painNico,
    painX,
    shoulderNico,
    SH_CUT,
    consultNico,
    card,
    sendIcon,
    NECK,
  };
};
export type Story = ReturnType<typeof makeStory>;
