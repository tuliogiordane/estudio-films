// Ep. 10 (miopia a laser), BLOCO A: peças comuns às cenas gancho, acolhe, surpresa1a, surpresa1b e surpresa1c.
// Tempos = fala real (public/voice/miopia/pt-v4/*.words.json) + 0,3 s, como no Ep. 06.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import * as THREE from "three";
import falaAcolhe from "../../../public/voice/miopia/pt-v4/acolhe.words.json";
import falaGancho from "../../../public/voice/miopia/pt-v4/gancho.words.json";
import falaS1a from "../../../public/voice/miopia/pt-v4/surpresa1a.words.json";
import falaS1b from "../../../public/voice/miopia/pt-v4/surpresa1b.words.json";
import falaS1c from "../../../public/voice/miopia/pt-v4/surpresa1c.words.json";
import { FONT } from "../../common/fonts";
import type { V3 } from "./comum";

export const FPS = 30;
type Fala = { text: string; duration: number; words: { t: number; d: number; text: string }[] };
export const FALAS = { gancho: falaGancho, acolhe: falaAcolhe, s1a: falaS1a, s1b: falaS1b, s1c: falaS1c } as Record<string, Fala>;
export const framesDe = (f: Fala) => Math.ceil((f.duration + 0.3) * FPS);
/** Quadro em que a palavra i começa. */
export const qPal = (f: Fala, i: number) => Math.round(f.words[i].t * FPS);

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Câmera simples por props (o padrão das cenas do Ep. 06). */
export const CamA: React.FC<{ position: V3; target: V3; fov: number; near?: number; far?: number }> = ({ position, target, fov, near = 0.05, far = 120 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aplica = () => {
    camera.up.set(0, 1, 0);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = near;
    camera.far = far;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  aplica();
  useLayoutEffect(aplica);
  return null;
};

const SOMBRA_TXT = "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)";

/** Título no alto (mesmo estilo do Ep. 06): linhas [texto, tamanho, amarelo?]. */
export const TituloA: React.FC<{ linhas: [string, number, boolean][]; o: number; topo?: number }> = ({ linhas, o, topo = 110 }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", top: topo, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: SOMBRA_TXT, opacity: Math.min(1, o), transform: `scale(${0.92 + 0.08 * Math.min(1, o)})` }}>
      {linhas.map(([t, s, am], i) => (
        <div key={i} style={{ fontSize: s, letterSpacing: s > 110 ? -2 : 0, color: am ? "#ffd84a" : "#fff" }}>{t}</div>
      ))}
    </div>
  );
};

/** Escurece o alto da tela quando há título (Ep. 06). */
export const SombraTopo: React.FC<{ o: number; ate?: number }> = ({ o, ate = 24 }) =>
  o <= 0.001 ? null : (
    <AbsoluteFill style={{ opacity: o, background: `linear-gradient(180deg, rgba(3,40,44,.72) 0%, rgba(3,40,44,.42) ${ate * 0.62}%, rgba(3,40,44,0) ${ate}%, rgba(3,40,44,0) 100%)` }} />
  );
export const SombraBase: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" }} />;
