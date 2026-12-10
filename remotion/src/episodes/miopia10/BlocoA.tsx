// Ep. 10 (miopia a laser), BLOCO A (cortes C1 e C2 do plano 04c): cenas 1 a 5 em sequência, com voz, legenda e efeitos.
//   1 gancho     (Nico)  POV borrado (capa) → a câmera sai pelo olho → PP                         → corte seco
//   2 acolhe     (Lupa)  PM two-shot de perfil; a lupa na frente do olho do Nico; dolly in         → match dissolve (8 quadros)
//   3-5 surpresa1a/1b/1c  olho-cinema contínuo (BlocoACinema)                                      → corte limpo para o bloco B
// Duração = soma das falas + 0,3 s cada = 715 quadros (o dissolve usa 8 quadros de "pré-rolagem" da cena 3, sem mudar os tempos).
//   npx remotion render src/episodes/miopia10/entry-blocoA.tsx Miopia-BlocoA out/testes/ep10/blocoA.mp4 --crf 20 --concurrency=2 --timeout=120000
// Trilha: a prop `trilha` liga a trilha A baixinha só para o render isolado do bloco (a montagem final usa uma trilha só).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ACOLHE_FRAMES, BlocoAAcolhe } from "./BlocoAAcolhe";
import { BlocoACinema, CINEMA_FRAMES } from "./BlocoACinema";
import { BlocoAGancho, GANCHO_FRAMES } from "./BlocoAGancho";

const DISSOLVE = 8;
const c2 = GANCHO_FRAMES;
const c3 = c2 + ACOLHE_FRAMES;
export const BA_INICIO = { gancho: 0, acolhe: c2, cinema: c3 };
export const MIOPIA_BLOCOA_FRAMES = c3 + CINEMA_FRAMES; // 715

const Dissolve: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, DISSOLVE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};

export const MiopiaBlocoA: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (MIOPIA_BLOCOA_FRAMES - f) / 45) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={0} durationInFrames={GANCHO_FRAMES}><BlocoAGancho /></Sequence>
      <Sequence from={c2} durationInFrames={ACOLHE_FRAMES}><BlocoAAcolhe /></Sequence>
      <Sequence from={c3 - DISSOLVE} durationInFrames={CINEMA_FRAMES + DISSOLVE}>
        <Dissolve><BlocoACinema adianta={DISSOLVE} /></Dissolve>
      </Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
