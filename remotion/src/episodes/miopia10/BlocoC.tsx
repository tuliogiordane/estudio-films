// Ep. 10 (miopia a laser), BLOCO C (cenas 11 a 18, da "recuperacao" ao "fecho"), com voz, legenda, adesivos e efeitos.
//   11 recuperacao (Lupa)  consultório, PM two-shot de frente, dolly in leve                       → corte seco
//   12 riscos1     (Lupa)  PP 3/4 do Nico, estático (colírio e lâmpada 2D)                          → corte seco
//   13 riscos2     (Lupa)  olho-cinema, PC lateral, estático; seta empurra o foco até a tela        → corte seco
//   14 zeca        (Zeca)  PA contra-plongée, whip pan para a esquerda                              → corte seco
//   15 candidato   (Lupa)  two-shot Zeca/Lupa, estático (selo 18+, calendário 1 ANO)               → corte seco
//   16 lente-exame (Lupa)  OTS por cima do ombro da Lupa para o Nico, estático (estojo fecha)       → corte seco
//   17 cta         (Nico)  POV nítido → sai pelo olho → PM na rua da capa                            → corte seco
//   18 fecho       (Lupa)  PM, dolly out; aviso; cartão "Sutura em Pixel"; escurece
// Indicador de etapa "4/4 · DEPOIS" (o mesmo do bloco B: EtapaB) nas cenas 11 a 16; some no CTA e no fecho.
// Trilha: a prop `trilha` liga a trilha A baixinha só para o render isolado do bloco (entry-blocoC.tsx).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { EtapaB } from "./BlocoBComum";
import { C11_FRAMES, C11Recuperacao } from "./BlocoCRecuperacao";
import { C12_FRAMES, C12Riscos1 } from "./BlocoCRiscos1";
import { C13_FRAMES, C13Riscos2 } from "./BlocoCRiscos2";
import { C14_FRAMES, C14Zeca } from "./BlocoCZeca";
import { C15_FRAMES, C15Candidato } from "./BlocoCCandidato";
import { C16_FRAMES, C16LenteExame } from "./BlocoCLenteExame";
import { C17_FRAMES, C17Cta } from "./BlocoCCta";
import { C18_FRAMES, C18Fecho } from "./BlocoCFecho";

const CENAS = [
  { C: C11Recuperacao, n: C11_FRAMES },
  { C: C12Riscos1, n: C12_FRAMES },
  { C: C13Riscos2, n: C13_FRAMES },
  { C: C14Zeca, n: C14_FRAMES },
  { C: C15Candidato, n: C15_FRAMES },
  { C: C16LenteExame, n: C16_FRAMES },
  { C: C17Cta, n: C17_FRAMES },
  { C: C18Fecho, n: C18_FRAMES },
];
export const BLOCOC_INICIOS = CENAS.reduce<number[]>((a, c, i) => [...a, i === 0 ? 0 : a[i - 1] + CENAS[i - 1].n], []);
export const MIOPIA_BLOCOC_FRAMES = CENAS.reduce((a, c) => a + c.n, 0);
const FIM_ETAPA = BLOCOC_INICIOS[6];

export const MiopiaBlocoC: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (MIOPIA_BLOCOC_FRAMES - f) / 40) : 0;
  const etapa = interpolate(f, [FIM_ETAPA - 6, FIM_ETAPA], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {CENAS.map(({ C, n }, i) => (
        <Sequence key={i} from={BLOCOC_INICIOS[i]} durationInFrames={n}><C /></Sequence>
      ))}
      <EtapaB texto="4/4 · Depois" o={etapa} />
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
