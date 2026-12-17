// Ep. 14: montagem completa, por idioma. Uma trilha só (trilha A), voz por cena, legenda palavra a palavra e efeitos de identidade.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Legenda } from "../catarata05/Legendas";
import { Cartao, CENAS, quadrosTres } from "./Cenas";
import { linhaDoTempo, marca, voz, type Id } from "./falas";
import type { Lang } from "./text";

const Som: React.FC<{ de: number; arq: string; vol?: number; dur?: number }> = ({ de, arq, vol = 0.3, dur }) => (
  <Sequence from={Math.max(0, de)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${arq}.wav`)} volume={vol} /></Sequence>
);

const sons = (lang: Lang): [Id | "cartao", number, string, number, number?][] => {
  const m = (id: Id, k: string) => marca(lang, id, k);
  const q = quadrosTres(lang);
  const nLugar = linhaDoTempo(lang).cenas.find((c) => c.id === "lugar")!.n;
  return [
    ["gancho", 30, "identidade/zoom-entra", 0.3],
    ["nome", 0, "whoosh", 0.15], ["nome", m("nome", "transplante"), "identidade/rotulo", 0.32], ["nome", m("nome", "orgao") + 4, "tap", 0.45],
    ["velho", 4, "tick", 0.3], ["velho", Math.max(28, m("velho", "rins")), "tick", 0.3],
    ["lugar", 14, "whoosh-low", 0.25], ["lugar", m("lugar", "frente") + 6, "identidade/rotulo", 0.32], ["lugar", nLugar - 7, "whoosh", 0.22],
    ["caixa", 2, "unfold", 0.3], ["caixa", 14, "chime", 0.18], ["caixa", m("caixa", "gelo"), "drip", 0.35], ["caixa", m("caixa", "gelo") + 3, "identidade/rotulo", 0.28],
    ["vasos", 0, "whoosh", 0.14], ["vasos", m("vasos", "perna") - 14, "identidade/rotulo", 0.32], ["vasos", m("vasos", "arteria") + 19, "tap", 0.45], ["vasos", m("vasos", "veia") + 15, "tap", 0.45],
    ["ureter", m("ureter", "ureter"), "identidade/rotulo", 0.28], ["ureter", m("ureter", "bexiga"), "tap", 0.45], ["ureter", m("ureter", "bexiga") + 6, "drip", 0.3],
    ["tempo", m("tempo", "duas"), "tick", 0.35], ["tempo", m("tempo", "duas") + 12, "tick", 0.3], ["tempo", m("tempo", "quatro") + 14, "chime", 0.2],
    ["tres-rins", 6, "identidade/zoom-sai", 0.3], ["tres-rins", q[0], "tick", 0.4], ["tres-rins", q[1], "tick", 0.4], ["tres-rins", q[2], "identidade/pulso", 0.45],
    ["mas", 8, "whoosh", 0.12],
    ["cta", 4, "pop", 0.25], ["cta", m("cta", "ctaTres"), "type", 0.3, 20],
    ["fecho", 4, "identidade/marca", 0.22],
    ["cartao", 4, "type", 0.3, 20], ["cartao", 24, "identidade/marca", 0.35],
  ];
};

export const Video: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { cenas, cartao, total } = linhaDoTempo(lang);
  const v = voz(lang);
  const de = (id: Id | "cartao") => (id === "cartao" ? cartao : cenas.find((c) => c.id === id)!.de);
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      {cenas.map(({ id, de: ini, n }) => {
        const Cena = CENAS[id];
        return (
          <Sequence key={id} from={ini} durationInFrames={n} name={id}>
            <Cena lang={lang} />
            <Legenda texto={v.falas[id].text} palavras={v.falas[id].words} />
            <Audio src={staticFile(`${v.pasta}/${id}.mp3`)} />
          </Sequence>
        );
      })}
      <Sequence from={cartao} name="cartao"><Cartao lang={lang} /></Sequence>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} loop volume={(f) => 0.13 * Math.min(1, (f + 6) / 20) * Math.min(1, Math.max(0, total - f) / 24)} />
      {sons(lang).map(([id, f, arq, vol, dur], i) => <Som key={i} de={de(id) + f} arq={arq} vol={vol} dur={dur} />)}
    </AbsoluteFill>
  );
};
