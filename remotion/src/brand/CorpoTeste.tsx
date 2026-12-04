import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Floor, Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { Cast3D, type Pose } from "./Cast3D";
import type { ExpressionName } from "./expressions";
import { autoBlink } from "./expressions";

/** TESTE (15 s): corpo remodelado do Nico (Blender: malha contínua, roupa em cascas) — comparação com o atual. */
const seg = (f: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const Label: React.FC<{ children: React.ReactNode; y?: number; size?: number; color?: string }> = ({ children, y = 150, size = 64, color = "#fff" }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, color, textShadow: "0 6px 20px rgba(0,0,0,.45)" }}>{children}</div>
);

export const CorpoTeste: React.FC = () => {
  const f = useCurrentFrame();
  const blink = autoBlink(f);
  const A = f < 120;
  const B = f >= 120 && f < 240;
  const C = f >= 240 && f < 330;

  // ---- poses
  let pose: Pose = {};
  let expression: ExpressionName = "neutral";
  let rot = Math.PI + (f / 120) * Math.PI * 2;
  let cam = { pos: [0, 1.55, -6.6] as [number, number, number], tgt: [0, 1.15, 0] as [number, number, number], fov: 30 };
  if (A) {
    expression = f > 60 ? "happy" : "neutral";
  } else if (B) {
    const t = f - 120;
    const up = seg(t, 0, 20);
    const wave = Math.sin(t * 0.45) * 22 * seg(t, 15, 30);
    pose = {
      "upperarm.R": [0, 0, 128 * up],
      "forearm.R": [-20 * up + wave * 0.9, 0, 0],
      "upperarm.L": [0, 0, 8 * Math.sin(t * 0.12) * seg(t, 30, 50)],
      head: [0, 12 * Math.sin(t * 0.08), 8 * up],
    };
    expression = t < 50 ? "happy" : t < 85 ? "surprised" : "wink";
    rot = Math.PI + 0.35 * Math.sin(t * 0.05);
  } else if (C) {
    const t = f - 240;
    rot = Math.PI + 0.25 + t * 0.012;
    expression = "worried";
    pose = { head: [0, 0, 0] };
    cam = { pos: [0, 2.15, -3.9], tgt: [0, 1.75, 0], fov: 30 };
  } else {
    const t = f - 330;
    rot = Math.PI + (t / 120) * Math.PI * 1.2;
    expression = "happy";
    cam = { pos: [0, 1.6, -9.2], tgt: [0, 1.25, 0], fov: 30 };
  }
  const morphs = { blink };
  const opacity = C ? 0.16 : 1;

  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={1080} height={1920} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={cam.pos} target={cam.tgt} fov={cam.fov} />
        <Lights lamp={[0.4, 4.4, -3.4]} />
        <Floor />
        {f < 330 ? (
          <>
            <Cast3D id="nico_v2" pose={pose} expression={expression} morphs={morphs} rotY={rot} bodyOpacity={opacity} hide={C ? [] : []} />
            {C ? <Cast3D id="organs" rotY={rot} hide={["BodyGhost", "Org_Eye", "Hid_"]} /> : null}
          </>
        ) : (
          <>
            <Cast3D id="nico" expression={expression} morphs={morphs} rotY={rot} position={[0.72, 0, 0]} />
            <Cast3D id="nico_v2" expression={expression} morphs={morphs} rotY={rot} position={[-0.72, 0, 0]} />
          </>
        )}
      </ThreeCanvas>
      {A ? <Label y={110}>Corpo remodelado</Label> : null}
      {A ? <Label y={190} size={40} color={MINT}>malha contínua, sem esferas nas juntas</Label> : null}
      {B ? <Label y={110}>Pose + expressão</Label> : null}
      {C ? <Label>Por dentro (órgãos)</Label> : null}
      {f >= 330 ? (
        <>
          <Label>Antes × depois</Label>
          <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, display: "flex", justifyContent: "space-around", fontFamily: FONT, fontWeight: 900, fontSize: 48 }}>
            <span style={{ color: "#ffd84a" }}>ATUAL</span>
            <span style={{ color: MINT }}>REMODELADO</span>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
