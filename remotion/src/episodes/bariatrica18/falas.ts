// Falas PT aprovadas (public/voice/bariatrica/pt-v4). Os *.antigo1 NAO entram.
import f_gancho from "../../../public/voice/bariatrica/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/bariatrica/en-v4/gancho.words.json";
import f_depende from "../../../public/voice/bariatrica/pt-v4/depende.words.json";
import e_depende from "../../../public/voice/bariatrica/en-v4/depende.words.json";
import f_manga from "../../../public/voice/bariatrica/pt-v4/manga.words.json";
import e_manga from "../../../public/voice/bariatrica/en-v4/manga.words.json";
import f_manga_caminho from "../../../public/voice/bariatrica/pt-v4/manga-caminho.words.json";
import e_manga_caminho from "../../../public/voice/bariatrica/en-v4/manga-caminho.words.json";
import f_e_a_outra from "../../../public/voice/bariatrica/pt-v4/e-a-outra.words.json";
import e_e_a_outra from "../../../public/voice/bariatrica/en-v4/e-a-outra.words.json";
import f_bypass from "../../../public/voice/bariatrica/pt-v4/bypass.words.json";
import e_bypass from "../../../public/voice/bariatrica/en-v4/bypass.words.json";
import f_bypass_liga from "../../../public/voice/bariatrica/pt-v4/bypass-liga.words.json";
import e_bypass_liga from "../../../public/voice/bariatrica/en-v4/bypass-liga.words.json";
import f_resto_pergunta from "../../../public/voice/bariatrica/pt-v4/resto-pergunta.words.json";
import e_resto_pergunta from "../../../public/voice/bariatrica/en-v4/resto-pergunta.words.json";
import f_resto from "../../../public/voice/bariatrica/pt-v4/resto.words.json";
import e_resto from "../../../public/voice/bariatrica/en-v4/resto.words.json";
import f_piada from "../../../public/voice/bariatrica/pt-v4/piada.words.json";
import e_piada from "../../../public/voice/bariatrica/en-v4/piada.words.json";
import f_mas from "../../../public/voice/bariatrica/pt-v4/mas.words.json";
import e_mas from "../../../public/voice/bariatrica/en-v4/mas.words.json";
import f_decisao from "../../../public/voice/bariatrica/pt-v4/decisao.words.json";
import e_decisao from "../../../public/voice/bariatrica/en-v4/decisao.words.json";
import f_cta from "../../../public/voice/bariatrica/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/bariatrica/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/bariatrica/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/bariatrica/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "depende", "manga", "manga-caminho", "e-a-outra", "bypass", "bypass-liga", "resto-pergunta", "resto", "piada", "mas", "decisao", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"depende:Olha": "Look", "depende:duas": "two", "depende:estas": "these", "manga:retirada": "removed", "e-a-outra:outra": "other", "bypass:bolsinha": "pouch", "bypass:separa": "separates", "bypass-liga:ligada": "connected", "bypass-liga:trecho": "section", "resto:comida": "Food", "resto:lado": "side", "piada:hóspedes": "room", "mas:sua": "your", "decisao:lista": "list", "cta:ESTÔMAGO": "STOMACH"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/bariatrica/en-v4", ORDEM, { "gancho": e_gancho, "depende": e_depende, "manga": e_manga, "manga-caminho": e_manga_caminho, "e-a-outra": e_e_a_outra, "bypass": e_bypass, "bypass-liga": e_bypass_liga, "resto-pergunta": e_resto_pergunta, "resto": e_resto, "piada": e_piada, "mas": e_mas, "decisao": e_decisao, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/bariatrica/pt-v4", ORDEM, { "gancho": f_gancho, "depende": f_depende, "manga": f_manga, "manga-caminho": f_manga_caminho, "e-a-outra": f_e_a_outra, "bypass": f_bypass, "bypass-liga": f_bypass_liga, "resto-pergunta": f_resto_pergunta, "resto": f_resto, "piada": f_piada, "mas": f_mas, "decisao": f_decisao, "cta": f_cta, "fecho": f_fecho });
