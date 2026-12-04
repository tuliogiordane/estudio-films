import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { Cast3D } from "./Cast3D";
import { type ExpressionName } from "./expressions";

const EXPS: ExpressionName[] = ["neutral", "happy", "laugh", "surprised", "worried", "discomfort", "scared", "angry", "thinking", "wink"];

/** Expressões do Nico em close (morph targets). */
export const ExpressionsSheet: React.FC = () => {
  const { width, height } = useVideoConfig();
  const FOV = 20;
  const rowH = height / 2;
  const cols = 5;
  const gap = 1.0;
  const halfW = 2.7;
  const dist = halfW / (Math.tan((FOV / 2) * (Math.PI / 180)) * (width / rowH));
  const xs = (i: number) => (2 - i) * gap; // direita da tela = -x
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      {[0, 1].map((r) => (
        <div key={r} style={{ position: "absolute", left: 0, right: 0, top: r * rowH, height: rowH }}>
          <ThreeCanvas width={width} height={rowH} shadows={false}>
            <color attach="background" args={[TEAL_BG]} />
            <CameraRig position={[0, 2.35, -dist]} target={[0, 2.3, 0]} fov={FOV} />
            <Lights lamp={[0.4, 4.6, -3.4]} />
            {EXPS.slice(r * cols, r * cols + cols).map((ex, i) => (
              <Cast3D key={ex} id="nico" expression={ex} position={[xs(i), 0, 0]} />
            ))}
          </ThreeCanvas>
          {EXPS.slice(r * cols, r * cols + cols).map((ex, i) => (
            <div key={ex} style={{ position: "absolute", bottom: 10, left: `${50 - (xs(i) / halfW) * 50}%`, translate: "-50% 0", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: MINT }}>
              {ex}
            </div>
          ))}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Órgãos com rig: coração batendo, fígado levantado (vesícula acompanha), pedras visíveis. */
export const OrgansSheet: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[0, 1.7, -3.2]} target={[0, 1.66, 0]} fov={30} />
        <Lights lamp={[0.4, 3.6, -3.4]} />
        <Cast3D
          id="organs"
          hide={["BodyGhost"]}
          show={["Hid_Org_GallStone", "Hid_Org_KidneyStone"]}
          pose={{ Heart: { s: 1.2 }, Liver: { r: [0, -12, 0], t: [0, 0.03, 0] }, Lung_R: { s: 1.1 }, SI_3: [20, 0, 15], SI_4: [20, 0, 15] }}
          position={[0.2, 0, 0]}
        />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff" }}>Órgãos (rig)</div>
    </AbsoluteFill>
  );
};
