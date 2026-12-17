// Ep. 08 (pedra no rim), BLOCO A (corte C1 do plano 04c): peças comuns às cenas gancho, onde, formacao e trava.
// Tempos = fala real (public/voice/rim/pt-v4/*.words.json) + 0,3 s, como nos Eps. 06 e 10.
// Elenco na sala da Lupa (SalaLupa, escala 1,5 = CAST_SCALE): Nico 1,5 (régua da tampa), Lupa 1,56 e Zeca 1,2 (mesma relação
// do Ep. 10: Nico 1,25 · Lupa 1,3 · Zeca 1).
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import type { Pose } from "../../brand/Cast3D";
import falaFormacao from "../../../public/voice/rim/pt-v4/formacao.words.json";
import falaGancho from "../../../public/voice/rim/pt-v4/gancho.words.json";
import falaOnde from "../../../public/voice/rim/pt-v4/onde.words.json";
import falaTrava from "../../../public/voice/rim/pt-v4/trava.words.json";
import { FONT } from "../../common/fonts";
import { MENTA, type V3 } from "./comum";
import { SalaLupa } from "./SalaLupa";

export const FPS = 30;
type Fala = { text: string; duration: number; words: { t: number; d: number; text: string }[] };
export const FALAS = { gancho: falaGancho, onde: falaOnde, formacao: falaFormacao, trava: falaTrava } as Record<string, Fala>;
/** Duração da cena: fala + 0,3 s (+ `pausa` em quadros, só quando a imagem precisa de tempo). */
export const framesDe = (f: Fala, pausa = 0) => Math.ceil((f.duration + 0.3) * FPS) + pausa;
/** Quadro em que a palavra i começa. */
export const qPal = (f: Fala, i: number) => Math.round(f.words[i].t * FPS);

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ───────────── elenco na sala ───────────── */
export const NICO_ESC = 1.5;
export const LUPA_ESC = 1.56;
export const ZECA_ESC = 1.2;
export const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"];

/** Nico sentado no lugar da ponta +x do sofá (o lado direito dele dá para o braço do sofá, onde a Lupa chega), na beirada do
 * assento (quadril a 0,75 do chão, 0,33 à frente do meio do assento: as costas descolam do encosto), curvado para a frente. */
export const NICO_POS: V3 = [0.99, -0.63, -0.42];
export const SENTADO: Pose = {
  "thigh.L": [-88, 0, 3], "thigh.R": [-88, 0, -3],
  "shin.L": [84, 0, 0], "shin.R": [84, 0, 0],
  "foot.L": [-8, 0, 0], "foot.R": [-8, 0, 0],
};
/** Zeca de pé atrás do sofá, ao fundo (cena 1). */
export const ZECA_POS: V3 = [0.45, 0, 2.25];
/** Zeca na cena 2: saiu de trás do sofá (fica fora do arco e da câmera de trás). */
export const ZECA_POS2: V3 = [-1.6, 0, 2.3];

/* ───────────── textos ───────────── */
const SOMBRA_TXT = "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)";

/** Chamada no alto (y 110-300): linhas [texto, tamanho, amarelo?]. */
export const Chamada: React.FC<{ linhas: [string, number, boolean][]; o: number; topo?: number }> = ({ linhas, o, topo = 120 }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", top: topo, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: SOMBRA_TXT, opacity: Math.min(1, o), transform: `scale(${0.92 + 0.08 * Math.min(1, o)})` }}>
      {linhas.map(([t, s, am], i) => (
        <div key={i} style={{ fontSize: s, letterSpacing: s > 110 ? -2 : 0, color: am ? "#ffd84a" : "#fff" }}>{t}</div>
      ))}
    </div>
  );
};

/** Escurece o alto da tela quando há chamada. */
export const SombraTopo: React.FC<{ o: number; ate?: number }> = ({ o, ate = 24 }) =>
  o <= 0.001 ? null : (
    <AbsoluteFill style={{ opacity: o, background: `linear-gradient(180deg, rgba(3,40,44,.72) 0%, rgba(3,40,44,.42) ${ate * 0.62}%, rgba(3,40,44,0) ${ate}%, rgba(3,40,44,0) 100%)` }} />
  );
export const SombraBase: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" }} />;

/** Rótulo anatômico fino: bolinha menta na estrutura, linha fina até o texto ao lado (um por vez). `o` 0..1. */
export const RotuloFino: React.FC<{ ponto: [number, number]; texto: string; o: number; dx?: number; dy?: number }> = ({ ponto, texto, o, dx = 150, dy = 0 }) => {
  if (o <= 0.001) return null;
  const p = Math.min(1, o * 1.4);
  const x1 = ponto[0] + dx * p, y1 = ponto[1] + dy * p;
  const esquerda = dx < 0;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, o * 1.6) }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={ponto[0]} y1={ponto[1]} x2={x1} y2={y1} stroke="#0b3a40" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
        <line x1={ponto[0]} y1={ponto[1]} x2={x1} y2={y1} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        <circle cx={ponto[0]} cy={ponto[1]} r={11} fill={MENTA} stroke="#fff" strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", top: y1 - 34, left: esquerda ? undefined : x1 + 14, right: esquerda ? 1080 - x1 + 14 : undefined, fontFamily: FONT, fontWeight: 900, fontSize: 58, letterSpacing: 1, color: "#fff", textShadow: SOMBRA_TXT, opacity: Math.min(1, Math.max(0, (o - 0.4) / 0.6)) }}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};

/** Sala da Lupa SEM as duas almofadas soltas do lado +x do sofá (variação só deste bloco, sem mexer no modelo): atrás do Nico
 * elas ficavam na linha da câmera de trás e tapavam o flanco (a tampa). O resto da sala é o SalaLupa original. */
export const SalaBlocoA: React.FC<{ mesa?: boolean; paredeFrente?: boolean }> = ({ mesa = true, paredeFrente }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const p = m.position;
      const almofada = (Math.abs(p.x - 0.88) < 1e-3 && Math.abs(p.y - 0.64) < 1e-3) || (Math.abs(p.x - 0.5) < 1e-3 && Math.abs(p.y - 0.63) < 1e-3);
      if (almofada) m.visible = false;
    });
  });
  return (
    <group ref={ref}>
      <SalaLupa mesa={mesa} paredeFrente={paredeFrente} />
    </group>
  );
};
