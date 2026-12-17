// Ep. 08 (pedra no rim), BLOCO B: cenas 5 a 10 em sequência, com voz, legenda, chamadas, adesivos e efeitos.
//   5  surpresa1a    (Lupa)  PD do ureter, holandês 10° que vai e volta a cada onda; HUD desenha 3 picos      → continuidade
//   6  surpresa1b    (Lupa)  tela dividida: HUD "20 a 60 min" em cima, Nico no sofá se curvando em cada pico   → corte seco
//   7  silencio      (Lupa)  PD do rim, perfil, estático; HUD fica reto; tela de exame salta e CRESCE          → match cut
//   8  pergunta-nico (Nico)  consultório: a tela de exame encolhe para o popup, dolly out até o PP do Nico     → corte seco
//   9  surpresa2     (Lupa)  maquete, tilt down seguindo a pedrinha até a bexiga                               → corte seco
//  10  piada         (Zeca)  PM do Zeca apontando o pote "COLEÇÃO DO NICO"                                     → corte seco
// Tempos: cada beat = fala + 0,3 s (silencio +0,45 s para a tela crescer; pergunta-nico +0,27 s de entrada; piada +0,4 s de respiro).
// Para registrar no Root: import { RimBlocoB, BLOCO_B_FRAMES } from "./episodes/rim08/BlocoB";
// A prop `trilha` liga a trilha A baixinha só no render isolado do bloco (a montagem final usa uma trilha só).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B_ONDAS_A_FRAMES, B_ONDAS_B_FRAMES, BOndasA, BOndasB } from "./BlocoBOndas";
import { B_SILENCIO_FRAMES, BSilencio } from "./BlocoBSilencio";
import { B_PERGUNTA_FRAMES, B_PIADA_FRAMES, BPergunta, BPiada } from "./BlocoBConsultorio";
import { B_SAI_FRAMES, BSai } from "./BlocoBSai";

const DUR = [B_ONDAS_A_FRAMES, B_ONDAS_B_FRAMES, B_SILENCIO_FRAMES, B_PERGUNTA_FRAMES, B_SAI_FRAMES, B_PIADA_FRAMES];
const ini = (i: number) => DUR.slice(0, i).reduce((a, b) => a + b, 0);
export const BLOCO_B_INICIO = { surpresa1a: ini(0), surpresa1b: ini(1), silencio: ini(2), perguntaNico: ini(3), surpresa2: ini(4), piada: ini(5) };
export const BLOCO_B_FRAMES = ini(6);

export const RimBlocoB: React.FC<{ trilha?: boolean; legenda?: boolean }> = ({ trilha = false, legenda = true }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 30) * Math.min(1, (BLOCO_B_FRAMES - f) / 30) : 0;
  const I = BLOCO_B_INICIO;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={I.surpresa1a} durationInFrames={B_ONDAS_A_FRAMES}><BOndasA legenda={legenda} /></Sequence>
      <Sequence from={I.surpresa1b} durationInFrames={B_ONDAS_B_FRAMES}><BOndasB legenda={legenda} /></Sequence>
      <Sequence from={I.silencio} durationInFrames={B_SILENCIO_FRAMES}><BSilencio legenda={legenda} /></Sequence>
      <Sequence from={I.perguntaNico} durationInFrames={B_PERGUNTA_FRAMES}><BPergunta legenda={legenda} /></Sequence>
      <Sequence from={I.surpresa2} durationInFrames={B_SAI_FRAMES}><BSai legenda={legenda} /></Sequence>
      <Sequence from={I.piada} durationInFrames={B_PIADA_FRAMES}><BPiada legenda={legenda} /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} loop /> : null}
    </AbsoluteFill>
  );
};
