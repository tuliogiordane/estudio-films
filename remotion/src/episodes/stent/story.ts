// Frame → state of every animated thing in the artery scenes (ep. 03).
// Beat frames come from the episode timeline; offsets follow 04-decupagem.json.
import { Easing } from "remotion";
import { keyNum, keyV3, tween, type V3 } from "../../common/anim";
import { ENTRY, FORE, type ArmProps, type NeedleState } from "./ArmWorld";
import type { Cam } from "../../cataract/ClinicWorld";
import { projectToScreen } from "../../common/three-helpers";
import { H, W, type ReelTimeline } from "../../reels/reelsTimeline";
import { balloonRadius, gapAt, magnifierWorld, R_IN, type ArteryProps, type BalloonState } from "./ArteryWorld";

export const P_NARROW = 0.85;
export const P_PRESSED = 0.28;

export const makeStory = (tl: ReelTimeline) => {
  const b = tl.beat;
  const wall = b("wall");
  const narrow = b("narrow");
  const lupa = b("lupa");
  const balloon = b("balloon");
  const stent = b("stent");
  const but = b("but");

  // ---------- HUD level (0..100), curve hud.medidorFluxo ----------
  const level = (f: number) =>
    keyNum(f, [
      [wall.start, 100],
      [narrow.start, 100],
      [narrow.start + 100, 40],
      [lupa.start, 40],
      [lupa.start + 110, 8],
      [balloon.start, 8],
      [balloon.start + 90, 65],
      [stent.start, 65],
      [stent.start + 40, 90],
      [but.start, 90],
      [but.start + 100, 70],
    ]);

  // Accumulated particle distance: integral of the speed (∝ flow) since the segment start.
  const phase = (f: number, from: number) => {
    let acc = 0;
    for (let k = from; k < f; k++) acc += 0.012 + 0.045 * (level(k) / 100);
    return acc;
  };

  // ---------- Lens wipe and lupa beat ----------
  const WIPE: [number, number] = [lupa.start + 45, lupa.start + 65];
  const lupaPose = (f: number) => ({
    position: [keyNum(f, [
      [lupa.start, -6.0],
      [lupa.start + 22, -2.5],
    ]), -3.0 + Math.abs(Math.sin(Math.min(f - lupa.start, 22) * 0.43)) * 0.06 * (f < lupa.start + 22 ? 1 : 0), 2.6] as V3,
    rotationY: Math.PI - 0.22,
    scale: 1.1,
    frame: f,
  });

  // ---------- Cameras ----------
  // 3/4 side view: the open end (transverse cut) on the left, the tube in the band y≈750–1200 px.
  // Part 2: tighter than part 1 (fov 40 → 31) so the tube fills more of the vertical frame.
  const STD = { position: [-4.4, 2.6, 13.4] as V3, target: [0.05, 0.02, 0] as V3 };
  const WALL_FOV = 31;
  const NARROW_END = { position: [-2.6, 2.2, 12.8] as V3, target: [0.2, -0.15, 0] as V3, fov: 24.5 };
  const wallCam = (f: number): Cam => {
    const cut = wall.start + 78; // punch-in 1.15x, dry cut with tick
    if (f < cut) return { ...STD, fov: WALL_FOV };
    if (f < narrow.start) return { ...STD, fov: WALL_FOV / 1.15 };
    // narrow: push-in to the gap (fov 35 → 27)
    const t = tween(f, narrow.start, narrow.end - 8, 0, 1);
    const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    return { position: mix(STD.position, NARROW_END.position), target: mix(STD.target, NARROW_END.target), fov: WALL_FOV / 1.15 + (NARROW_END.fov - WALL_FOV / 1.15) * t };
  };
  const lupaOuterCam = (): Cam => ({ position: [-4.0, 1.2, 14.2], target: [0.0, -0.75, 0], fov: 42 });
  const lupaInnerCam = (f: number): Cam => ({
    position: [keyNum(f, [[WIPE[0], -1.9], [lupa.end, -1.5]]), keyNum(f, [[WIPE[0], 1.8], [lupa.end, 1.65]]), keyNum(f, [[WIPE[0], 9.2], [lupa.end, 8.6]])],
    // Pós-teste: fov 36 → 42 and aimed lower, so the base of the near plaque clears the captions (1240).
    target: [0.15, -0.17, -0.2],
    fov: 42,
  });

  // ---------- Plaque / crack / clot ----------
  const plaqueA = (f: number) =>
    keyNum(f, [
      [wall.start, 0.07],
      [wall.start + 20, 0.16],
      [wall.end, 0.5],
      [narrow.start, 0.5],
      [narrow.start + 100, P_NARROW],
    ]);
  // the crack opens right after the wipe; the clot only starts once the crack has been seen
  const crack = (f: number) => tween(f, lupa.start + 50, lupa.start + 66, 0, 1, Easing.out(Easing.quad));
  const clot = (f: number) => tween(f, lupa.start + 68, lupa.start + 97, 0, 1, Easing.out(Easing.back(1.3)));

  // ---------- Balloon / stent ----------
  const inflate = (f: number) =>
    f < stent.start ? tween(f, balloon.start + 36, balloon.start + 88, 0, 1, Easing.inOut(Easing.quad)) : tween(f, stent.start + 14, stent.start + 40, 1, 0, Easing.inOut(Easing.quad));
  const tip = (f: number) =>
    f < stent.start
      ? tween(f, balloon.start, balloon.start + 32, -4.2, 1.6, Easing.out(Easing.cubic))
      : tween(f, stent.start + 42, stent.start + 80, 1.6, -7.5, Easing.in(Easing.quad));
  // The balloon opens freely, meets the plaque and pushes it against the wall.
  const plaqueB = (f: number) => {
    if (f >= stent.start) return P_PRESSED;
    const rb = balloonRadius(inflate(f), P_NARROW);
    return Math.min(P_NARROW, (R_IN - rb - 0.01) / ((1 + 0.55) / 2));
  };
  const balloonState = (f: number): BalloonState | null => {
    const t = tip(f);
    if (t < -6.9) return null;
    return { tip: t, inflate: inflate(f), y: gapAt(plaqueB(f)).y, flash: tween(f, balloon.start + 88, balloon.start + 92, 0, 1) * tween(f, balloon.start + 92, balloon.start + 104, 1, 0) };
  };
  const pulse = (f: number) => tween(f, balloon.start + 88, balloon.start + 100, 0, 1, Easing.out(Easing.cubic));
  const stentState = (f: number) => (f < stent.start ? null : { opacity: tween(f, stent.start + 2, stent.start + 16, 0, 1), expand: tween(f, stent.start + 2, stent.start + 16, 0.9, 1) });

  const balloonCam = (f: number): Cam => {
    const base = { position: [-4.4, 2.6, 13.4] as V3, target: [0.05, 0.05, 0] as V3 };
    if (f < stent.start) return { ...base, fov: 31 }; // camera fixed during the whole act
    const cut = stent.start + 72; // recuo 1.2x
    if (f < cut) {
      const t = tween(f, stent.start, cut, 0, 1);
      return {
        position: [-4.4 + 1.6 * t, 2.6 - 0.5 * t, 13.4 - 0.4 * t],
        target: [0.05 - 0.05 * t, 0.05 + 0.05 * t, 0],
        fov: 31 - 9 * t,
      };
    }
    return { ...base, fov: keyNum(f, [[cut, 26], [stent.end, 25]]) };
  };

  // ---------- But (restenosis) ----------
  const tissue = (f: number) => tween(f, but.start + 4, but.end - 10, 0, 1, Easing.out(Easing.sin));
  const butCam = (f: number): Cam => {
    const cut = but.start + 72;
    if (f < cut) return { position: [-4.2, 2.6, 13.4], target: [0.05, 0.05, 0], fov: keyNum(f, [[but.start, 28], [cut, 26.5]]) };
    // close, almost square to the cut plane: the two pink strips and the gap between them
    // Pós-teste: a bit wider (37→35 became 46→44) and aimed lower so the near plaque sits
    // above the word captions (1240) and the far one under the HUD line.
    return { position: [-0.7, 0.8, 7.2], target: [0.0, -0.35, -0.25], fov: keyNum(f, [[cut, 46], [but.end, 44]]) };
  };


  // ---------- Scene props per frame ----------
  const arteryA = (f: number, inner: boolean): ArteryProps => ({
    cam: f < lupa.start ? wallCam(f) : inner ? lupaInnerCam(f) : lupaOuterCam(),
    plaque: plaqueA(f),
    crack: crack(f),
    clot: clot(f),
    flow: level(f) / 100,
    flowPhase: phase(f, wall.start - 2),
    lupa: f >= lupa.start && !inner ? lupaPose(f) : null,
  });
  const arteryB = (f: number): ArteryProps => ({
    cam: balloonCam(f),
    plaque: plaqueB(f),
    flow: level(f) / 100,
    flowPhase: phase(f, balloon.start - 2),
    balloon: balloonState(f),
    pulse: pulse(f),
    stent: stentState(f),
  });
  const arteryC = (f: number): ArteryProps => ({
    cam: butCam(f),
    plaque: P_PRESSED,
    flow: level(f) / 100,
    flowPhase: phase(f, but.start - 2),
    stent: { opacity: 1, expand: 1 },
    tissue: tissue(f),
  });

  /** Where the magnifier glass is on screen during the outer lupa shot (start of the wipe). */
  const glassOnScreen = (f: number) => {
    const c = magnifierWorld(lupaPose(f));
    const p = projectToScreen(c, lupaOuterCam(), W, H);
    const half = (0.36 * 1.55 * 1.1) / 2; // glass width (Guide magnifier) × pose scale
    const a = projectToScreen([c[0] - half, c[1], c[2]], lupaOuterCam(), W, H);
    const b2 = projectToScreen([c[0] + half, c[1], c[2]], lupaOuterCam(), W, H);
    return { x: p.x, y: p.y, size: Math.abs(b2.x - a.x) };
  };

  // ---------- Arm (wrist + travel) ----------
  const wrist = b("wrist");
  const travel = b("travel");
  const WRIST_CUT = wrist.start + 72; // "recuo curto": close → medium, no tick
  const TOUCH = wrist.start + 80; // needle touches the mint point (tap)
  const CLIMB: [number, number] = [travel.start + 10, travel.start + 136]; // continuous ~4 s climb; the ding at +140 lands on the arrival glow
  const CATH0 = 0.035; // catheter already in the wrist at the end of the wrist beat
  const catheter = (f: number) =>
    f < travel.start ? tween(f, wrist.start + 120, wrist.end, 0, CATH0) : tween(f, CLIMB[0], CLIMB[1], CATH0, 1, Easing.inOut(Easing.sin));
  const NDIR: V3 = [-0.86, -0.46, -0.2];
  const skinTop: V3 = [ENTRY[0], FORE.y + FORE.h / 2, ENTRY[2]];
  const along = (p: V3, k: number): V3 => {
    const l = Math.hypot(...NDIR);
    return [p[0] + (NDIR[0] / l) * k, p[1] + (NDIR[1] / l) * k, p[2] + (NDIR[2] / l) * k];
  };
  const needle = (f: number): NeedleState => {
    // ready (0.9 before the skin) → touch at TOUCH → in to the artery → out while the catheter shows
    const k =
      f < TOUCH
        ? keyNum(f, [
            [wrist.start + 10, -2.6],
            [wrist.start + 40, -0.9],
            [TOUCH, 0],
          ])
        : f < wrist.start + 118
          ? tween(f, TOUCH + 4, TOUCH + 22, 0, 0.3)
          : tween(f, wrist.start + 118, wrist.start + 140, 0.3, -1.6, Easing.in(Easing.quad));
    const o = f < travel.start ? tween(f, wrist.start + 130, wrist.start + 142, 1, 0) : 0;
    return { tip: along(skinTop, k), dir: NDIR, o };
  };
  const gloves = (f: number) => {
    const inA = tween(f, wrist.start, wrist.start + 24, 3.2, 0, Easing.out(Easing.cubic));
    const out = tween(f, travel.start, travel.start + 14, 0, 4, Easing.in(Easing.quad));
    const n = needle(f);
    const hub = along(n.tip, -1.68);
    const nb = f < wrist.start + 142 ? hub : along(skinTop, -1.6 - 1.68);
    return {
      a: [-1.95, FORE.y + FORE.h / 2 + 0.62 + inA + out, FORE.z + 0.05 + out * 0.5] as V3,
      b: [nb[0] + 0.15, nb[1] + 0.3 + out, nb[2] + 0.1 + out * 0.5] as V3,
      o: f < travel.start + 14 ? 1 : 0,
    };
  };
  const armCam = (f: number): Cam => {
    // Close, from higher up (3/4 from above, Direção 3 pós-teste): the palm-up face of the
    // forearm and its side both show, and the ground behind is the drape and arm board.
    if (f < WRIST_CUT) return { position: [1.6, 11.7, 10.6], target: [0.2, 6.95, 1.1], fov: 28 };
    const MED = { position: [-0.1, 7.6, 13.8] as V3, target: [-0.5, 6.85, 1.0] as V3 };
    if (f < travel.start) return { ...MED, fov: 25 };
    const t = f - travel.start;
    // Direção 3: a quick pull-back (0→34) to a frame that already holds the whole head,
    // the heart and the route, then a slow drift to the final wide. The old keys passed
    // through a tight frame with the heart cut on the right and half a face at the top.
    const keys: [number, V3, V3, number][] = [
      [0, MED.position, MED.target, 25],
      [34, [-0.55, 8.7, 17.0], [-0.55, 8.3, 0.3], 40],
      [140, [-0.6, 8.75, 18.6], [-0.6, 8.3, 0.0], 39],
      [165, [-0.6, 8.75, 18.3], [-0.6, 8.3, 0.0], 39],
    ];
    const pos = keyV3(f, keys.map(([k, p]) => [travel.start + k, p] as [number, V3]));
    const tgt = keyV3(f, keys.map(([k, , g]) => [travel.start + k, g] as [number, V3]));
    const fov = keyNum(f, keys.map(([k, , , v]) => [travel.start + k, v] as [number, number]));
    return { position: pos, target: tgt, fov: t < 0 ? 25 : fov };
  };
  const arm = (f: number): ArmProps => ({
    cam: armCam(f),
    frame: f,
    xray: f < travel.start ? 0 : tween(f, travel.start, travel.start + 24, 0, 1),
    catheter: catheter(f),
    needle: needle(f),
    entry: f < TOUCH ? 0 : tween(f, TOUCH, TOUCH + 8, 0, 1, Easing.out(Easing.back(2))) * (f < travel.start ? 1 : tween(f, travel.start + 20, travel.start + 40, 1, 0.5)),
    gloves: gloves(f),
    head: f >= WRIST_CUT, // appears on the cut to the medium shot, never pops mid-shot
    heartGlow: tween(f, CLIMB[1] - 2, CLIMB[1] + 24, 0, 1, Easing.out(Easing.cubic)),
    // drape + lamp only while the needle works; they leave with the x-ray (travel 0→16)
    drape: f < travel.start ? 1 : tween(f, travel.start, travel.start + 16, 1, 0),
    lamp: f < travel.start ? 1 : tween(f, travel.start, travel.start + 16, 1, 0),
  });
  /** 0..1 of the route drawn (for the BodyMap inset). */
  const route = (f: number) => (f < travel.start ? 0 : (catheter(f) - CATH0) / (1 - CATH0));

  return { level, WIPE, arteryA, arteryB, arteryC, arm, route, glassOnScreen, beats: { wall, narrow, lupa, balloon, stent, but, wrist, travel } };
};
