// Ep. 17: falas PT (public/voice/cabelo-tx/pt-v4).
import f_gancho from "../../../public/voice/cabelo-tx/pt-v4/gancho.words.json";
import e_gancho from "../../../public/voice/cabelo-tx/en-v4/gancho.words.json";
import f_nome from "../../../public/voice/cabelo-tx/pt-v4/nome.words.json";
import e_nome from "../../../public/voice/cabelo-tx/en-v4/nome.words.json";
import f_piada from "../../../public/voice/cabelo-tx/pt-v4/piada.words.json";
import e_piada from "../../../public/voice/cabelo-tx/en-v4/piada.words.json";
import f_dht from "../../../public/voice/cabelo-tx/pt-v4/dht.words.json";
import e_dht from "../../../public/voice/cabelo-tx/en-v4/dht.words.json";
import f_resiste from "../../../public/voice/cabelo-tx/pt-v4/resiste.words.json";
import e_resiste from "../../../public/voice/cabelo-tx/en-v4/resiste.words.json";
import f_planta from "../../../public/voice/cabelo-tx/pt-v4/planta.words.json";
import e_planta from "../../../public/voice/cabelo-tx/en-v4/planta.words.json";
import f_leva from "../../../public/voice/cabelo-tx/pt-v4/leva.words.json";
import e_leva from "../../../public/voice/cabelo-tx/en-v4/leva.words.json";
import f_queda from "../../../public/voice/cabelo-tx/pt-v4/queda.words.json";
import e_queda from "../../../public/voice/cabelo-tx/en-v4/queda.words.json";
import f_piada2 from "../../../public/voice/cabelo-tx/pt-v4/piada2.words.json";
import e_piada2 from "../../../public/voice/cabelo-tx/en-v4/piada2.words.json";
import f_volta from "../../../public/voice/cabelo-tx/pt-v4/volta.words.json";
import e_volta from "../../../public/voice/cabelo-tx/en-v4/volta.words.json";
import f_final from "../../../public/voice/cabelo-tx/pt-v4/final.words.json";
import e_final from "../../../public/voice/cabelo-tx/en-v4/final.words.json";
import f_caso from "../../../public/voice/cabelo-tx/pt-v4/caso.words.json";
import e_caso from "../../../public/voice/cabelo-tx/en-v4/caso.words.json";
import f_cta from "../../../public/voice/cabelo-tx/pt-v4/cta.words.json";
import e_cta from "../../../public/voice/cabelo-tx/en-v4/cta.words.json";
import f_fecho from "../../../public/voice/cabelo-tx/pt-v4/fecho.words.json";
import e_fecho from "../../../public/voice/cabelo-tx/en-v4/fecho.words.json";
import { LANG } from "../lote/lang";
import { episodio } from "../lote/montagem";

export const ORDEM = ["gancho", "nome", "piada", "dht", "resiste", "planta", "leva", "queda", "piada2", "volta", "final", "caso", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
const MARCAS_EN: Record<string, string> = {"caso:a": "the", "caso:área": "area", "cta:RAIZ": "ROOTS", "cta:confere": "checks", "dht:DHT": "DHT", "dht:encolhendo": "shrinks", "dht:vai": "slowly", "final:ano": "year", "final:um": "a", "leva:resistentes": "resistant", "nome:os": "the", "nome:transplante": "transplant", "piada2:demissão": "quit", "planta:deles": "them", "planta:onde": "where", "planta:planta": "plants", "planta:tira": "takes", "queda:muitos": "many", "queda:primeiras": "first", "resiste:os": "ones", "resiste:resistir": "resist", "volta:voltam": "grow"};
export const EP = LANG === "en"
  ? episodio<Id>("voice/cabelo-tx/en-v4", ORDEM, { "gancho": e_gancho, "nome": e_nome, "piada": e_piada, "dht": e_dht, "resiste": e_resiste, "planta": e_planta, "leva": e_leva, "queda": e_queda, "piada2": e_piada2, "volta": e_volta, "final": e_final, "caso": e_caso, "cta": e_cta, "fecho": e_fecho }, MARCAS_EN)
  : episodio<Id>("voice/cabelo-tx/pt-v4", ORDEM, { "gancho": f_gancho, "nome": f_nome, "piada": f_piada, "dht": f_dht, "resiste": f_resiste, "planta": f_planta, "leva": f_leva, "queda": f_queda, "piada2": f_piada2, "volta": f_volta, "final": f_final, "caso": f_caso, "cta": f_cta, "fecho": f_fecho });
