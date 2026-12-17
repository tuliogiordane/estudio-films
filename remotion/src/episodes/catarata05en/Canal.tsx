// Ep. 05, cartão final: nome do canal digitado, linha ondulada, frase de uso de IA e fade para o escuro.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { TEXTO, type Lingua } from "./text";

export const CANAL05_FRAMES = 90; // duração da decupagem
const MENTA = "#5fe3b5";

export const Canal05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "en" }) => {
  const f = useCurrentFrame();
  const tx = TEXTO[lingua];
  const total = tx.canal.length;
  // as letras acompanham a fala ("Sutura em Pixel", ~1,5 s)
  const em = (i: number) => Math.round(2 + (i * 40) / (total - 1));
  const n = Array.from({ length: total }, (_, i) => i).filter((i) => f >= em(i)).length;
  const onda = tween(f, 44, 60, 0, 1, Easing.inOut(Easing.sin));
  const ia = tween(f, 52, 62, 0, 1);
  const escuro = tween(f, 76, CANAL05_FRAMES - 1, 0, 1);
  const caminho = `M0 20 ${Array.from({ length: 6 }, (_, i) => `Q${i * 100 + 50} ${i % 2 ? 40 : 0} ${i * 100 + 100} 20`).join(" ")}`;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <div style={{ position: "absolute", top: 620, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 138, lineHeight: 1.08, color: "#fff", whiteSpace: "pre-line" }}>
        <span>{tx.canal.slice(0, n)}</span>
        <span style={{ color: "transparent" }}>{tx.canal.slice(n)}</span>
      </div>
      <svg width={600} height={40} style={{ position: "absolute", left: 240, top: 950 }}>
        <path d={caminho} fill="none" stroke={MENTA} strokeWidth={10} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - onda)} opacity={onda > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top: 1070, left: 70, right: 70, textAlign: "center", opacity: ia, fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: "#cfeee6", whiteSpace: "pre-line" }}>{tx.ia}</div>
      <AbsoluteFill style={{ background: "#021417", opacity: escuro }} />
      <Audio src={staticFile("voice/catarata-guia/en-v4/canal.mp3")} />
      <Sequence from={CANAL05_FRAMES - 50} layout="none">
        <Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.063} />
      </Sequence>
      {Array.from({ length: total }, (_, i) => i)
        .filter((i) => tx.canal[i].trim())
        .map((i) => (
          <Sequence key={i} from={em(i)} durationInFrames={4} layout="none">
            <Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.03} />
          </Sequence>
        ))}
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff" }}>Canal 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
