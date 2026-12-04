// Medical-atlas world of ep. 03: a coronary artery cut lengthwise (the front half is
// removed, so the inside is visible). Every prop is a plain number driven by the
// frame (see story.ts): plaque growth, crack, clot, flow, balloon, stent, new tissue.
// Axis of the artery = x. The cut plane is z = 0; everything kept is at z <= 0,
// except the instruments (catheter, balloon), which are drawn whole.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { CameraRig } from "../../common/three-helpers";
import type { Cam } from "../../cataract/ClinicWorld";
import { Guide } from "../../brand/Guide";

// ---------- Palette (04-decupagem.json → paleta) ----------
export const ART = {
  bg: "#0b4a50",
  wallOuter: "#cfe9e6",
  wallCut: "#bfe0dc",
  intima: "#eef9f7",
  adventitia: "#9fcbc5",
  lumen: "#7fc4c0",
  plaque: "#f2dc8a",
  plaque2: "#ead17a",
  crack: "#c9b45f",
  clot: "#8c2f39",
  balloon: "#d8fff0",
  stent: "#9fb5b1",
  catheter: "#e8f0ef",
  tissue: "#e9b9ae",
  mint: "#5fe3b5",
};

// ---------- Geometry (lumen radius = 1) ----------
export const R_IN = 1;
export const R_OUT = 1.24;
/** The tube starts at X0 (open end: the transverse cut, visible on the left) and runs off-screen right. */
export const X0 = -2.1;
const X1 = 14;
const LEN = X1 - X0;
const XC = (X0 + X1) / 2;
/** Plaque height at full growth (fraction of the lumen radius): bottom and top deposits. */
export const HB = 1.0;
export const HT = 0.55;

type Lump = { x: number; w: number; h: number; d: number };
const BOTTOM: Lump[] = [
  { x: -1.18, w: 0.6, h: 0.4, d: 0.7 },
  { x: -0.62, w: 0.7, h: 0.78, d: 0.8 },
  { x: 0.02, w: 0.82, h: 1.0, d: 0.86 },
  { x: 0.64, w: 0.66, h: 0.72, d: 0.8 },
  { x: 1.14, w: 0.56, h: 0.38, d: 0.7 },
];
const TOP: Lump[] = [
  { x: -0.42, w: 0.7, h: 0.66, d: 0.7 },
  { x: 0.24, w: 0.82, h: 1.0, d: 0.78 },
  { x: 0.86, w: 0.6, h: 0.58, d: 0.66 },
];

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const envelope = (lumps: Lump[], x: number) => Math.max(0, ...lumps.map((l) => l.h * smoothstep(l.w / 2 + 0.3, l.w / 2 - 0.05, Math.abs(x - l.x))));

/** Free space inside the lumen at x (used by the flow particles). */
export const lumenAt = (x: number, plaque: number) => ({
  low: -R_IN + HB * plaque * envelope(BOTTOM, x),
  high: R_IN - HT * plaque * envelope(TOP, x),
});

/** Centre of the narrow gap and its half-height (the balloon and stent sit here). */
export const gapAt = (plaque: number) => ({ y: ((HB - HT) * plaque) / 2, half: R_IN - ((HB + HT) * plaque) / 2 });

// ---------- Building blocks ----------
/** Rounded block (extruded rounded rectangle). Base at y = 0, front face at z = 0, back at z = -d. */
const useRoundBox = (w: number, h: number, d: number, r: number) =>
  useMemo(() => {
    const s = new THREE.Shape();
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    s.moveTo(-w / 2 + rr, 0);
    s.lineTo(w / 2 - rr, 0);
    s.quadraticCurveTo(w / 2, 0, w / 2, rr);
    s.lineTo(w / 2, h - rr);
    s.quadraticCurveTo(w / 2, h, w / 2 - rr, h);
    s.lineTo(-w / 2 + rr, h);
    s.quadraticCurveTo(-w / 2, h, -w / 2, h - rr);
    s.lineTo(-w / 2, rr);
    s.quadraticCurveTo(-w / 2, 0, -w / 2 + rr, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -d);
    return g;
  }, [w, h, d, r]);

