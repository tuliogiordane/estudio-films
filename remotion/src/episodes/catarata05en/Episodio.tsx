// Ep. 05 inteiro: os trechos aprovados em sequência, na ordem da decupagem (2505 quadros, 83,5 s).
//   npx remotion render src/index.ts Catarata05-PT out/x.mp4 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, staticFile, Series } from "remotion";
import { Anestesia05, ANESTESIA05_FRAMES } from "./Anestesia";
import { Calmante05, CALMANTE05_FRAMES } from "./Calmante";
import { Canal05, CANAL05_FRAMES } from "./Canal";
import { Depois05, DEPOIS05_FRAMES } from "./Depois";
import { Faco05, FACO05_FRAMES } from "./Faco";
import { Aviso05, AVISO05_FRAMES, Cta05, CTA05_FRAMES } from "./Final";
import { Gancho05, GANCHO05_FRAMES } from "./Gancho";
import { Hidro05, HIDRO05_FRAMES } from "./Hidro";
import { Incisao05, INCISAO05_FRAMES } from "./Incisao";
import { LenteAbre05, LENTE_ABRE05_FRAMES } from "./LenteAbre";
import { LenteEntra05, LENTE_ENTRA05_FRAMES } from "./LenteEntra";
import { Mergulho05, MERGULHO05_FRAMES } from "./Mergulho";
import { NicoPonto05, NICO_PONTO05_FRAMES } from "./NicoPonto";
import { Rexe05, REXE05_FRAMES } from "./Rexe";
import { SemPontos05, SEM_PONTOS05_FRAMES } from "./SemPontos";
import { LupaNoEpisodio } from "./JanelaLupa";
import type { Lingua } from "./text";
import { Turvo05, TURVO05_FRAMES } from "./Turvo";

type Trecho = [string, React.FC<{ lingua?: Lingua }>, number];
export const TRECHOS: Trecho[] = [
  ["gancho", Gancho05, GANCHO05_FRAMES],
  ["mergulho", Mergulho05, MERGULHO05_FRAMES],
  ["turvo", Turvo05, TURVO05_FRAMES],
  ["anestesia", Anestesia05, ANESTESIA05_FRAMES],
  ["calmante", Calmante05, CALMANTE05_FRAMES],
  ["incisao", Incisao05, INCISAO05_FRAMES],
  ["capsulorrexe", Rexe05, REXE05_FRAMES],
  ["hidrodissecao", Hidro05, HIDRO05_FRAMES],
  ["faco", Faco05, FACO05_FRAMES],
  ["lente-entra", LenteEntra05, LENTE_ENTRA05_FRAMES],
  ["lente-abre", LenteAbre05, LENTE_ABRE05_FRAMES],
  ["sem-pontos", SemPontos05, SEM_PONTOS05_FRAMES],
  ["nico-ponto", NicoPonto05, NICO_PONTO05_FRAMES],
  ["depois", Depois05, DEPOIS05_FRAMES],
  ["aviso", Aviso05, AVISO05_FRAMES],
  ["cta", Cta05, CTA05_FRAMES],
  ["canal", Canal05, CANAL05_FRAMES],
];
export const EPISODIO05_FRAMES = TRECHOS.reduce((s, t) => s + t[2], 0);

export const Episodio05: React.FC<{ lingua?: Lingua }> = ({ lingua = "en" }) => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    <Series>
      {TRECHOS.map(([nome, Cena, quadros]) => (
        <Series.Sequence key={nome} name={nome} durationInFrames={quadros}>
          <Cena lingua={lingua} />
        </Series.Sequence>
      ))}
    </Series>
    <LupaNoEpisodio />
    {/* trilha A (marimba suave, original, gerada por scripts/sfx/identidade-som.py): entra devagar e sai junto com o fim */}
    <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={(q) => 0.12 * Math.min(1, q / 45) * Math.min(1, (EPISODIO05_FRAMES - q) / 90)} />
  </AbsoluteFill>
);
