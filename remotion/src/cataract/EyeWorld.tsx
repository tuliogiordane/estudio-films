// Medical-atlas world: the eye in cross-section, where the operation is shown.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { Easing, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { keyNum, keyV3, tween, type V3 } from "../common/anim";
import { CameraRig, Polyline, Segment } from "../common/three-helpers";
import { GLOVE } from "./BlockKit";
import { type Timeline } from "./timeline";
import { useTL } from "./tl";

// ---------- Palette ----------
const BG = "#0b4a50";
const SCLERA = "#f2eee4";
const RETINA = "#d8735c";
const CHOROID = "#9c3f37";
const CORNEA = "#bfe8ff";
const IRIS = "#6e4626";
const CILIARY = "#8a3b3b";
const LENS_CLOUDY = "#d6caa2";
const MINT = "#5fe3b5";
const LIGHT = "#fff3c4";
const STEEL = "#b9c3c9";
const GEL = "#8fd8ff";

// ---------- Eye geometry (eyeball radius = 1.2) ----------
export const EYE = {
  R: 1.2,
  corneaC: -0.675,
  corneaR: 0.75,
  irisX: -0.8,
  lensX: -0.47,
  lensRx: 0.2,
  lensRy: 0.48,
  fovea: [1.08, 0, 0.03] as V3,
  entry: [-0.99, 0.66] as const, // incision at the top edge of the cornea (limbus)
};

const AXIS: V3 = [0, 0, Math.PI / 2]; // +y primitive axis → eye axis (-x is the front)
const HALF_PHI_START = Math.PI; // keep the half behind the cut plane (z <= 0)
const HALF_LATHE_START = Math.PI / 2;

const CLOSE = { position: [-1.1, 0.05, 1.4] as V3, target: [-1.1, 0.02, 0] as V3, fov: 46 };
const STD_H = { position: [0.55, 0.42, 4.7] as V3, target: [0.05, 0.16, 0] as V3, fov: 40 };
// Vertical (9:16): pulled back so the whole eye fits the narrow frame, eye in the upper half.
const STD_V = { position: [0.45, 0.1, 7.8] as V3, target: [-0.2, -0.5, 0] as V3, fov: 40 };

/** Camera for all eye shots (steady during the operation). Exported for labels. */
export const eyeCamera = (frame: number, T: Timeline, vertical = false) => {
  const STD = vertical ? STD_V : STD_H;
  const keys = (pick: (c: typeof STD_H) => V3): [number, V3][] => [
    [T.settle1[0], pick(CLOSE)],
    [T.settle1[1], pick(STD)],
    [T.settle2[0] - 1, pick(STD)],
    [T.settle2[0], pick(CLOSE)],
    [T.settle2[1], pick(STD)],
  ];
  if (frame < T.settle2[0] && frame > T.settle1[1]) return STD;
  return {
    position: keyV3(frame, keys((c) => c.position)),
    target: keyV3(frame, keys((c) => c.target)),
    fov: keyNum(frame, [
      [T.settle1[0], CLOSE.fov],
      [T.settle1[1], STD.fov],
      [T.settle2[0] - 1, STD.fov],
      [T.settle2[0], CLOSE.fov],
      [T.settle2[1], STD.fov],
    ]),
  };
};

const flat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => (
  <meshStandardMaterial color={color} roughness={0.7} flatShading side={THREE.DoubleSide} {...extra} />
);

