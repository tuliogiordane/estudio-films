// Ep. 04 (vesícula): ONE anatomical model for three scenes, driven by plain numbers (story.ts).
//  - pear-stalk-cut  (stones, pain): cutaway (front half removed), bile level, stones, a stone lodging in the neck.
//  - two-tubes-window (lupa, risk): the critical view of safety. Fat over Calot's triangle fades, the lower
//    third of the gallbladder is lifted off the liver, and only TWO structures reach it: cystic duct
//    (bile yellow) and cystic artery (dusty red). The common bile duct stays translucent beside them.
//  - clip-lift-out (clip): clips on both structures, a visual-only cut between them, the gallbladder
//    comes off the liver bed and leaves through the port.
// Atlas view from the front (laparoscope's side), liver behind/above as the landmark.
// x = viewer's right, y = up, z = towards the camera. The gallbladder axis lies in the plane z = 0.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { CameraRig } from "../../common/three-helpers";
import type { Cam } from "../../cataract/ClinicWorld";

// ---------- Palette (04-decupagem.json → paleta). Olive gallbladder, never mint. ----------
export const GBC = {
  bg: "#0b4a50",
  liver: "#8f5a48",
  bed: "#b27a63",
  gb: "#7d8a3f",
  gbIn: "#5c6b2e",
  gbCut: "#94a04e",
  bile: "#b9a63a",
  stone: "#b8bcb9",
  duct: "#d6c45a",
  artery: "#cf6a62",
  cbd: "#cfe3b0",
  clip: "#9fb5b1",
  fat: "#eee0c3",
  steel: "#d9dfe0",
  mint: "#5fe3b5",
  glove: "#8e9be8",
  alert: "#c94b4b",
  portDark: "#06282b",
};

// ---------- Anatomy (world units) ----------
/** Neck end of the gallbladder (where the cystic duct starts). Pivot of the fundus lift. */
export const NECK: V3 = [-0.7, 0.35, 0];
const DIR = new THREE.Vector3(-0.9, 0.42, 0).normalize(); // fundus → neck
const UP = new THREE.Vector3(DIR.y, -DIR.x, 0); // upper side of the gallbladder (towards the liver)
export const GB_LEN = 2.9;
export const FUNDUS: V3 = [NECK[0] - DIR.x * GB_LEN, NECK[1] - DIR.y * GB_LEN, 0];
const ROT_Z = Math.atan2(DIR.y, DIR.x) - Math.PI / 2;

/** Pear profile [radius, height along the axis from the fundus]: fundus, body, Hartmann's pouch, neck. */
const PROFILE: [number, number][] = [
  [0.001, 0],
  [0.36, 0.05],
  [0.58, 0.17],
  [0.72, 0.36],
  [0.79, 0.6],
  [0.77, 0.85],
  [0.68, 1.2],
  [0.56, 1.6],
  [0.47, 1.95],
  [0.46, 2.15], // Hartmann's pouch
  [0.38, 2.4],
  [0.27, 2.65],
  [0.2, 2.9],
];
const INNER = 0.86;
export const rAt = (y: number) => {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [r0, y0] = PROFILE[i];
    const [r1, y1] = PROFILE[i + 1];
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return PROFILE[PROFILE.length - 1][0];
};
/** Gallbladder-local (s across, towards UP; y along the axis from the fundus) → world, before any motion. */
export const gbToWorld = (s: number, y: number, z = 0): V3 => [FUNDUS[0] + DIR.x * y + UP.x * s, FUNDUS[1] + DIR.y * y + UP.y * s, z];

