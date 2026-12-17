// Ep. 13: idioma do bundle (PT por padrão; o entry-en.tsx importa set-en antes de tudo). Vozes e tempos por idioma.
import type { Lang } from "./text";
import pt_gancho from "../../../public/voice/cerebro/pt-v4/gancho.words.json";
import pt_nome from "../../../public/voice/cerebro/pt-v4/nome.words.json";
import pt_porque from "../../../public/voice/cerebro/pt-v4/porque.words.json";
import pt_tumor from "../../../public/voice/cerebro/pt-v4/tumor.words.json";
import pt_estimulo from "../../../public/voice/cerebro/pt-v4/estimulo.words.json";
import pt_tarefas from "../../../public/voice/cerebro/pt-v4/tarefas.words.json";
import pt_marca from "../../../public/voice/cerebro/pt-v4/marca.words.json";
import pt_semReceptor from "../../../public/voice/cerebro/pt-v4/sem-receptor.words.json";
import pt_anestesia from "../../../public/voice/cerebro/pt-v4/anestesia.words.json";
import pt_fases from "../../../public/voice/cerebro/pt-v4/fases.words.json";
import pt_cta from "../../../public/voice/cerebro/pt-v4/cta.words.json";
import pt_fecho from "../../../public/voice/cerebro/pt-v4/fecho.words.json";
import en_gancho from "../../../public/voice/cerebro/en-v4/gancho.words.json";
import en_nome from "../../../public/voice/cerebro/en-v4/nome.words.json";
import en_porque from "../../../public/voice/cerebro/en-v4/porque.words.json";
import en_tumor from "../../../public/voice/cerebro/en-v4/tumor.words.json";
import en_estimulo from "../../../public/voice/cerebro/en-v4/estimulo.words.json";
import en_tarefas from "../../../public/voice/cerebro/en-v4/tarefas.words.json";
import en_marca from "../../../public/voice/cerebro/en-v4/marca.words.json";
import en_semReceptor from "../../../public/voice/cerebro/en-v4/sem-receptor.words.json";
import en_anestesia from "../../../public/voice/cerebro/en-v4/anestesia.words.json";
import en_fases from "../../../public/voice/cerebro/en-v4/fases.words.json";
import en_cta from "../../../public/voice/cerebro/en-v4/cta.words.json";
import en_fecho from "../../../public/voice/cerebro/en-v4/fecho.words.json";

export const LANG: Lang = (globalThis as { __EP13_LANG?: Lang }).__EP13_LANG === "en" ? "en" : "pt";
/** Índice de palavra usado para prender um evento à fala: o do PT e o equivalente na fala em inglês. */
export const ix = (pt: number, en: number) => (LANG === "pt" ? pt : en);
export const voz = (id: string) => `voice/cerebro/${LANG}-v4/${id}.mp3`;
const VOZES = {
  pt: { gancho: pt_gancho, nome: pt_nome, porque: pt_porque, tumor: pt_tumor, estimulo: pt_estimulo, tarefas: pt_tarefas, marca: pt_marca, semReceptor: pt_semReceptor, anestesia: pt_anestesia, fases: pt_fases, cta: pt_cta, fecho: pt_fecho },
  en: { gancho: en_gancho, nome: en_nome, porque: en_porque, tumor: en_tumor, estimulo: en_estimulo, tarefas: en_tarefas, marca: en_marca, semReceptor: en_semReceptor, anestesia: en_anestesia, fases: en_fases, cta: en_cta, fecho: en_fecho },
};
export const FALA = VOZES[LANG];
