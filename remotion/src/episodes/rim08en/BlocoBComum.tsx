// Ep. 08 (pedra no rim), BLOCO B: peças comuns das cenas 5 a 10 (tempos pela voz, chamada no alto, efeitos, onda suave no ureter,
// tela de exame estável para o match cut, Nico sentado no sofá da Lupa).
// Não edita nada compartilhado: reaproveita padrões do Ep. 10 (BlocoCComum/BlocoCSala) por import.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import type { WordTiming } from "../../brand/expressions";
import type { Pose } from "../../brand/Cast3D";
import { pontoCaminho, R_URETER, U_INI } from "./Maquete";
import { clamp01, CONTORNO, MENTA, type V3 } from "./comum";

export { arco, Chamada, lerp, mix3, Sfx, SombraBase, sobe } from "../miopia10/BlocoCComum";

export const FPS = 30;
export type Fala = { text: string; duration: number; words: WordTiming[] };
/** Duração do beat = fala + 0,3 s (+ pausa de imagem só quando precisa). */
export const duracao = (fala: Fala, extra = 0) => Math.ceil((fala.duration + 0.3 + extra) * FPS);
/** Quadro em que começa a palavra i (com deslocamento opcional da voz). */
export const qw = (fala: Fala, i: number, base = 0) => base + Math.round(fala.words[i].t * FPS);

export const VOZ = (id: string) => `voice/rim/en-v4/${id}.mp3`;
export const ALERTA = "#c94b4b";

/* ───────────── onda de dor no ureter (só CONTORNO, sem brilho aditivo) ───────────── */
/** Mesma conta da Maquete: onde está o aperto da onda e com que força (para desenhar um anel de contorno por cima). */
export const ondaNoUreter = (fase: number, ondas: number, uPedra: number) => {
  const fr = clamp01(fase - Math.floor(fase));
  const centro = U_INI + 0.02 + fr * Math.max(0.02, uPedra - U_INI - 0.06);
  const forca = ondas * Math.sin(Math.PI * fr);
  return { centro, forca };
};

/** Anel cor de alerta (#c94b4b) em volta do ureter no ponto do aperto. Material normal (não aditivo) e opacidade baixa:
 * marca a onda sem estourar em branco (o único pulso de luz do episódio é no bloco C). */
export const AnelOnda: React.FC<{ fase: number; ondas: number; uPedra: number }> = ({ fase, ondas, uPedra }) => {
  const { centro, forca } = ondaNoUreter(fase, ondas, uPedra);
  if (forca <= 0.02) return null;
  const p = pontoCaminho(centro);
  const a = pontoCaminho(Math.max(0, centro - 0.005));
  const b = pontoCaminho(Math.min(1, centro + 0.005));
  const t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), t);
  const r = R_URETER * (1 - 0.5 * forca) + 0.035;
  return (
    <group position={p} quaternion={q}>
      <mesh renderOrder={40}>
        <torusGeometry args={[r, 0.022, 10, 40]} />
        <meshBasicMaterial color={ALERTA} transparent opacity={0.75 * forca} depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={39}>
        <torusGeometry args={[r, 0.04, 10, 40]} />
        <meshBasicMaterial color={CONTORNO} transparent opacity={0.35 * forca} depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ───────────── HUD: a mesma curva do HudOndas (para o cursor que corre sobre ela) ───────────── */
const suaveL = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ondaHud = (x: number, c: number) => {
  const d = x - c;
  if (d < -0.07) return 0;
  if (d < 0) return Math.pow(suaveL(-0.07, 0, d), 1.2);
  return Math.exp(-((d / 0.1) ** 2));
};
/** Altura da linha do HUD (0..1) na posição u (0..1), com `picos` picos. */
export const alturaHud = (u: number, picos = 3) => {
  let m = 0;
  for (let k = 0; k < picos; k++) m = Math.max(m, ondaHud(u, (k + 0.42) / picos));
  return m * 0.92 + 0.05;
};
/** Geometria interna do HudOndas (px dentro do painel). */
export const geoHud = (w: number) => {
  const h = w * 0.42;
  const px = 70, py = 46;
  return { h, px, py, gw: w - px - 40, gh: h - py - 64 };
};

/** Cursor (linha vertical + ponto) que corre sobre a linha do HUD já desenhada. `u` 0..1. */
export const CursorHud: React.FC<{ x: number; y: number; w: number; u: number; o?: number }> = ({ x, y, w, u, o = 1 }) => {
  if (o <= 0.01) return null;
  const g = geoHud(w);
  const X = x + g.px + clamp01(u) * g.gw;
  const Y = y + g.py + g.gh - alturaHud(clamp01(u)) * g.gh;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o, pointerEvents: "none" }}>
      <line x1={X} y1={y + g.py - 4} x2={X} y2={y + g.py + g.gh} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
      <circle cx={X} cy={Y} r={16} fill="#fff" stroke={CONTORNO} strokeWidth={5} />
    </svg>
  );
};

