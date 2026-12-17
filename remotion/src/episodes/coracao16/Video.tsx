// Ep. 16: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Montagem, type Som } from "../lote/montagem";
import { CartaoFinal } from "../rim14/Hud";
import { CENAS } from "./Cenas";
import { EP, type Id } from "./falas";
import { LANG } from "../lote/lang";
import { T } from "./text";

const Cartao: React.FC = () => {
  const f = useCurrentFrame();
  const tx = T(LANG);
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, f / 6) }}>
      <CartaoFinal palavra={tx.cartaoPalavra} arroba={tx.arroba} avisoIA={tx.avisoIA} letras={Math.min(1, Math.max(0, (f - 3) / 16))} />
    </AbsoluteFill>
  );
};

const m = EP.marca;
const SONS: Som<Id>[] = [
  ["gancho", 30, "identidade/zoom-entra", 0.3],
  ["nome", 0, "whoosh", 0.16], ["nome", m("nome", "transplante"), "identidade/rotulo", 0.32],
  ["maquina", 0, "beep", 0.12], ["maquina", m("maquina", "coração"), "pop", 0.25], ["maquina", m("maquina", "pulmão"), "pop", 0.25],
  ["piada", m("piada", "lição"), "pop", 0.32],
  ["resposta", m("resposta", "sua"), "tap", 0.4],
  ["sai", m("sai", "coração"), "whoosh-low", 0.25],
  ["pressa", 0, "tick", 0.3], ["pressa", 40, "tick", 0.3], ["pressa", m("pressa", "poucas"), "identidade/rotulo", 0.3],
  ["entra", 0, "unfold", 0.2], ["entra", m("entra", "vasos"), "tap", 0.3], ["entra", m("entra", "costurados"), "tap", 0.3], ["entra", m("entra", "aos"), "tap", 0.3], ["entra", m("entra", "seus"), "tap", 0.3],
  ["devolve", m("devolve", "bate"), "identidade/pulso", 0.45], ["devolve", m("devolve", "devolve"), "chime", 0.16],
  ["internacao", 0, "whoosh", 0.14],
  ["remedio", m("remedio", "remédio"), "pop", 0.28], ["remedio", m("remedio", "todo"), "tick", 0.3],
  ["piada2", 2, "pop", 0.28],
  ["resposta2", 0, "tap", 0.3],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "BATIDA"), "type", 0.3, 18], ["cta", m("cta", "manda"), "beep", 0.16],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
