// Ep. 04 v2: the 3D Nico (casual, the viewer) on the plain teal set (scenes pain, gas-shoulder, consult-note).
//  - pain: right hand pressed on the upper belly, a soft steady yellow glow under it, middle → his right.
//  - gas-shoulder: profile from his right, left hand on top of the right shoulder; in the inner shot the
//    torso turns translucent (head opaque) with the right dome of the diaphragm, the liver under it, a
//    faint gas cloud UNDER the diaphragm and a thin nerve line lighting up to the shoulder (referred pain,
//    steady, never pulses; the gas does not reach the shoulder).
//  - consult-note: smile / open mouth, right hand raising the card (the card itself is 2D, overlays.tsx).
// MODEL space as in rig.tsx (x = his left, y up, z his front).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { CameraRig, Polyline } from "../../common/three-helpers";
import { Floor, Lights, TEAL_BG } from "../../cataract/BlockKit";
import type { Cam } from "../../cataract/ClinicWorld";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, type ExpressionName } from "../../brand/expressions";
import type { Morphs } from "../../brand/expressions";
import { Glow, NicoSpace, Organs } from "./rig";

/** Nerve path (phrenic, C3–C5): top of the right dome of the diaphragm → neck → tip of the right shoulder. */
export const NERVE3D: V3[] = [
  [-0.075, 1.13, 0.0],
  [-0.06, 1.24, -0.005],
  [-0.035, 1.36, 0.0],
  [-0.03, 1.45, 0.005],
  [-0.09, 1.43, 0.0],
  [-0.17, 1.42, 0.0],
];
const SHOULDER_SPOT: V3 = [-0.185, 1.42, 0.0];

export type IK = Record<string, { target: V3; pole?: V3 }>;
export type NicoProps = {
  cam: Cam;
  frame: number;
  expression?: ExpressionName;
  morphs?: Morphs;
  pose?: Pose;
  ik?: IK;
  bodyOpacity?: number;
  /** Soft steady yellow glow on the upper belly: point in model space. */
  painGlow?: { p: V3; o: number } | null;
  inside?: { o: number; cloud: number; nerve: number } | null;
};

const Inside: React.FC<{ o: number; cloud: number; nerve: number }> = ({ o, cloud, nerve }) => (
  <group>
    <Organs liver={0.95 * o} others={0} gb={0} chest={0.35 * o} />
    {/* right dome of the diaphragm (a thin cap over the liver) */}
    <mesh position={[-0.045, 1.118, 0.005]} scale={[1.05, 0.5, 0.95]} renderOrder={25}>
      <sphereGeometry args={[0.12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#e39a86" roughness={0.8} transparent opacity={0.85 * o} side={THREE.DoubleSide} emissive="#e39a86" emissiveIntensity={0.3} depthWrite={false} />
    </mesh>
    {/* faint leftover gas just under the diaphragm, over the liver */}
    {cloud > 0.01
      ? (
          [
            [-0.09, 1.13, 0.03, 0.016],
            [-0.06, 1.135, 0.045, 0.018],
            [-0.03, 1.13, 0.035, 0.015],
            [-0.075, 1.128, 0.0, 0.014],
            [-0.11, 1.122, 0.015, 0.012],
          ] as [number, number, number, number][]
        ).map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} renderOrder={27}>
            <icosahedronGeometry args={[r, 1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * cloud * o} depthWrite={false} />
          </mesh>
        ))
      : null}
    {nerve > 0.001 ? (
      <>
        <Polyline points={NERVE3D} progress={nerve} radius={0.0034} color="#fff1b8" opacity={o} />
        <Polyline points={NERVE3D} progress={nerve} radius={0.009} color="#fff1b8" opacity={0.3 * o} />
      </>
    ) : null}
    {nerve > 0.95 ? (
      <mesh position={SHOULDER_SPOT} renderOrder={42}>
        <sphereGeometry args={[0.026, 16, 12]} />
        <meshBasicMaterial color="#ffd84a" transparent opacity={0.5 * Math.min(1, (nerve - 0.95) * 20) * o} toneMapped={false} depthWrite={false} />
      </mesh>
    ) : null}
  </group>
);

export const NicoWorld3D: React.FC<NicoProps> = ({ cam, frame, expression = "happy", morphs, pose, ik, bodyOpacity = 1, painGlow = null, inside = null }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <fog attach="fog" args={[TEAL_BG, 8, 22]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <Lights lamp={[0.6, 2.6, -1.6]} />
      <directionalLight position={[3, 2, 2]} intensity={0.35} color="#bdfbe8" />
      <Floor />
      <NicoSpace>
        <Cast3D
          id="nico"
          rotY={0}
          scale={1}
          pose={pose}
          ik={ik}
          expression={expression}
          morphs={{ ...(morphs ?? {}), blink: (morphs?.blink ?? 0) + autoBlink(frame) }}
          bodyOpacity={bodyOpacity}
          hide={bodyOpacity < 0.999 ? ["backpack", "strap", "buckle"] : undefined}
        />
        {painGlow && painGlow.o > 0.01 ? <Glow position={painGlow.p} r={0.095} color="#ffd84a" o={painGlow.o * 1.6} squash={0.8} overlay={false} /> : null}
        {inside ? <Inside {...inside} /> : null}
      </NicoSpace>
    </ThreeCanvas>
  );
};
