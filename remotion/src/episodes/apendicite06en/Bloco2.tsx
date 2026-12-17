// Ep. 06 (Apendicite), BLOCO 2 ("C2 · O tubinho"): cenas 7 a 10 em sequência, com voz, legenda e efeitos.
//   7  pergunta   (Pipo)  PP, nível do olhar, estático              → sai com LENTE-LUPA curta (0,4 s) para o interior
//   8  surpresa2a (Lupa)  PD do órgão isolado, dolly in             → continuidade
//   9  surpresa2b (Lupa)  PD fechado, câmera para; selo "?"         → corte seco
//   10 piada      (Pipo)  PM, plongée leve, dolly in 4% no fim; adesivo do apêndice com crachá
// Lente-lupa: um quadrado de vidro (cantos arredondados, aro menta, como a lupa da Lupa) nasce sobre a barriga do Pipo no fim
// da cena 7 e cresce até a tela inteira, já mostrando o interior. A câmera não atravessa a lente (sem mergulho).
// Para registrar no Root: import { ApendiciteBloco2, APENDICITE_BLOCO2_FRAMES } from "./episodes/apendicite06/Bloco2";
// Trilha: a prop `trilha` (padrão false) liga a trilha A baixinha só para o render isolado do bloco (entry-bloco2.tsx).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import { tween } from "../../common/anim";
import { Legenda } from "../catarata05/Legendas";
import falaPergunta from "../../../public/voice/apendicite/en-v4/pergunta.words.json";
import { B2_CENA10_FRAMES, B2_CENA7_FRAMES, B2Cena10, B2Cena7 } from "./Bloco2Pipo";
import { B2_CENA8_FRAMES, B2_INTERIOR_FRAMES, B2Interior, falaSurpresa2a, falaSurpresa2b } from "./Bloco2Interior";
import { MENTA } from "./BarrigaVidro";

/** Quadros da lente-lupa (a cena 7 continua por baixo enquanto o quadrado cresce). */
export const B2_LENTE = 12;
/** Centro do quadrado na cena 7 (a barriga do Pipo, onde está a mão dele) e meio-lado inicial (px). */
const LENTE_C: [number, number] = [300, 1060];
const LENTE_H0 = 80;

export const B2_INICIO = { c7: 0, c8: B2_CENA7_FRAMES, c9: B2_CENA7_FRAMES + B2_CENA8_FRAMES, c10: B2_CENA7_FRAMES + B2_INTERIOR_FRAMES };
export const APENDICITE_BLOCO2_FRAMES = B2_CENA7_FRAMES + B2_INTERIOR_FRAMES + B2_CENA10_FRAMES;

/** Interior recortado pelo quadrado da lente que cresce (t = quadro local desde o início da cena 8). */
const LenteLupa: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useCurrentFrame();
  if (t >= B2_LENTE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = tween(t, 0, B2_LENTE, 0, 1, Easing.in(Easing.cubic));
  const h = LENTE_H0 + (1500 - LENTE_H0) * k;
  const [cx, cy] = LENTE_C;
  const top = cy - h, left = cx - h, right = 1080 - (cx + h), bottom = 1920 - (cy + h);
  const r = 22 + 40 * k;
  const aro = 1 - tween(t, B2_LENTE - 5, B2_LENTE, 0, 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${r}px)` }}>{children}</AbsoluteFill>
      <div style={{ position: "absolute", left: left - 9, top: top - 9, width: 2 * h + 18, height: 2 * h + 18, borderRadius: r + 9, border: `12px solid ${MENTA}`, boxShadow: "0 0 30px rgba(95,227,181,.55), inset 0 0 24px rgba(95,227,181,.4)", opacity: aro }} />
    </AbsoluteFill>
  );
};

export const ApendiciteBloco2: React.FC<{ trilha?: boolean }> = ({ trilha = false }) => {
  const f = useCurrentFrame();
  const vol = trilha ? 0.12 * Math.min(1, f / 45) * Math.min(1, (APENDICITE_BLOCO2_FRAMES - f) / 45) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={B2_INICIO.c7} durationInFrames={B2_CENA7_FRAMES + B2_LENTE}><B2Cena7 legenda={false} /></Sequence>
      <Sequence from={B2_INICIO.c8} durationInFrames={B2_INTERIOR_FRAMES}>
        <LenteLupa><B2Interior legenda={false} /></LenteLupa>
      </Sequence>
      <Sequence from={B2_INICIO.c10} durationInFrames={B2_CENA10_FRAMES}><B2Cena10 /></Sequence>
      {/* legendas fora da lente (sem recorte e sem sobrepor a da cena seguinte) */}
      <Sequence from={B2_INICIO.c7} durationInFrames={B2_CENA7_FRAMES}><Legenda texto={falaPergunta.text} palavras={falaPergunta.words} /></Sequence>
      <Sequence from={B2_INICIO.c8} durationInFrames={B2_CENA8_FRAMES}><Legenda texto={falaSurpresa2a.text} palavras={falaSurpresa2a.words} /></Sequence>
      <Sequence from={B2_INICIO.c9} durationInFrames={B2_INTERIOR_FRAMES - B2_CENA8_FRAMES}><Legenda texto={falaSurpresa2b.text} palavras={falaSurpresa2b.words} /></Sequence>
      {trilha ? <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} /> : null}
    </AbsoluteFill>
  );
};
