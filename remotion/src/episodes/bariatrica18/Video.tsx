// Ep. 18: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
import React from "react";
import { cartaoDe } from "../lote/extras";
import { LANG } from "../lote/lang";
import { Montagem, type Som } from "../lote/montagem";
import { CENAS } from "./Cenas";
import { EP, type Id } from "./falas";
import { T } from "./text";

const tx = T(LANG);
const Cartao = cartaoDe(tx.cartaoPalavra, tx.arroba, tx.avisoIA);
const m = EP.marca;
const SONS: Som<Id>[] = [
  ["gancho", 30, "identidade/zoom-sai", 0.25],
  ["depende", m("depende", "estas"), "pop", 0.25], ["depende", m("depende", "duas"), "identidade/rotulo", 0.25],
  ["manga", 20, "tick", 0.3], ["manga", m("manga", "retirada"), "identidade/pulso", 0.45], ["manga", m("manga", "retirada") + 12, "whoosh-low", 0.18],
  ["manga-caminho", 6, "tick", 0.3],
  ["e-a-outra", m("e-a-outra", "outra"), "rewind", 0.18],
  ["bypass", m("bypass", "separa"), "identidade/zoom-entra", 0.3], ["bypass", m("bypass", "bolsinha"), "identidade/rotulo", 0.3],
  ["bypass-liga", m("bypass-liga", "ligada"), "identidade/marca", 0.25], ["bypass-liga", m("bypass-liga", "trecho"), "tick", 0.3],
  ["resto-pergunta", 2, "pop", 0.22],
  ["resto", 4, "identidade/rotulo", 0.25],
  ["piada", m("piada", "hóspedes"), "pop", 0.3],
  ["mas", m("mas", "sua"), "pop", 0.25],
  ["decisao", m("decisao", "lista"), "type", 0.3, 18],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "ESTÔMAGO") + 22, "ding", 0.18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
