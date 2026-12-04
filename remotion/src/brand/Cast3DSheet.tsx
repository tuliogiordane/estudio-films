import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Floor, Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { Cast3D, type CastId, type Pose } from "./Cast3D";

const DIST = 9.5;
const FOV = 32;

const WAVE: Pose = { "upperarm.R": [0, 0, 128], "forearm.R": [-25, 0, 0], head: [0, 0, 12] };

const CREW: { id: CastId; name: string; role: string; pose?: Pose }[] = [
  { id: "nico", name: "NICO", role: "o curioso (você)", pose: WAVE },
  { id: "lupa", name: "LUPA", role: "a guia que revela" },
  { id: "pipo", name: "PIPO", role: "a caçula, 6 anos" },
  { id: "nena", name: "VÓ NENA", role: "a sábia calorosa" },
  { id: "zeca", name: "ZECA", role: "o amigo cômico" },
  { id: "pixel", name: "PIXEL", role: "o cachorro mascote" },
];

/** Ficha do elenco com os modelos 3D do Blender (GLB). Câmera olha para +z: direita da tela = -x. */
export const Cast3DSheet: React.FC<{ v2?: boolean }> = ({ v2 = false }) => {
  const { width, height } = useVideoConfig();
  const halfW = DIST * Math.tan((FOV / 2) * (Math.PI / 180)) * (width / height);
  const xs = CREW.map((_, i) => 5.0 - i * 2.0);
  const pct = (x: number) => 50 - (x / halfW) * 50;
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[0, 1.55, -DIST]} target={[0, 1.35, 0]} fov={FOV} />
        <Lights lamp={[0.4, 3.6, -3.4]} />
        <Floor />
        {CREW.map((m, i) => (
          <Cast3D key={m.id} id={(v2 && m.id !== "pixel" ? `${m.id}_v2` : m.id) as CastId} pose={m.pose} position={[xs[i], 0, 0]} />
        ))}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>
        {v2 ? "A turma (3D, corpo remodelado)" : "A turma (3D)"}
      </div>
      {CREW.map((m, i) => (
        <div key={m.id} style={{ position: "absolute", bottom: 36, left: `${pct(xs[i])}%`, translate: "-50% 0", textAlign: "center", fontFamily: FONT, whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 900, fontSize: 36, color: MINT }}>{m.name}</div>
          <div style={{ fontWeight: 600, fontSize: 24, color: "#ffffff" }}>{m.role}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
