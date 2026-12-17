// Ep. 16: falas PT (public/voice/coracao-tx/pt-v4).
import f_gancho from "../../../public/voice/coracao-tx/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/coracao-tx/en-v4/gancho.words.json";
import f_nome from "../../../public/voice/coracao-tx/pt-v4/nome.words.json";
import e_nome from "../../../public/voice/coracao-tx/en-v4/nome.words.json";
import f_maquina from "../../../public/voice/coracao-tx/pt-v4/maquina.words.json";
import e_maquina from "../../../public/voice/coracao-tx/en-v4/maquina.words.json";
import f_piada from "../../../public/voice/coracao-tx/pt-v4/piada.words.json";
import e_piada from "../../../public/voice/coracao-tx/en-v4/piada.words.json";
import f_resposta from "../../../public/voice/coracao-tx/pt-v4/resposta.words.json";
import e_resposta from "../../../public/voice/coracao-tx/en-v4/resposta.words.json";
import f_sai from "../../../public/voice/coracao-tx/pt-v4/sai.words.json";
import e_sai from "../../../public/voice/coracao-tx/en-v4/sai.words.json";
import f_pressa from "../../../public/voice/coracao-tx/pt-v4/pressa.words.json";
import e_pressa from "../../../public/voice/coracao-tx/en-v4/pressa.words.json";
import f_entra from "../../../public/voice/coracao-tx/pt-v4/entra.words.json";
import e_entra from "../../../public/voice/coracao-tx/en-v4/entra.words.json";
import f_devolve from "../../../public/voice/coracao-tx/pt-v4/devolve.words.json";
import e_devolve from "../../../public/voice/coracao-tx/en-v4/devolve.words.json";
import f_internacao from "../../../public/voice/coracao-tx/pt-v4/internacao.words.json";
import e_internacao from "../../../public/voice/coracao-tx/en-v4/internacao.words.json";
import f_remedio from "../../../public/voice/coracao-tx/pt-v4/remedio.words.json";
import e_remedio from "../../../public/voice/coracao-tx/en-v4/remedio.words.json";
import f_piada2 from "../../../public/voice/coracao-tx/pt-v4/piada2.words.json";
import e_piada2 from "../../../public/voice/coracao-tx/en-v4/piada2.words.json";
import f_resposta2 from "../../../public/voice/coracao-tx/pt-v4/resposta2.words.json";
import e_resposta2 from "../../../public/voice/coracao-tx/en-v4/resposta2.words.json";
import f_cta from "../../../public/voice/coracao-tx/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/coracao-tx/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/coracao-tx/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/coracao-tx/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "nome", "maquina", "piada", "resposta", "sai", "pressa", "entra", "devolve", "internacao", "remedio", "piada2", "resposta2", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"cta:BATIDA": "BEAT", "cta:manda": "send", "devolve:bate": "beats", "devolve:devolve": "hands", "entra:aos": "to", "entra:costurados": "stitched", "entra:lugar": "spot", "entra:seus": "yours", "entra:vasos": "vessels", "gancho:coração": "heart", "internacao:internação": "hospital", "maquina:coração": "heart", "maquina:pulmão": "lungs", "nome:transplante": "transplant", "piada:lição": "homework", "pressa:poucas": "few", "remedio:remédio": "medicine", "remedio:todo": "every", "remedio:vida": "life", "resposta:sua": "yours", "resposta2:equipe": "team", "sai:coração": "heart", "sai:máquina": "machine"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/coracao-tx/en-v4", ORDEM, { "gancho": e_gancho, "nome": e_nome, "maquina": e_maquina, "piada": e_piada, "resposta": e_resposta, "sai": e_sai, "pressa": e_pressa, "entra": e_entra, "devolve": e_devolve, "internacao": e_internacao, "remedio": e_remedio, "piada2": e_piada2, "resposta2": e_resposta2, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/coracao-tx/pt-v4", ORDEM, { "gancho": f_gancho, "nome": f_nome, "maquina": f_maquina, "piada": f_piada, "resposta": f_resposta, "sai": f_sai, "pressa": f_pressa, "entra": f_entra, "devolve": f_devolve, "internacao": f_internacao, "remedio": f_remedio, "piada2": f_piada2, "resposta2": f_resposta2, "cta": f_cta, "fecho": f_fecho });
