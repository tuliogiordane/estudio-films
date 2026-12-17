// Ep. 10 (miopia a laser), BLOCO B: cenas 6 a 10 em sequência, com voz, legenda, rótulos e efeitos.
//   6  surpresa2a (Lupa)  PD zenital do mapa da córnea, roll lentíssimo; laser aplana o centro (ANTES → DEPOIS + PERFIL)  → continua
//   7  piada      (Nico)  mesmo plano; popup só do Nico; alfinete 2D no "aqui"                                          → corte seco
//   8  surpresa2b (Lupa)  PC lateral do olho-cinema; foco anda até a tela; ÚNICO PULSO no "retina"; dolly in              → corte seco
//   9  surpresa3a (Lupa)  PD lateral, plongée leve, estático: LASIK (tampinha abre, laser, volta)                         → corte seco
//   10 surpresa3b (Lupa)  o MESMO plano: PRK (camada fininha sai, laser na superfície)                                  → corte seco
// Para registrar no Root: import { MiopiaBlocoB, MIOPIA_BLOCOB_FRAMES } from "./episodes/miopia10/BlocoB";
// A prop `trilha` liga a trilha A baixinha só no render isolado do bloco (a montagem final usa uma trilha só).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B_CENA10_FRAMES, B_CENA9_FRAMES, BLasik, BPrk } from "./BlocoBCornea";
import { B_CENA8_FRAMES, BFoco } from "./BlocoBFoco";
import { B_MAPA_FRAMES, BMapa } from "./BlocoBMapa";

export const BLOCOB_INICIO = { mapa: 0, foco: B_MAPA_FRAMES, lasik: B_MAPA_FRAMES + B_CENA8_FRAMES, prk: B_MAPA_FRAMES + B_CENA8_FRAMES + B_CENA9_FRAMES };
export const MIOPIA_BLOCOB_FRAMES = BLOCOB_INICIO.prk + B_CENA10_FRAMES;

export const MiopiaBlocoB: React.FC<{ trilha?: boolean; legenda?: boolean; etapa?: boolean }> = ({ trilha = false, legenda = true, etapa = true }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 30) * Math.min(1, (MIOPIA_BLOCOB_FRAMES - f) / 30) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={BLOCOB_INICIO.mapa} durationInFrames={B_MAPA_FRAMES}><BMapa legenda={legenda} etapa={etapa} /></Sequence>
      <Sequence from={BLOCOB_INICIO.foco} durationInFrames={B_CENA8_FRAMES}><BFoco legenda={legenda} etapa={etapa} /></Sequence>
      <Sequence from={BLOCOB_INICIO.lasik} durationInFrames={B_CENA9_FRAMES}><BLasik legenda={legenda} etapa={etapa} /></Sequence>
      <Sequence from={BLOCOB_INICIO.prk} durationInFrames={B_CENA10_FRAMES}><BPrk legenda={legenda} etapa={etapa} /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} loop /> : null}
    </AbsoluteFill>
  );
};
