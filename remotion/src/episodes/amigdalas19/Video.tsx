// Ep. 19: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["onde", m("onde", "Abre"), "identidade/zoom-entra", 0.3], ["onde", m("onde", "duas"), "identidade/rotulo", 0.3],
  ["caderno", 4, "unfold", 0.25], ["caderno", m("caderno", "anoto"), "tick", 0.3],
  ["conta", m("conta", "febre"), "pop", 0.25], ["conta", m("conta", "íngua"), "pop", 0.25], ["conta", m("conta", "placa"), "pop", 0.25], ["conta", m("conta", "exame"), "pop", 0.25],
  ["regra", m("regra", "sete"), "identidade/marca", 0.25], ["regra", m("regra", "várias"), "tick", 0.3],
  ["quantas", 2, "pop", 0.22],
  ["espera", m("espera", "ano") + 2, "identidade/pulso", 0.45], ["espera", m("espera", "Por"), "chime", 0.14],
  ["ronco-zeca", 0, "whoosh", 0.18], ["ronco-zeca", m("ronco-zeca", "trator"), "pop", 0.3],
  ["sono", 0, "whoosh-low", 0.14], ["sono", m("sono", "é"), "identidade/zoom-entra", 0.3],
  ["piada-pipo", m("piada-pipo", "motor"), "pop", 0.3], ["piada-pipo", m("piada-pipo", "sorvete"), "ding", 0.18],
  ["fim", m("fim", "Sorvete"), "pop", 0.25], ["fim", m("fim", "cirurgia"), "chime", 0.14],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "GARGANTA") + 22, "ding", 0.18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
