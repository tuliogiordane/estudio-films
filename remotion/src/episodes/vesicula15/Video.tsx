// Ep. 15: montagem completa, por idioma. Uma trilha só (trilha A), voz por cena, legenda palavra a palavra e efeitos de identidade.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Legenda } from "../catarata05/Legendas";
import { Cartao, CENAS } from "./Cenas";
import { linhaDoTempo, marca, voz, type Id } from "./falas";
import type { Lang } from "./text";

const Som: React.FC<{ de: number; arq: string; vol?: number; dur?: number }> = ({ de, arq, vol = 0.3, dur }) => (
  <Sequence from={Math.max(0, de)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${arq}.wav`)} volume={vol} /></Sequence>
);

const sons = (lang: Lang): [Id | "cartao", number, string, number, number?][] => {
  const m = (id: Id, k: string) => marca(lang, id, k);
  return [
    ["gancho", 30, "identidade/zoom-entra", 0.3],
    ["bolsinha", 0, "whoosh", 0.18], ["bolsinha", m("bolsinha", "bolsinha"), "identidade/rotulo", 0.32],
    ["bile", m("bile", "produz"), "drip", 0.32], ["bile", m("bile", "bile"), "identidade/rotulo", 0.3],
    ["guarda", m("guarda", "guarda"), "pop", 0.25],
    ["solta", m("solta", "come"), "pop", 0.28], ["solta", m("solta", "solta"), "drip", 0.32], ["solta", m("solta", "solta") + 18, "drip", 0.25],
    ["pedra", 0, "identidade/zoom-sai", 0.28], ["pedra", 14, "identidade/marca", 0.18], ["pedra", m("pedra", "travam"), "tap", 0.45], ["pedra", m("pedra", "travam") + 9, "error", 0.16],
    ["caminho", m("caminho", "sem") + 10, "whoosh", 0.18], ["caminho", m("caminho", "direto"), "identidade/rotulo", 0.3], ["caminho", m("caminho", "parada"), "identidade/pulso", 0.45], ["caminho", m("caminho", "parada") + 4, "ding", 0.14],
    ["vida", 0, "whoosh", 0.14], ["vida", 24, "pop", 0.28],
    ["gordura", m("gordura", "comeco"), "pop", 0.25], ["gordura", m("gordura", "muita"), "pop", 0.3],
    ["diarreia", 6, "tick", 0.25], ["diarreia", 36, "tick", 0.25], ["diarreia", 66, "tick", 0.25], ["diarreia", m("diarreia", "tempo") + 12, "chime", 0.18],
    ["cta", 4, "identidade/rotulo", 0.3], ["cta", m("cta", "orgao"), "type", 0.3, 20],
    ["fecho", 4, "identidade/marca", 0.22],
    ["cartao", 3, "type", 0.3, 16], ["cartao", 20, "identidade/marca", 0.35],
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
