// Ep. 17: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["nome", 0, "whoosh", 0.2], ["nome", m("nome", "transplante"), "identidade/rotulo", 0.32],
  ["piada", 2, "pop", 0.28],
  ["dht", 0, "identidade/zoom-entra", 0.22], ["dht", m("dht", "DHT"), "identidade/rotulo", 0.3], ["dht", m("dht", "encolhendo"), "whoosh-low", 0.2],
  ["resiste", 0, "whoosh", 0.18], ["resiste", m("resiste", "resistir"), "ding", 0.14],
  ["planta", m("planta", "tira"), "tap", 0.4], ["planta", m("planta", "planta"), "pop", 0.25],
  ["leva", m("leva", "resistentes"), "identidade/pulso", 0.45],
  ["queda", m("queda", "muitos"), "whoosh-low", 0.18],
  ["piada2", m("piada2", "demissão"), "pop", 0.32],
  ["volta", m("volta", "voltam"), "chime", 0.18],
  ["final", 0, "unfold", 0.18], ["final", m("final", "ano"), "identidade/rotulo", 0.28],
  ["caso", m("caso", "área"), "identidade/marca", 0.2],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "RAIZ"), "type", 0.3, 18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
