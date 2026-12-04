import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Floor, Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { CAST_SCALE, Cast3D, type CastId, type Pose } from "./Cast3D";
import { VISEMES, type ExpressionName, type Morphs } from "./expressions";

/** Braço direito levantado como na ficha da Lupa (ângulos achados no Blender, lupa_pose_test.py). */
export const LUPA_RAISE: Pose = { "upperarm.R": [-30, 0, 25], "forearm.R": [-115, 0, -15], "hand.R": [45, 0, 15] };

export const CREW_V3: { id: CastId; name: string; role: string; headY: number; headZ?: number }[] = [
  { id: "zeca_v3", name: "ZECA", role: "o amigo cômico", headY: 1.66 },
  { id: "nico_v4", name: "NICO", role: "o curioso (você)", headY: 1.6 },
  { id: "lupa_v3", name: "LUPA", role: "a guia que revela", headY: 1.52 },
  { id: "nena_v4", name: "VÓ NENA", role: "a sábia calorosa", headY: 1.2 },
  { id: "pipo_v3", name: "PIPO", role: "a caçula, 6 anos", headY: 1.0 },
  { id: "pixel_v2", name: "PIXEL", role: "o cachorro mascote", headY: 0.55, headZ: 0.22 },
];

const DIST = 9.5;
const FOV = 32;

/** Ficha do elenco novo no Remotion. `bodyOpacity` < 1 testa o corpo translúcido; `raise` levanta o braço da Lupa. */
/** Pose exagerada para conferir se alguma peça fica para trás (não segue o osso): cabeça virada e inclinada, braço e perna. */
export const STRESS: Pose = {
  head: [15, 35, 12],
  "upperarm.R": [-30, 0, 25],
  "forearm.R": [-115, 0, -15],
  "hand.R": [45, 0, 15],
  "thigh.L": [-35, 0, 0],
  "shin.L": [40, 0, 0],
  "foot.L": [-20, 0, 0],
};

export const Cast3DSheetV3: React.FC<{ bodyOpacity?: number; raise?: boolean; stress?: boolean; expression?: ExpressionName; title?: string }> = ({
  bodyOpacity = 1,
  raise = false,
  stress = false,
  expression,
  title = "A turma (3D, elenco novo)",
}) => {
  const { width, height } = useVideoConfig();
  const halfW = DIST * Math.tan((FOV / 2) * (Math.PI / 180)) * (width / height);
  const xs = CREW_V3.map((_, i) => 5.0 - i * 2.0);
  const pct = (x: number) => 50 - (x / halfW) * 50;
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[0, 1.55, -DIST]} target={[0, 1.35, 0]} fov={FOV} />
        <Lights lamp={[0.4, 3.6, -3.4]} />
        <Floor />
        {CREW_V3.map((m, i) => (
          <Cast3D
            key={m.id}
            id={m.id}
            position={[xs[i], 0, 0]}
            bodyOpacity={bodyOpacity}
            expression={expression}
            pose={stress ? STRESS : raise && m.id === "lupa_v3" ? LUPA_RAISE : undefined}
          />
        ))}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>{title}</div>
      {CREW_V3.map((m, i) => (
        <div key={m.id} style={{ position: "absolute", bottom: 36, left: `${pct(xs[i])}%`, translate: "-50% 0", textAlign: "center", fontFamily: FONT, whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 900, fontSize: 36, color: MINT }}>{m.name}</div>
          <div style={{ fontWeight: 600, fontSize: 24, color: "#ffffff" }}>{m.role}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const MOUTHS: { label: string; morphs: Morphs }[] = [
  ...Object.entries(VISEMES).map(([k, v]) => ({ label: k, morphs: v as Morphs })),
  { label: "oh+sorriso", morphs: { oh: 0.8, smile: 0.6 } },
  { label: "bochechas", morphs: { smile: 1, cheeks: 1 } },
];

/** Grade de bocas: uma linha por personagem, uma coluna por forma de boca (visemas de fala + combinações). */
export const MouthSheetV3: React.FC<{ ids?: CastId[]; mouths?: { label: string; morphs: Morphs }[] }> = ({ ids, mouths }) => {
  const { width, height } = useVideoConfig();
  const MOUTHS_ = mouths ?? MOUTHS;
  const CREW = ids ? CREW_V3.filter((c) => ids.includes(c.id)) : CREW_V3;
  const top = 90;
  const rowH = Math.floor((height - top) / CREW.length);
  const n = MOUTHS_.length;
  const STEP = 0.72;
  const fov = 16;
  const aspect = width / rowH;
  const dist = ((n * STEP) / 2 / Math.tan((fov / 2) * (Math.PI / 180)) / aspect) * 1.04;
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: top, display: "flex" }}>
        {MOUTHS_.map((m) => (
          <div key={m.label} style={{ flex: 1, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 30, color: MINT, lineHeight: `${top}px` }}>
            {m.label}
          </div>
        ))}
      </div>
      {CREW.map((c, r) => {
        const y = c.headY * CAST_SCALE;
        const z = -(c.headZ ?? 0) * CAST_SCALE;
        return (
          <div key={c.id} style={{ position: "absolute", left: 0, top: top + r * rowH, width, height: rowH, borderTop: "2px solid rgba(95,227,181,0.35)" }}>
            <ThreeCanvas width={width} height={rowH}>
              <color attach="background" args={[TEAL_BG]} />
              <CameraRig position={[0, y + 0.05, z - dist]} target={[0, y, z]} fov={fov} />
              <Lights lamp={[0.4, y + 2.4, z - 3.4]} />
              {MOUTHS_.map((m, i) => (
                <Cast3D key={i} id={c.id} morphs={m.morphs} position={[((n - 1) / 2 - i) * STEP, 0, 0]} />
              ))}
            </ThreeCanvas>
            <div style={{ position: "absolute", left: 10, top: 6, fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#fff" }}>{c.name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
