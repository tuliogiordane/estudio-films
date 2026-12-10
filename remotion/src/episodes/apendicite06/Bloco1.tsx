// Ep. 06 (Apendicite), BLOCO 1 ("C1 · A dor"): cenas 1 a 6 em sequência, com voz, legenda e efeitos (cada cena traz os seus).
//   1 gancho     (Zeca)  PA, travelling de frente; quadro 0 = capa
//   2 acolhe     (Lupa)  PM two-shot; entra com a chegada do whip pan                                  → corte seco
//   3 dor        (Pipo)  PP, plongée leve, estático                                                   → corte seco
//   4 surpresa1a (Lupa)  PD zenital, lupa pousa e o vidro se espalha                                  → continuidade
//   5 surpresa1b (Lupa)  PD zenital, o ponto desce até o apêndice                                     → corte seco
//   6 confirma   (Lupa)  PM two-shot, popup de ultrassom
// Registrado no Root como Apendicite-Bloco1:
//   npx remotion render src/index.ts Apendicite-Bloco1 out/ep06/bloco1.mp4 --crf 20 --concurrency=2 --timeout=120000
// Trilha: a prop `trilha` (padrão false) liga a trilha A baixinha só para o render isolado do bloco.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { APENDICITE_CENA1_FRAMES, ApendiciteCena1 } from "./Cena1";
import { APENDICITE_CENA2_FRAMES, ApendiciteCena2 } from "./Cena2";
import { APENDICITE_CENA3_FRAMES, ApendiciteCena3 } from "./Cena3";
import { APENDICITE_CENA4_FRAMES, ApendiciteCena4 } from "./Cena4";
import { APENDICITE_CENA5_FRAMES, ApendiciteCena5 } from "./Cena5";
import { APENDICITE_CENA6_FRAMES, ApendiciteCena6 } from "./Cena6";

const c2 = APENDICITE_CENA1_FRAMES;
const c3 = c2 + APENDICITE_CENA2_FRAMES;
const c4 = c3 + APENDICITE_CENA3_FRAMES;
const c5 = c4 + APENDICITE_CENA4_FRAMES;
const c6 = c5 + APENDICITE_CENA5_FRAMES;
export const B1_INICIO = { c1: 0, c2, c3, c4, c5, c6 };
export const APENDICITE_BLOCO1_FRAMES = c6 + APENDICITE_CENA6_FRAMES;

export const ApendiciteBloco1: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (APENDICITE_BLOCO1_FRAMES - f) / 45) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={B1_INICIO.c1} durationInFrames={APENDICITE_CENA1_FRAMES}><ApendiciteCena1 /></Sequence>
      <Sequence from={B1_INICIO.c2} durationInFrames={APENDICITE_CENA2_FRAMES}><ApendiciteCena2 /></Sequence>
      <Sequence from={B1_INICIO.c3} durationInFrames={APENDICITE_CENA3_FRAMES}><ApendiciteCena3 /></Sequence>
      <Sequence from={B1_INICIO.c4} durationInFrames={APENDICITE_CENA4_FRAMES}><ApendiciteCena4 /></Sequence>
      <Sequence from={B1_INICIO.c5} durationInFrames={APENDICITE_CENA5_FRAMES}><ApendiciteCena5 /></Sequence>
      <Sequence from={B1_INICIO.c6} durationInFrames={APENDICITE_CENA6_FRAMES}><ApendiciteCena6 /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
