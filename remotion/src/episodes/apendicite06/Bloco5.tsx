// Ep. 06 (Apendicite), BLOCO 5 ("C5 · Segurança e CTA"): cenas 18 a 20 em sequência, com voz, legenda e efeitos.
//   18 socorro (Lupa)  PG da entrada do pronto-socorro (modelo novo), contra-plongée leve, dolly in 4%   → corte seco
//   19 cta     (Zeca)  PM, nível do olhar, estático; caixa de comentário 2D, Pixel entra                → corte seco
//   20 fecho   (Lupa)  PM, nível do olhar, dolly out leve; aviso no alto; cartão "Sutura em Pixel"; fade para o escuro
// Para registrar no Root: import { ApendiciteBloco5, APENDICITE_BLOCO5_FRAMES } from "./episodes/apendicite06/Bloco5";
// Trilha: a prop `trilha` (padrão false) liga a trilha A baixinha só para o render isolado do bloco (entry-bloco5.tsx).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B5_CENA18_FRAMES, B5Socorro } from "./Bloco5Socorro";
import { B5_CENA19_FRAMES, B5Cta } from "./Bloco5Cta";
import { B5_CENA20_FRAMES, B5Fecho } from "./Bloco5Fecho";

export const B5_INICIO = { c18: 0, c19: B5_CENA18_FRAMES, c20: B5_CENA18_FRAMES + B5_CENA19_FRAMES };
export const APENDICITE_BLOCO5_FRAMES = B5_CENA18_FRAMES + B5_CENA19_FRAMES + B5_CENA20_FRAMES;

export const ApendiciteBloco5: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  // trilha: entra suave e sai junto com o escurecimento final (~1 s)
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (APENDICITE_BLOCO5_FRAMES - f) / 40) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={B5_INICIO.c18} durationInFrames={B5_CENA18_FRAMES}><B5Socorro /></Sequence>
      <Sequence from={B5_INICIO.c19} durationInFrames={B5_CENA19_FRAMES}><B5Cta /></Sequence>
      <Sequence from={B5_INICIO.c20} durationInFrames={B5_CENA20_FRAMES}><B5Fecho /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
