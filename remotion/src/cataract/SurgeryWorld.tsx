// Block world: operating room. The patient lies awake; numbing drops are given.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { keyNum, keyV3, tween, type V3 } from "../common/anim";
import { CameraRig } from "../common/three-helpers";
import { Block, Floor, Glove, Lights, Patient, SurgicalLamp, TEAL_BG } from "./BlockKit";
import { type Timeline } from "./timeline";
import { useTL } from "./tl";
import type { Cam } from "./ClinicWorld";

// Patient group: rotated to lie face-up, head towards +z.
const BED_Y = 1.02;
const BED_Z = -0.9;
// World position of his right eye (see Patient: eye at (0.12, 1.8, -0.255)).
export const LYING_EYE: V3 = [0.12, BED_Y + 0.255, BED_Z + 1.8];

const camera = (f: number, T: Timeline) => ({
  position: keyV3(f, [
    [T.surgery[0], [3.2, 2.3, -1.6]],
    [T.dropperIn[0] - 20, [2.8, 2.15, -1.1]],
    [T.dropperIn[0] + 20, [0.16, 2.05, 0.5]],
    [T.dive2[0], [0.15, 2.0, 0.55]],
    [T.dive2[1], [LYING_EYE[0], LYING_EYE[1] + 0.16, LYING_EYE[2] - 0.05]],
  ]),
  target: keyV3(f, [
    [T.surgery[0], [0, 1.05, 0.2]],
    [T.dropperIn[0] - 20, [0, 1.1, 0.4]],
    [T.dropperIn[0] + 20, LYING_EYE],
    [T.dive2[1], LYING_EYE],
  ]),
  fov: keyNum(f, [
    [T.surgery[0], 34],
    [T.dropperIn[0] - 20, 34],
    [T.dropperIn[0] + 20, 36],
    [T.dive2[0], 36],
    [T.dive2[1], 18],
  ]),
});

export const SurgeryWorld: React.FC<{ cam?: (f: number) => Cam; mouth?: "smile" | "open" }> = ({ cam: camFn, mouth }) => {
  const frame = useCurrentFrame();
  const T = useTL();
  const { width, height } = useVideoConfig();
  const cam = camFn ? camFn(frame) : camera(frame, T);

  // Dropper: comes in, a drop falls on the eye, goes out.
  const dropperP = tween(frame, T.dropperIn[0], T.dropperIn[1], 0, 1) * tween(frame, T.dropperOut[0], T.dropperOut[1], 1, 0);
  const dropperPos: V3 = [
    LYING_EYE[0] - 0.6 * (1 - dropperP),
    LYING_EYE[1] + 0.24 + 0.5 * (1 - dropperP),
    LYING_EYE[2] + 0.12 + 0.4 * (1 - dropperP),
  ];
  const dropP = tween(frame, T.drop[0], T.drop[1], 0, 1, Easing.in(Easing.quad));
  const ripple = tween(frame, T.drop[1], T.drop[1] + 22, 0, 1, Easing.out(Easing.cubic));

  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <fog attach="fog" args={[TEAL_BG, 9, 24]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <Lights lamp={[0.2, 2.7, 0.6]} />
      <Floor />
      {/* operating table */}
      <Block size={[0.78, 0.16, 2.5]} position={[0, 0.78, 0.0]} color="#d7e2e4" />
      <Block size={[0.6, 0.06, 0.5]} position={[0, 0.89, 1.05]} color="#bcd0d3" />
      <Block size={[0.3, 0.7, 0.3]} position={[0, 0.35, 0]} color="#8fa3a6" />
      <Block size={[0.9, 0.06, 0.9]} position={[0, 0.03, 0]} color="#8fa3a6" />
      {/* patient lying face-up */}
      <group position={[0, BED_Y, BED_Z]} rotation={[Math.PI / 2, 0, 0]}>
        <Patient frame={frame} mouth={mouth} />
      </group>
      {/* surgical drape over the body */}
      <Block size={[0.82, 0.05, 1.5]} position={[0, BED_Y + 0.2, -0.3]} color="#4f8fb5" />
      {/* operating microscope */}
      <Block size={[0.12, 2.6, 0.12]} position={[-1.3, 1.3, 1.7]} color="#d9e1e3" />
      <Block size={[1.4, 0.1, 0.1]} position={[-0.6, 2.62, 1.7]} color="#d9e1e3" />
      <Block size={[0.1, 0.1, 0.7]} position={[0.05, 2.62, 1.35]} color="#d9e1e3" />
      <Block size={[0.34, 0.26, 0.42]} position={[0.08, 2.42, 1.1]} color="#eef3f4" />
      <mesh position={[0.08, 2.24, 1.05]}>
        <cylinderGeometry args={[0.09, 0.09, 0.12, 12]} />
        <meshStandardMaterial color="#2c3a3e" flatShading />
      </mesh>
      {[-0.06, 0.1].map((x) => (
        <mesh key={x} position={[0.08 + x, 2.6, 1.32]} rotation={[-0.7, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.22, 10]} />
          <meshStandardMaterial color="#2c3a3e" flatShading />
        </mesh>
      ))}
      <SurgicalLamp position={[-0.4, 2.95, -0.6]} />
      {/* gloved hand with the eye-drop bottle */}
      {dropperP > 0.001 ? (
        <group position={dropperPos} rotation={[-0.5, 0, -0.2]}>
          <Block size={[0.07, 0.13, 0.07]} position={[0, 0, 0]} color="#f4f6f6" />
          <mesh position={[0, -0.09, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.03, 0.06, 8]} />
            <meshStandardMaterial color="#f4f6f6" flatShading />
          </mesh>
          <Block size={[0.075, 0.03, 0.075]} position={[0, 0.08, 0]} color="#5fb7d9" />
          <group position={[-0.1, 0.06, 0]} rotation={[0, 0, -1.2]} scale={0.45}>
            <Glove />
          </group>
        </group>
      ) : null}
      {dropP > 0 && dropP < 1 ? (
        <mesh position={[LYING_EYE[0], LYING_EYE[1] + 0.15 * (1 - dropP) + 0.02, LYING_EYE[2] + 0.07 * (1 - dropP)]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial color="#bfe9ff" transparent opacity={0.85} />
        </mesh>
      ) : null}
      {ripple > 0 && ripple < 1 ? (
        <mesh position={[LYING_EYE[0], LYING_EYE[1] + 0.015, LYING_EYE[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.02 + ripple * 0.08, 0.03 + ripple * 0.085, 24]} />
          <meshBasicMaterial color="#e8f9ff" transparent opacity={1 - ripple} toneMapped={false} />
        </mesh>
      ) : null}
    </ThreeCanvas>
  );
};
