import React from "react";
import { AbsoluteFill } from "remotion";
import { Cena1 } from "./Cenas";
import { FONT } from "../../common/fonts";
const T: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, textAlign: "center", lineHeight: 1.02, textShadow: "0 6px 22px rgba(0,0,0,.55)", letterSpacing: -1 };
export const Capa: React.FC = () => (
  <AbsoluteFill>
    <Cena1 capa />
    <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(3,32,35,.55),transparent 30%)" }} />
    <div style={{ position: "absolute", top: 70, left: 0, right: 0 }}>
      <div style={{ ...T, fontSize: 86, color: "#fff" }}>WHERE DOES THE</div>
      <div style={{ ...T, fontSize: 98, color: "#ffd84a" }}>BABY COME OUT?</div>
    </div>
  </AbsoluteFill>
);
