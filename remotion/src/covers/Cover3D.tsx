import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { Cast3D, CAST_SCALE } from "../brand/Cast3D";
import type { CoverProps } from "./Cover";

const YELLOW = "#ffd23f";
const outline = ["-4px -4px", "4px -4px", "-4px 4px", "4px 4px", "0 -5px", "0 5px", "-5px 0", "5px 0"]
  .map((o) => `${o} 0 #0a2326`)
  .join(", ")
  .concat(", 0 10px 24px rgba(0,0,0,0.45)");

/** Olhos turvos (catarata): discos leitosos na frente dos olhos, em coordenadas do modelo do Nico. */
const CloudyEyes: React.FC = () => (
  <group scale={CAST_SCALE} rotation={[0, Math.PI, 0]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.06, 1.633, 0.14]} scale={[1, 1.1, 0.5]}>
        <sphereGeometry args={[0.034, 20, 14]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.9} transparent opacity={0.82} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

/** Capa padrão do canal com o Nico 3D em choque/alegria (1080x1920 e 1280x720). */
export const Cover3D: React.FC<CoverProps> = ({ line1, line2, mouth, cloudy = false }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const avail = vertical ? width - 120 : width * 0.5 - 40;
  const longest = Math.max(line1.length, line2.length * 1.12);
  const size = Math.min(vertical ? 150 : 120, avail / (longest * 0.7));
  const camPos: [number, number, number] = vertical ? [0.04, 2.5, -2.9] : [0.42, 2.2, -2.8];
  const camTarget: [number, number, number] = vertical ? [0.04, 2.5, 0] : [0.42, 2.2, 0];
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={camPos} target={camTarget} fov={vertical ? 34 : 32} />
        <Lights lamp={[0.4, 4.4, -2.6]} />
        <Cast3D id="nico" expression={mouth === "open" ? "surprised" : "happy"} hide={["backpack", "strap", "buckle"]} />
        {cloudy ? <CloudyEyes /> : null}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 22%, rgba(11,74,80,0.0) 0%, rgba(6,38,41,0.55) 85%)" }} />
      <div
        style={{
          position: "absolute",
          left: vertical ? 0 : 50,
          right: vertical ? 0 : undefined,
          width: vertical ? undefined : width * 0.5,
          top: vertical ? 200 : 150,
          textAlign: vertical ? "center" : "left",
          fontFamily: FONT,
          fontWeight: 900,
          lineHeight: 1.0,
          rotate: "-3deg",
        }}
      >
        <div style={{ fontSize: size, color: "#ffffff", textShadow: outline }}>{line1}</div>
        <div style={{ fontSize: size * 1.12, color: YELLOW, textShadow: outline, marginTop: 8 }}>{line2}</div>
        <div style={{ width: vertical ? 260 : 200, height: 10, borderRadius: 5, background: MINT, margin: vertical ? "26px auto 0" : "22px 0 0" }} />
      </div>
    </AbsoluteFill>
  );
};