const RoundBox: React.FC<{ w: number; h: number; d: number; r?: number; color: string; position: V3; scale?: V3; rotation?: V3; roughness?: number; glow?: number }> = ({
  w,
  h,
  d,
  r = 0.12,
  color,
  position,
  scale,
  rotation,
  roughness = 0.85,
  glow = 0,
}) => {
  const geo = useRoundBox(w, h, d, r);
  return (
    <mesh geometry={geo} position={position} scale={scale} rotation={rotation}>
      <meshStandardMaterial color={color} roughness={roughness} flatShading emissive={color} emissiveIntensity={glow} />
    </mesh>
  );
};

/** Thin bar between two points (stent struts, cracks). */
const Bar: React.FC<{ a: V3; b: V3; t: number; color: string; metal?: boolean; z?: number }> = ({ a, b, t, color, metal }) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  if (len < 1e-4) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.clone().sub(A).normalize());
  return (
    <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q}>
      <boxGeometry args={[len + t * 0.6, t, t]} />
      <meshStandardMaterial color={color} roughness={metal ? 0.4 : 0.8} metalness={metal ? 0.1 : 0} emissive={metal ? color : "#000000"} emissiveIntensity={metal ? 0.25 : 0} flatShading />
    </mesh>
  );
};

// ---------- Artery wall ----------
const AXIS_X: V3 = [0, 0, Math.PI / 2]; // cylinder +y → +x
const Wall: React.FC = () => (
  <group>
    {/* inner surface of the kept (back) half */}
    <mesh position={[XC, 0, 0]} rotation={AXIS_X}>
      <cylinderGeometry args={[R_IN, R_IN, LEN, 48, 1, true, Math.PI / 2, Math.PI]} />
      <meshStandardMaterial color={ART.lumen} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
    {/* outer surface */}
    <mesh position={[XC, 0, 0]} rotation={AXIS_X}>
      <cylinderGeometry args={[R_OUT, R_OUT, LEN, 48, 1, true, Math.PI / 2, Math.PI]} />
      <meshStandardMaterial color={ART.wallOuter} roughness={0.8} side={THREE.DoubleSide} />
    </mesh>
    {/* cut faces (z = 0), atlas layers: intima / media / adventitia */}
    {[1, -1].map((s) => (
      <group key={s}>
        <mesh position={[XC, s * (R_IN + R_OUT) * 0.5, 0.001]}>
          <planeGeometry args={[LEN, R_OUT - R_IN]} />
          <meshStandardMaterial color={ART.wallCut} roughness={0.9} />
        </mesh>
        <mesh position={[XC, s * (R_IN + 0.025), 0.003]}>
          <planeGeometry args={[LEN, 0.05]} />
          <meshStandardMaterial color={ART.intima} roughness={0.9} />
        </mesh>
        <mesh position={[XC, s * (R_OUT - 0.03), 0.003]}>
          <planeGeometry args={[LEN, 0.06]} />
          <meshStandardMaterial color={ART.adventitia} roughness={0.9} />
        </mesh>
      </group>
    ))}
    {/* open end = transverse cut: half annulus with the same layers */}
    <group position={[X0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      {(
        [
          [R_IN, R_IN + 0.05, ART.intima],
          [R_IN + 0.05, R_OUT - 0.06, ART.wallCut],
          [R_OUT - 0.06, R_OUT, ART.adventitia],
        ] as const
      ).map(([a, b, c]) => (
        <mesh key={a}>
          <ringGeometry args={[a, b, 40, 1, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color={c} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  </group>
);

// ---------- Plaque (+ crack) ----------
const PlaqueLump: React.FC<{ l: Lump; grow: number; top?: boolean; i: number }> = ({ l, grow, top, i }) => {
  const hMax = l.h * (top ? HT : HB);
  const s = Math.max(0.001, grow);
  return (
    <group position={[l.x, top ? R_IN + 0.04 : -R_IN - 0.04, 0]} scale={[1, top ? -s : s, 1]}>
      <RoundBox w={l.w} h={hMax + 0.04} d={l.d} r={0.14} color={i % 2 ? ART.plaque2 : ART.plaque} position={[0, 0, 0]} glow={0.22} />
    </group>
  );
};

/** Two thin cracks that run over the top/front of the biggest lump. */
const Crack: React.FC<{ plaque: number; p: number }> = ({ plaque, p }) => {
  if (p <= 0.01) return null;
  const top = -R_IN + HB * plaque + 0.035;
  const pts1: V3[] = [
    [-0.32, top, -0.75],
    [-0.16, top, -0.5],
    [-0.24, top, -0.28],
    [-0.05, top, -0.06],
    [-0.1, top - 0.22, 0.05],
    [0.02, top - 0.42, 0.05],
  ];
  const pts2: V3[] = [
    [0.3, top, -0.68],
    [0.16, top, -0.42],
    [0.24, top, -0.2],
    [0.12, top, 0.0],
    [0.2, top - 0.18, 0.05],
  ];
  const draw = (pts: V3[], prog: number, key: string) => {
    const n = pts.length - 1;
    const upto = prog * n;
    return pts.slice(0, -1).map((a, k) => {
      if (k >= upto) return null;
      const t = Math.min(1, upto - k);
      const b = pts[k + 1];
      const end: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      return <Bar key={`${key}${k}`} a={a} b={end} t={0.065} color={ART.crack} />;
    });
  };
  return (
    <group>
      {draw(pts1, p, "a")}
      {draw(pts2, Math.max(0, p * 1.2 - 0.2), "b")}
    </group>
  );
};

const Plaque: React.FC<{ p: number; crack: number }> = ({ p, crack }) => (
  <group>
    {BOTTOM.map((l, i) => (
      <PlaqueLump key={`b${i}`} l={l} grow={p} i={i} />
    ))}
    {TOP.map((l, i) => (
      <PlaqueLump key={`t${i}`} l={l} grow={p} top i={i + 1} />
    ))}
    <Crack plaque={p} p={crack} />
  </group>
);

// ---------- Clot ----------
const Clot: React.FC<{ plaque: number; c: number }> = ({ plaque, c }) => {
  if (c <= 0.001) return null;
  const g = gapAt(plaque);
  const h = g.half * 2 + 0.16;
  return (
    <group position={[0.08, g.y, -0.1]} scale={[c, c, c]}>
      <RoundBox w={0.86} h={h} d={1.0} r={0.2} color={ART.clot} position={[0, -h / 2, 0.22]} roughness={1} />
      <RoundBox w={0.5} h={h * 0.7} d={0.8} r={0.16} color="#7d2833" position={[-0.5, -h * 0.4, 0.1]} roughness={1} />
      <RoundBox w={0.44} h={h * 0.62} d={0.7} r={0.14} color="#7d2833" position={[0.52, -h * 0.28, 0.05]} roughness={1} />
    </group>
  );
};

// ---------- Flow particles (mint light dashes in lanes along the axis, never liquid) ----------
// Lanes follow the free lumen (they squeeze through the narrow gap), so the flow reads as
// streamlines, not confetti. Fewer dashes and slower when the flow drops.
const LANES = [0.17, 0.39, 0.61, 0.83];
const PER_LANE = 14;
const SPAN = 7.0;
const STEP = SPAN / PER_LANE;
const Flow: React.FC<{ flow: number; phase: number; plaque: number; clot: number; tissue: (x: number) => number; hideX?: [number, number] }> = ({
  flow,
  phase,
  plaque,
  clot,
  tissue,
  hideX,
}) => (
  <group>
    {LANES.flatMap((frac, li) =>
      Array.from({ length: PER_LANE }).map((_, k) => {
        // deterministic thinning: the same dashes always drop out first
        const keep = (((k * 0.618 + li * 0.37) % 1) + 1) % 1;
        if (keep > flow + 0.04) return null;
        const x = X0 + ((((k * STEP + (li % 2) * STEP * 0.5 + phase) % SPAN) + SPAN) % SPAN);
        const lm = lumenAt(x, plaque);
        const extra = tissue(x);
        const low = lm.low + 0.12 + extra;
        const high = lm.high - 0.12 - extra;
        if (high <= low) return null;
        const y = low + (high - low) * frac;
        const zMax = Math.sqrt(Math.max(0, R_IN * R_IN - y * y)) - 0.12;
        const z = -Math.min(zMax, 0.34);
        let vis = Math.min(1, (x - X0) / 0.4, (X0 + SPAN - x) / 0.6);
        if (clot > 0 && x > -0.75) vis *= 1 - clot;
        if (hideX && x > hideX[0] && x < hideX[1]) vis = 0;
        if (vis <= 0.02) return null;
        return (
          <mesh key={`${li}-${k}`} position={[x, y, z]} scale={[vis, vis, vis]}>
            <boxGeometry args={[0.17, 0.06, 0.06]} />
            <meshBasicMaterial color={ART.mint} toneMapped={false} />
          </mesh>
        );
      }),
    )}
  </group>
);

// ---------- Catheter + balloon ----------
export type BalloonState = { tip: number; inflate: number; y: number; flash: number };
const BALLOON_LEN = 2.5;
const BALLOON_R0 = 0.075;

export const balloonRadius = (inflate: number, plaque0: number) => {
  // Opens freely until it meets the plaque, then keeps going and pushes it (see story.ts).
  const max = gapAt(0.28).half - 0.01;
  void plaque0;
  return BALLOON_R0 + (max - BALLOON_R0) * inflate;
};

const Balloon: React.FC<{ b: BalloonState; plaque0: number }> = ({ b, plaque0 }) => {
  const r = balloonRadius(b.inflate, plaque0);
  const cx = b.tip - 0.3 - BALLOON_LEN / 2;
  return (
    <group>
      {/* catheter shaft from off-screen left to the tip */}
      <mesh position={[(b.tip - 10) / 2, b.y, 0]} rotation={AXIS_X}>
        <cylinderGeometry args={[0.045, 0.045, b.tip + 10, 10]} />
        <meshStandardMaterial color={ART.catheter} roughness={0.5} />
      </mesh>
      <mesh position={[b.tip, b.y, 0]}>
        <boxGeometry args={[0.12, 0.1, 0.1]} />
        <meshBasicMaterial color={ART.mint} toneMapped={false} />
      </mesh>
      {/* balloon: translucent body; mint rims at both ends and along the silhouette */}
      <group position={[cx, b.y, 0]} rotation={AXIS_X}>
        <mesh renderOrder={2}>
          <capsuleGeometry args={[r, BALLOON_LEN, 6, 24]} />
          <meshStandardMaterial
            color={ART.balloon}
            transparent
            opacity={0.42}
            emissive={b.flash > 0 ? "#ffffff" : ART.mint}
            emissiveIntensity={0.12 + b.flash * 0.9}
            depthWrite={false}
            roughness={0.3}
          />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={`ring${s}`} position={[0, (s * BALLOON_LEN) / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.022, 6, 32]} />
            <meshBasicMaterial color={ART.mint} toneMapped={false} />
          </mesh>
        ))}
        {[0, Math.PI].map((a) => (
          <mesh key={`edge${a}`} position={[Math.cos(a) * r, 0, 0]}>
            <boxGeometry args={[0.035, BALLOON_LEN, 0.035]} />
            <meshBasicMaterial color={ART.mint} toneMapped={false} />
          </mesh>
        ))}
        {/* two marker bands */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, (s * BALLOON_LEN) / 2.6, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 10]} />
            <meshStandardMaterial color="#5f7d7a" />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Single white light pulse around the balloon (the decisive change). */
const Pulse: React.FC<{ p: number; y: number; x: number }> = ({ p, y, x }) => {
  if (p <= 0 || p >= 1) return null;
  const s = 1 + p * 0.45;
  return (
    <group position={[x, y, 0]} rotation={AXIS_X} scale={[s, 1 + p * 0.12, s]}>
      <mesh>
        <capsuleGeometry args={[0.78, BALLOON_LEN, 6, 24]} />
        <meshBasicMaterial color="#ffffff" side={THREE.BackSide} transparent opacity={(1 - p) * 0.9} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---------- Stent (mesh of thin blocks) + new tissue ----------
export const STENT = { x0: -1.45, x1: 1.45, rings: 7, zig: 10 };
const Stent: React.FC<{ y: number; r: number; expand: number; opacity: number }> = ({ y, r, expand, opacity }) => {
  if (opacity <= 0.01) return null;
  const bars: React.ReactNode[] = [];
  const { x0, x1, rings, zig } = STENT;
  const dx = (x1 - x0) / (rings - 1);
  const amp = dx * 0.3;
  // back half: angle θ ∈ [π, 2π] → (y, z) = r (cos θ, sin θ); a little over so the edges show
  const pt = (x: number, th: number): V3 => [x, r * Math.cos(th), r * Math.sin(th)];
  const th = (k: number) => Math.PI - 0.08 + ((Math.PI + 0.16) * k) / zig;
  for (let j = 0; j < rings; j++) {
    const xc = x0 + j * dx;
    for (let k = 0; k < zig; k++) {
      const a = pt(xc + (k % 2 ? amp : -amp), th(k));
      const b = pt(xc + (k % 2 ? -amp : amp), th(k + 1));
      bars.push(<Bar key={`r${j}-${k}`} a={a} b={b} t={0.04} color={ART.stent} metal />);
    }
    if (j < rings - 1) {
      for (let k = 1; k < zig; k += 2) {
        bars.push(<Bar key={`c${j}-${k}`} a={pt(xc + amp, th(k))} b={pt(xc + dx - amp, th(k))} t={0.03} color={ART.stent} metal />);
      }
    }
  }
  return (
    <group position={[0, y, 0]} scale={[1, expand, expand]}>
      <group>{bars}</group>
      {opacity < 0.99 ? (
        // fade-in veil: a mint shimmer while the mesh appears
        <mesh rotation={AXIS_X}>
          <cylinderGeometry args={[r, r, x1 - x0 + 0.2, 32, 1, true, Math.PI / 2, Math.PI]} />
          <meshBasicMaterial color={ART.mint} transparent opacity={(1 - opacity) * 0.6} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/**
 * Restenosis: a thin, UNIFORM layer of new tissue lining the inside of the mesh (pink-light,
 * not the plaque yellow). Read on the cut plane: two even pink strips that grow inwards and
 * shrink the gap, with a white edge line on the new lumen boundary; the back lining is very
 * faint so the stent struts stay readable.
 */
export const TISSUE_MAX = 0.17;
const Tissue: React.FC<{ y: number; r: number; g: number }> = ({ y, r, g }) => {
  const t = TISSUE_MAX * g;
  const len = STENT.x1 - STENT.x0 + 0.06;
  if (g <= 0.005) return null;
  return (
    <group position={[(STENT.x0 + STENT.x1) / 2, y, 0]}>
      {/* back lining (half tube of thickness t), faint */}
      <mesh rotation={AXIS_X} renderOrder={3}>
        <cylinderGeometry args={[r - t, r - t, len, 40, 1, true, Math.PI / 2, Math.PI]} />
        <meshBasicMaterial color={ART.tissue} transparent opacity={0.16 * Math.min(1, g * 2)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          {/* cut faces at z = 0: even strips, rounded ends */}
          <mesh position={[0, s * (r - t / 2), 0.006]}>
            <boxGeometry args={[len, t, 0.01]} />
            <meshStandardMaterial color={ART.tissue} roughness={0.9} emissive={ART.tissue} emissiveIntensity={0.35} />
          </mesh>
          {/* small white chevrons pointing inwards: "the gap closes" */}
          {g > 0.35
            ? [-0.75, 0.75].map((x) => {
                const k = Math.min(1, (g - 0.35) / 0.25);
                const yA = s * (r - t - 0.05 - 0.16 * k);
                const yB = s * (r - t - 0.05);
                return (
                  <group key={x}>
                    <Bar a={[x - 0.13 * k, yB, 0.03]} b={[x, yA, 0.03]} t={0.04} color="#ffffff" />
                    <Bar a={[x + 0.13 * k, yB, 0.03]} b={[x, yA, 0.03]} t={0.04} color="#ffffff" />
                  </group>
                );
              })
            : null}
          {/* new lumen edge */}
          <mesh position={[0, s * (r - t), 0.012]}>
            <boxGeometry args={[len, 0.02, 0.01]} />
            <meshBasicMaterial color="#fff4f0" toneMapped={false} transparent opacity={Math.min(1, g * 3) * 0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- Scene ----------
export type ArteryProps = {
  cam: Cam;
  plaque: number;
  crack?: number;
  clot?: number;
  flow: number;
  /** Accumulated flow distance (integral of flow over frames), so particles never jump. */
  flowPhase: number;
  balloon?: BalloonState | null;
  pulse?: number;
  stent?: { expand: number; opacity: number } | null;
  tissue?: number;
  /** The guide character in front of the artery (beat lupa). */
  lupa?: { position: V3; rotationY: number; scale: number; frame: number } | null;
};

/** Stent sits in the gap left after the balloon (plaque compressed to 0.28). */
export const STENT_FIT = { y: gapAt(0.28).y, r: gapAt(0.28).half - 0.02 };

export const ArteryWorld: React.FC<ArteryProps> = ({ cam, plaque, crack = 0, clot = 0, flow, flowPhase, balloon, pulse = 0, stent, tissue = 0, lupa }) => {
  const { width, height } = useVideoConfig();
  const tissueAt = (x: number) => (tissue > 0 && x > STENT.x0 - 0.1 && x < STENT.x1 + 0.1 ? TISSUE_MAX * tissue : 0);
  const bx = balloon ? balloon.tip - 0.3 - BALLOON_LEN / 2 : 0;
  const br = balloon ? balloonRadius(balloon.inflate, plaque) : 0;
  const hide: [number, number] | undefined = balloon && br > 0.25 ? [bx - BALLOON_LEN / 2 - br, bx + BALLOON_LEN / 2 + br] : undefined;
  return (
    <ThreeCanvas width={width} height={height}>
      <color attach="background" args={[ART.bg]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 5, 6]} intensity={1.5} color="#fffaf0" />
      <directionalLight position={[-4, -1, 4]} intensity={0.35} color="#bdfbe8" />

      <Wall />
      <Plaque p={plaque} crack={crack} />
      <Clot plaque={plaque} c={clot} />
      {stent ? <Stent y={STENT_FIT.y} r={STENT_FIT.r} expand={stent.expand} opacity={stent.opacity} /> : null}
      {stent ? <Tissue y={STENT_FIT.y} r={STENT_FIT.r - 0.02} g={tissue} /> : null}
      <Flow flow={flow} phase={flowPhase} plaque={plaque} clot={clot} tissue={tissueAt} hideX={hide} />
      {balloon ? <Balloon b={balloon} plaque0={plaque} /> : null}
      {balloon ? <Pulse p={pulse} y={balloon.y} x={bx} /> : null}
      {lupa ? (
        <group position={lupa.position} rotation={[0, lupa.rotationY, 0]} scale={[-lupa.scale, lupa.scale, lupa.scale]}>
          <Guide outfit="jaleco" frame={lupa.frame} />
        </group>
      ) : null}
    </ThreeCanvas>
  );
};

/** Screen-space anchor of the Lupa's magnifier glass (for the lens wipe). */
export const magnifierWorld = (l: { position: V3; rotationY: number; scale: number }): V3 => {
  const v = new THREE.Vector3(0.72, 2.2 + 0.04 * 1.55, -0.12 + 0.015)
    .multiply(new THREE.Vector3(-l.scale, l.scale, l.scale))
    .applyEuler(new THREE.Euler(0, l.rotationY, 0))
    .add(new THREE.Vector3(...l.position));
  return [v.x, v.y, v.z];
};