/** Cystic duct: neck → junction with the common bile duct (u = 0 at the gallbladder). */
export const DUCT_PTS: V3[] = [NECK, [-1.0, 0.5, 0.02], [-1.35, 0.36, 0.03], [-1.6, 0.06, 0], [-1.79, -0.25, -0.05]];
/** Cystic artery: from the right hepatic artery (hidden in the liver) to the upper side of the neck (u = 1). */
const ART_END: V3 = gbToWorld(0.37, 2.45, 0.05);
export const ART_PTS: V3[] = [[-2.6, 2.1, -0.85], [-2.2, 1.35, -0.45], [-1.8, 1.12, -0.15], [-1.2, 0.98, 0.05], [-0.72, 0.84, 0.1], ART_END];
/** Common bile duct (hepatic duct above the junction), thicker, beside the two structures. */
export const CBD_PTS: V3[] = [[-2.05, 2.4, -0.12], [-2.0, 1.2, -0.1], [-1.96, -0.25, -0.1], [-1.9, -1.4, -0.1], [-1.8, -2.6, -0.12]];
export const R_DUCT = 0.085;
export const R_ART = 0.062;
const R_CBD = 0.17;
/** Where the clips sit and where the visual cut is (u along each curve). */
export const CLIP_U = { duct: { dist: 0.33, prox: 0.7, cut: 0.52 }, artery: { prox: 0.5, dist: 0.82, cut: 0.66 } };
/** Port in the abdominal wall (top right of the frame) through which the grasper works and the gallbladder leaves. */
export const PORT: V3 = [1.6, 1.75, 1.6];
/** Entry of the clip applier / scissors (above the frame, top left). */
export const PORT_B: V3 = [-1.0, 3.6, 2.4];
/** Point on the common bile duct that the ghost clip approaches in beat risk. */
export const CBD_DANGER: V3 = [-1.93, -0.75, 0.05];

/** Liver outline (front view): its lower edge dips behind the gallbladder body (the bed). */
const LIVER_EDGE: [number, number][] = [
  [-3.6, 1.4],
  [-2.6, 1.45],
  [-1.6, 1.35],
  [-0.8, 1.05],
  [0.0, 0.45],
  [0.8, -0.2],
  [1.6, -0.6],
  [2.4, -0.85],
  [3.2, -0.8],
  [4.0, -0.3],
  [4.0, 5.0],
  [-3.6, 5.0],
];
/** Liver lower edge height at x (to keep the bed patch on the liver). */
const liverEdgeY = (x: number) => {
  for (let i = 0; i < 9; i++) {
    const [x0, y0] = LIVER_EDGE[i];
    const [x1, y1] = LIVER_EDGE[i + 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return LIVER_EDGE[9][1];
};
const LIVER_FRONT_Z = -0.72;

/** Stones at rest inside the fundus (gallbladder-local s, y) and size. Stone 0 is the one that lodges. */
const STONES: { s: number; y: number; size: number; rot: number }[] = [
  { s: -0.2, y: 0.62, size: 0.2, rot: 0.3 },
  { s: -0.44, y: 0.42, size: 0.22, rot: 0.9 },
  { s: -0.16, y: 0.26, size: 0.17, rot: 0.1 },
  { s: -0.48, y: 0.84, size: 0.14, rot: 1.3 },
  { s: 0.12, y: 0.45, size: 0.13, rot: 0.6 },
];
const LODGE_PATH: [number, number][] = [
  [-0.2, 0.62],
  [-0.28, 1.4],
  [-0.12, 2.05],
  [0.0, 2.42],
];

// ---------- Helpers ----------
const v3 = (p: V3) => new THREE.Vector3(...p);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Point and tangent at u (0..1) along a Catmull-Rom curve through pts. */
const curveOf = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal");
export const pointOn = (pts: V3[], u: number): V3 => {
  const p = curveOf(pts).getPointAt(Math.min(1, Math.max(0, u)));
  return [p.x, p.y, p.z];
};

/** Tube through pts, drawn only between u0 and u1. */
const Tube: React.FC<{
  pts: V3[];
  u0?: number;
  u1?: number;
  r: number;
  color: string;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  back?: boolean;
  basic?: boolean;
  renderOrder?: number;
  /** Force depth writing on a translucent tube (so an outline shell behind it only shows at the rim). */
  depthWrite?: boolean;
}> = ({ pts, u0 = 0, u1 = 1, r, color, opacity = 1, emissive, emissiveIntensity = 0, back, basic, renderOrder, depthWrite }) => {
  const key = JSON.stringify(pts) + u0.toFixed(4) + u1.toFixed(4) + r;
  const geo = useMemo(() => {
    const c = curveOf(pts);
    const n = 28;
    const sub = Array.from({ length: n + 1 }, (_, i) => c.getPointAt(u0 + ((u1 - u0) * i) / n));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), 48, r, 10, false);
    // key = pts + range + radius (pts is a new array every frame; the key keeps the geometry cached)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (u1 - u0 < 0.005 || opacity <= 0.005) return null;
  const transparent = opacity < 0.999;
  return (
    <mesh geometry={geo} renderOrder={renderOrder}>
      {basic ? (
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} side={back ? THREE.BackSide : THREE.FrontSide} />
      ) : (
        <meshStandardMaterial
          color={color}
          roughness={0.85}
          flatShading
          transparent={transparent}
          opacity={opacity}
          depthWrite={depthWrite ?? !transparent}
          emissive={emissive ?? color}
          emissiveIntensity={emissiveIntensity}
          side={back ? THREE.BackSide : THREE.FrontSide}
        />
      )}
    </mesh>
  );
};

/** Box oriented along the curve tangent at u (clips). */
const OnCurve: React.FC<{ pts: V3[]; u: number; children: React.ReactNode }> = ({ pts, u, children }) => {
  const c = curveOf(pts);
  const p = c.getPointAt(u);
  const t = c.getTangentAt(u);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), t);
  return (
    <group position={p} quaternion={q}>
      {children}
    </group>
  );
};

