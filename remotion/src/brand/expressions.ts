/** Expressões do elenco = pesos (0..1) dos morph targets dos GLB (blender/face.py, face_v3.py).
 * Chaves: blink, blinkL, blinkR, squint, wide (olhos) · lookLeft/Right/Up/Down (pupilas)
 * browUp, browDown, browAngry, browSad (sobrancelhas) · smile, frown, small, flat (boca) · open, openSmall, openWide (boca aberta)
 * Só no elenco novo (rosto v3: nico_v4, lupa_v3, nena_v3/v4, pipo_v3): oh (boca redonda), ee (boca larga), cheeks (bochechas).
 * Só no zeca_v3 (boca própria, feita no Codex): mbp (lábios fechados), oo (bico), oh, ee.
 * Quem não tem uma forma usa a troca de MORPH_FALLBACK (aplicada em Cast3D). */
export type Morphs = Record<string, number>;

export const EXPRESSIONS = {
  neutral: {},
  happy: { smile: 1, browUp: 0.25, squint: 0.3 },
  laugh: { smile: 0.8, open: 0.9, squint: 0.7, browUp: 0.35 },
  surprised: { open: 0.9, browUp: 1, wide: 1 },
  worried: { browSad: 1, frown: 0.6 },
  /** "desconforto leve" do Nico (ep. 04): sobrancelhas de dentro levantadas + boca pequena. */
  discomfort: { browSad: 0.8, small: 1 },
  scared: { browUp: 0.8, browSad: 0.6, openSmall: 1, wide: 1 },
  angry: { browAngry: 1, frown: 0.8 },
  sad: { browSad: 1, frown: 1 },
  thinking: { browUp: 0.4, flat: 1, lookUp: 0.7, lookLeft: 0.5 },
  wink: { blinkL: 1, smile: 1 },
  blink: { blink: 1 },
  /** Sorriso com bochechas (elenco novo; nos antigos vira só sorriso). */
  proud: { smile: 1, cheeks: 1, browUp: 0.2, squint: 0.4 },
} satisfies Record<string, Morphs>;

export type ExpressionName = keyof typeof EXPRESSIONS;

/** Se o modelo não tem a forma pedida, usa estas no lugar (ex.: o Pixel e o elenco antigo não têm `oh`). */
export const MORPH_FALLBACK: Record<string, Morphs> = {
  oh: { openSmall: 0.9, small: 0.4 },
  oo: { oh: 0.85, small: 0.6 },
  ee: { smile: 0.55, openSmall: 0.45 },
  mbp: { flat: 0.8 },
  cheeks: { smile: 0.25 },
};

/** Formas de boca para fala (visemas). Pesos pensados para o rosto v3; nos outros entram pelas trocas acima. */
export const VISEMES = {
  rest: {},
  A: { open: 0.75 }, // "a", "á"
  E: { ee: 0.8, openSmall: 0.2 }, // "e", "é", "ê" (forma ee refeita em 2026-12-01: sorriso aberto com dentes de cima)
  I: { ee: 1 }, // "i"
  O: { oh: 1 }, // "o", "ó", "ô"
  U: { oo: 1 }, // "u" (bico)
  MBP: { mbp: 1 }, // m, b, p: lábios fechados
  FV: { small: 0.7, openSmall: 0.12 }, // f, v
  L: { openSmall: 0.45 }, // consoantes "de língua" (l, n, t, d, s, r...)
} satisfies Record<string, Morphs>;
export type VisemeName = keyof typeof VISEMES;

/** Uma marca de fala: a partir do quadro `f`, a boca vai para a forma `v`. */
export type VisemeCue = { f: number; v: VisemeName };

const letterViseme = (c: string): VisemeName | null => {
  const ch = c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if ("a".includes(ch)) return "A";
  if ("e".includes(ch)) return "E";
  if ("iy".includes(ch)) return "I";
  if ("o".includes(ch)) return "O";
  if ("uw".includes(ch)) return "U";
  if ("mbp".includes(ch)) return "MBP";
  if ("fv".includes(ch)) return "FV";
  if (/[a-z]/.test(ch)) return "L";
  return null;
};

/** Marcas de fala aproximadas a partir do texto falado, espalhadas por igual entre `start` e `start + dur` (quadros).
 * Sem sincronia por fonema real: serve para a boca "falar" no ritmo da locução. Espaços/pontuação fecham a boca. */
export const visemesFromText = (text: string, start: number, dur: number): VisemeCue[] => {
  const chars = [...text];
  const units = chars.map((c) => (/[\s,.;:!?…—-]/.test(c) ? (/[,.;:!?…]/.test(c) ? 3 : 1) : 1));
  const total = units.reduce((a, b) => a + b, 0) || 1;
  const cues: VisemeCue[] = [];
  let acc = 0;
  chars.forEach((c, i) => {
    const v = letterViseme(c) ?? "rest";
    const f = start + (acc / total) * dur;
    if (!cues.length || cues[cues.length - 1].v !== v) cues.push({ f, v });
    acc += units[i];
  });
  cues.push({ f: start + dur, v: "rest" });
  return cues;
};

/** Tempo de uma palavra falada (saída de scripts/voice/speech-test.mjs, "word boundary" da voz neural), em segundos. */
export type WordTiming = { t: number; d: number; text: string };

/** Marcas de fala SINCRONIZADAS com a voz: as letras de cada palavra se espalham dentro do tempo real da palavra;
 * entre palavras com pausa (> `gap` s) a boca fecha. `start` = quadro em que o áudio começa. */
export const visemesFromWords = (words: WordTiming[], fps: number, start = 0, gap = 0.08): VisemeCue[] => {
  const cues: VisemeCue[] = [];
  words.forEach((w, i) => {
    const f0 = start + w.t * fps;
    const dur = Math.max(2, w.d * fps);
    const wc = visemesFromText(w.text, f0, dur);
    const next = words[i + 1];
    if (next && next.t - (w.t + w.d) < gap) wc.pop(); // sem pausa: não fecha a boca entre as palavras
    for (const c of wc) if (!cues.length || cues[cues.length - 1].v !== c.v) cues.push(c);
  });
  return cues;
};

/** Pesos de boca no quadro `frame`: mistura suave (≈ `blend` quadros) entre a marca anterior e a atual. */
export const mouthAt = (frame: number, cues: VisemeCue[], blend = 2.5, strength = 1): Morphs => {
  if (!cues.length || frame < cues[0].f) return {};
  let i = cues.length - 1;
  while (i > 0 && cues[i].f > frame) i--;
  const cur = VISEMES[cues[i].v] as Morphs;
  const prev = i > 0 ? (VISEMES[cues[i - 1].v] as Morphs) : {};
  const k = Math.min(1, (frame - cues[i].f) / blend);
  const out: Morphs = {};
  for (const key of new Set([...Object.keys(prev), ...Object.keys(cur)])) {
    const val = ((prev[key] ?? 0) * (1 - k) + (cur[key] ?? 0) * k) * strength;
    if (val > 0.001) out[key] = val;
  }
  return out;
};

/** Piscada automática: ~a cada 3,3 s, dura 6 quadros. Retorna 0..1. */
export const autoBlink = (frame: number, fps = 30, offset = 0): number => {
  const period = Math.round(fps * 3.3);
  const f = (frame + offset) % period;
  if (f > 5) return 0;
  return Math.sin((f / 5) * Math.PI);
};
