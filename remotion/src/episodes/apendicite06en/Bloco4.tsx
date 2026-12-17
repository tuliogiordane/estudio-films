// Ep. 06 (Apendicite), BLOCO 4 ("C4 · A cirurgia pequena"): cenas 15 a 17 em sequência, com voz, legenda e efeitos.
//   15 surpresa3b (Lupa)  PD zenital do tronco de vidro com campo cirúrgico; 3 furos menta, um por palavra; dolly in 4%  → continuidade
//   16 surpresa3c (Lupa)  mesma câmera parada; mão de luva empurra a câmera fina pelo umbigo; popup do monitor         → corte seco
//   17 escola     (Lupa)  PG, nível do olhar, dolly out 3%; Pipo acena na porta da escola; adesivos da bola e do relógio
// Para registrar no Root: import { ApendiciteBloco4, APENDICITE_BLOCO4_FRAMES } from "./episodes/apendicite06/Bloco4";
// Trilha: a prop `trilha` (padrão false) liga a trilha A baixinha só para o render isolado do bloco (entry-bloco4.tsx).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B4_CIRURGIA_FRAMES, B4Cirurgia } from "./Bloco4Cirurgia";
import { B4_CENA17_FRAMES, B4Escola } from "./Bloco4Escola";

export const B4_INICIO = { c15: 0, c17: B4_CIRURGIA_FRAMES };
export const APENDICITE_BLOCO4_FRAMES = B4_CIRURGIA_FRAMES + B4_CENA17_FRAMES;

export const ApendiciteBloco4: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (APENDICITE_BLOCO4_FRAMES - f) / 45) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={B4_INICIO.c15} durationInFrames={B4_CIRURGIA_FRAMES}><B4Cirurgia /></Sequence>
      <Sequence from={B4_INICIO.c17} durationInFrames={B4_CENA17_FRAMES}><B4Escola /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
