// Ep. 08 (pedra no rim), BLOCO A (corte C1 do plano 04c): cenas 1 a 4 em sequência, com voz, legenda e efeitos.
//   1 gancho    (Nico)  sala da Lupa, PM holandês 8°, push-in 3%; QUADRO 0 = CAPA com "POR QUE DÓI TANTO?"   → corte seco
//   2 onde      (Lupa)  arco de 180° até atrás do Nico; a lupa vira a tampa nas costas, que abre; dolly in      → match (dissolve 8 q)
//   3 formacao  (Lupa)  maquete: o rim da tampa vira o rim da maquete; a pedra nasce e desce; RIM/URETER/BEXIGA  → continuidade
//   4 trava     (Lupa)  a pedra trava no ponto estreito; a urina para e se empilha atrás                        → corte seco (bloco B)
// Duração = soma das falas + 0,3 s cada (+ 10 quadros de imagem na tampa aberta e 6 no acúmulo) − 8 do dissolve = 595 quadros.
//   npx remotion render src/episodes/rim08/entry-blocoA.tsx Rim-BlocoA out/testes/ep08/blocoA.mp4 --crf 20 --concurrency=2 --timeout=120000
// Trilha: a prop `trilha` liga a trilha A baixinha só para o render isolado do bloco (a montagem final usa uma trilha só).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BlocoAGancho, GANCHO_FRAMES } from "./BlocoAGancho";
import { BlocoAFormacao, BlocoATrava, FORMACAO_FRAMES, TRAVA_FRAMES } from "./BlocoAMaquete";
import { BlocoAOnde, ONDE_FRAMES } from "./BlocoAOnde";

const DISSOLVE = 8;
const c2 = GANCHO_FRAMES;
const c3 = c2 + ONDE_FRAMES - DISSOLVE;
const c4 = c3 + FORMACAO_FRAMES;
export const BA_INICIO = { gancho: 0, onde: c2, formacao: c3, trava: c4 };
export const BLOCO_A_FRAMES = c4 + TRAVA_FRAMES; // 595

const Dissolve: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, DISSOLVE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};

export const BlocoA: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, (f + 1) / 45) * Math.min(1, (BLOCO_A_FRAMES - f) / 45) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={0} durationInFrames={GANCHO_FRAMES}><BlocoAGancho /></Sequence>
      <Sequence from={c2} durationInFrames={ONDE_FRAMES}><BlocoAOnde /></Sequence>
      <Sequence from={c3} durationInFrames={FORMACAO_FRAMES}>
        <Dissolve><BlocoAFormacao /></Dissolve>
      </Sequence>
      <Sequence from={c4} durationInFrames={TRAVA_FRAMES}><BlocoATrava /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
