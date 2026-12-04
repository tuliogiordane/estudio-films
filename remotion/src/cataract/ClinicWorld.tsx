// Block world: the clinic with the eye chart (opening and recovery scenes).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { keyNum, keyV3, tween, type V3 } from "../common/anim";
import { CameraRig } from "../common/three-helpers";
import { Block, Floor, Lights, MINT, Patient, SurgicalLamp, TEAL_BG, useChartTexture } from "./BlockKit";
import { type Timeline } from "./timeline";
import { useTL } from "./tl";

const POV: V3 = [0.12, 1.8, -0.4];
const CHART: V3 = [0, 1.95, -4.2];
const WIDE: V3 = [1.7, 1.55, -4.3];
const WIDE_T: V3 = [0, 1.55, 0];

const introCamera = (f: number, T: Timeline) => ({
  position: keyV3(f, [
    [0, POV],
    [T.pullBack[0], [0.12, 1.8, -0.55]],
    [T.pullBack[1], [2.0, 2.3, 3.4]],
    [T.orbit[0] + 45, [3.9, 1.9, 0.2]],
    [T.orbit[1], WIDE],
    [T.pushIn[0], [1.5, 1.62, -3.7]],
    [T.pushIn[1], [0.14, 1.81, -0.6]],
  ]),
  target: keyV3(f, [
    [0, CHART],
    [T.pullBack[0], CHART],
    [T.pullBack[1], [0, 1.3, -1.6]],
    [T.orbit[0] + 45, [0, 1.2, -0.4]],
    [T.orbit[1], WIDE_T],
    [T.pushIn[0], [0.02, 1.25, 0]],
    [T.pushIn[1], [0.12, 1.8, -0.26]],
  ]),
  fov: keyNum(f, [
    [0, 30],
    [T.pullBack[1], 30],
    [T.orbit[1], 36],
    [T.pushIn[0], 36],
    [T.pushIn[1], 16],
  ]),
});

const recoveryCamera = (f: number, T: Timeline) => ({
  position: keyV3(f, [
    [T.recovery[0], WIDE],
    [T.recovery[0] + 80, [1.3, 1.65, -3.3]],
    [T.recovery[0] + 180, [0.75, 1.78, -1.9]],
    [T.toPov[0], [0.75, 1.78, -1.9]],
    [T.toPov[1], POV],
  ]),
  target: keyV3(f, [
    [T.recovery[0], WIDE_T],
    [T.recovery[0] + 80, [0, 1.3, 0]],
    [T.recovery[0] + 180, [0.06, 1.72, -0.2]],
    [T.toPov[0], [0.06, 1.72, -0.2]],
    [T.toPov[1], CHART],
  ]),
  fov: keyNum(f, [
    [T.recovery[0], 36],
    [T.recovery[0] + 180, 26],
    [T.toPov[0], 26],
    [T.toPov[1], 30],
  ]),
});

export type Cam = { position: V3; target: V3; fov: number };

export const ClinicWorld: React.FC<{
  part: "intro" | "recovery";
  cam?: (f: number) => Cam;
  shield?: number;
  glasses?: boolean;
  mouth?: "smile" | "open";
  highlight?: number;
}> = ({ part, cam: camFn, shield: shieldProp, glasses, mouth, highlight: highlightProp }) => {
  const frame = useCurrentFrame();
  const T = useTL();
  const { width, height } = useVideoConfig();
  const chart = useChartTexture();
  const cam = camFn ? camFn(frame) : part === "intro" ? introCamera(frame, T) : recoveryCamera(frame, T);
  const highlight =
    highlightProp ??
    (part === "intro" ? tween(frame, T.eyeHighlight[0], T.eyeHighlight[0] + 12, 0, 1) * tween(frame, T.eyeHighlight[1] - 6, T.eyeHighlight[1], 1, 0) : 0);
  const shield = shieldProp ?? (part === "recovery" ? tween(frame, T.shieldOff[0], T.shieldOff[1], 1, 0) : 0);

  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <fog attach="fog" args={[TEAL_BG, 9, 24]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <Lights lamp={[0.4, 2.6, -1.2]} />
      <Floor />
      {/* eye chart on a stand */}
      <Block size={[1.62, 2.12, 0.06]} position={[0, 1.95, -4.23]} color="#d9dfe0" />
      <mesh position={[0, 1.95, -4.19]}>
        <planeGeometry args={[1.5, 2.0]} />
        <meshStandardMaterial map={chart} roughness={0.8} />
      </mesh>
      <Block size={[0.08, 0.9, 0.08]} position={[0, 0.45, -4.25]} color="#8fa3a6" />
      <Block size={[0.7, 0.05, 0.5]} position={[0, 0.03, -4.25]} color="#8fa3a6" />
      {/* monitor cart */}
      <Block size={[0.5, 0.9, 0.45]} position={[-1.7, 0.45, -2.3]} color="#d7dee0" />
      <Block size={[0.62, 0.44, 0.08]} position={[-1.7, 1.25, -2.3]} rotation={[0, 0.5, 0]} color="#233236" />
      <Block size={[0.5, 0.06, 0.02]} position={[-1.68, 1.28, -2.33]} rotation={[0, 0.5, 0]} color={MINT} emissive={MINT} emissiveIntensity={0.9} />
      {/* chair */}
      <Block size={[0.6, 0.08, 0.6]} position={[1.6, 0.5, -0.4]} color="#2f7f86" />
      <Block size={[0.6, 0.6, 0.08]} position={[1.6, 0.85, -0.1]} color="#2f7f86" />
      <Block size={[0.06, 0.5, 0.06]} position={[1.6, 0.25, -0.4]} color="#8fa3a6" />
      <SurgicalLamp position={[0.4, 2.85, -1.2]} />
      <Patient highlight={highlight} frame={frame} shield={shield} cloudy={part === "intro"} glasses={glasses} mouth={mouth} />
    </ThreeCanvas>
  );
};
