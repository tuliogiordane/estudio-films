// Ep. 02 v2 (elenco 3D): Nico as the cataract patient — the Blender Nico (Cast3D "nico_v2", corpo remodelado) in a light-blue
// patient gown, with code-made accessories (glasses, eye shield, mint ring on the operated eye).
// Everything here is in the GLB's MODEL space (metres): x = Nico's LEFT, y = up, z = his FRONT.
// The head/neck/spine are never posed, so the accessories can sit at fixed model-space points.
// The caller turns him: standing → <group rotation={[0, Math.PI, 0]}>, lying face-up → rotation [-π/2, 0, 0].
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, EXPRESSIONS, type ExpressionName, type Morphs } from "../../brand/expressions";

export const SKIN = "#e2ad83";
export const GOWN = "#a9cfe3";
export const GOWN_TRIM = "#7fb0cc";
export const TEAL = "#0b4a50";
export const MINT = "#5fe3b5";

/** Measured on the GLB (Vesicula3D-Lab probe), model space. */
export const HEAD_C: V3 = [0, 1.62, 0];
export const EYE_R: V3 = [-0.061, 1.632, 0.142]; // his right eye (the cataract one), pupil centre
export const EYE_L: V3 = [0.061, 1.632, 0.142];

/** Patient look: gown over the shirt, bare legs under the gown, no backpack. */
const GOWN_TINT: Record<string, string> = {
  shirt_v2: GOWN,
  collar: GOWN_TRIM,
  shoulder: GOWN,
};
const CLOUDY_TINT: Record<string, string> = { pupilR: "#8f8a7c" };
const HIDE = ["backpack", "strap", "buckle", "pants_v2"];

/** Blend two expressions (t = 0 → a, 1 → b) plus loose morphs. */
export const mixFaces = (a: ExpressionName, b: ExpressionName, t: number, extra: Morphs = {}): Morphs => {
  const out: Morphs = {};
  const A = EXPRESSIONS[a] as Morphs;
  const B = EXPRESSIONS[b] as Morphs;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) out[k] = (A[k] ?? 0) * (1 - t) + (B[k] ?? 0) * t;
  for (const [k, v] of Object.entries(extra)) out[k] = (out[k] ?? 0) + v;
  return out;
};

