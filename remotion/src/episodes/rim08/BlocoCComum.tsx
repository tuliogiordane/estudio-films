// Ep. 08 (pedra no rim), BLOCO C: peças comuns das cenas 11 a 16 (tempos pela voz, chamada no alto, efeitos, sombras).
// Mesmo padrão do bloco C do Ep. 10 (miopia10/BlocoCComum.tsx), com a voz do rim (public/voice/rim/pt-v4).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import type { WordTiming } from "../../brand/expressions";
import { FONT } from "../../common/fonts";

export const FPS = 30;
export type Fala = { text: string; duration: number; words: WordTiming[] };
/** Duração da cena = fala + 0,3 s (regra do Ep. 06). */
export const duracao = (fala: Fala, folga = 0.3) => Math.ceil((fala.duration + folga) * FPS);
/** Quadro em que começa a palavra i. */
export const qw = (fala: Fala, i: number) => Math.round(fala.words[i].t * FPS);
/** Quadro em que termina a palavra i. */
export const qf = (fala: Fala, i: number) => Math.round((fala.words[i].t + fala.words[i].d) * FPS);

const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const sobe = (f: number, a: number, b: number) => lerp(f, a, b, 0, 1, Easing.inOut(Easing.sin));
/** Arco 0→1→0 entre a e b (gesto que vai e volta). */
export const arco = (f: number, a: number, b: number) => (f <= a || f >= b ? 0 : Math.sin(Math.PI * ((f - a) / (b - a))));
export type V3 = [number, number, number];
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const MENTA = "#5fe3b5";
export const AMARELO = "#ffd84a";

/** Chamada no alto (y 150-300): linhas grandes em caixa-alta; trechos entre *asteriscos* ficam amarelos. */
export const Chamada: React.FC<{ f: number; entra: number; linhas: { txt: string; tam: number; entra?: number }[]; topo?: number; sombra?: boolean }> = ({ f, entra, linhas, topo = 160, sombra = true }) => {
  const o = lerp(f, entra, entra + 7, 0, 1, Easing.out(Easing.cubic));
  if (o <= 0) return null;
  return (
    <>
      {sombra ? <AbsoluteFill style={{ opacity: o, background: "linear-gradient(180deg, rgba(3,40,44,.72) 0%, rgba(3,40,44,.42) 14%, rgba(3,40,44,0) 23%, rgba(3,40,44,0) 100%)" }} /> : null}
      <div style={{ position: "absolute", top: topo, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 1.0, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: o, transform: `scale(${0.92 + 0.08 * o})` }}>
        {linhas.map((l, i) => {
          const ol = l.entra === undefined ? 1 : lerp(f, l.entra, l.entra + 7, 0, 1, Easing.out(Easing.cubic));
          return (
            <div key={i} style={{ fontSize: l.tam, letterSpacing: l.tam > 110 ? -2 : 0, opacity: ol, transform: `translateY(${(1 - ol) * 18}px)` }}>
              {l.txt.split("*").map((p, k) => (k % 2 ? <span key={k} style={{ color: AMARELO }}>{p}</span> : <span key={k}>{p}</span>))}
            </div>
          );
        })}
      </div>
    </>
  );
};

/** Efeito sonoro preso a um quadro. */
export const Sfx: React.FC<{ de: number; som: string; vol?: number }> = ({ de, som, vol = 0.3 }) => (
  <Sequence from={Math.max(0, Math.round(de))} layout="none">
    <Audio src={staticFile(`sfx/${som}.wav`)} volume={vol} />
  </Sequence>
);

/** Sombra suave em cima/embaixo para texto legível. */
export const SombraBase: React.FC<{ topo?: number; base?: number }> = ({ topo = 0.35, base = 0.5 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,40,44,${topo}) 0%, rgba(3,40,44,0) 14%, rgba(3,40,44,0) 72%, rgba(3,40,44,${base}) 100%)` }} />
);