/** Titanium clip across a tube: two thin bars joined at one end, closed by `k` (0..1). */
const Clip: React.FC<{ k: number; r: number; ghost?: number }> = ({ k, r, ghost }) => {
  if (k <= 0.01) return null;
  const s = 0.6 + 0.4 * Math.min(1, k);
  const open = (1 - Math.min(1, k)) * 0.35;
  const L = r * 2 + 0.2;
  const o = ghost ?? 1;
  const mat = <meshStandardMaterial color={GBC.clip} roughness={0.45} metalness={0.15} emissive={GBC.clip} emissiveIntensity={0.25} transparent={o < 1} opacity={o} depthWrite={o >= 1} flatShading />;
  return (
    <group scale={[s, s, s]}>
      <group position={[0, -L / 2, 0]}>
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[(sd * (r * 0.25 + 0.03)) + sd * open * 0.2, L / 2, 0]} rotation={[0, 0, -sd * open]}>
            <boxGeometry args={[0.05, L, 0.07]} />
            {mat}
          </mesh>
        ))}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[r * 0.5 + 0.11, 0.05, 0.07]} />
          {mat}
        </mesh>
      </group>
    </group>
  );
};

// ---------- Gallbladder ----------
const Pear: React.FC<{ cutaway: boolean; opacity: number }> = ({ cutaway, opacity }) => {
  const outer = useMemo(
    () => new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 16, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2),
    [cutaway],
  );
  const inner = useMemo(
    () => new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r * INNER), y)), 16, Math.PI / 2, Math.PI),
    [],
  );
  const rim = useMemo(() => {
    const s = new THREE.Shape();
    PROFILE.forEach(([r, y], i) => (i === 0 ? s.moveTo(r, y) : s.lineTo(r, y)));
    [...PROFILE].reverse().forEach(([r, y]) => s.lineTo(-r, y));
    const h = new THREE.Path();
    PROFILE.forEach(([r, y], i) => (i === 0 ? h.moveTo(r * INNER, y + 0.03) : h.lineTo(r * INNER, Math.min(y, 2.86))));
    [...PROFILE].reverse().forEach(([r, y]) => h.lineTo(-r * INNER, Math.min(y, 2.86)));
    s.holes.push(h);
    return new THREE.ShapeGeometry(s);
  }, []);
  if (!cutaway) {
    const t = opacity < 0.999;
    return (
      <mesh geometry={outer} renderOrder={2}>
        <meshStandardMaterial color={GBC.gb} roughness={0.9} flatShading transparent={t} opacity={opacity} depthWrite emissive={GBC.gb} emissiveIntensity={0.12} />
      </mesh>
    );
  }
  return (
    <group>
      <mesh geometry={outer}>
        <meshStandardMaterial color={GBC.gb} roughness={0.9} flatShading side={THREE.DoubleSide} emissive={GBC.gb} emissiveIntensity={0.12} />
      </mesh>
      <mesh geometry={inner}>
        <meshStandardMaterial color={GBC.gbIn} roughness={0.95} flatShading side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rim} position={[0, 0, 0.003]}>
        <meshStandardMaterial color={GBC.gbCut} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Bile on the cut plane: inner outline below a horizontal level (world y). */
