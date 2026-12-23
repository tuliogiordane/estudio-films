// Ep. 21: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["nena-tambem", 2, "identidade/zoom-entra", 0.25],
  ["problema", m("problema", "artérias"), "identidade/rotulo", 0.28], ["problema", m("problema", "quase"), "tick", 0.3], ["problema", m("problema", "fechadas"), "error", 0.12],
  ["pipo-stent", 2, "pop", 0.25],
  ["diferenca", m("diferenca", "abre"), "unfold", 0.25], ["diferenca", m("diferenca", "Pra"), "whoosh", 0.16],
  ["ponte", m("ponte", "vaso"), "identidade/marca", 0.25], ["ponte", m("ponte", "fora"), "identidade/pulso", 0.45],
  ["de-onde", m("de-onde", "peito"), "tick", 0.3], ["de-onde", m("de-onde", "braço"), "tick", 0.3], ["de-onde", m("de-onde", "a"), "identidade/zoom-entra", 0.3],
  ["pipo-medo", 2, "pop", 0.25],
  ["reserva", m("reserva", "reserva"), "identidade/rotulo", 0.28], ["reserva", m("reserva", "assumem"), "chime", 0.14],
  ["vizinho", 8, "tap", 0.35], ["vizinho", m("vizinho", "vizinho"), "pop", 0.25],
  ["mas", 0, "whoosh-low", 0.14], ["mas", m("mas", "remédio"), "pop", 0.25],
  ["pipo-carrinho", 2, "pop", 0.22], ["pipo-carrinho", m("pipo-carrinho", "Posso"), "tick", 0.3],
  ["pedagio", m("pedagio", "pedágio"), "pop", 0.25], ["pedagio", m("pedagio", "abraço"), "chime", 0.16],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "PONTE") + 22, "ding", 0.18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