// ---------- Static anatomy ----------
const Anatomy: React.FC<{ sag: number }> = ({ sag }) => {
  const { R } = EYE;
  const irisProfile = useMemo(
    () => [
      new THREE.Vector2(0.24, -0.025),
      new THREE.Vector2(0.68, -0.025),
      new THREE.Vector2(0.68, 0.025),
      new THREE.Vector2(0.24, 0.025),
      new THREE.Vector2(0.24, -0.025),
    ],
    [],
  );
  return (
    <group>
      <mesh rotation={AXIS}>
        <sphereGeometry args={[R, 40, 28, HALF_PHI_START, Math.PI, 0.6, Math.PI - 0.6]} />
        {flat(SCLERA)}
      </mesh>
      <mesh rotation={AXIS}>
        <sphereGeometry args={[R - 0.1, 40, 28, HALF_PHI_START, Math.PI, 1.05, Math.PI - 1.05]} />
        {flat(RETINA, { roughness: 0.9 })}
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <ringGeometry args={[R - 0.07, R, 96, 1, -Math.PI + 0.6, Math.PI * 2 - 1.2]} />
        {flat(SCLERA)}
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <ringGeometry args={[R - 0.105, R - 0.07, 96, 1, -(Math.PI - 1.05), 2 * (Math.PI - 1.05)]} />
        {flat(CHOROID)}
      </mesh>
      <mesh position={[1.4, -0.16, 0]} rotation={[0, 0, Math.PI / 2 + 0.25]}>
        <cylinderGeometry args={[0.16, 0.18, 0.62, 16, 1, false, HALF_LATHE_START, Math.PI]} />
        {flat("#ead9ad")}
      </mesh>
      <mesh position={[1.4, -0.16, 0.002]} rotation={[0, 0, 0.25]}>
        <planeGeometry args={[0.62, 0.32]} />
        {flat("#e3cf9c")}
      </mesh>
      <group position={[-0.99, 0, 0]} scale={[1 - 0.55 * sag, 1, 1]}>
        <group position={[0.99, 0, 0]}>
          <mesh position={[EYE.corneaC, 0, 0]} rotation={AXIS}>
            <sphereGeometry args={[EYE.corneaR, 32, 12, HALF_PHI_START, Math.PI, 0, 1.14]} />
            <meshStandardMaterial color={CORNEA} transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[EYE.corneaC, 0, 0.004]}>
            <ringGeometry args={[EYE.corneaR - 0.05, EYE.corneaR, 40, 1, Math.PI - 1.14, 2.28]} />
            <meshStandardMaterial color={CORNEA} transparent opacity={0.85} />
          </mesh>
        </group>
      </group>
      <mesh position={[EYE.irisX, 0, 0]} rotation={AXIS}>
        <latheGeometry args={[irisProfile, 32, HALF_LATHE_START, Math.PI]} />
        {flat(IRIS)}
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[EYE.irisX, 0.46 * s, 0.004]}>
            <planeGeometry args={[0.05, 0.44]} />
            {flat("#5a361b")}
          </mesh>
          <mesh position={[-0.7, 0.66 * s, 0.003]}>
            <planeGeometry args={[0.14, 0.13]} />
            {flat(CILIARY)}
          </mesh>
          <Segment a={[-0.69, 0.6 * s, 0.006]} b={[EYE.lensX, 0.47 * s, 0.006]} radius={0.004} color="#efe2c6" opacity={0.9} />
          <Segment a={[-0.7, 0.62 * s, 0.006]} b={[EYE.lensX - 0.05, 0.46 * s, 0.006]} radius={0.004} color="#efe2c6" opacity={0.9} />
        </group>
      ))}
    </group>
  );
};

/** Half-lathed ellipsoid (natural lens / artificial lens) with a flat cut face. */
const LensBody: React.FC<{
  rx: number;
  ry: number;
  position: V3;
  scale?: number;
  scaleY?: number;
  color: string;
  opacity: number;
  emissive?: number;
}> = ({ rx, ry, position, scale = 1, scaleY = 1, color, opacity, emissive = 0 }) => {
  const profile = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = -Math.PI / 2 + (Math.PI * i) / 16;
      pts.push(new THREE.Vector2(Math.max(0.0001, ry * Math.cos(t)), rx * Math.sin(t)));
    }
    return pts;
  }, [rx, ry]);
  const face = useMemo(() => {
    const s = new THREE.Shape();
    s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
    return s;
  }, [rx, ry]);
  if (scale <= 0.001) return null;
  const transparent = opacity < 1;
  return (
    <group position={position} scale={[scale, scale * scaleY, scale]}>
      <mesh rotation={AXIS}>
        <latheGeometry args={[profile, 28, HALF_LATHE_START, Math.PI]} />
        <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} flatShading side={THREE.DoubleSide} depthWrite={!transparent} />
      </mesh>
      <mesh position={[0, 0, 0.006]}>
        <shapeGeometry args={[face, 40]} />
        <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} emissive={color} emissiveIntensity={emissive} />
      </mesh>
    </group>
  );
};

/** Capsule outline with the front opening (capsulorhexis). */
const Capsule: React.FC<{ gap: number; glow: number }> = ({ gap, glow }) => {
  const rx = EYE.lensRx + 0.018;
  const ry = EYE.lensRy + 0.018;
  const g = Math.round(gap * 100) / 100;
  const geom = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const a0 = -Math.PI + g;
    const a1 = Math.PI - g;
    const n = 72;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push(new THREE.Vector3(EYE.lensX + rx * Math.cos(a), ry * Math.sin(a), 0.012));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.011, 6, false);
  }, [g, rx, ry]);
  const color = new THREE.Color("#efe7cf").lerp(new THREE.Color(MINT), glow);
  return (
    <mesh geometry={geom}>
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
};