const clipBelow = (pts: [number, number][], level: number) => {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const A = pts[i];
    const B = pts[(i + 1) % pts.length];
    const ain = A[1] <= level;
    const bin = B[1] <= level;
    if (ain) out.push(A);
    if (ain !== bin) {
      const t = (level - A[1]) / (B[1] - A[1]);
      out.push([A[0] + t * (B[0] - A[0]), level]);
    }
  }
  return out;
};
const INNER_WORLD: [number, number][] = (() => {
  const right = PROFILE.map(([r, y]) => gbToWorld(r * INNER, y)).map((p) => [p[0], p[1]] as [number, number]);
  const left = [...PROFILE].reverse().map(([r, y]) => gbToWorld(-r * INNER, y)).map((p) => [p[0], p[1]] as [number, number]);
  return [...right, ...left];
})();
const BILE_Y0 = Math.min(...INNER_WORLD.map((p) => p[1]));
const BILE_Y1 = 0.08;
const Bile: React.FC<{ level: number }> = ({ level }) => {
  const y = BILE_Y0 + (BILE_Y1 - BILE_Y0) * level;
  const geo = useMemo(() => {
    const poly = clipBelow(INNER_WORLD, y);
    if (poly.length < 3) return null;
    const s = new THREE.Shape();
    poly.forEach(([x, yy], i) => (i === 0 ? s.moveTo(x, yy) : s.lineTo(x, yy)));
    return new THREE.ShapeGeometry(s);
  }, [y]);
  if (!geo || level <= 0.01) return null;
  return (
    <mesh geometry={geo} position={[0, 0, 0.006]} renderOrder={3}>
      <meshStandardMaterial color={GBC.bile} roughness={1} transparent opacity={0.88} depthWrite={false} />
    </mesh>
  );
};

const Stone: React.FC<{ p: V3; size: number; rot: number; o?: number }> = ({ p, size, rot, o = 1 }) => (
  <mesh position={p} rotation={[rot, rot * 0.7, rot * 1.3]} renderOrder={4}>
    <boxGeometry args={[size, size * 0.85, size * 0.9]} />
    <meshStandardMaterial color={GBC.stone} roughness={0.95} flatShading transparent={o < 1} opacity={o} depthWrite={o >= 1} />
  </mesh>
);

/** Closed gallbladder in its own local frame (fundus at the origin, neck along +y), for other worlds (BellyWorld). */
export const GallbladderPear: React.FC<{ opacity: number; stones?: boolean }> = ({ opacity, stones }) => (
  <group>
    {stones ? STONES.map((s, i) => <Stone key={i} p={[s.s, s.y, 0]} size={s.size * 1.2} rot={s.rot} />) : null}
    <Pear cutaway={false} opacity={opacity} />
  </group>
);

