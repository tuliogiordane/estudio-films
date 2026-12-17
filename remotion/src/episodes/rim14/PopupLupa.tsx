// Ep. 14: popup da Lupa (janela redonda de borda menta, boca sincronizada) no alto à direita (x 756-1036, y 340-620).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Easing } from "remotion";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { falando } from "../catarata05/Mergulho";
import { CamProps } from "../miopia10/comum";
import { clamp01, MENTA } from "./comum";
import { FPS, type Fala } from "./falas";

export const PopupLupa: React.FC<{ fala: Fala; f: number; entra?: number; esq?: number; topo?: number; D?: number }> = ({ fala, f, entra = 0, esq = 756, topo = 340, D = 280 }) => {
  if (f < entra) return null;
  const s = Easing.out(Easing.back(1.5))(clamp01((f - entra) / 9));
  const morphs = falando({ smile: 0.45, browUp: 0.2, blink: autoBlink(f, FPS, 31) }, f, visemesFromWords(fala.words, FPS));
  return (
    <div style={{ position: "absolute", left: esq, top: topo, width: D, height: D, transform: `scale(${s})`, borderRadius: "50%", overflow: "hidden", border: `8px solid ${MENTA}`, boxSizing: "border-box", boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2" }}>
      <ThreeCanvas width={D - 16} height={D - 16}>
        <color attach="background" args={["#8fc9c2"]} />
        <CamProps position={[0.25, 2.34, 2.5]} target={[0, 2.3, 0]} fov={23} />
        <hemisphereLight args={["#ffffff", "#2d6b6b", 1.0]} />
        <directionalLight position={[1, 4, 3]} intensity={1.3} />
        <group scale={CAST_SCALE}>
          <Cast3D id="lupa_v3" scale={1} rotY={0.12} hide={["mag"]} morphs={morphs} pose={{ head: [3 + 1.5 * Math.sin(f / 13), 3 * Math.sin(f / 19), 0] }} />
        </group>
      </ThreeCanvas>
    </div>
  );
};
