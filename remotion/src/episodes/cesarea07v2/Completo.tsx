import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9, Cena10, Cena11, Cena12, Cena13, Cena14, Cena15, Cena16, FALAS, FECHO_FRAMES, planoFrames } from "./Cenas";
import { frames } from "./Base";

const G = (id: keyof typeof FALAS) => frames(FALAS[id], 0.3);
export const PLANOS: { C: React.FC; n: number }[] = [
  { C: Cena1, n: G("gancho") },
  { C: Cena2, n: G("bel-passa") },
  { C: Cena3, n: planoFrames(["definicao", "surpresa1a", "surpresa1b"]) },
  { C: Cena4, n: G("pergunta-bel") },
  { C: Cena5, n: G("surpresa2a") },
  { C: Cena6, n: G("surpresa2b") },
  { C: Cena7, n: G("piada") },
  { C: Cena8, n: G("cuidado1") },
  { C: Cena9, n: G("cuidado2") },
  { C: Cena10, n: G("cuidado3") },
  { C: Cena11, n: G("nascimento") },
  { C: Cena12, n: G("duracao") },
  { C: Cena13, n: planoFrames(["surpresa3a", "surpresa3b"]) },
  { C: Cena14, n: G("decisao") },
  { C: Cena15, n: G("cta") },
  { C: Cena16, n: FECHO_FRAMES },
];
export const TOTAL = PLANOS.reduce((a, p) => a + p.n, 0);

export const Completo: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {PLANOS.map(({ C, n }, i) => { const from = at; at += n; return <Sequence key={i} from={from} durationInFrames={n}><C /></Sequence>; })}
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.1} loop />
    </AbsoluteFill>
  );
};
