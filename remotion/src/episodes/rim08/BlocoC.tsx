// Ep. 08 (pedra no rim), BLOCO C (cenas 11 a 16, de "surpresa3a" ao "fecho"), com voz, legenda, adesivos e efeitos.
//   11 surpresa3a (Lupa)  consultório, Nico de bruços, PM das costas; a escotilha abre e a pedra cresce         → corte seco
//   12 surpresa3b (Lupa)  CLOSE EM CORTE das costas: almofada encosta, frentes de onda fecham na pedra,
//                         ÚNICO pulso de luz e pedacinhos                                                       → corte seco
//   13 surpresa3c (Lupa)  maquete, PD perfil 3/4, tilt up com o tubo fino subindo até a pedra                    → corte seco
//   14 alerta     (Lupa)  Nico sentado na maca com frio, PM estático; termômetro e placa de pronto atendimento   → corte seco
//   15 cta        (Zeca)  PM do Zeca apontando a caixa de comentário; Nico melhor ao fundo                       → corte seco
//   16 fecho      (Lupa)  PM, dolly out; aviso; cartão "Sutura em Pixel"; escurece
// Duração de cada cena = fala + 0,3 s (fecho: + 1,0 s). Trilha: a prop `trilha` liga a trilha A baixinha só para o render
// isolado do bloco (entry-blocoC.tsx).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C11_FRAMES, C11Maior } from "./BlocoCMaior";
import { C12_FRAMES, C12Choque } from "./BlocoCChoque";
import { C13_FRAMES, C13Tubo } from "./BlocoCTubo";
import { C14_FRAMES, C14Alerta } from "./BlocoCAlerta";
import { C15_FRAMES, C15Cta } from "./BlocoCCta";
import { C16_FRAMES, C16Fecho } from "./BlocoCFecho";

const CENAS = [
  { C: C11Maior, n: C11_FRAMES },
  { C: C12Choque, n: C12_FRAMES },
  { C: C13Tubo, n: C13_FRAMES },
  { C: C14Alerta, n: C14_FRAMES },
  { C: C15Cta, n: C15_FRAMES },
  { C: C16Fecho, n: C16_FRAMES },
];
export const BLOCO_C_INICIOS = CENAS.reduce<number[]>((a, c, i) => [...a, i === 0 ? 0 : a[i - 1] + CENAS[i - 1].n], []);
export const BLOCO_C_FRAMES = CENAS.reduce((a, c) => a + c.n, 0);

export const RimBlocoC: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.max(0, Math.min(1, (BLOCO_C_FRAMES - f) / 40)) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {CENAS.map(({ C, n }, i) => (
        <Sequence key={i} from={BLOCO_C_INICIOS[i]} durationInFrames={n}><C /></Sequence>
      ))}
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
