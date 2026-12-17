// Ep. 15: falas por idioma. Duração de cada cena = fala + 0,3 s; todo evento é preso a uma palavra do words.json.
// PT: public/voice/vesicula15/pt-v4; EN: public/voice/vesicula15/en-v4.
import bile from "../../../public/voice/vesicula15/pt-v4/bile.words.json";
import bolsinha from "../../../public/voice/vesicula15/pt-v4/bolsinha.words.json";
import caminho from "../../../public/voice/vesicula15/pt-v4/caminho.words.json";
import cta from "../../../public/voice/vesicula15/pt-v4/cta.words.json";
import diarreia from "../../../public/voice/vesicula15/pt-v4/diarreia.words.json";
import fecho from "../../../public/voice/vesicula15/pt-v4/fecho.words.json";
import gancho from "../../../public/voice/vesicula15/pt-v4/gancho.words.json";
import gordura from "../../../public/voice/vesicula15/pt-v4/gordura.words.json";
import guarda from "../../../public/voice/vesicula15/pt-v4/guarda.words.json";
import pedra from "../../../public/voice/vesicula15/pt-v4/pedra.words.json";
import solta from "../../../public/voice/vesicula15/pt-v4/solta.words.json";
import vida from "../../../public/voice/vesicula15/pt-v4/vida.words.json";
import ganchoEn from "../../../public/voice/vesicula15/en-v4/gancho.words.json";
import bolsinhaEn from "../../../public/voice/vesicula15/en-v4/bolsinha.words.json";
import bileEn from "../../../public/voice/vesicula15/en-v4/bile.words.json";
import guardaEn from "../../../public/voice/vesicula15/en-v4/guarda.words.json";
import soltaEn from "../../../public/voice/vesicula15/en-v4/solta.words.json";
import pedraEn from "../../../public/voice/vesicula15/en-v4/pedra.words.json";
import caminhoEn from "../../../public/voice/vesicula15/en-v4/caminho.words.json";
import vidaEn from "../../../public/voice/vesicula15/en-v4/vida.words.json";
import gorduraEn from "../../../public/voice/vesicula15/en-v4/gordura.words.json";
import diarreiaEn from "../../../public/voice/vesicula15/en-v4/diarreia.words.json";
import ctaEn from "../../../public/voice/vesicula15/en-v4/cta.words.json";
import fechoEn from "../../../public/voice/vesicula15/en-v4/fecho.words.json";
import type { Lang } from "./text";

export const FPS = 30;
export type Fala = { text: string; duration: number; words: { t: number; d: number; text: string }[] };
export const ORDEM = ["gancho", "bolsinha", "bile", "guarda", "solta", "pedra", "caminho", "vida", "gordura", "diarreia", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
export const F_CARTAO = 75;

const PT: Record<Id, Fala> = { gancho, bolsinha, bile, guarda, solta, pedra, caminho, vida, gordura, diarreia, cta, fecho };
const EN: Record<Id, Fala> = { gancho: ganchoEn, bolsinha: bolsinhaEn, bile: bileEn, guarda: guardaEn, solta: soltaEn, pedra: pedraEn, caminho: caminhoEn, vida: vidaEn, gordura: gorduraEn, diarreia: diarreiaEn, cta: ctaEn, fecho: fechoEn };
/** null = voz ainda não gerada. */
export const VOZ: Record<Lang, { pasta: string; falas: Record<Id, Fala> } | null> = {
  pt: { pasta: "voice/vesicula15/pt-v4", falas: PT },
  en: { pasta: "voice/vesicula15/en-v4", falas: EN },
};
/** Palavras-marca de cada idioma (a ação começa nelas). */
export const MARCAS: Record<Lang, Record<string, string>> = {
  pt: {
    bolsinha: "bolsinha", abaixo: "abaixo", produz: "produz", bile: "bile", digerir: "digerir", guarda: "guarda", reservatorio: "reservatorio",
    come: "come", aperta: "aperta", solta: "solta", intestino: "intestino", travam: "travam", sem: "sem", direto: "direto", desce: "desce", parada: "parada",
    comeco: "comeco", muita: "muita", mal: "mal", passa: "passa", tempo: "tempo", orgao: "orgao",
  },
  en: {
    bolsinha: "pouch", abaixo: "under", produz: "makes", bile: "bile", digerir: "digest", guarda: "stores", reservatorio: "reservoir",
    come: "eat", aperta: "squeezes", solta: "sends", intestino: "intestine", travam: "block", sem: "without", direto: "straight", desce: "flows", parada: "stop",
    comeco: "first", muita: "lot", mal: "well", passa: "passes", tempo: "time", orgao: "organ",
  },
};

export const voz = (lang: Lang) => {
  const v = VOZ[lang];
  if (!v) throw new Error(`Ep. 15: voz "${lang}" ainda não gerada (ver falas.ts)`);
  return v;
};
export const framesDe = (f: Fala) => Math.ceil((f.duration + 0.3) * FPS);
const norm = (s: string) => s.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
/** Quadro (local) em que a palavra-marca começa. */
export const marca = (lang: Lang, id: Id, chave: string) => {
  const f = voz(lang).falas[id];
  const alvo = norm(MARCAS[lang][chave] ?? chave);
  const w = f.words.find((x) => norm(x.text) === alvo);
  if (!w) console.warn(`Ep. 15: marca "${chave}" não achada em ${lang}/${id}`);
  return Math.round((w ? w.t : f.duration * 0.5) * FPS);
};
export const linhaDoTempo = (lang: Lang) => {
  let t = 0;
  const cenas = ORDEM.map((id) => {
    const n = framesDe(voz(lang).falas[id]);
    const c = { id, de: t, n };
    t += n;
    return c;
  });
  return { cenas, cartao: t, total: t + F_CARTAO };
};