// ---------- Liver + bed ----------
const Liver: React.FC = () => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    LIVER_EDGE.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -1.3);
    return g;
  }, []);
  const bed = useMemo(() => {
    const s = new THREE.Shape();
    // gallbladder outline, kept only where it lies on the liver (above its lower edge)
    const pts = [...PROFILE.map(([r, y]) => gbToWorld(r * 0.92, y)), ...[...PROFILE].reverse().map(([r, y]) => gbToWorld(-r * 0.92, y))].map(
      (p) => [p[0], Math.max(p[1], liverEdgeY(p[0]) + 0.04)] as [number, number],
    );
    pts.forEach((p, i) => (i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1])));
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group>
      <mesh geometry={geo} position={[0, 0, LIVER_FRONT_Z - 0.14]}>
        <meshStandardMaterial color={GBC.liver} roughness={0.95} flatShading />
      </mesh>
      {/* gallbladder bed: lighter patch on the liver, seen once the gallbladder comes off */}
      <mesh geometry={bed} position={[0, 0, LIVER_FRONT_Z + 0.012]}>
        <meshStandardMaterial color={GBC.bed} roughness={1} />
      </mesh>
    </group>
  );
};

/** Fat and peritoneum over Calot's triangle (hides the two structures until the dissection). */
const FAT: { p: V3; r: number }[] = [
  { p: [-1.55, 0.75, 0.2], r: 0.5 },
  { p: [-1.05, 0.82, 0.22], r: 0.48 },
  { p: [-0.6, 0.62, 0.25], r: 0.4 },
  { p: [-1.6, 0.15, 0.18], r: 0.42 },
  { p: [-1.15, 0.3, 0.24], r: 0.42 },
  { p: [-0.3, 0.72, 0.15], r: 0.3 },
];
const Fat: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.01) return null;
  const t = o < 0.999;
  return (
    <group>
      {FAT.map((f, i) => (
        <mesh key={i} position={f.p} scale={[1, 0.85, 0.55]} renderOrder={6}>
          <icosahedronGeometry args={[f.r, 1]} />
          <meshStandardMaterial color={GBC.fat} roughness={0.95} flatShading transparent={t} opacity={o} depthWrite={!t} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- Instruments (As Mãos: thin 5 mm instruments, lilac band = the team's glove colour) ----------
export type Tool = { kind: "grasper" | "clipper" | "scissors"; tip: V3; from: V3; jaw: number; o?: number; holdFundus?: boolean; withClip?: boolean };
const Instrument: React.FC<{ t: Tool }> = ({ t }) => {
  const o = t.o ?? 1;
  if (o <= 0.01) return null;
  const tip = v3(t.tip);
  const dir = tip.clone().sub(v3(t.from)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const tr = o < 0.999;
  const steel = <meshStandardMaterial color={GBC.steel} roughness={0.35} metalness={0.2} flatShading transparent={tr} opacity={o} depthWrite={!tr} />;
  const jawLen = t.kind === "scissors" ? 0.34 : 0.26;
  const spread = t.jaw * (t.kind === "clipper" ? 0.32 : 0.45);
  return (
    <group position={tip} quaternion={q} renderOrder={8}>
      {/* shaft back to off-screen */}
      <mesh position={[0, -jawLen - 4, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 8, 10]} />
        {steel}
      </mesh>
      <mesh position={[0, -jawLen - 1.5, 0]}>
        <cylinderGeometry args={[0.062, 0.062, 0.16, 10]} />
        <meshStandardMaterial color={GBC.glove} roughness={0.7} transparent={tr} opacity={o} depthWrite={!tr} />
      </mesh>
      {/* jaws, hinged at -jawLen */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, -jawLen, 0]} rotation={[0, 0, s * spread]}>
          <mesh position={[s * 0.018, jawLen / 2, 0]}>
            <boxGeometry args={[t.kind === "scissors" ? 0.03 : 0.045, jawLen, 0.05]} />
            {steel}
          </mesh>
          <mesh position={[s * 0.018, jawLen - 0.02, 0]}>
            <boxGeometry args={[0.05, 0.05, 0.055]} />
            <meshBasicMaterial color={GBC.mint} toneMapped={false} transparent={tr} opacity={o} />
          </mesh>
        </group>
      ))}
      {t.withClip ? (
        <group position={[0, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <Clip k={0.35} r={0.09} ghost={o} />
        </group>
      ) : null}
    </group>
  );
};

// ---------- World ----------
export type GBProps = {
  cam: Cam;
  /** pear-stalk-cut: front half removed to show bile and stones. */
  cutaway?: boolean;
  bile?: number;
  /** 0..1 per stone: 0 = not yet, 1 = resting at the bottom. */
  stones?: number[];
  /** 0..1: stone 0 slides up into the neck and lodges there (beat pain). */
  lodge?: number;
  /** Opacity of the fat over Calot's triangle (1 = hidden structures, ~0.12 = window open). */
  surround?: number;
  /** 0..1: lower third lifted off the liver bed. */
  fundusLift?: number;
  revealDuct?: number;
  revealArtery?: number;
  /** Visibility of the common bile duct (always translucent). */
  cbd?: number;
  /** Thin white steady outline on the common bile duct (beat risk; never pulses). */
  cbdHighlight?: number;
  /** Clips placed per structure, 0..2 (proximal first, then distal). */
  clips?: { duct: number; artery: number };
  /** 0..1 visual-only division between the clips (no sound, no blood); per structure overrides. */
  cut?: number;
  cutDuct?: number;
  cutArtery?: number;
  detach?: number;
  exit?: number;
  /** Visibility of the exit port (dark hole with a mint rim). */
  port?: number;
  /** The single white light pulse of the episode (0..1, beat lupa). */
  pulse?: number;
  tools?: Tool[];
  /** Ghost clip near the common bile duct (beat risk) + steady alert ring. */
  ghost?: { tip: V3; o: number; ring: number } | null;
  gbOpacity?: number;
};

/** Matrices for the lift (rotation about the UP axis through the neck) and for detach/exit. */
export const gbMatrices = (fundusLift: number, detach: number, exit: number) => {
  const N = v3(NECK);
  const lift = new THREE.Matrix4()
    .makeTranslation(N.x, N.y, N.z)
    .multiply(new THREE.Matrix4().makeRotationAxis(UP, -0.4 * ease(fundusLift)))
    .multiply(new THREE.Matrix4().makeTranslation(-N.x, -N.y, -N.z));
  const c0 = v3(gbToWorld(0, 1.45)).applyMatrix4(lift);
  const d = ease(detach);
  const off = new THREE.Vector3(0.22 * d, -0.12 * d, 0.85 * d);
  const e = ease(exit);
  const start = c0.clone().add(off);
  const pos = start.clone().lerp(v3(PORT), e);
  const shrink = 1 - 0.75 * e * e;
  const sq = Math.sin(Math.PI * Math.min(1, Math.max(0, (exit - 0.5) / 0.5)));
  const S = new THREE.Matrix4().makeScale(shrink * (1 - 0.3 * sq), shrink * (1 + 0.28 * sq), shrink * (1 - 0.3 * sq));
  const move = new THREE.Matrix4().makeTranslation(pos.x, pos.y, pos.z).multiply(S).multiply(new THREE.Matrix4().makeTranslation(-c0.x, -c0.y, -c0.z));
  return { lift, move, gb: move.clone().multiply(lift) };
};
/** Where the grasper holds the fundus (front surface near the tip), after all motion. */
export const fundusGrip = (fundusLift: number, detach: number, exit: number): V3 => {
  const p = v3(gbToWorld(-0.05, 0.3, rAt(0.3) * 0.95)).applyMatrix4(gbMatrices(fundusLift, detach, exit).gb);
  return [p.x, p.y, p.z];
};

export const GallbladderWorld: React.FC<GBProps> = ({
  cam,
  cutaway = false,
  bile = 0,
  stones = [],
  lodge = 0,
  surround = 1,
  fundusLift = 0,
  revealDuct = 0,
  revealArtery = 0,
  cbd = 1,
  cbdHighlight = 0,
  clips = { duct: 0, artery: 0 },
  cut = 0,
  cutDuct,
  cutArtery,
  detach = 0,
  exit = 0,
  port = 0,
  pulse = 0,
  tools = [],
  ghost = null,
  gbOpacity = 0.9,
}) => {
  const { width, height } = useVideoConfig();
  const M = gbMatrices(fundusLift, detach, exit);
  const artEnd = v3(ART_END).applyMatrix4(M.lift);
  const artPts: V3[] = [...ART_PTS.slice(0, -1), [artEnd.x, artEnd.y, artEnd.z]];
  const ductCol = new THREE.Color(GBC.fat).lerp(new THREE.Color(GBC.duct), ease(revealDuct)).getStyle();
  const artCol = new THREE.Color(GBC.fat).lerp(new THREE.Color(GBC.artery), ease(revealArtery)).getStyle();
  const gone = exit >= 0.98;
  const k01 = (x: number) => Math.min(1, Math.max(0, x));

  // Each structure: whole until cut; then the proximal stump (+ its clip) stays and the distal stump
  // (+ its clip) travels with the gallbladder. Clip count 0..2: proximal first, then distal.
  type S = { pts: V3[]; r: number; col: string; glow: number; n: number; cutK: number; u: { prox: number; dist: number; cut: number }; distIsStart: boolean };
  const structures: S[] = [
    { pts: DUCT_PTS, r: R_DUCT, col: ductCol, glow: 0.08 * revealDuct, n: clips.duct, cutK: cutDuct ?? cut, u: CLIP_U.duct, distIsStart: true },
    { pts: artPts, r: R_ART, col: artCol, glow: 0.08 * revealArtery, n: clips.artery, cutK: cutArtery ?? cut, u: CLIP_U.artery, distIsStart: false },
  ];
  const fixedParts = structures.map((s, i) => {
    const pk = k01(s.n);
    const dk = k01(s.n - 1);
    if (s.cutK <= 0.001) {
      return (
        <group key={i}>
          <Tube pts={s.pts} r={s.r} color={s.col} emissiveIntensity={s.glow} />
          <OnCurve pts={s.pts} u={s.u.prox}>
            <Clip k={pk} r={s.r} />
          </OnCurve>
          <OnCurve pts={s.pts} u={s.u.dist}>
            <Clip k={dk} r={s.r} />
          </OnCurve>
        </group>
      );
    }
    const gap = 0.045 * ease(s.cutK);
    return (
      <group key={i}>
        {s.distIsStart ? <Tube pts={s.pts} u0={s.u.cut + gap} u1={1} r={s.r} color={s.col} emissiveIntensity={s.glow} /> : <Tube pts={s.pts} u0={0} u1={s.u.cut - gap} r={s.r} color={s.col} emissiveIntensity={s.glow} />}
        <OnCurve pts={s.pts} u={s.u.prox}>
          <Clip k={pk} r={s.r} />
        </OnCurve>
      </group>
    );
  });
  const movingParts = structures.map((s, i) => {
    if (s.cutK <= 0.001) return null;
    const gap = 0.045 * ease(s.cutK);
    return (
      <group key={i}>
        {s.distIsStart ? <Tube pts={s.pts} u0={0} u1={s.u.cut - gap} r={s.r} color={s.col} emissiveIntensity={s.glow} /> : <Tube pts={s.pts} u0={s.u.cut + gap} u1={1} r={s.r} color={s.col} emissiveIntensity={s.glow} />}
        <OnCurve pts={s.pts} u={s.u.dist}>
          <Clip k={k01(s.n - 1)} r={s.r} />
        </OnCurve>
      </group>
    );
  });

  const stonePos = (i: number): V3 => {
    const st = STONES[i];
    if (i === 0 && lodge > 0) {
      const k = ease(lodge) * (LODGE_PATH.length - 1);
      const j = Math.min(LODGE_PATH.length - 2, Math.floor(k));
      const f = k - j;
      const a = LODGE_PATH[j];
      const b = LODGE_PATH[j + 1];
      return gbToWorld(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0.0);
    }
    const rest = gbToWorld(st.s, st.y, 0.0);
    const k = stones[i] ?? 1;
    // gentle fall from above (world down), slight settle
    const drop = (1 - ease(k)) * 1.1;
    return [rest[0], rest[1] + drop, rest[2]];
  };

  const handTools = tools.map((t) =>
    t.holdFundus ? { ...t, tip: fundusGrip(fundusLift, detach, exit), from: PORT } : t,
  );

  return (
    <ThreeCanvas width={width} height={height}>
      <color attach="background" args={[GBC.bg]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[2, 5, 7]} intensity={1.45} color="#fffaf0" />
      <directionalLight position={[-5, -1, 4]} intensity={0.35} color="#bdfbe8" />

      <Liver />

      {/* common bile duct: translucent, thicker, beside the two structures */}
      {cbd > 0.01 ? (
        <group>
          {/* the translucent duct writes depth, so the white back shell only shows as a thin rim */}
          <Tube pts={CBD_PTS} r={R_CBD} color={GBC.cbd} opacity={0.4 * cbd} emissiveIntensity={0.1 + 0.25 * cbdHighlight} renderOrder={5} depthWrite />
          <Tube pts={CBD_PTS} r={R_CBD * (1.1 + 0.06 * cbdHighlight)} color="#ffffff" basic back opacity={0.25 * cbd + 0.7 * cbdHighlight} renderOrder={6} />
        </group>
      ) : null}

      {/* the two structures: whole until the cut, then the proximal stumps stay */}
      {fixedParts}

      {/* gallbladder (+ distal stumps once divided), moved by lift / detach / exit */}
      {!gone ? (
        <>
          <group matrixAutoUpdate={false} matrix={M.gb}>
            <group position={FUNDUS} rotation={[0, 0, ROT_Z]}>
              <Pear cutaway={cutaway} opacity={gbOpacity * (exit > 0.85 ? 1 - (exit - 0.85) / 0.13 : 1)} />
            </group>
          </group>
          <group matrixAutoUpdate={false} matrix={M.move}>
            {movingParts}
          </group>
        </>
      ) : null}

      {cutaway ? <Bile level={bile} /> : null}
      {cutaway ? STONES.map((s, i) => ((stones[i] ?? 0) > 0.001 || (i === 0 && lodge > 0) ? <Stone key={i} p={stonePos(i)} size={s.size} rot={s.rot} /> : null)) : null}

      <Fat o={surround} />

      {/* exit port in the abdominal wall */}
      {port > 0.01 ? (
        <group position={PORT} rotation={[-0.5, 0.25, 0]}>
          <mesh>
            <circleGeometry args={[0.26, 24]} />
            <meshBasicMaterial color={GBC.portDark} transparent opacity={port} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <ringGeometry args={[0.26, 0.33, 24]} />
            <meshBasicMaterial color={GBC.mint} transparent opacity={port * 0.9} toneMapped={false} />
          </mesh>
        </group>
      ) : null}

      {/* the single white pulse: confirmation before any clip */}
      {pulse > 0.001 && pulse < 0.999 ? (
        <>
          <Tube pts={DUCT_PTS} r={R_DUCT * (1.15 + 2.4 * pulse)} color="#ffffff" basic opacity={Math.sin(Math.PI * Math.min(1, pulse * 1.6 + 0.1)) * 0.85} renderOrder={9} />
          <Tube pts={artPts} r={R_ART * (1.15 + 2.8 * pulse)} color="#ffffff" basic opacity={Math.sin(Math.PI * Math.min(1, pulse * 1.6 + 0.1)) * 0.85} renderOrder={9} />
        </>
      ) : null}

      {handTools.map((t, i) => (
        <Instrument key={i} t={t} />
      ))}

      {ghost && ghost.o > 0.01 ? (
        <>
          <Instrument t={{ kind: "clipper", tip: ghost.tip, from: PORT_B, jaw: 0.6, o: 0.35 * ghost.o, withClip: true }} />
          {ghost.ring > 0.01 ? (
            <mesh position={[CBD_DANGER[0], CBD_DANGER[1], CBD_DANGER[2] + 0.2]} renderOrder={10}>
              <torusGeometry args={[0.32, 0.022, 8, 40]} />
              <meshBasicMaterial color={GBC.alert} transparent opacity={ghost.ring} toneMapped={false} depthWrite={false} />
            </mesh>
          ) : null}
        </>
      ) : null}
    </ThreeCanvas>
  );
};