/* ───────────── tela de exame (versão estável, sem balanço, para crescer até encher a tela) ───────────── */
/** Mesmo desenho do AdesivoExame (Adesivos08), sem o balanço do adesivo: `escala` e `cx,cy` = centro na tela.
 * O foco (pedrinha) fica em (118, 98) do quadro 200x200. `foco` 0..1 desloca o centro da escala até a pedrinha. */
export const TelaExame: React.FC<{ cx: number; cy: number; w: number; acende?: number; moldura?: number; giro?: number }> = ({ cx, cy, w, acende = 1, moldura = 1, giro = 0 }) => {
  const a = clamp01(acende);
  const marca = suaveL(0.5, 1, a);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - w / 2, width: w, height: w, transform: `rotate(${giro}deg)`, filter: moldura > 0.5 ? "drop-shadow(0 12px 18px rgba(0,0,0,.5))" : undefined }}>
      <svg viewBox="0 0 200 200" width={w} height={w} style={{ overflow: "visible" }}>
        <g opacity={moldura}>
          <rect x={14} y={24} width={172} height={136} rx={18} fill="#fff" />
          <rect x={86} y={160} width={28} height={16} fill="#cfe3e4" stroke={CONTORNO} strokeWidth={5} />
          <rect x={64} y={174} width={72} height={10} rx={5} fill="#cfe3e4" stroke={CONTORNO} strokeWidth={5} />
        </g>
        <rect x={24} y={34} width={152} height={116} rx={12} fill="#1c2b2e" stroke={CONTORNO} strokeWidth={6} />
        <g opacity={0.25 + 0.75 * a}>
          <rect x={30} y={40} width={140} height={104} rx={8} fill="#0d1416" />
          <rect x={62} y={46} width={10} height={92} rx={4} fill="#5d6b6d" />
          <path d="M72 60 Q110 52 140 66 M72 76 Q108 70 134 84" stroke="#4d5a5c" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M118 66 C140 62 152 84 148 104 C144 126 120 132 110 118 C118 110 120 100 110 92 C104 82 106 70 118 66 Z" fill="#a9b6b8" />
          <path d="M110 96 Q100 110 96 140" stroke="#8a9799" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={118} cy={98} r={5} fill="#ffffff" />
        </g>
        {marca > 0.01 ? <circle cx={118} cy={98} r={11 + 4 * (1 - marca)} fill="none" stroke={MENTA} strokeWidth={4} opacity={marca} /> : null}
      </svg>
    </div>
  );
};
/** Ponto da pedrinha no quadro da tela de exame (em fração de w, a partir do centro). */
export const EXAME_FOCO = { dx: (118 - 100) / 200, dy: (98 - 100) / 200 };

/* ───────────── Nico sentado no sofá da Lupa ───────────── */
/** Pose sentada para o sofá baixo (assento 0,46 m): coxas na horizontal, canelas para o chão. */
export const SENTADO_SOFA: Pose = {
  "thigh.L": [-86, 0, 4],
  "thigh.R": [-86, 0, -4],
  "shin.L": [84, 0, 0],
  "shin.R": [86, 0, 0],
  "foot.L": [-4, 0, 0],
  "foot.R": [-4, 0, 0],
};
/** Origem do Nico (pés do modelo) para o quadril assentar no meio do sofá (mundo, escala 1,5 já aplicada). */
export const NICO_SOFA: V3 = [0, -0.63, -0.42]; // na beirada, como no bloco A (as canelas ficam na frente do assento)

/* ───────────── câmera com deslocamento de lente (lens shift) ───────────── */
/** Como o CamProps, mais `desloc` = fração da altura que a imagem sobe (lens shift vertical, sem inclinar a câmera:
 * a câmera fica no nível do olhar e o personagem vai para a parte de cima do quadro). */
export const CamDesloc: React.FC<{ position: V3; target: V3; fov: number; roll?: number; desloc?: number }> = ({ position, target, fov, roll = 0, desloc = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const aplica = () => {
    camera.up.set(0, 1, 0);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 400;
    camera.lookAt(...target);
    if (roll) camera.rotateZ((roll * Math.PI) / 180);
    if (desloc) camera.setViewOffset(size.width, size.height, 0, desloc * size.height, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  aplica();
  useLayoutEffect(aplica);
  return null;
};

/** Ponto do mundo → px numa tela de w x h com lens shift `desloc` (mesma conta do CamDesloc). */
export const naTelaDesloc = (p: V3, cam: { position: V3; target: V3; fov: number; roll?: number }, w: number, h: number, desloc = 0): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.05, 400);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  if (cam.roll) c.rotateZ((cam.roll * Math.PI) / 180);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h - desloc * h];
};

/** Ponto no espaço do modelo (Cast3D: x = esquerda do personagem, z = frente) → mundo, com origem, giro e escala. */
export const modeloParaMundo = (p: V3, origem: V3, rotY: number, escala = 1.5): V3 => {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const x = p[0] * escala, z = p[2] * escala;
  return [origem[0] + c * x + s * z, origem[1] + p[1] * escala, origem[2] - s * x + c * z];
};