const Glasses: React.FC = () => {
  const frame = "#173c40";
  const z = 0.168;
  return (
    <group>
      {[EYE_R, EYE_L].map((e, i) => (
        <group key={i} position={[e[0] * 1.08, e[1], z]}>
          <mesh scale={[1.12, 0.86, 1]}>
            <torusGeometry args={[0.04, 0.0055, 10, 40]} />
            <meshStandardMaterial color={frame} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh scale={[1.12, 0.86, 1]} renderOrder={30}>
            <circleGeometry args={[0.04, 32]} />
            <meshStandardMaterial color="#d8f1ff" transparent opacity={0.22} roughness={0.05} depthWrite={false} />
          </mesh>
        </group>
      ))}
      {/* bridge */}
      <mesh position={[0, EYE_R[1] + 0.008, z + 0.002]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.004, 0.004, 0.04, 8]} />
        <meshStandardMaterial color={frame} roughness={0.35} />
      </mesh>
      {/* temples, back to the ears */}
      {[-1, 1].map((s) => {
        const a = new THREE.Vector3(s * 0.112, EYE_R[1] + 0.01, z - 0.004);
        const b = new THREE.Vector3(s * 0.153, EYE_R[1] - 0.005, -0.01);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return (
          <mesh key={s} position={mid} quaternion={q}>
            <cylinderGeometry args={[0.0042, 0.0042, a.distanceTo(b), 8]} />
            <meshStandardMaterial color={frame} roughness={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Clear plastic eye shield over his right eye, held by two strips of white tape. */
const Shield: React.FC<{ s: number }> = ({ s }) => (
  <group position={[EYE_R[0] - 0.004, EYE_R[1] - 0.004, 0.142]} scale={s}>
    <mesh scale={[1.0, 0.86, 0.42]} renderOrder={31}>
      <sphereGeometry args={[0.062, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#eaf4f8" transparent opacity={0.78} roughness={0.15} side={THREE.DoubleSide} depthWrite={false} emissive="#eaf4f8" emissiveIntensity={0.25} />
    </mesh>
    {/* rim */}
    <mesh scale={[1.0, 0.86, 1]}>
      <torusGeometry args={[0.062, 0.0045, 8, 40]} />
      <meshStandardMaterial color="#cfdde3" roughness={0.3} />
    </mesh>
    {/* little vent holes */}
    {[
      [-0.02, 0.012],
      [0, 0.012],
      [0.02, 0.012],
      [-0.01, -0.006],
      [0.01, -0.006],
      [-0.02, -0.024],
      [0, -0.024],
      [0.02, -0.024],
    ].map(([x, y], i) => (
      <mesh key={i} position={[x, y + 0.006, 0.024]} renderOrder={32}>
        <circleGeometry args={[0.0035, 10]} />
        <meshBasicMaterial color="#9fb3ba" transparent opacity={0.8} depthWrite={false} />
      </mesh>
    ))}
    {/* tape: one strip up to the forehead, one down to the cheek */}
    {[
      [0.035, 0.05, 0.55],
      [-0.03, -0.05, 0.55],
    ].map(([x, y, r], i) => (
      <mesh key={i} position={[x, y, 0.012]} rotation={[0, 0, r]}>
        <boxGeometry args={[0.085, 0.022, 0.004]} />
        <meshStandardMaterial color="#fbfbf8" roughness={0.8} emissive="#fbfbf8" emissiveIntensity={0.15} />
      </mesh>
    ))}
  </group>
);

/** The gown's skirt: hips to the knees (static; the legs never move in this episode). */
const GownSkirt: React.FC = () => (
  <group>
    <mesh position={[0, 0.76, 0]} scale={[1, 1, 0.7]} castShadow>
      <cylinderGeometry args={[0.178, 0.205, 0.52, 40, 1, true]} />
      <meshStandardMaterial color={GOWN} roughness={0.85} side={THREE.DoubleSide} emissive={GOWN} emissiveIntensity={0.28} />
    </mesh>
    <mesh position={[0, 0.505, 0]} scale={[1, 1, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.205, 0.008, 8, 48]} />
      <meshStandardMaterial color={GOWN_TRIM} roughness={0.8} emissive={GOWN_TRIM} emissiveIntensity={0.2} />
    </mesh>
    {/* a tie at the back of the neck shows as a small trim knot on the shoulder line */}
  </group>
);

export type NicoPatientProps = {
  frame: number;
  expression?: ExpressionName;
  morphs?: Morphs;
  pose?: Pose;
  ik?: Record<string, { target: V3; pole?: V3 }>;
  glasses?: boolean;
  /** 0..1 eye shield (scale). */
  shield?: number;
  /** Milky right pupil (before the surgery). */
  cloudy?: boolean;
  /** Mint ring around his right eye (0..1). */
  highlight?: number;
  /** Skirt of the gown (off when lying under the drape). */
  skirt?: boolean;
  blinkOffset?: number;
  /** Extra blink on top of the automatic one (0..1). */
  noAutoBlink?: boolean;
  /** More mesh prefixes to hide (e.g. shoes under the drape). */
  hideExtra?: string[];
};

export const NicoPatient: React.FC<NicoPatientProps> = ({
  frame,
  expression = "happy",
  morphs,
  pose,
  ik,
  glasses = false,
  shield = 0,
  cloudy = true,
  highlight = 0,
  skirt = true,
  blinkOffset = 0,
  noAutoBlink = false,
  hideExtra,
}) => {
  const blink = noAutoBlink ? 0 : autoBlink(frame, 30, blinkOffset);
  const m: Morphs = { ...(morphs ?? {}) };
  m.blink = (m.blink ?? 0) + blink;
  return (
    <group>
      <Cast3D id="nico_v2" rotY={0} scale={1} pose={pose} ik={ik} expression={expression} morphs={m} hide={hideExtra ? [...HIDE, ...hideExtra] : HIDE} tint={cloudy ? { ...GOWN_TINT, ...CLOUDY_TINT } : GOWN_TINT} />
      {skirt ? <GownSkirt /> : null}
      {glasses ? <Glasses /> : null}
      {shield > 0.001 ? <Shield s={shield} /> : null}
      {highlight > 0.001 ? (
        <mesh position={[EYE_R[0], EYE_R[1], 0.158]} scale={[1.15, 0.85, 1]} renderOrder={45}>
          <torusGeometry args={[0.052 + 0.02 * (1 - highlight), 0.0042, 10, 48]} />
          <meshBasicMaterial color={MINT} transparent opacity={highlight} toneMapped={false} depthTest={false} />
        </mesh>
      ) : null}
    </group>
  );
};
