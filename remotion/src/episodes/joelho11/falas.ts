// Falas PT aprovadas (public/voice/joelho/pt-v4). Os *.antigo1 NAO entram.
import f_gancho from "../../../public/voice/joelho/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/joelho/en-v4/gancho.words.json";
import f_lista from "../../../public/voice/joelho/pt-v4/lista.words.json";
import e_lista from "../../../public/voice/joelho/en-v4/lista.words.json";
import f_antes from "../../../public/voice/joelho/pt-v4/antes.words.json";
import e_antes from "../../../public/voice/joelho/en-v4/antes.words.json";
import f_cartilagem from "../../../public/voice/joelho/pt-v4/cartilagem.words.json";
import e_cartilagem from "../../../public/voice/joelho/en-v4/cartilagem.words.json";
import f_surpresa from "../../../public/voice/joelho/pt-v4/surpresa.words.json";
import e_surpresa from "../../../public/voice/joelho/en-v4/surpresa.words.json";
import f_pecas from "../../../public/voice/joelho/pt-v4/pecas.words.json";
import e_pecas from "../../../public/voice/joelho/en-v4/pecas.words.json";
import f_bionica from "../../../public/voice/joelho/pt-v4/bionica.words.json";
import e_bionica from "../../../public/voice/joelho/en-v4/bionica.words.json";
import f_andador from "../../../public/voice/joelho/pt-v4/andador.words.json";
import e_andador from "../../../public/voice/joelho/en-v4/andador.words.json";
import f_tempo from "../../../public/voice/joelho/pt-v4/tempo.words.json";
import e_tempo from "../../../public/voice/joelho/en-v4/tempo.words.json";
import f_mas from "../../../public/voice/joelho/pt-v4/mas.words.json";
import e_mas from "../../../public/voice/joelho/en-v4/mas.words.json";
import f_decisao from "../../../public/voice/joelho/pt-v4/decisao.words.json";
import e_decisao from "../../../public/voice/joelho/en-v4/decisao.words.json";
import f_piada from "../../../public/voice/joelho/pt-v4/piada.words.json";
import e_piada from "../../../public/voice/joelho/en-v4/piada.words.json";
import f_resposta_piada from "../../../public/voice/joelho/pt-v4/resposta-piada.words.json";
import e_resposta_piada from "../../../public/voice/joelho/en-v4/resposta-piada.words.json";
import f_cta from "../../../public/voice/joelho/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/joelho/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/joelho/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/joelho/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "lista", "antes", "cartilagem", "surpresa", "pecas", "bionica", "andador", "tempo", "mas", "decisao", "piada", "resposta-piada", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"lista:lista": "list", "antes:fisioterapia": "therapy", "antes:não": "won't", "antes:remédio": "Pills", "cartilagem:cartilagem": "cartilage", "surpresa:Só": "Only", "pecas:deslizar": "glides", "pecas:metal": "Metal", "pecas:plástico": "plastic", "pecas:pontas": "ends", "bionica:Vou": "I'm", "bionica:biônica": "bionic", "andador:anda": "walk", "tempo:3": "3", "tempo:Recuperação": "Full", "tempo:meses": "months", "tempo:semanas": "weeks", "mas:correr": "running", "mas:pular": "jumping", "decisao:Pista": "Dance", "resposta-piada:Até": "Until", "resposta-piada:andador": "walker", "resposta-piada:aposentar": "retires", "cta:JOELHO": "KNEE"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/joelho/en-v4", ORDEM, { "gancho": e_gancho, "lista": e_lista, "antes": e_antes, "cartilagem": e_cartilagem, "surpresa": e_surpresa, "pecas": e_pecas, "bionica": e_bionica, "andador": e_andador, "tempo": e_tempo, "mas": e_mas, "decisao": e_decisao, "piada": e_piada, "resposta-piada": e_resposta_piada, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/joelho/pt-v4", ORDEM, { "gancho": f_gancho, "lista": f_lista, "antes": f_antes, "cartilagem": f_cartilagem, "surpresa": f_surpresa, "pecas": f_pecas, "bionica": f_bionica, "andador": f_andador, "tempo": f_tempo, "mas": f_mas, "decisao": f_decisao, "piada": f_piada, "resposta-piada": f_resposta_piada, "cta": f_cta, "fecho": f_fecho });
