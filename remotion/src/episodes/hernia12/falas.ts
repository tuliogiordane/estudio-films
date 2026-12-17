// Ep. 12: falas PT (public/voice/hernia/pt-v4).
import f_gancho from "../../../public/voice/hernia/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/hernia/en-v4/gancho.words.json";
import f_pergunta_lupa from "../../../public/voice/hernia/pt-v4/pergunta-lupa.words.json";
import e_pergunta_lupa from "../../../public/voice/hernia/en-v4/pergunta-lupa.words.json";
import f_piada from "../../../public/voice/hernia/pt-v4/piada.words.json";
import e_piada from "../../../public/voice/hernia/en-v4/piada.words.json";
import f_nome from "../../../public/voice/hernia/pt-v4/nome.words.json";
import e_nome from "../../../public/voice/hernia/en-v4/nome.words.json";
import f_passagem from "../../../public/voice/hernia/pt-v4/passagem.words.json";
import e_passagem from "../../../public/voice/hernia/en-v4/passagem.words.json";
import f_forca_deita from "../../../public/voice/hernia/pt-v4/forca-deita.words.json";
import e_forca_deita from "../../../public/voice/hernia/en-v4/forca-deita.words.json";
import f_sozinho from "../../../public/voice/hernia/pt-v4/sozinho.words.json";
import e_sozinho from "../../../public/voice/hernia/en-v4/sozinho.words.json";
import f_nao_fecha from "../../../public/voice/hernia/pt-v4/nao-fecha.words.json";
import e_nao_fecha from "../../../public/voice/hernia/en-v4/nao-fecha.words.json";
import f_logo from "../../../public/voice/hernia/pt-v4/logo.words.json";
import e_logo from "../../../public/voice/hernia/en-v4/logo.words.json";
import f_dormir from "../../../public/voice/hernia/pt-v4/dormir.words.json";
import e_dormir from "../../../public/voice/hernia/en-v4/dormir.words.json";
import f_mesmo_dia from "../../../public/voice/hernia/pt-v4/mesmo-dia.words.json";
import e_mesmo_dia from "../../../public/voice/hernia/en-v4/mesmo-dia.words.json";
import f_piada2 from "../../../public/voice/hernia/pt-v4/piada2.words.json";
import e_piada2 from "../../../public/voice/hernia/en-v4/piada2.words.json";
import f_urgencia from "../../../public/voice/hernia/pt-v4/urgencia.words.json";
import e_urgencia from "../../../public/voice/hernia/en-v4/urgencia.words.json";
import f_cta from "../../../public/voice/hernia/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/hernia/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/hernia/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/hernia/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "pergunta-lupa", "piada", "nome", "passagem", "forca-deita", "sozinho", "nao-fecha", "logo", "dormir", "mesmo-dia", "piada2", "urgencia", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"cta:CAROÇO": "LUMP", "forca-deita:Deitado": "Calm", "forca-deita:escapa": "pops", "forca-deita:força": "Push", "forca-deita:pedacinho": "bit", "forca-deita:volta": "back", "logo:anestesia": "anesthesia", "logo:corte": "cut", "logo:fecha": "closes", "logo:logo": "soon", "logo:portinha": "door", "mesmo-dia:casa": "home", "nao-fecha:filho": "sweetie", "nao-fecha:tem": "needs", "nome:hérnia": "hernia", "passagem:Antes": "Before", "passagem:Na": "Yours", "passagem:fechar": "close", "passagem:passagem": "passage", "passagem:portinha": "door", "piada:esconde-esconde": "hide-and-seek", "piada:some": "hides", "piada2:desenho": "cartoons", "urgencia:dor": "painful", "urgencia:duro": "hard", "urgencia:emergência": "Emergency", "urgencia:volta": "back", "urgencia:vômito": "vomiting", "urgencia:É": "Emergency"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/hernia/en-v4", ORDEM, { "gancho": e_gancho, "pergunta-lupa": e_pergunta_lupa, "piada": e_piada, "nome": e_nome, "passagem": e_passagem, "forca-deita": e_forca_deita, "sozinho": e_sozinho, "nao-fecha": e_nao_fecha, "logo": e_logo, "dormir": e_dormir, "mesmo-dia": e_mesmo_dia, "piada2": e_piada2, "urgencia": e_urgencia, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/hernia/pt-v4", ORDEM, { "gancho": f_gancho, "pergunta-lupa": f_pergunta_lupa, "piada": f_piada, "nome": f_nome, "passagem": f_passagem, "forca-deita": f_forca_deita, "sozinho": f_sozinho, "nao-fecha": f_nao_fecha, "logo": f_logo, "dormir": f_dormir, "mesmo-dia": f_mesmo_dia, "piada2": f_piada2, "urgencia": f_urgencia, "cta": f_cta, "fecho": f_fecho });
