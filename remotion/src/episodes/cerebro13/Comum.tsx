// Ep. 13: peças comuns dos cortes (tempos da fala, popup da Lupa, chamada do alto, câmera da sala, som).
// Duração de cada cena = fala + 0,3 s; todo evento é preso a uma palavra do words.json.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { falando } from "../catarata05/Mergulho";
import type { V3 } from "./Cerebro";
import { MENTA } from "./Cerebro";
import { FALA } from "./lang";
import { Camera, type Cam } from "./Palco";

export const FPS = 30;
export const K = CAST_SCALE;
export type Fala = { text: string; duration: number; words: { t: number; d: number; text: string }[] };
export const FALAS = FALA as Record<string, Fala>;
export const framesDe = (f: Fala) => Math.ceil((f.duration + 0.3) * FPS);
/** Quadro em que a palavra i da fala começa. */
export const qp = (f: Fala, i: number) => Math.round(f.words[i].t * FPS);

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const sala = (p: V3): V3 => [p[0] * K, p[1] * K, p[2] * K];

/** Câmera em órbita: alvo em metros da sala; yaw 0 = lado do rosto (+z); pitch 90 = zenital. */
export type Orbita = { alvo: V3; yaw: number; pitch: number; dist: number; fov: number; roll?: number };
export const orbita = ({ alvo, yaw, pitch, dist, fov, roll = 0 }: Orbita): Cam => {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  const pos: V3 = [alvo[0] + Math.sin(y) * Math.cos(p) * dist, alvo[1] + Math.sin(p) * dist, alvo[2] + Math.cos(y) * Math.cos(p) * dist];
  const up: V3 = [-Math.sin(y) * Math.sin(p), Math.cos(p), -Math.cos(y) * Math.sin(p)];
  return { position: sala(pos), target: sala(alvo), fov, up, roll };
};
export const mixOrbita = (a: Orbita, b: Orbita, t: number): Orbita => ({
  alvo: mix3(a.alvo, b.alvo, t), yaw: mix(a.yaw, b.yaw, t), pitch: mix(a.pitch, b.pitch, t), dist: mix(a.dist, b.dist, t), fov: mix(a.fov, b.fov, t), roll: mix(a.roll ?? 0, b.roll ?? 0, t),
});

const SOMBRA_TXT = "0 5px 18px rgba(0,0,0,.9), 0 2px 4px rgba(0,0,0,.9)";
/** Chamada no alto (y 225), com "pipoca" curta. */
export const Chamada: React.FC<{ texto: string; f: number; entra: number; top?: number }> = ({ texto, f, entra, top = 236 }) => {
  if (f < entra) return null;
  const o = lerp(f, entra, entra + 8, 0, 1, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: texto.length > 22 ? 56 : 68, lineHeight: 1.04, color: "#fff", textShadow: SOMBRA_TXT, opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>{texto}</div>
  );
};

/** Escurece o alto para os textos lerem. */
export const SombraTopo: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 520, opacity: o, background: "linear-gradient(180deg, rgba(3,40,44,.75) 0%, rgba(3,40,44,.45) 60%, rgba(3,40,44,0) 100%)" }} />
);

/** Popup da Lupa (janela redonda de borda menta, boca sincronizada com a fala). `f` = quadro local da fala. */
export const PopupLupa: React.FC<{ fala: Fala; f: number; entra?: number; sai?: number; D?: number; esq?: number; topo?: number }> = ({ fala, f, entra = 0, sai = 1e9, D = 300, esq = 40, topo = 915 }) => {
  if (f < entra || f >= sai + 7) return null;
  const s = lerp(f, entra, entra + 9, 0, 1, Easing.out(Easing.back(1.5))) * (1 - lerp(f, sai, sai + 7, 0, 1));
  const morphs = falando({ smile: 0.45, browUp: 0.2, blink: autoBlink(f, FPS, 31) }, f, visemesFromWords(fala.words, FPS));
  return (
    <div style={{ position: "absolute", left: esq, top: topo, width: D, height: D, transform: `scale(${s})`, borderRadius: "50%", overflow: "hidden", border: `8px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2" }}>
      <ThreeCanvas width={D - 16} height={D - 16}>
        <color attach="background" args={["#8fc9c2"]} />
        <Camera position={[0.25, 2.34, 2.5]} target={[0, 2.3, 0]} fov={23} />
        <hemisphereLight args={["#ffffff", "#2d6b6b", 1.0]} />
        <directionalLight position={[1, 4, 3]} intensity={1.3} />
        <group scale={K}>
          <Cast3D id="lupa_v3" scale={1} rotY={0.12} hide={["mag"]} morphs={morphs} pose={{ head: [3 + 1.5 * Math.sin(f / 13), 3 * Math.sin(f / 19), 0] }} />
        </group>
      </ThreeCanvas>
    </div>
  );
};

export const Som: React.FC<{ de: number; arq: string; vol?: number; dur?: number }> = ({ de, arq, vol = 0.3, dur }) => (
  <Sequence from={de} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${arq}.wav`)} volume={vol} /></Sequence>
);
/** Trilha A do canal com entrada e saída curtas. */
/** Ligado na montagem completa: cada corte cala a própria trilha e o vídeo inteiro usa uma só, contínua. */
export const SemTrilha = React.createContext(false);
export const Trilha: React.FC<{ total: number }> = ({ total }) => React.useContext(SemTrilha) ? null : (
  <Audio src={staticFile("sfx/identidade/trilha-a.wav")} loop volume={(f) => 0.13 * Math.min(1, (f + 6) / 20) * Math.min(1, Math.max(0, total - f) / 15)} />
);
