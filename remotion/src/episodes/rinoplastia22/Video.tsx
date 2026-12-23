// Ep. 22: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["gancho", 30, "identidade/camera", 0.25],
  ["mao-unica", m("mao-unica", "respirar"), "pop", 0.25], ["mao-unica", m("mao-unica", "mão"), "identidade/rotulo", 0.28],
  ["septo", 4, "identidade/zoom-entra", 0.3], ["septo", m("septo", "parede"), "identidade/rotulo", 0.28],
  ["bolada", 0, "whoosh", 0.18], ["bolada", m("bolada", "bolada"), "pop", 0.25], ["bolada", m("bolada", "entortou"), "error", 0.12], ["bolada", m("bolada", "aperta"), "tick", 0.3],
  ["spray", m("spray", "já"), "pop", 0.25],
  ["nao-so-formato", m("nao-so-formato", "formato"), "tick", 0.3], ["nao-so-formato", m("nao-so-formato", "ar"), "ding", 0.18],
  ["por-dentro", m("por-dentro", "endireita"), "tap", 0.35], ["por-dentro", m("por-dentro", "septo"), "identidade/pulso", 0.45], ["por-dentro", m("por-dentro", "cortes"), "identidade/rotulo", 0.28],
  ["zeca-formato", 2, "pop", 0.22],
  ["bel-gosta", m("bel-gosta", "ar"), "chime", 0.14],
  ["tala", 0, "identidade/camera", 0.22], ["tala", m("tala", "semanas"), "tick", 0.3],
  ["mas", m("mas", "inchar"), "pop", 0.22], ["mas", m("mas", "resultado"), "unfold", 0.25],
  ["autorretrato", 4, "pop", 0.25], ["autorretrato", m("autorretrato", "brinquedo"), "identidade/camera", 0.28],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "NARIZ") + 22, "ding", 0.18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
