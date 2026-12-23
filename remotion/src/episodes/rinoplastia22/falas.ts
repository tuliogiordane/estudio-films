// Falas PT aprovadas (public/voice/rinoplastia/pt-v4).
import f_gancho from "../../../public/voice/rinoplastia/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/rinoplastia/en-v4/gancho.words.json";
import f_mao_unica from "../../../public/voice/rinoplastia/pt-v4/mao-unica.words.json";
import e_mao_unica from "../../../public/voice/rinoplastia/en-v4/mao-unica.words.json";
import f_septo from "../../../public/voice/rinoplastia/pt-v4/septo.words.json";
import e_septo from "../../../public/voice/rinoplastia/en-v4/septo.words.json";
import f_bolada from "../../../public/voice/rinoplastia/pt-v4/bolada.words.json";
import e_bolada from "../../../public/voice/rinoplastia/en-v4/bolada.words.json";
import f_spray from "../../../public/voice/rinoplastia/pt-v4/spray.words.json";
import e_spray from "../../../public/voice/rinoplastia/en-v4/spray.words.json";
import f_nao_so_formato from "../../../public/voice/rinoplastia/pt-v4/nao-so-formato.words.json";
import e_nao_so_formato from "../../../public/voice/rinoplastia/en-v4/nao-so-formato.words.json";
import f_por_dentro from "../../../public/voice/rinoplastia/pt-v4/por-dentro.words.json";
import e_por_dentro from "../../../public/voice/rinoplastia/en-v4/por-dentro.words.json";
import f_zeca_formato from "../../../public/voice/rinoplastia/pt-v4/zeca-formato.words.json";
import e_zeca_formato from "../../../public/voice/rinoplastia/en-v4/zeca-formato.words.json";
import f_bel_gosta from "../../../public/voice/rinoplastia/pt-v4/bel-gosta.words.json";
import e_bel_gosta from "../../../public/voice/rinoplastia/en-v4/bel-gosta.words.json";
import f_tala from "../../../public/voice/rinoplastia/pt-v4/tala.words.json";
import e_tala from "../../../public/voice/rinoplastia/en-v4/tala.words.json";
import f_mas from "../../../public/voice/rinoplastia/pt-v4/mas.words.json";
import e_mas from "../../../public/voice/rinoplastia/en-v4/mas.words.json";
import f_autorretrato from "../../../public/voice/rinoplastia/pt-v4/autorretrato.words.json";
import e_autorretrato from "../../../public/voice/rinoplastia/en-v4/autorretrato.words.json";
import f_cta from "../../../public/voice/rinoplastia/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/rinoplastia/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/rinoplastia/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/rinoplastia/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "mao-unica", "septo", "bolada", "spray", "nao-so-formato", "por-dentro", "zeca-formato", "bel-gosta", "tala", "mas", "autorretrato", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"mao-unica:mão": "one-way", "mao-unica:respirar": "breathing", "mao-unica:respirar:": "breathing", "septo:essa": "this", "septo:parede": "wall", "septo:É": "It's", "bolada:aperta": "squeezes", "bolada:bolada": "volleyball", "bolada:entortou": "bent", "spray:já": "just", "nao-so-formato:abrir": "clear", "nao-so-formato:ar": "air", "nao-so-formato:formato": "shape", "nao-so-formato:formato:": "shape", "por-dentro:Os": "Cuts", "por-dentro:cortes": "Cuts", "por-dentro:endireita": "straightens", "por-dentro:narinas.": "nostrils", "por-dentro:por": "inside", "por-dentro:septo": "septum", "bel-gosta:ar": "air", "tala:por": "for", "tala:semanas": "two", "tala:uma": "a#0", "mas:O": "The#1", "mas:ano.": "year", "mas:arroxear": "bruise", "mas:final": "final", "mas:inchar": "swell", "mas:olhos.": "eyes", "mas:resultado": "result", "autorretrato:O": "The#0", "autorretrato:vai": "will", "autorretrato:brinquedo": "toy", "autorretrato:brinquedo!": "toy", "cta:NARIZ": "NOSE"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/rinoplastia/en-v4", ORDEM, { "gancho": e_gancho, "mao-unica": e_mao_unica, "septo": e_septo, "bolada": e_bolada, "spray": e_spray, "nao-so-formato": e_nao_so_formato, "por-dentro": e_por_dentro, "zeca-formato": e_zeca_formato, "bel-gosta": e_bel_gosta, "tala": e_tala, "mas": e_mas, "autorretrato": e_autorretrato, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/rinoplastia/pt-v4", ORDEM, { "gancho": f_gancho, "mao-unica": f_mao_unica, "septo": f_septo, "bolada": f_bolada, "spray": f_spray, "nao-so-formato": f_nao_so_formato, "por-dentro": f_por_dentro, "zeca-formato": f_zeca_formato, "bel-gosta": f_bel_gosta, "tala": f_tala, "mas": f_mas, "autorretrato": f_autorretrato, "cta": f_cta, "fecho": f_fecho });
