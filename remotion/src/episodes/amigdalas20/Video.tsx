// Ep. 20: montagem PT. Uma trilha, voz por cena, legenda e efeitos presos às palavras.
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
  ["gancho", 0, "identidade/marca", 0.25], ["gancho", 32, "identidade/zoom-sai", 0.22],
  ["considerar", m("considerar", "cirurgia"), "tap", 0.35], ["considerar", m("considerar", "Mas"), "whoosh-low", 0.16],
  ["consulta", m("consulta", "crises"), "tick", 0.3], ["consulta", m("consulta", "examina"), "identidade/rotulo", 0.28],
  ["medo", 2, "pop", 0.22],
  ["anestesia", 2, "whoosh-low", 0.14], ["anestesia", m("anestesia", "dorme"), "chime", 0.14],
  ["como", 0, "identidade/zoom-entra", 0.3], ["como", m("como", "saem") + 44, "identidade/pulso", 0.45], ["como", m("como", "arranhão"), "identidade/zoom-sai", 0.22],
  ["recuperacao", 4, "tap", 0.3], ["recuperacao", m("recuperacao", "Beber"), "drip", 0.3],
  ["premio", 2, "pop", 0.22],
  ["gelado", m("gelado", "sorvete"), "pop", 0.25], ["gelado", m("gelado", "picolé"), "pop", 0.25], ["gelado", m("gelado", "gelatina"), "pop", 0.25], ["gelado", m("gelado", "Crocante"), "tick", 0.3],
  ["piada-zeca", 0, "whoosh", 0.16], ["piada-zeca", m("piada-zeca", "Me"), "pop", 0.25],
  ["alerta", m("alerta", "sangue"), "identidade/rotulo", 0.3],
  ["fim", m("fim", "amígdalas"), "pop", 0.3], ["fim", m("fim", "Obrigado"), "chime", 0.14],
  ["cta", 2, "pop", 0.25], ["cta", m("cta", "SORVETE") + 22, "ding", 0.18],
  ["fecho", 4, "identidade/zoom-sai", 0.22],
  ["cartao", 3, "type", 0.3, 16], ["cartao", 22, "identidade/marca", 0.35],
];

export const Video: React.FC = () => <Montagem ep={EP} Cenas={CENAS} Cartao={Cartao} sons={SONS} />;
