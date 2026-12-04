// Ep. 04 v2 (elenco 3D): shared pieces of every Nico scene.
// Everything about Nico is authored in the GLB's own space ("model space", metres): x = Nico's LEFT,
// y = up, z = his FRONT. <NicoSpace> turns him to face the channel camera (at -z) and scales him by S.
// So model → world is (x, y, z) → (-x·S, y·S, -z·S): his right side (liver, gallbladder) is at world +x,
// which is the viewer's LEFT when the camera looks at his front.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { Cast3D } from "../../brand/Cast3D";

/** 1.8 m GLB × 1.12 ≈ the units of the v1 Nico (Crew.tsx). */
export const S = 1.12;
export const toWorld = (p: V3): V3 => [-p[0] * S, p[1] * S, -p[2] * S];

export const NicoSpace: React.FC<{ children: React.ReactNode; position?: V3 }> = ({ children, position = [0, 0, 0] }) => (
  <group position={position} rotation={[0, Math.PI, 0]} scale={S}>
    {children}
  </group>
);

export const SKIN = "#e2ad83";
/** Patient look (belly scenes): no shirt, no backpack. */
export const SHIRTLESS: Record<string, string> = { chest: SKIN, abdomen: SKIN, collar: SKIN, shoulder: SKIN, sleeve: SKIN };
export const NO_BACKPACK = ["backpack", "strap", "buckle"];

// ---------- Organs (organs.glb, already sitting in Nico's torso in model space) ----------
const GB_PARTS = ["Org_Gallbladder", "Org_CysticDuct", "Org_CysticArtery", "Org_CommonBileDuct", "Hid_Org_GallStone"];
const LIVER_PARTS = ["Org_Liver"];
const GUT_PARTS = ["Org_Stomach", "Org_SmallIntestine", "Org_LargeIntestine", "Org_Cecum", "Org_Appendix", "Org_Pancreas", "Org_Spleen"];
const CHEST_PARTS = ["Org_Lung", "Org_Heart"];

/** Organs in model space, each family with its own opacity (0 = not drawn). */
export const Organs: React.FC<{ liver?: number; others?: number; gb?: number; stones?: boolean; chest?: number; liverPose?: { r?: V3; t?: V3 }; gbScale?: number }> = ({
  liver = 1,
  others = 1,
  gb = 1,
  stones = false,
  chest = 0,
  liverPose,
  gbScale = 1,
}) => (
  <group>
    {gb > 0.01 ? <Cast3D id="organs" rotY={0} scale={1} only={GB_PARTS} show={stones ? ["Hid_Org_GallStone"] : undefined} bodyOpacity={gb} lift={0.3} pose={gbScale !== 1 ? { Gallbladder: { s: gbScale } } : undefined} /> : null}
    {liver > 0.01 ? <Cast3D id="organs" rotY={0} scale={1} only={LIVER_PARTS} bodyOpacity={liver} lift={0.5} pose={liverPose ? { Liver: liverPose } : undefined} /> : null}
    {others > 0.01 ? <Cast3D id="organs" rotY={0} scale={1} only={GUT_PARTS} bodyOpacity={others} lift={0.5} /> : null}
    {chest > 0.01 ? <Cast3D id="organs" rotY={0} scale={1} only={CHEST_PARTS} bodyOpacity={chest} lift={0.5} /> : null}
  </group>
);

/** A disc lying on a surface: centred at p, facing normal n. */
export const discQuat = (n: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize());

/** Soft, steady glow made of stacked discs (no flicker). */
/** `overlay` = drawn over everything (no depth test). */
export const Glow: React.FC<{ position: V3; normal?: V3; r: number; color: string; o: number; squash?: number; overlay?: boolean }> = ({ position, normal = [0, 0, 1], r, color, o, squash = 1, overlay = true }) =>
  o > 0.01 ? (
    <group position={position} quaternion={discQuat(normal)}>
      {[
        [1, 0.16],
        [0.7, 0.2],
        [0.4, 0.3],
      ].map(([k, a]) => (
        <mesh key={k} scale={[1, squash, 1]} renderOrder={40}>
          <circleGeometry args={[r * k, 32]} />
          <meshBasicMaterial color={color} transparent opacity={a * o} toneMapped={false} depthWrite={false} depthTest={!overlay} />
        </mesh>
      ))}
    </group>
  ) : null;
