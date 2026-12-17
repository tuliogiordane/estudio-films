// Ep. 12: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["pergunta-lupa", 0, "whoosh", 0.16],
  ["piada", m("piada", "some"), "pop", 0.3], ["piada", m("piada", "esconde-esconde"), "pop", 0.3],
  ["nome", 0, "identidade/zoom-entra", 0.3], ["nome", m("nome", "hérnia"), "identidade/rotulo", 0.3],
  ["passagem", m("passagem", "Na"), "whoosh", 0.2], ["passagem", m("passagem", "portinha"), "identidade/marca", 0.22],
  ["forca-deita", m("forca-deita", "pedacinho"), "pop", 0.25], ["forca-deita", m("forca-deita", "Deitado"), "whoosh-low", 0.18],
  ["nao-fecha", m("nao-fecha", "tem"), "identidade/rotulo", 0.3],
  ["logo", m("logo", "anestesia"), "chime", 0.14], ["logo", m("logo", "portinha") + 8, "tap", 0.4], ["logo", m("logo", "corte"), "identidade/pulso", 0.45],
  ["mesmo-dia", 0, "identidade/zoom-sai", 0.2],
  ["piada2", m("piada2", "desenho"), "ding", 0.16],
  ["urgencia", m("urgencia", "duro"), "tick", 0.3], ["urgencia", m("urgencia", "dor"), "tick", 0.3], ["urgencia", m("urgencia", "volta"), "tick", 0.3], ["urgencia", m("urgencia", "vômito"), "tick", 0.3], ["urgencia", m("urgencia", "É"), "identidade/rotulo", 0.3],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "CAROÇO"), "type", 0.3, 18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
