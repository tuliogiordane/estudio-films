// Ep. 14: falas por idioma. Duração de cada cena = fala + 0,3 s; todo evento é preso a uma palavra do words.json.
// PT: public/voice/rim-tx/pt-v4; EN: public/voice/rim-tx/en-v4.
import caixa from "../../../public/voice/rim-tx/pt-v4/caixa.words.json";
import cta from "../../../public/voice/rim-tx/pt-v4/cta.words.json";
import fecho from "../../../public/voice/rim-tx/pt-v4/fecho.words.json";
import gancho from "../../../public/voice/rim-tx/pt-v4/gancho.words.json";
import lugar from "../../../public/voice/rim-tx/pt-v4/lugar.words.json";
import mas from "../../../public/voice/rim-tx/pt-v4/mas.words.json";
import nome from "../../../public/voice/rim-tx/pt-v4/nome.words.json";
import tempo from "../../../public/voice/rim-tx/pt-v4/tempo.words.json";
import tresRins from "../../../public/voice/rim-tx/pt-v4/tres-rins.words.json";
import ureter from "../../../public/voice/rim-tx/pt-v4/ureter.words.json";
import vasos from "../../../public/voice/rim-tx/pt-v4/vasos.words.json";
import velho from "../../../public/voice/rim-tx/pt-v4/velho.words.json";
import caixaEn from "../../../public/voice/rim-tx/en-v4/caixa.words.json";
import ctaEn from "../../../public/voice/rim-tx/en-v4/cta.words.json";
import fechoEn from "../../../public/voice/rim-tx/en-v4/fecho.words.json";
import ganchoEn from "../../../public/voice/rim-tx/en-v4/gancho.words.json";
import lugarEn from "../../../public/voice/rim-tx/en-v4/lugar.words.json";
import masEn from "../../../public/voice/rim-tx/en-v4/mas.words.json";
import nomeEn from "../../../public/voice/rim-tx/en-v4/nome.words.json";
import tempoEn from "../../../public/voice/rim-tx/en-v4/tempo.words.json";
import tresRinsEn from "../../../public/voice/rim-tx/en-v4/tres-rins.words.json";
import ureterEn from "../../../public/voice/rim-tx/en-v4/ureter.words.json";
import vasosEn from "../../../public/voice/rim-tx/en-v4/vasos.words.json";
import velhoEn from "../../../public/voice/rim-tx/en-v4/velho.words.json";
import type { Lang } from "./text";

export const FPS = 30;
export type Fala = { text: string; duration: number; words: { t: number; d: number; text: string }[] };
export const ORDEM = ["gancho", "nome", "velho", "lugar", "caixa", "vasos", "ureter", "tempo", "tres-rins", "mas", "cta", "fecho"] as const;
export type Id = (typeof ORDEM)[number];
export const F_CARTAO = 75;

const PT: Record<Id, Fala> = { gancho, nome, velho, lugar, caixa, vasos, ureter, tempo, "tres-rins": tresRins, mas, cta, fecho };
const EN: Record<Id, Fala> = { gancho: ganchoEn, nome: nomeEn, velho: velhoEn, lugar: lugarEn, caixa: caixaEn, vasos: vasosEn, ureter: ureterEn, tempo: tempoEn, "tres-rins": tresRinsEn, mas: masEn, cta: ctaEn, fecho: fechoEn };
/** null = voz ainda não gerada. */
export const VOZ: Record<Lang, { pasta: string; falas: Record<Id, Fala> } | null> = {
  pt: { pasta: "voice/rim-tx/pt-v4", falas: PT },
  en: { pasta: "voice/rim-tx/en-v4", falas: EN },
};
/** Palavras-marca de cada idioma (a ação começa nelas). */
export const MARCAS: Record<Lang, Record<string, string>> = {
  pt: {
    antigos: "antigos", transplante: "transplante", orgao: "orgao", rins: "rins", doentes: "doentes",
    parte: "parte", frente: "na", gelo: "gelo", sangue: "sangue", perna: "perna", arteria: "arteria", veia: "veia",
    ureter: "ureter", bexiga: "bexiga", duas: "duas", quatro: "quatro", tres: "tres", caso: "caso", ctaTres: "tres",
  },
  en: {
    antigos: "old", transplante: "transplant", orgao: "organ", rins: "kidneys", doentes: "diseased",
    parte: "lower", frente: "at", gelo: "ice", sangue: "blood", perna: "leg", arteria: "artery", veia: "vein",
    ureter: "ureter", bexiga: "bladder", duas: "two", quatro: "four", tres: "three", caso: "case", ctaTres: "three",
  },
};

export const voz = (lang: Lang) => {
  const v = VOZ[lang];
  if (!v) throw new Error(`Ep. 14: voz "${lang}" ainda não gerada (ver falas.ts)`);
  return v;
};
export const framesDe = (f: Fala) => Math.ceil((f.duration + 0.3) * FPS);
const norm = (s: string) => s.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
/** Quadro (local) em que a palavra-marca começa. */
export const marca = (lang: Lang, id: Id, chave: string) => {
  const f = voz(lang).falas[id];
  const alvo = norm(MARCAS[lang][chave] ?? chave);
  const w = f.words.find((x) => norm(x.text) === alvo);
  if (!w) console.warn(`Ep. 14: marca "${chave}" não achada em ${lang}/${id}`);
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
