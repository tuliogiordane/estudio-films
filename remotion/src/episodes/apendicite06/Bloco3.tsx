// Ep. 06 (Apendicite), BLOCO 3 ("C3 · Quando inflama"): cenas 11 a 14 em sequência, com voz, legenda e efeitos.
//   11 inflamado1 (Lupa)  PD do apêndice + fatia, push-in 3%; ÚNICO PULSO DE LUZ no "inflama"   → continuidade
//   12 inflamado2 (Lupa)  PD do anel (janela cresce), rachadura + alerta; abre no "grave"       → corte seco
//   13 surpresa3a (Lupa)  PM, cartão de título APENDICECTOMIA letra a letra, Lupa no canto       → corte seco
//   14 leve       (Lupa)  PD do apêndice, cartela de comprimidos, seta que volta                  → corte seco
// Para registrar no Root: import { ApendiciteBloco3, APENDICITE_BLOCO3_FRAMES } from "./episodes/apendicite06/Bloco3";
// Trilha: a prop `trilha` (padrão false) liga a trilha A baixinha só para o render isolado do bloco (entry-bloco3.tsx).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B3_CENA14_FRAMES, B3_INFLAMA_FRAMES, B3Inflama, B3Leve } from "./Bloco3Inflama";
import { B3_CENA13_FRAMES, B3Titulo } from "./Bloco3Titulo";

export const B3_INICIO = { c11: 0, c13: B3_INFLAMA_FRAMES, c14: B3_INFLAMA_FRAMES + B3_CENA13_FRAMES };
export const APENDICITE_BLOCO3_FRAMES = B3_INFLAMA_FRAMES + B3_CENA13_FRAMES + B3_CENA14_FRAMES;

export const ApendiciteBloco3: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (APENDICITE_BLOCO3_FRAMES - f) / 45) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={B3_INICIO.c11} durationInFrames={B3_INFLAMA_FRAMES}><B3Inflama /></Sequence>
      <Sequence from={B3_INICIO.c13} durationInFrames={B3_CENA13_FRAMES}><B3Titulo /></Sequence>
      <Sequence from={B3_INICIO.c14} durationInFrames={B3_CENA14_FRAMES}><B3Leve /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