/** Protective gel filling the front chamber (between cornea and iris/lens). */
const GelChamber: React.FC<{ opacity: number }> = ({ opacity }) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const r = EYE.corneaR - 0.06;
    const c = EYE.corneaC;
    const a = 1.08;
    s.moveTo(c + r * Math.cos(Math.PI - a), r * Math.sin(Math.PI - a));
    s.absarc(c, 0, r, Math.PI - a, Math.PI + a, false);
    s.lineTo(-0.84, -0.6);
    s.lineTo(-0.84, -0.24);
    s.quadraticCurveTo(-0.72, 0, -0.84, 0.24);
    s.lineTo(-0.84, 0.6);
    s.closePath();
    return s;
  }, []);
  if (opacity <= 0.001) return null;
  return (
    <mesh position={[0, 0, 0.007]}>
      <shapeGeometry args={[shape, 32]} />
      <meshBasicMaterial color={GEL} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// ---------- Instruments (all enter through the incision) ----------
const ENTRY = new THREE.Vector3(EYE.entry[0], EYE.entry[1], 0.03);
const LENS_C = new THREE.Vector3(EYE.lensX, 0.04, 0.03);
const DIR = LENS_C.clone().sub(ENTRY).normalize();
const PERP = new THREE.Vector3(-DIR.y, DIR.x, 0);
const BACK_Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR.clone().negate());

const alongPath = (s: number, side = 0): V3 => {
  const p = ENTRY.clone().add(DIR.clone().multiplyScalar(s)).add(PERP.clone().multiplyScalar(side));
  return [p.x, p.y, p.z];
};

const HandGlove: React.FC<{ y: number }> = ({ y }) => (
  <group position={[0, y, 0]}>
    <mesh>
      <boxGeometry args={[0.42, 0.3, 0.3]} />
      <meshStandardMaterial color={GLOVE} flatShading roughness={0.6} />
    </mesh>
    {[-0.13, -0.04, 0.05].map((x) => (
      <mesh key={x} position={[x, -0.2, 0.08]}>
        <boxGeometry args={[0.08, 0.2, 0.09]} />
        <meshStandardMaterial color={GLOVE} flatShading roughness={0.6} />
      </mesh>
    ))}
  </group>
);

const Instrument: React.FC<{ s: number; side?: number; children: React.ReactNode }> = ({ s, side = 0, children }) => (
  <group position={alongPath(s, side)} quaternion={BACK_Q}>
    {children}
  </group>
);

const Keratome: React.FC<{ s: number }> = ({ s }) => (
  <Instrument s={s}>
    <mesh position={[0, 0.11, 0]}>
      <cylinderGeometry args={[0.075, 0.0, 0.22, 4]} />
      <meshStandardMaterial color="#e9eef0" metalness={0.7} roughness={0.2} flatShading />
    </mesh>
    <mesh position={[0, 0.75, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 1.1, 10]} />
      <meshStandardMaterial color={STEEL} metalness={0.5} roughness={0.35} />
    </mesh>
    <HandGlove y={1.35} />
  </Instrument>
);

const Needle: React.FC<{ s: number; side?: number; bent?: boolean; color?: string }> = ({ s, side = 0, bent, color = "#e6ecef" }) => (
  <Instrument s={s} side={side}>
    <mesh position={[0, 0.7, 0]}>
      <cylinderGeometry args={[0.014, 0.014, 1.4, 8]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.25} />
    </mesh>
    {bent ? (
      <mesh position={[0.025, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.01, 0.01, 0.06, 6]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.25} />
      </mesh>
    ) : null}
    <HandGlove y={1.5} />
  </Instrument>
);

const PhacoProbe: React.FC<{ s: number; side: number; jitter: number }> = ({ s, side, jitter }) => (
  <Instrument s={s} side={side}>
    <group position={[jitter, 0, 0]}>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.017, 0.017, 0.34, 10]} />
        <meshStandardMaterial color="#e6ecef" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.032, 0.03, 0.16, 12]} />
        <meshStandardMaterial color="#cfe1e6" roughness={0.5} />
      </mesh>
    </group>
    <mesh position={[0, 1.1, 0]}>
      <cylinderGeometry args={[0.075, 0.06, 1.5, 14]} />
      <meshStandardMaterial color={STEEL} metalness={0.5} roughness={0.35} flatShading />
    </mesh>
    <HandGlove y={1.55} />
  </Instrument>
);

