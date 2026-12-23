// Falas PT aprovadas (public/voice/amigdalas/pt-v4). Os *.antigo1 NAO entram.
import f_gancho from "../../../public/voice/amigdalas/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/amigdalas/en-v4/gancho.words.json";
import f_onde from "../../../public/voice/amigdalas/pt-v4/onde.words.json";
import e_onde from "../../../public/voice/amigdalas/en-v4/onde.words.json";
import f_caderno from "../../../public/voice/amigdalas/pt-v4/caderno.words.json";
import e_caderno from "../../../public/voice/amigdalas/en-v4/caderno.words.json";
import f_conta from "../../../public/voice/amigdalas/pt-v4/conta.words.json";
import e_conta from "../../../public/voice/amigdalas/en-v4/conta.words.json";
import f_regra from "../../../public/voice/amigdalas/pt-v4/regra.words.json";
import e_regra from "../../../public/voice/amigdalas/en-v4/regra.words.json";
import f_quantas from "../../../public/voice/amigdalas/pt-v4/quantas.words.json";
import e_quantas from "../../../public/voice/amigdalas/en-v4/quantas.words.json";
import f_espera from "../../../public/voice/amigdalas/pt-v4/espera.words.json";
import e_espera from "../../../public/voice/amigdalas/en-v4/espera.words.json";
import f_ronco_zeca from "../../../public/voice/amigdalas/pt-v4/ronco-zeca.words.json";
import e_ronco_zeca from "../../../public/voice/amigdalas/en-v4/ronco-zeca.words.json";
import f_sono from "../../../public/voice/amigdalas/pt-v4/sono.words.json";
import e_sono from "../../../public/voice/amigdalas/en-v4/sono.words.json";
import f_piada_pipo from "../../../public/voice/amigdalas/pt-v4/piada-pipo.words.json";
import e_piada_pipo from "../../../public/voice/amigdalas/en-v4/piada-pipo.words.json";
import f_fim from "../../../public/voice/amigdalas/pt-v4/fim.words.json";
import e_fim from "../../../public/voice/amigdalas/en-v4/fim.words.json";
import f_cta from "../../../public/voice/amigdalas/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/amigdalas/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/amigdalas/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/amigdalas/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "onde", "caderno", "conta", "regra", "quantas", "espera", "ronco-zeca", "sono", "piada-pipo", "fim", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"onde:Abre": "Open", "onde:São": "These", "onde:duas": "two", "caderno:anoto": "log", "conta:febre": "fever", "conta:íngua": "neck", "conta:placa": "white", "conta:exame": "positive", "regra:entra": "comes", "regra:sete": "seven", "regra:várias": "several", "espera:Por": "For", "espera:ano": "year", "ronco-zeca:trator": "tractor", "sono:pausas": "pauses", "sono:é": "is", "piada-pipo:E": "So", "piada-pipo:motor": "engine", "piada-pipo:sorvete": "ice", "fim:Sorvete": "ice", "fim:cirurgia": "surgery", "fim:toma": "without", "cta:GARGANTA": "THROAT"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/amigdalas/en-v4", ORDEM, { "gancho": e_gancho, "onde": e_onde, "caderno": e_caderno, "conta": e_conta, "regra": e_regra, "quantas": e_quantas, "espera": e_espera, "ronco-zeca": e_ronco_zeca, "sono": e_sono, "piada-pipo": e_piada_pipo, "fim": e_fim, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/amigdalas/pt-v4", ORDEM, { "gancho": f_gancho, "onde": f_onde, "caderno": f_caderno, "conta": f_conta, "regra": f_regra, "quantas": f_quantas, "espera": f_espera, "ronco-zeca": f_ronco_zeca, "sono": f_sono, "piada-pipo": f_piada_pipo, "fim": f_fim, "cta": f_cta, "fecho": f_fecho });
