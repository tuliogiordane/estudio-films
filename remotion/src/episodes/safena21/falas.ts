// Falas PT aprovadas (public/voice/safena/pt-v4).
import f_gancho from "../../../public/voice/safena/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/safena/en-v4/gancho.words.json";
import f_nena_tambem from "../../../public/voice/safena/pt-v4/nena-tambem.words.json";
import e_nena_tambem from "../../../public/voice/safena/en-v4/nena-tambem.words.json";
import f_problema from "../../../public/voice/safena/pt-v4/problema.words.json";
import e_problema from "../../../public/voice/safena/en-v4/problema.words.json";
import f_pipo_stent from "../../../public/voice/safena/pt-v4/pipo-stent.words.json";
import e_pipo_stent from "../../../public/voice/safena/en-v4/pipo-stent.words.json";
import f_diferenca from "../../../public/voice/safena/pt-v4/diferenca.words.json";
import e_diferenca from "../../../public/voice/safena/en-v4/diferenca.words.json";
import f_ponte from "../../../public/voice/safena/pt-v4/ponte.words.json";
import e_ponte from "../../../public/voice/safena/en-v4/ponte.words.json";
import f_de_onde from "../../../public/voice/safena/pt-v4/de-onde.words.json";
import e_de_onde from "../../../public/voice/safena/en-v4/de-onde.words.json";
import f_pipo_medo from "../../../public/voice/safena/pt-v4/pipo-medo.words.json";
import e_pipo_medo from "../../../public/voice/safena/en-v4/pipo-medo.words.json";
import f_reserva from "../../../public/voice/safena/pt-v4/reserva.words.json";
import e_reserva from "../../../public/voice/safena/en-v4/reserva.words.json";
import f_vizinho from "../../../public/voice/safena/pt-v4/vizinho.words.json";
import e_vizinho from "../../../public/voice/safena/en-v4/vizinho.words.json";
import f_mas from "../../../public/voice/safena/pt-v4/mas.words.json";
import e_mas from "../../../public/voice/safena/en-v4/mas.words.json";
import f_pipo_carrinho from "../../../public/voice/safena/pt-v4/pipo-carrinho.words.json";
import e_pipo_carrinho from "../../../public/voice/safena/en-v4/pipo-carrinho.words.json";
import f_pedagio from "../../../public/voice/safena/pt-v4/pedagio.words.json";
import e_pedagio from "../../../public/voice/safena/en-v4/pedagio.words.json";
import f_cta from "../../../public/voice/safena/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/safena/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/safena/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/safena/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "nena-tambem", "problema", "pipo-stent", "diferenca", "ponte", "de-onde", "pipo-medo", "reserva", "vizinho", "mas", "pipo-carrinho", "pedagio", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"nena-tambem:foi": "was", "problema:artérias": "arteries", "problema:fechadas": "blocked", "problema:quase": "almost", "pipo-stent:tubinho": "tube", "diferenca:Pra": "For", "diferenca:abre": "opens", "diferenca:desvio": "detour", "diferenca:vó": "Grandma", "ponte:fora": "around", "ponte:ponte": "bypass", "ponte:por": "around", "ponte:vaso": "vessel", "de-onde:a": "the#3", "de-onde:braço": "arm", "de-onde:braço...": "arm", "de-onde:ou": "or", "de-onde:peito": "chest", "de-onde:safena": "saphenous", "reserva:Outros": "Other", "reserva:assumem": "take", "reserva:reserva": "spare", "vizinho:vizinho": "neighbor", "mas:remédio": "medicine", "pipo-carrinho:Posso": "Can", "pedagio:Mas": "But", "pedagio:abraço": "hug", "pedagio:abraço!": "hug", "pedagio:pedágio": "toll", "cta:PONTE": "BYPASS"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/safena/en-v4", ORDEM, { "gancho": e_gancho, "nena-tambem": e_nena_tambem, "problema": e_problema, "pipo-stent": e_pipo_stent, "diferenca": e_diferenca, "ponte": e_ponte, "de-onde": e_de_onde, "pipo-medo": e_pipo_medo, "reserva": e_reserva, "vizinho": e_vizinho, "mas": e_mas, "pipo-carrinho": e_pipo_carrinho, "pedagio": e_pedagio, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/safena/pt-v4", ORDEM, { "gancho": f_gancho, "nena-tambem": f_nena_tambem, "problema": f_problema, "pipo-stent": f_pipo_stent, "diferenca": f_diferenca, "ponte": f_ponte, "de-onde": f_de_onde, "pipo-medo": f_pipo_medo, "reserva": f_reserva, "vizinho": f_vizinho, "mas": f_mas, "pipo-carrinho": f_pipo_carrinho, "pedagio": f_pedagio, "cta": f_cta, "fecho": f_fecho });
