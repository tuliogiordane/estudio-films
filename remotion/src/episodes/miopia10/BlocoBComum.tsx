// Ep. 10 (miopia a laser), BLOCO B: peças de interface só deste bloco (cenas 6 a 10).
// Reaproveita os padrões do Ep. 06 (título no alto, legenda, popup redondo de borda menta, pulso em anel) sem editar nada de lá.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { autoBlink, EXPRESSIONS, type Morphs, type VisemeCue } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { falando } from "../catarata05/Mergulho";
import { MENTA } from "./comum";

export const FPS = 30;
export const CONTORNO = "#0b3a40";
export const SOMBRA_TOPO = "linear-gradient(180deg, rgba(3,40,44,.72) 0%, rgba(3,40,44,.45) 14%, rgba(3,40,44,0) 24%, rgba(3,40,44,0) 100%)";
export const SOMBRA_BASE = "linear-gradient(180deg, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)";

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

type Fala = { words: { t: number; d: number; text: string }[] };
/** Quadro (local) em que a palavra i começa. */
export const q = (fala: Fala, i: number, base = 0) => base + Math.round(fala.words[i].t * FPS);

/** Indicador de etapa (canto superior esquerdo, pequeno, acima dos títulos). */
export const EtapaB: React.FC<{ texto: string; o?: number }> = ({ texto, o = 1 }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", top: 84, left: 40, opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 1, color: "#eafff7", background: "rgba(4,36,40,.72)", border: `3px solid ${MENTA}`, borderRadius: 40, padding: "7px 20px 8px", textTransform: "uppercase" }}>
      {texto}
    </div>
  );
};

/** Pílula de rótulo com linha fina até o ponto da estrutura (um rótulo por vez). */
export const RotuloB: React.FC<{ texto: string; x: number; y: number; alvo: [number, number]; o: number; tam?: number }> = ({ texto, x, y, alvo, o, tam = 40 }) => {
  if (o <= 0.01) return null;
  const p = Math.min(1, o * 1.4);
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, o * 2), pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={x} y1={y} x2={x + (alvo[0] - x) * p} y2={y + (alvo[1] - y) * p} stroke="#fff" strokeWidth={4} strokeLinecap="round" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,.7))" }} />
        {p > 0.98 ? <circle cx={alvo[0]} cy={alvo[1]} r={10} fill={MENTA} stroke="#fff" strokeWidth={4} /> : null}
      </svg>
      <div style={{ position: "absolute", left: x - 300, width: 600, top: y - tam * 0.75, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "rgba(4,36,40,.86)", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: tam, letterSpacing: 1, padding: "8px 22px 10px", borderRadius: 999, border: `4px solid ${MENTA}`, boxShadow: "0 8px 20px rgba(0,0,0,.5)", textTransform: "uppercase", transform: `scale(${0.85 + 0.15 * Math.min(1, o)})` }}>{texto}</div>
      </div>
    </AbsoluteFill>
  );
};

/** O ÚNICO pulso de luz do vídeo (fala 8): anel menta que abre a partir da tela do olho e some. */
export const PulsoAnel: React.FC<{ t: number; cx: number; cy: number }> = ({ t, cx, cy }) => {
  if (t < 0 || t > 22) return null;
  const k = t / 22;
  const r = 90 + 560 * Easing.out(Easing.cubic)(k);
  const o = Math.sin(Math.min(1, t / 18) * Math.PI) * (t < 18 ? 1 : 0);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: "50%", opacity: o * 0.9, background: "radial-gradient(circle, rgba(95,227,181,0) 40%, rgba(95,227,181,.6) 60%, rgba(95,227,181,0) 72%)" }} />
      <div style={{ position: "absolute", left: cx - 230, top: cy - 230, width: 460, height: 460, borderRadius: "50%", opacity: o * 0.75, background: "radial-gradient(circle, rgba(200,255,235,.75) 0%, rgba(95,227,181,.3) 40%, rgba(95,227,181,0) 70%)" }} />
    </AbsoluteFill>
  );
};

/** Chip ANTES / DEPOIS (troca com um giro rápido). `depois` 0..1. */
export const ChipAntesDepois: React.FC<{ x: number; y: number; depois: number; o: number }> = ({ x, y, depois, o }) => {
  if (o <= 0.01) return null;
  const vira = Math.abs(Math.cos(Math.PI * Math.min(1, Math.max(0, depois))));
  const ehDepois = depois > 0.5;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scaleY(${0.15 + 0.85 * vira})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, letterSpacing: 2, padding: "8px 24px 10px", borderRadius: 16, border: `4px solid ${CONTORNO}`, boxShadow: "0 8px 18px rgba(0,0,0,.5)", background: ehDepois ? MENTA : "#ff9a52", color: CONTORNO }}>
        {ehDepois ? "DEPOIS" : "ANTES"}
      </div>
    </div>
  );
};

/* ───────────── popup do Nico (piada) ───────────── */
const CamJ: React.FC<{ position: [number, number, number]; target: [number, number, number]; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(0, 1, 0);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

/** Nico no quadro redondo (só ele, sem óculos), falando a piada. `t` = quadro local da fala. */
export const PopupNico: React.FC<{ t: number; cues: VisemeCue[]; esq?: number; topo?: number; D?: number; sai?: number }> = ({ t, cues, esq = 40, topo = 400, D = 250, sai = 1e9 }) => {
  if (t < 0) return null;
  const entra = tween(t, 0, 10, 0, 1, Easing.out(Easing.back(1.6)));
  const fora = 1 - tween(t, sai, sai + 7, 0, 1);
  if (fora <= 0.01) return null;
  // olhar para baixo/direita (para o mapa) no começo; no "Cadê" vira para a câmera, sobrancelha alta (graça)
  const vira = tween(t, 52, 62, 0, 1);
  const base: Morphs = { ...EXPRESSIONS.happy, smile: 0.55, browUp: 0.25 + 0.55 * vira, blink: t < 20 ? 0 : autoBlink(t, FPS, 11) };
  const cabeca: [number, number, number] = [8 * (1 - vira) - 3 + Math.sin(t / 9) * 1.5, -14 * (1 - vira) + 4 * vira, 5 * vira];
  return (
    <div style={{ position: "absolute", left: esq, top: topo, width: D, transform: `scale(${entra})`, opacity: fora, transformOrigin: "50% 50%" }}>
      <div style={{ width: D, height: D, borderRadius: "50%", overflow: "hidden", border: `7px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2" }}>
        <ThreeCanvas width={D} height={D} shadows>
          <CamJ position={[0.12, 2.36, 2.5]} target={[0, 2.27, 0]} fov={21} />
          <color attach="background" args={["#8fc9c2"]} />
          <Lights lamp={[0.6, 4.2, 1.4]} />
          <group scale={CAST_SCALE}>
            <Cast3D id="nico_v4" scale={1} rotY={0.22} hide={["glasses"]} expression="neutral" morphs={falando(base, t, cues)} pose={{ head: cabeca }} />
          </group>
        </ThreeCanvas>
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#fff", textAlign: "center", textShadow: "0 4px 14px rgba(0,0,0,.85)", marginTop: 6 }}>Nico</div>
    </div>
  );
};
