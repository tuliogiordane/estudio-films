import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { FONT } from "../common/fonts";
import "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Floor, Lights, MINT, Patient, TEAL_BG } from "../cataract/BlockKit";
import { Guide, type Outfit } from "./Guide";

const OUTFITS: { outfit: Outfit; label: string }[] = [
  { outfit: "jaleco", label: "Jaleco · saúde" },
  { outfit: "capacete", label: "Capacete · como funciona" },
  { outfit: "moletom", label: "Moletom · cotidiano" },
];

/** Model sheet: Bloco (you) + Lupa (the guide) in her three outfits. */
export const LupaSheet: React.FC = () => {
  const { width, height } = useVideoConfig();
  // Camera looks along +z, so screen-right is -x. Order left→right: Bloco, then the 3 outfits.
  const xs = [3.6, 1.3, -1.0, -3.3];
  const LABEL_X = [13, 38, 62.5, 87]; // % of the width, measured on the render
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[0.15, 1.5, -8.6]} target={[0.15, 1.25, 0]} fov={32} />
        <Lights lamp={[0.4, 3.4, -3.2]} />
        <Floor />
        <group position={[xs[0], 0, 0]}>
          <Patient frame={0} cloudy={false} mouth="smile" />
        </group>
        {OUTFITS.map((o, i) => (
          <group key={o.outfit} position={[xs[i + 1], 0, 0]}>
            <Guide outfit={o.outfit} frame={0} />
          </group>
        ))}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 40, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff" }}>
        Lupa · trajes
      </div>
      {[{ t: "BLOCO · você", x: xs[0] }, ...OUTFITS.map((o, i) => ({ t: `LUPA · ${o.label}`, x: xs[i + 1] }))].map((l, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            bottom: 42,
            left: `${LABEL_X[i]}%`,
            translate: "-50% 0",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 28,
            color: i === 0 ? "#ffffff" : MINT,
            whiteSpace: "nowrap",
          }}
        >
          {l.t}
        </div>
      ))}
    </AbsoluteFill>
  );
};
