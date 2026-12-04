import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Floor, Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { Nico, Pipo, Pixel, VoNena, Zeca } from "./Crew";
import { Guide } from "./Guide";

const CAM_X = 0;
const DIST = 9.5;
const FOV = 32;

type Member = { x: number; name: string; role: string; el: React.ReactNode };

/** Model sheet of the whole crew. Camera looks along +z, so screen-right is -x (left→right = decreasing x). */
export const CastSheet: React.FC = () => {
  const { width, height } = useVideoConfig();
  const crew: Member[] = [
    { x: 5.0, name: "NICO", role: "o curioso (você)", el: <Nico /> },
    { x: 3.0, name: "LUPA", role: "a guia que revela", el: <Guide outfit="jaleco" /> },
    { x: 1.0, name: "PIPO", role: "a caçula, 6 anos", el: <Pipo /> },
    { x: -1.0, name: "VÓ NENA", role: "a sábia calorosa", el: <VoNena /> },
    { x: -3.0, name: "ZECA", role: "o amigo cômico", el: <Zeca /> },
    { x: -5.0, name: "PIXEL", role: "o cachorro mascote", el: <Pixel /> },
  ];
  const halfW = DIST * Math.tan((FOV / 2) * (Math.PI / 180)) * (width / height);
  const pct = (x: number) => 50 - ((x - CAM_X) / halfW) * 50;
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[CAM_X, 1.55, -DIST]} target={[CAM_X, 1.35, 0]} fov={FOV} />
        <Lights lamp={[0.4, 3.6, -3.4]} />
        <Floor />
        {crew.map((m) => (
          <group key={m.name} position={[m.x, 0, 0]}>
            {m.el}
          </group>
        ))}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>
        A turma
      </div>
      {crew.map((m) => (
        <div key={m.name} style={{ position: "absolute", bottom: 36, left: `${pct(m.x)}%`, translate: "-50% 0", textAlign: "center", fontFamily: FONT, whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 900, fontSize: 36, color: MINT }}>{m.name}</div>
          <div style={{ fontWeight: 600, fontSize: 24, color: "#ffffff" }}>{m.role}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
