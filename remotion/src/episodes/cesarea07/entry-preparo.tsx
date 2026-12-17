import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Cast3D } from "../../brand/Cast3D";
import { CameraRig } from "../../common/three-helpers";
import { Floor, TEAL_BG } from "../../cataract/BlockKit";
import { LuzesBel } from "./Luzes";

const BelPreparo: React.FC = () => (
  <AbsoluteFill style={{ background: TEAL_BG }}>
    <ThreeCanvas width={720} height={1080} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <CameraRig position={[0, 1.55, -5.7]} target={[0, 1.3, 0]} fov={34} />
      <LuzesBel />
      <Floor />
      <Cast3D id="bel_v11" expression="neutral" morphs={{ "Gestação avançada": 1 }} lift={0.15} />
    </ThreeCanvas>
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Cesarea-Bel-Preparo" component={BelPreparo}
  width={720} height={1080} fps={30} durationInFrames={1} />);
