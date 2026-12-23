// Falas PT aprovadas (public/voice/amigdalas-cirurgia/pt-v4).
import f_gancho from "../../../public/voice/amigdalas-cirurgia/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/amigdalas-cirurgia/en-v4/gancho.words.json";
import f_considerar from "../../../public/voice/amigdalas-cirurgia/pt-v4/considerar.words.json";
import e_considerar from "../../../public/voice/amigdalas-cirurgia/en-v4/considerar.words.json";
import f_consulta from "../../../public/voice/amigdalas-cirurgia/pt-v4/consulta.words.json";
import e_consulta from "../../../public/voice/amigdalas-cirurgia/en-v4/consulta.words.json";
import f_medo from "../../../public/voice/amigdalas-cirurgia/pt-v4/medo.words.json";
import e_medo from "../../../public/voice/amigdalas-cirurgia/en-v4/medo.words.json";
import f_anestesia from "../../../public/voice/amigdalas-cirurgia/pt-v4/anestesia.words.json";
import e_anestesia from "../../../public/voice/amigdalas-cirurgia/en-v4/anestesia.words.json";
import f_como from "../../../public/voice/amigdalas-cirurgia/pt-v4/como.words.json";
import e_como from "../../../public/voice/amigdalas-cirurgia/en-v4/como.words.json";
import f_recuperacao from "../../../public/voice/amigdalas-cirurgia/pt-v4/recuperacao.words.json";
import e_recuperacao from "../../../public/voice/amigdalas-cirurgia/en-v4/recuperacao.words.json";
import f_premio from "../../../public/voice/amigdalas-cirurgia/pt-v4/premio.words.json";
import e_premio from "../../../public/voice/amigdalas-cirurgia/en-v4/premio.words.json";
import f_gelado from "../../../public/voice/amigdalas-cirurgia/pt-v4/gelado.words.json";
import e_gelado from "../../../public/voice/amigdalas-cirurgia/en-v4/gelado.words.json";
import f_piada_zeca from "../../../public/voice/amigdalas-cirurgia/pt-v4/piada-zeca.words.json";
import e_piada_zeca from "../../../public/voice/amigdalas-cirurgia/en-v4/piada-zeca.words.json";
import f_alerta from "../../../public/voice/amigdalas-cirurgia/pt-v4/alerta.words.json";
import e_alerta from "../../../public/voice/amigdalas-cirurgia/en-v4/alerta.words.json";
import f_fim from "../../../public/voice/amigdalas-cirurgia/pt-v4/fim.words.json";
import e_fim from "../../../public/voice/amigdalas-cirurgia/en-v4/fim.words.json";
import f_cta from "../../../public/voice/amigdalas-cirurgia/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/amigdalas-cirurgia/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/amigdalas-cirurgia/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/amigdalas-cirurgia/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "considerar", "consulta", "medo", "anestesia", "como", "recuperacao", "premio", "gelado", "piada-zeca", "alerta", "fim", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"considerar:Mas": "First", "considerar:cirurgia": "surgery", "considerar:número": "when", "consulta:crises": "episodes", "consulta:e": "and", "consulta:examina": "examines", "consulta:operar": "surgery", "anestesia:anestesia": "anesthesia", "anestesia:dorme": "sleep", "como:Em": "Most", "como:arranhão": "scratch", "como:saem": "come", "recuperacao:Beber": "Drinking", "premio:prêmio": "prize", "gelado:Crocante": "Crunchy", "gelado:Gelado": "Cold", "gelado:gelatina": "jelly", "gelado:picolé": "popsicles", "gelado:sorvete": "ice", "piada-zeca:Me": "Can", "alerta:sangue": "blood", "fim:Obrigado": "Thanks", "fim:amígdalas": "tonsils", "cta:SORVETE": "ICE"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/amigdalas-cirurgia/en-v4", ORDEM, { "gancho": e_gancho, "considerar": e_considerar, "consulta": e_consulta, "medo": e_medo, "anestesia": e_anestesia, "como": e_como, "recuperacao": e_recuperacao, "premio": e_premio, "gelado": e_gelado, "piada-zeca": e_piada_zeca, "alerta": e_alerta, "fim": e_fim, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/amigdalas-cirurgia/pt-v4", ORDEM, { "gancho": f_gancho, "considerar": f_considerar, "consulta": f_consulta, "medo": f_medo, "anestesia": f_anestesia, "como": f_como, "recuperacao": f_recuperacao, "premio": f_premio, "gelado": f_gelado, "piada-zeca": f_piada_zeca, "alerta": f_alerta, "fim": f_fim, "cta": f_cta, "fecho": f_fecho });