const Injector: React.FC<{ s: number }> = ({ s }) => (
  <Instrument s={s}>
    <mesh position={[0, 0.12, 0]}>
      <cylinderGeometry args={[0.04, 0.025, 0.24, 12]} />
      <meshStandardMaterial color="#a9c9e8" transparent opacity={0.85} />
    </mesh>
    <mesh position={[0, 0.95, 0]}>
      <cylinderGeometry args={[0.07, 0.06, 1.45, 14]} />
      <meshStandardMaterial color="#d7e6f2" roughness={0.4} flatShading />
    </mesh>
    <HandGlove y={1.5} />
  </Instrument>
);

const IOL: React.FC<{ position: V3; unfold: number; glow: number }> = ({ position, unfold, glow }) => {
  const haptic = (sign: number) =>
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.33 * sign, 0.014),
        new THREE.Vector3(0.035, 0.4 * sign, 0.014),
        new THREE.Vector3(0.0, 0.455 * sign, 0.014),
        new THREE.Vector3(-0.05, 0.49 * sign, 0.014),
      ]),
      24,
      0.009,
      6,
      false,
    );
  const hTop = useMemo(() => haptic(1), []);
  const hBottom = useMemo(() => haptic(-1), []);
  const sy = 0.22 + 0.78 * unfold;
  const hapticColor = new THREE.Color("#9cc9ff").lerp(new THREE.Color(MINT), glow);
  return (
    <group position={position}>
      <LensBody rx={0.075} ry={0.36} position={[0, 0, 0.004]} scaleY={sy} color="#dff4ff" opacity={0.8} emissive={0.15 + glow * 0.6} />
      <group scale={[1, Math.max(0.001, unfold), 1]}>
        <mesh geometry={hTop}>
          <meshBasicMaterial color={hapticColor} toneMapped={false} />
        </mesh>
        <mesh geometry={hBottom}>
          <meshBasicMaterial color={hapticColor} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- Light rays ----------
const RAY_Y = [0.3, 0.0, -0.3];
const corneaFrontX = (y: number) => EYE.corneaC - Math.sqrt(EYE.corneaR ** 2 - y ** 2);

const CloudyRays: React.FC<{ progress: number; fade: number }> = ({ progress, fade }) => (
  <group>
    {RAY_Y.map((y, i) => {
      const lensHit: V3 = [EYE.lensX - 0.12, y * 0.78, 0.03];
      const main: V3[] = [
        [-4.2, y, 0.03],
        [corneaFrontX(y), y, 0.03],
        [EYE.lensX - 0.2, y * 0.84, 0.03],
        lensHit,
      ];
      const scatterP = Math.max(0, (progress - 0.55) / 0.45);
      return (
        <group key={i}>
          <Polyline points={main} progress={Math.min(1, progress / 0.55)} radius={0.013} color={LIGHT} opacity={fade} />
          {Array.from({ length: 6 }).map((_, k) => {
            const ang = random(`sc-${i}-${k}`) * Math.PI * 2;
            const len = 0.25 + random(`sl-${i}-${k}`) * 0.4;
            const end: V3 = [lensHit[0] + Math.cos(ang) * len * scatterP, lensHit[1] + Math.sin(ang) * len * scatterP, 0.03];
            return <Segment key={k} a={lensHit} b={end} radius={0.008} color={LIGHT} opacity={fade * 0.6 * (1 - scatterP * 0.4)} />;
          })}
          <Polyline points={[lensHit, [1.02, y * 1.9 + (i - 1) * 0.1, 0.03]]} progress={scatterP} radius={0.006} color={LIGHT} opacity={fade * 0.35} />
        </group>
      );
    })}
    {progress > 0.9 ? (
      <mesh position={[1.02, 0, 0.02]}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color={LIGHT} transparent opacity={0.12 * fade} toneMapped={false} />
      </mesh>
    ) : null}
  </group>
);

const ClearRays: React.FC<{ progress: number; fade: number }> = ({ progress, fade }) => (
  <group>
    {RAY_Y.map((y, i) => (
      <Polyline
        key={i}
        points={[
          [-4.2, y, 0.03],
          [corneaFrontX(y), y, 0.03],
          [EYE.lensX - 0.1, y * 0.82, 0.03],
          [EYE.lensX + 0.06, y * 0.72, 0.03],
          EYE.fovea,
        ]}
        progress={progress}
        radius={0.013}
        color={LIGHT}
        opacity={fade}
      />
    ))}
    {progress > 0.97 ? (
      <mesh position={EYE.fovea}>
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={fade} />
      </mesh>
    ) : null}
  </group>
);

// ---------- Scene ----------
const inRange = (f: number, r: readonly [number, number]) => f >= r[0] && f <= r[1];

export const EyeWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const T = useTL();
  const { width, height } = useVideoConfig();
  const cam = eyeCamera(frame, T, height > width);

  // Incision (keratome) and its sealing at the end
  const keratomeS = keyNum(frame, [
    [T.keratomeIn[0], -2.4],
    [T.keratomeIn[1], 0.16],
    [T.keratomeOut[0], 0.16],
    [T.keratomeOut[1], -2.4],
  ]);
  const slitOpen = tween(frame, T.keratomeIn[1] - 8, T.keratomeIn[1], 0, 1) * tween(frame, T.seal[0], T.seal[1], 1, 0);

  // Protective gel
  const gel = tween(frame, T.gelIn[0], T.gelIn[1], 0, 0.32) * tween(frame, T.gelOut[0], T.gelOut[1], 1, 0);

  // Capsulorhexis
  const gap = tween(frame, T.rhexis[0], T.rhexis[1], 0, 0.5);
  const cystS = keyNum(frame, [
    [T.cystotomeIn[0], -2.4],
    [T.cystotomeIn[1], 0.6],
    [T.cystotomeOut[0], 0.6],
    [T.cystotomeOut[1], -2.4],
  ]);
  const cystSide = inRange(frame, T.rhexis) ? Math.sin(((frame - T.rhexis[0]) / (T.rhexis[1] - T.rhexis[0])) * Math.PI * 2) * 0.12 : 0;

  // Hydrodissection
  const cannulaS = keyNum(frame, [
    [T.cannulaIn[0], -2.4],
    [T.cannulaIn[1], 0.55],
    [T.cannulaOut[0], 0.55],
    [T.cannulaOut[1], -2.4],
  ]);
  const fluidP = tween(frame, T.fluid[0], T.fluid[1], 0, 1, Easing.out(Easing.cubic));

  // Phacoemulsification
  const nucleus = tween(frame, T.emulsify[0] + 10, T.emulsify[1] - 20, 1, 0, Easing.inOut(Easing.quad));
  const probeS = keyNum(frame, [
    [T.probeIn[0], -2.6],
    [T.probeIn[1], 0.78],
    [T.probeOut[0], 0.78],
    [T.probeOut[1], -2.6],
  ]);
  const sweep = inRange(frame, T.emulsify) ? Math.sin(frame * 0.09) * 0.1 : 0;
  const jitter = inRange(frame, T.emulsify) ? Math.sin(frame * 2.7) * 0.006 : 0;
  const tip = new THREE.Vector3(...alongPath(probeS, sweep));
  const fragmentCount = 60;
  const fragments = Array.from({ length: fragmentCount }).map((_, i) => {
    const start = T.emulsify[0] + 8 + i * ((T.emulsify[1] - T.emulsify[0] - 40) / fragmentCount);
    const p = tween(frame, start, start + 14, 0, 1, Easing.in(Easing.quad));
    if (p <= 0 || p >= 1) return null;
    const a = random(`fa-${i}`) * Math.PI * 2;
    const r = Math.sqrt(random(`fr-${i}`));
    const from = new THREE.Vector3(EYE.lensX + Math.cos(a) * r * 0.14, Math.sin(a) * r * 0.4, 0.03);
    const pos = from.lerp(tip, p);
    const sz = 0.05 * (1 - p * 0.8);
    return (
      <mesh key={i} position={pos} rotation={[a, a * 2, a * 3]}>
        <boxGeometry args={[sz, sz, sz]} />
        <meshStandardMaterial color={LENS_CLOUDY} flatShading />
      </mesh>
    );
  });
  const capsuleGlow = Math.max(0, ...T.capsuleGlow.map(([a, b]) => tween(frame, a, a + 15, 0, 1) * tween(frame, b - 15, b, 1, 0)));
  // Front chamber briefly sags when fluid escapes (before the gel)
  const sag = tween(frame, T.sag[0], T.sag[0] + 20, 0, 1) * tween(frame, T.sag[1] - 15, T.sag[1], 1, 0);

  // Injector + artificial lens
  const injS = keyNum(frame, [
    [T.injectorIn[0], -2.6],
    [T.injectorIn[1], 0.15],
    [T.injectorOut[0], 0.15],
    [T.injectorOut[1], -2.6],
  ]);
  const iolStart = new THREE.Vector3(...alongPath(0.15));
  const iolEnd = new THREE.Vector3(EYE.lensX, 0, 0.0);
  const iolPos = iolStart.clone().lerp(iolEnd, tween(frame, T.iolTravel[0], T.iolTravel[1], 0, 1));
  const unfold = tween(frame, T.iolUnfold[0], T.iolUnfold[1], 0, 1, Easing.out(Easing.back(1.6)));
  const iolGlow = tween(frame, T.pulse[0], T.pulse[0] + 6, 0, 1) * tween(frame, T.pulse[1], T.pulse[1] + 60, 1, 0);
  const pulseP = tween(frame, T.pulse[0], T.pulse[1], 0, 1, Easing.out(Easing.cubic));

  // Light
  const cloudyP = tween(frame, T.raysCloudy[0], T.raysCloudy[1], 0, 1, Easing.linear);
  const cloudyFade = tween(frame, T.atlas1[1] - 40, T.atlas1[1] - 20, 1, 0);
  const clearP = tween(frame, T.raysClear[0], T.raysClear[1], 0, 1, Easing.linear);
  const clearFade = tween(frame, T.atlas2[1] - 30, T.atlas2[1], 1, 0);
  const lensGlow = cloudyP > 0.5 && frame < T.atlas1[1] ? 0.25 : 0.05;

  return (
    <ThreeCanvas width={width} height={height}>
      <color attach="background" args={[BG]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[2, 4, 6]} intensity={1.5} color="#fffaf0" />
      <directionalLight position={[-3, -1, 3]} intensity={0.35} color="#bdfbe8" />

      <Anatomy sag={sag} />
      <GelChamber opacity={gel} />
      {slitOpen > 0.01 ? (
        <Segment a={[-1.03, 0.68, 0.012]} b={[-1.03 + 0.09 * slitOpen, 0.68 - 0.07 * slitOpen, 0.012]} radius={0.014} color="#244a52" />
      ) : null}

      <LensBody
        rx={EYE.lensRx}
        ry={EYE.lensRy}
        position={[EYE.lensX, 0, 0]}
        scale={frame < T.emulsify[0] ? 1 : nucleus}
        color={LENS_CLOUDY}
        opacity={1}
        emissive={lensGlow}
      />
      <Capsule gap={gap} glow={capsuleGlow} />
      {fluidP > 0 && fluidP < 1 ? (
        <mesh position={[EYE.lensX, 0, 0.02]} scale={[0.95 + fluidP * 0.12, 0.95 + fluidP * 0.06, 1]}>
          <ringGeometry args={[0.44, 0.49, 48]} />
          <meshBasicMaterial color={GEL} transparent opacity={(1 - fluidP) * 0.8} toneMapped={false} />
        </mesh>
      ) : null}
      {fragments}

      {inRange(frame, [T.keratomeIn[0], T.keratomeOut[1]]) ? <Keratome s={keratomeS} /> : null}
      {inRange(frame, [T.cystotomeIn[0], T.cystotomeOut[1]]) ? <Needle s={cystS} side={cystSide} bent /> : null}
      {inRange(frame, [T.cannulaIn[0], T.cannulaOut[1]]) ? <Needle s={cannulaS} color="#cfd8dc" /> : null}
      {inRange(frame, [T.probeIn[0], T.probeOut[1]]) ? <PhacoProbe s={probeS} side={sweep} jitter={jitter} /> : null}
      {inRange(frame, [T.injectorIn[0], T.injectorOut[1]]) ? <Injector s={injS} /> : null}
      {frame >= T.iolTravel[0] ? <IOL position={[iolPos.x, iolPos.y, iolPos.z]} unfold={unfold} glow={iolGlow} /> : null}
      {pulseP > 0 && pulseP < 1 ? (
        <mesh position={[EYE.lensX, 0, 0.05]}>
          <ringGeometry args={[0.2 + pulseP * 0.9, 0.24 + pulseP * 0.95, 48]} />
          <meshBasicMaterial color={MINT} transparent opacity={(1 - pulseP) * 0.9} toneMapped={false} />
        </mesh>
      ) : null}

      {cloudyP > 0 && cloudyFade > 0 ? <CloudyRays progress={cloudyP} fade={cloudyFade} /> : null}
      {clearP > 0 ? <ClearRays progress={clearP} fade={clearFade} /> : null}
    </ThreeCanvas>
  );
};
