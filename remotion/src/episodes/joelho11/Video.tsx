// Ep. 11: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["lista", 0, "whoosh-low", 0.16], ["lista", m("lista", "lista"), "ding", 0.18],
  ["antes", m("antes", "remédio"), "pop", 0.25], ["antes", m("antes", "fisioterapia"), "pop", 0.25],
  ["cartilagem", 0, "identidade/zoom-entra", 0.3], ["cartilagem", m("cartilagem", "cartilagem"), "identidade/rotulo", 0.3],
  ["surpresa", 8, "unfold", 0.25], ["surpresa", m("surpresa", "Só") + 6, "pop", 0.25],
  ["pecas", m("pecas", "pontas") + 14, "tap", 0.45], ["pecas", m("pecas", "plástico"), "identidade/marca", 0.2], ["pecas", m("pecas", "deslizar"), "identidade/pulso", 0.45],
  ["bionica", m("bionica", "Vou"), "pop", 0.22], ["bionica", m("bionica", "biônica"), "shimmer", 0.2],
  ["andador", 18, "tap", 0.35], ["andador", m("andador", "anda"), "chime", 0.12],
  ["tempo", m("tempo", "semanas"), "tick", 0.3], ["tempo", m("tempo", "meses"), "chime", 0.14],
  ["mas", m("mas", "pular"), "tick", 0.3], ["mas", m("mas", "correr"), "tick", 0.3],
  ["decisao", m("decisao", "Pista"), "chime", 0.14],
  ["piada", 0, "pop", 0.25],
  ["resposta-piada", m("resposta-piada", "andador"), "pop", 0.22], ["resposta-piada", m("resposta-piada", "aposentar"), "ding", 0.18],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "JOELHO") + 22, "ding", 0.18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
