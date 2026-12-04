// Ep. 04: Nico (casual, the viewer) on the plain teal set. Poses added in Crew.tsx (armR/armL, browTilt,
// mouth "small", bodyOpacity) and registered in brand/cast.json:
//  - pain: hand on the upper belly, a soft steady yellow glow under it, middle → his right.
//  - gas-shoulder: profile, left hand on the right shoulder; translucent torso with the diaphragm,
//    a faint gas cloud UNDER it and a thin nerve line lighting up to the shoulder (referred pain,
//    steady glow, never pulses; the gas does not reach the shoulder).
//  - consult-note: smile / open mouth, right hand raising the card (the card itself is 2D, overlays.tsx).
// Nico faces -z; his right side is +x.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useVideoConfig } from "remotion";
import type { V3 } from "../../common/anim";
import { CameraRig, Polyline } from "../../common/three-helpers";
import { Floor, Lights, TEAL_BG } from "../../cataract/BlockKit";
import type { Cam } from "../../cataract/ClinicWorld";
import { Nico, type ArmPose } from "../../brand/Crew";
import { GBC } from "./GallbladderWorld";

export const NERVE: V3[] = [
  [0.13, 1.25, -0.02], // top of the right dome of the diaphragm
  [0.1, 1.4, -0.03],
  [0.05, 1.56, -0.01], // neck (C3–C5)
  [0.05, 1.63, 0.0],
  [0.2, 1.57, 0.0],
  [0.36, 1.55, 0.0], // tip of the right shoulder
];

export type NicoProps = {
  cam: Cam;
  frame: number;
  mouth?: "smile" | "open" | "small";
  browTilt?: number;
  armR?: ArmPose;
  armL?: ArmPose;
  bodyOpacity?: number;
  /** Soft steady yellow glow on the upper belly (x in Nico's coordinates). */
  painGlow?: { x: number; o: number } | null;
  /** Translucent-torso inner view (beat shoulder). */
  inside?: { o: number; cloud: number; nerve: number } | null;
};

const Inside: React.FC<{ o: number; cloud: number; nerve: number }> = ({ o, cloud, nerve }) => (
  <group>
    {/* right dome of the diaphragm */}
    <mesh position={[0.02, 1.2, 0]} scale={[1, 0.38, 0.55]} renderOrder={3}>
      <sphereGeometry args={[0.3, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#d9a88a" roughness={0.85} transparent opacity={0.9 * o} side={2} emissive="#d9a88a" emissiveIntensity={0.15} />
    </mesh>
    {/* liver under it */}
    <mesh position={[0.07, 1.08, 0]} renderOrder={2}>
      <boxGeometry args={[0.44, 0.16, 0.26]} />
      <meshStandardMaterial color={GBC.liver} roughness={0.95} transparent opacity={0.9 * o} flatShading />
    </mesh>
    {/* faint leftover gas just under the diaphragm */}
    {cloud > 0.01
      ? (
          [
            [0.02, 1.185, -0.08, 0.05],
            [0.1, 1.19, -0.1, 0.06],
            [0.19, 1.18, -0.07, 0.05],
            [0.12, 1.18, 0.04, 0.045],
            [0.24, 1.175, -0.01, 0.04],
          ] as [number, number, number, number][]
        ).map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} renderOrder={4}>
            <icosahedronGeometry args={[r, 1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.32 * cloud * o} depthWrite={false} />
          </mesh>
        ))
      : null}
    {/* nerve line, drawn on from the diaphragm to the shoulder, steady glow */}
    {nerve > 0.001 ? (
      <>
        <Polyline points={NERVE} progress={nerve} radius={0.009} color="#fff1b8" opacity={o} />
        <Polyline points={NERVE} progress={nerve} radius={0.022} color="#fff1b8" opacity={0.28 * o} />
      </>
    ) : null}
    {nerve > 0.95 ? (
      <mesh position={[0.38, 1.56, 0]} renderOrder={5}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshBasicMaterial color="#ffd84a" transparent opacity={0.45 * Math.min(1, (nerve - 0.95) * 20) * o} toneMapped={false} depthWrite={false} />
      </mesh>
    ) : null}
  </group>
);

export const NicoWorld: React.FC<NicoProps> = ({ cam, frame, mouth = "smile", browTilt = 0, armR, armL, bodyOpacity, painGlow = null, inside = null }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <fog attach="fog" args={[TEAL_BG, 8, 22]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <Lights lamp={[0.6, 2.6, -1.6]} />
      <Floor />
      <Nico frame={frame} mouth={mouth} browTilt={browTilt} armR={armR} armL={armL} bodyOpacity={bodyOpacity} />
      {painGlow && painGlow.o > 0.01 ? (
        // soft steady glow: three stacked discs (no flicker, no pulse)
        <group position={[painGlow.x, 1.15, -0.176]} rotation={[0, Math.PI, 0]}>
          {[
            [0.2, 0.18],
            [0.14, 0.22],
            [0.08, 0.3],
          ].map(([r, a]) => (
            <mesh key={r} scale={[1, 0.75, 1]} renderOrder={5}>
              <circleGeometry args={[r, 28]} />
              <meshBasicMaterial color="#ffd84a" transparent opacity={a * painGlow.o} toneMapped={false} depthWrite={false} />
            </mesh>
          ))}
        </group>
      ) : null}
      {inside ? <Inside {...inside} /> : null}
    </ThreeCanvas>
  );
};
