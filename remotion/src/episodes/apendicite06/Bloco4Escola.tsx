// Ep. 06 (Apendicite), BLOCO 4, CENA 17 · escola (Lupa, popup): "Muitas crianças voltam à escola em até uma semana. Esporte, só mais tarde."
// Corte seco. PG, NÍVEL DO OLHAR do Pipo (câmera a 0,95 m, inclinação de ~4° só para o Pipo ficar acima da legenda), lente
// normal, dolly out lento de 3% revelando a porta. O Pipo, recuperado, de pé diante da porta da escola, sorri e acena com a mão
// direita (o braço sobe uma vez e fica; o aceno é só o balanço do punho, sem girar). Luz de dia, quente: o clima muda depois da
// cirurgia. Título "ESCOLA EM ATÉ UMA SEMANA" no "escola"; no "Esporte" pipoca o adesivo da bola e no "só" o do relógio
// ("mais tarde"), no alto à direita. Popup da Lupa (voz) no alto à esquerda, como nos blocos 2 e 3.
// A escola é modelo novo, em blocos (mesma família da Entrada.tsx e do Parque.tsx): parede creme, barra petróleo, porta dupla
// petróleo com visores de vidro iluminados, marquise menta com placa (livro aberto + lápis), janelas com desenhos de criança,
// calçada de placas, canteiros e uma árvore de copa redonda. Medidas em metros, na escala dos GLB (Pipo 1,23 m). Fachada no plano
// z = 0, virada para +z (câmera).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala17 from "../../../public/voice/apendicite/pt-v4/escola.words.json";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Legenda } from "../catarata05/Legendas";
import { Adesivo, AdesivoRelogio } from "../stent03/PopupsCorte";

const FPS = 30;
type V3 = [number, number, number];
export const B4_CENA17_FRAMES = Math.ceil((fala17.duration + 0.4) * FPS);
const q = (i: number) => Math.round(fala17.words[i].t * FPS);
export const T17 = { chime: 6, titulo: q(4), bola: q(9), relogio: q(10) }; // "escola", "Esporte", "só"

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ───────────────────────── a escola (blocos) ───────────────────────── */
export const ESCOLA = {
  ceu: "#7cc7c4",
  parede: "#f7e6b8",
  barra: "#3f9fb0",
  faixa: "#5fe3b5",
  batente: "#f4f6f7",
  folha: "#2f8f95",
  visor: "#ffe2a0", // vidro iluminado por dentro (quente)
  calcada: "#ece6da",
  rejunte: "#cfc6b4",
  grama: "#8fd9b6",
};
const PORTA = { x0: -0.78, x1: 0.78, alt: 2.25 };
const PAREDE = { x0: -7, x1: 7, alt: 4.6, esp: 0.3 };

const M: React.FC<{ c: string; e?: number; r?: number }> = ({ c, e = 0.22, r = 0.85 }) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={r} />;
const Caixa: React.FC<{ a: V3; b: V3; c: string; e?: number; r?: number; sombra?: boolean }> = ({ a, b, c, e, r, sombra = true }) => (
  <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} castShadow={sombra} receiveShadow>
    <boxGeometry args={[Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])]} />
    <M c={c} e={e} r={r} />
  </mesh>
);

/** Parede com o vão da porta e dois vãos de janela. As faces da parede terminam 5 cm DENTRO dos batentes (sem faces coplanares). */
const JANELAS = [
  { x0: -3.0, x1: -1.6, y0: 1.0, y1: 2.15 },
  { x0: 1.6, x1: 3.0, y0: 1.0, y1: 2.15 },
];
const Parede: React.FC = () => {
  const z0 = -PAREDE.esp;
  const d = 0.05;
  const BARRA = 0.85;
  // colunas verticais entre os vãos (x crescente): [x0, x1]
  const cortes = [PAREDE.x0, JANELAS[0].x0 + d, JANELAS[0].x1 - d, PORTA.x0 + d, PORTA.x1 - d, JANELAS[1].x0 + d, JANELAS[1].x1 - d, PAREDE.x1];
  const pedacos: React.ReactNode[] = [];
  for (let i = 0; i < cortes.length - 1; i += 2) {
    pedacos.push(<Caixa key={`c${i}`} a={[cortes[i], 0, z0]} b={[cortes[i + 1], PAREDE.alt, 0]} c={ESCOLA.parede} e={0.24} r={0.95} />);
  }
  // acima e abaixo dos vãos
  for (const j of JANELAS) {
    pedacos.push(<Caixa key={`ja${j.x0}`} a={[j.x0 + d - 0.001, j.y1 - d, z0]} b={[j.x1 - d + 0.001, PAREDE.alt, 0]} c={ESCOLA.parede} e={0.24} r={0.95} />);
    pedacos.push(<Caixa key={`jb${j.x0}`} a={[j.x0 + d - 0.001, 0, z0]} b={[j.x1 - d + 0.001, j.y0 + d, 0]} c={ESCOLA.parede} e={0.24} r={0.95} />);
  }
  pedacos.push(<Caixa key="verga" a={[PORTA.x0 + d - 0.001, PORTA.alt - d, z0]} b={[PORTA.x1 - d + 0.001, PAREDE.alt, 0]} c={ESCOLA.parede} e={0.24} r={0.95} />);
  // barra petróleo embaixo (na frente da parede, 1 cm) e faixa menta em cima dela, interrompidas pelos batentes
  const trechos: [number, number][] = [[PAREDE.x0, PORTA.x0 - 0.12], [PORTA.x1 + 0.12, PAREDE.x1]];
  for (const [a, b] of trechos) {
    pedacos.push(<Caixa key={`b${a}`} a={[a, 0, 0]} b={[b, BARRA, 0.012]} c={ESCOLA.barra} e={0.2} />);
    pedacos.push(<Caixa key={`f${a}`} a={[a, BARRA, 0]} b={[b, BARRA + 0.07, 0.035]} c={ESCOLA.faixa} e={0.3} />);
  }
  // cornija no alto
  pedacos.push(<Caixa key="cornija" a={[PAREDE.x0, PAREDE.alt - 0.22, 0]} b={[PAREDE.x1, PAREDE.alt - 0.1, 0.08]} c="#ffffff" e={0.3} />);
  return <group>{pedacos}</group>;
};

/** Batente branco (guarnição) em volta de um vão retangular. */
const Guarnicao: React.FC<{ x0: number; x1: number; y0: number; y1: number; g?: number }> = ({ x0, x1, y0, y1, g = 0.1 }) => {
  const zt = -PAREDE.esp - 0.01;
  const zf = 0.045;
  return (
    <group>
      <Caixa a={[x0 - g, y0, zt]} b={[x0, y1 + g, zf]} c={ESCOLA.batente} e={0.28} />
      <Caixa a={[x1, y0, zt]} b={[x1 + g, y1 + g, zf]} c={ESCOLA.batente} e={0.28} />
      <Caixa a={[x0 - g + 0.001, y1, zt]} b={[x1 + g - 0.001, y1 + g, zf]} c={ESCOLA.batente} e={0.28} />
      {y0 > 0.01 ? <Caixa a={[x0 - g - 0.03, y0 - 0.07, zt]} b={[x1 + g + 0.03, y0, zf + 0.04]} c={ESCOLA.batente} e={0.28} /> : null}
    </group>
  );
};

/** Uma folha da porta (petróleo) com visor de vidro iluminado e puxador. `lado` −1 = folha da esquerda. */
const Folha: React.FC<{ lado: 1 | -1 }> = ({ lado }) => {
  const w = (PORTA.x1 - PORTA.x0) / 2 - 0.012;
  const h = PORTA.alt - 0.03;
  const cx = lado * (w / 2 + 0.006);
  const z = -0.12;
  return (
    <group position={[cx, h / 2 + 0.02, z]}>
      <mesh castShadow receiveShadow><boxGeometry args={[w, h, 0.06]} /><M c={ESCOLA.folha} e={0.2} /></mesh>
      {/* visor alto (vidro iluminado) com caixilho menta */}
      <mesh position={[0, 0.42, 0.032]}><boxGeometry args={[w - 0.2, 0.86, 0.008]} /><M c={ESCOLA.faixa} e={0.3} /></mesh>
      <mesh position={[0, 0.42, 0.038]}><boxGeometry args={[w - 0.26, 0.8, 0.006]} /><meshStandardMaterial color={ESCOLA.visor} emissive={ESCOLA.visor} emissiveIntensity={0.75} roughness={0.2} /></mesh>
      {/* almofada baixa */}
      <mesh position={[0, -0.6, 0.033]}><boxGeometry args={[w - 0.2, 0.62, 0.008]} /><M c="#3fa7a8" e={0.22} /></mesh>
      {/* puxador vertical perto do meio */}
      <mesh position={[-lado * (w / 2 - 0.09), -0.05, 0.07]}><boxGeometry args={[0.035, 0.42, 0.03]} /><meshStandardMaterial color="#d7dde2" metalness={0.5} roughness={0.35} /></mesh>
      {[-0.17, 0.17].map((dy) => (
        <mesh key={dy} position={[-lado * (w / 2 - 0.09), -0.05 + dy, 0.048]}><boxGeometry args={[0.03, 0.03, 0.04]} /><meshStandardMaterial color="#d7dde2" metalness={0.5} roughness={0.35} /></mesh>
      ))}
    </group>
  );
};

/** Marquise menta sobre a porta e a placa com o ícone de escola (livro aberto + lápis), sem texto. */
const Marquise: React.FC = () => (
  <group>
    <Caixa a={[PORTA.x0 - 0.45, PORTA.alt + 0.22, 0]} b={[PORTA.x1 + 0.45, PORTA.alt + 0.36, 0.95]} c={ESCOLA.faixa} e={0.28} />
    <Caixa a={[PORTA.x0 - 0.45, PORTA.alt + 0.18, 0.86]} b={[PORTA.x1 + 0.45, PORTA.alt + 0.22, 0.95]} c="#3fbf95" e={0.25} />
    {/* placa branca na parede, acima da marquise */}
    <group position={[0, PORTA.alt + 0.86, 0.01]}>
      <mesh castShadow><boxGeometry args={[1.5, 0.66, 0.05]} /><M c="#ffffff" e={0.32} /></mesh>
      <mesh position={[0, 0, 0.03]}><boxGeometry args={[1.4, 0.56, 0.008]} /><M c={ESCOLA.barra} e={0.25} /></mesh>
      {/* livro aberto: duas páginas inclinadas + lombada */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.17 - 0.25, 0.0, 0.06]} rotation={[0, 0, s * 0.12]}><boxGeometry args={[0.32, 0.36, 0.02]} /><M c="#fffdf4" e={0.35} /></mesh>
      ))}
      <mesh position={[-0.25, -0.02, 0.075]}><boxGeometry args={[0.025, 0.36, 0.012]} /><M c="#e59a5b" e={0.3} /></mesh>
      {[-1, 1].map((s) => [0.08, 0.0, -0.08].map((dy) => (
        <mesh key={`${s}${dy}`} position={[s * 0.17 - 0.25, dy, 0.072]} rotation={[0, 0, s * 0.12]}><boxGeometry args={[0.2, 0.018, 0.004]} /><M c="#8fb9c0" e={0.3} /></mesh>
      )))}
      {/* lápis amarelo deitado */}
      <group position={[0.32, -0.02, 0.07]} rotation={[0, 0, 0.5]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.4, 6]} /><M c="#ffd84a" e={0.32} /></mesh>
        <mesh position={[0.24, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.04, 0.09, 6]} /><M c="#f3d7a8" e={0.3} /></mesh>
        <mesh position={[0.275, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.014, 0.03, 6]} /><M c="#3b3b3b" e={0.2} /></mesh>
        <mesh position={[-0.215, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.041, 0.041, 0.035, 6]} /><M c="#f08a8a" e={0.3} /></mesh>
      </group>
    </group>
  </group>
);

/** Janela com caixilho menta, vidro claro e desenhos de criança colados (sol, casinha, flor) 4 mm à frente do vidro. */
const Janela: React.FC<{ j: (typeof JANELAS)[number]; k: number }> = ({ j, k }) => {
  const cx = (j.x0 + j.x1) / 2, cy = (j.y0 + j.y1) / 2, w = j.x1 - j.x0, h = j.y1 - j.y0;
  const zv = -0.16;
  return (
    <group>
      <Guarnicao x0={j.x0} x1={j.x1} y0={j.y0} y1={j.y1} g={0.08} />
      <mesh position={[cx, cy, zv]}><boxGeometry args={[w, h, 0.01]} /><meshStandardMaterial color="#cfeff0" emissive="#e9fbf6" emissiveIntensity={0.45} roughness={0.15} /></mesh>
      {/* caixilho em cruz */}
      <Caixa a={[cx - 0.025, j.y0, zv + 0.006]} b={[cx + 0.025, j.y1, zv + 0.04]} c={ESCOLA.faixa} e={0.3} />
      <Caixa a={[j.x0, cy - 0.025, zv + 0.041]} b={[j.x1, cy + 0.025, zv + 0.07]} c={ESCOLA.faixa} e={0.3} />
      {/* desenhos (papel + figura) */}
      <group position={[cx - w / 4, cy + h / 4, zv + 0.01]}>
        <mesh><boxGeometry args={[0.42, 0.36, 0.004]} /><M c="#ffffff" e={0.35} /></mesh>
        {k === 0 ? (
          <>
            <mesh position={[0, 0.02, 0.006]}><circleGeometry args={[0.09, 24]} /><M c="#ffd84a" e={0.4} /></mesh>
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} position={[Math.cos((i * Math.PI) / 4) * 0.13, 0.02 + Math.sin((i * Math.PI) / 4) * 0.13, 0.006]} rotation={[0, 0, (i * Math.PI) / 4]}><planeGeometry args={[0.05, 0.016]} /><M c="#ffb43a" e={0.4} /></mesh>
            ))}
          </>
        ) : (
          <>
            <mesh position={[0, -0.05, 0.006]}><planeGeometry args={[0.18, 0.14]} /><M c="#f08a6c" e={0.35} /></mesh>
            <mesh position={[0, 0.07, 0.006]}><circleGeometry args={[0.12, 3, Math.PI / 2]} /><M c="#2f8f95" e={0.35} /></mesh>
          </>
        )}
      </group>
      <group position={[cx + w / 4, cy - h / 4, zv + 0.01]}>
        <mesh><boxGeometry args={[0.4, 0.34, 0.004]} /><M c="#ffffff" e={0.35} /></mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos((i * 2 * Math.PI) / 5) * 0.055, 0.03 + Math.sin((i * 2 * Math.PI) / 5) * 0.055, 0.006]}><circleGeometry args={[0.045, 18]} /><M c={k ? "#f6a5c0" : "#9b8ce8"} e={0.4} /></mesh>
        ))}
        <mesh position={[0, 0.03, 0.008]}><circleGeometry args={[0.03, 16]} /><M c="#ffd84a" e={0.4} /></mesh>
        <mesh position={[0, -0.09, 0.006]}><planeGeometry args={[0.014, 0.13]} /><M c="#3fae86" e={0.35} /></mesh>
      </group>
    </group>
  );
};

/** Árvore de bloco (mesma receita do Parque). */
const Arvore: React.FC<{ p: V3; h?: number }> = ({ p, h = 1 }) => (
  <group position={p} scale={h}>
    <mesh position={[0, 0.9, 0]} castShadow receiveShadow><cylinderGeometry args={[0.13, 0.18, 1.8, 20]} /><M c="#8a5a3c" /></mesh>
    <mesh position={[0, 2.35, 0]} castShadow receiveShadow><sphereGeometry args={[0.95, 32, 24]} /><M c="#4fbf8f" /></mesh>
    <mesh position={[0.55, 2.0, 0.2]} castShadow receiveShadow><sphereGeometry args={[0.62, 28, 20]} /><M c="#3fae86" /></mesh>
    <mesh position={[-0.5, 2.1, -0.15]} castShadow receiveShadow><sphereGeometry args={[0.68, 28, 20]} /><M c="#62cf9a" /></mesh>
  </group>
);

/** Canteiro baixo (caixa petróleo) com arbustos redondos. */
const Canteiro: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => (
  <group>
    <Caixa a={[x0, 0, 0.06]} b={[x1, 0.32, 0.62]} c="#2f8f95" e={0.22} />
    <Caixa a={[x0 + 0.05, 0.3, 0.11]} b={[x1 - 0.05, 0.34, 0.57]} c="#7a5a44" e={0.2} />
    {Array.from({ length: Math.max(1, Math.round((x1 - x0) / 0.5)) }, (_, i) => {
      const n = Math.max(1, Math.round((x1 - x0) / 0.5));
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      return (
        <group key={i} position={[x, 0.33, 0.34]} scale={[1, 0.8, 1]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow><sphereGeometry args={[0.26, 22, 16]} /><M c={i % 2 ? "#4fbf8f" : "#62cf9a"} /></mesh>
          {i % 2 === 0 ? <mesh position={[0.1, 0.42, 0.14]}><sphereGeometry args={[0.05, 12, 8]} /><M c="#f6a5c0" e={0.4} /></mesh> : null}
        </group>
      );
    })}
  </group>
);

/** Calçada de placas (as juntas são faixas finas 2 mm acima) e grama atrás da linha da rua. */
const Chao: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5]} receiveShadow><planeGeometry args={[18, 10]} /><M c={ESCOLA.calcada} e={0.2} r={1} /></mesh>
    {Array.from({ length: 19 }, (_, i) => (
      <mesh key={`x${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-9 + i * 1.0, 0.002, 5]}><planeGeometry args={[0.02, 10]} /><M c={ESCOLA.rejunte} e={0.15} /></mesh>
    ))}
    {Array.from({ length: 10 }, (_, i) => (
      <mesh key={`z${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0.6 + i * 1.0]}><planeGeometry args={[18, 0.02]} /><M c={ESCOLA.rejunte} e={0.15} /></mesh>
    ))}
    {/* degrau baixo na frente da porta */}
    <Caixa a={[PORTA.x0 - 0.2, 0, 0]} b={[PORTA.x1 + 0.2, 0.07, 0.38]} c="#dcd4c4" e={0.22} />
  </group>
);

export const Escola: React.FC = () => (
  <group>
    <Chao />
    <Parede />
    <Guarnicao x0={PORTA.x0} x1={PORTA.x1} y0={0} y1={PORTA.alt} g={0.12} />
    <Folha lado={-1} />
    <Folha lado={1} />
    {/* interior quente atrás das folhas (para o vão não ficar vazio nas frestas) */}
    <Caixa a={[PORTA.x0 - 0.05, 0, -0.6]} b={[PORTA.x1 + 0.05, PORTA.alt, -0.55]} c="#fff1c9" e={0.5} sombra={false} />
    <Marquise />
    {JANELAS.map((j, k) => <Janela key={k} j={j} k={k} />)}
    <Canteiro x0={-3.3} x1={-1.25} />
    <Canteiro x0={1.25} x1={3.3} />
    <Arvore p={[-4.3, 0, 1.6]} h={1.25} />
    <Arvore p={[4.6, 0, 1.2]} h={1.35} />
  </group>
);

/* ───────────────────────── adesivo da bola ───────────────────────── */
const CONTORNO = "#0b3a40";
/** Bola de futebol 2D (esporte), mesma família de adesivos (contorno branco grosso, traço petróleo, pop com folga). */
export const AdesivoBola: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 230 }) => {
  const pent = (cx: number, cy: number, r: number, rot = -90) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = ((rot + i * 72) * Math.PI) / 180;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-12} balanco={6}>
      <circle cx={100} cy={100} r={74} fill="#fff" stroke="#fff" strokeWidth={22} />
      <circle cx={100} cy={100} r={74} fill="#fbfdfc" stroke={CONTORNO} strokeWidth={7} />
      <polygon points={pent(100, 100, 24)} fill={CONTORNO} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = ((-90 + i * 72) * Math.PI) / 180;
        const cx = 100 + 58 * Math.cos(a), cy = 100 + 58 * Math.sin(a);
        return (
          <g key={i}>
            <line x1={100 + 24 * Math.cos(a)} y1={100 + 24 * Math.sin(a)} x2={100 + 44 * Math.cos(a)} y2={100 + 44 * Math.sin(a)} stroke={CONTORNO} strokeWidth={5} strokeLinecap="round" />
            <polygon points={pent(cx, cy, 15, -90 + i * 72 + 180)} fill={CONTORNO} />
          </g>
        );
      })}
      <path d="M56 70 Q66 48 92 40" fill="none" stroke="#5fe3b5" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
    </Adesivo>
  );
};

/* ───────────────────────── câmera ───────────────────────── */
const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(0, 1, 0);
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 120;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/* ───────────────────────── o Pipo acenando ───────────────────────── */
const PIPO = { pos: [0.08, 0.07, 0.95] as V3, rotY: -0.06 };
/** Mão direita levantada ao lado da cabeça (espaço do modelo: x = esquerda do Pipo, y = cima, z = frente); cotovelo para fora e para baixo. */
const MAO_ALTA: V3 = [-0.25, 0.99, 0.07];
const COTOVELO: V3 = [-0.42, 0.74, -0.05];
/** Rotação fixa da mão (graus, eixos do osso): palma para a frente. O aceno soma só o balanço lateral (eixo z), sem girar. */
const PALMA: V3 = [90, 0, 0];

export const B4Escola: React.FC<{ debugCam?: { position: V3; target: V3; fov: number }; teste?: { mao?: V3; pulso?: V3; cot?: V3 } }> = ({ debugCam, teste }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // braço sobe uma vez (0 → 14) e fica; o aceno é o balanço do punho, ± 14° (sem girar o antebraço)
  const sobe = lerp(f, 2, 16, 0, 1, Easing.out(Easing.cubic));
  const descanso: V3 = [-0.17, 0.5, 0.02];
  const mao = teste?.mao ?? MAO_ALTA;
  const alvo = descanso.map((v, i) => v + (mao[i] - v) * sobe) as V3;
  const aceno = Math.sin(((f - 10) / FPS) * 2 * Math.PI * 1.6) * sobe;
  const balanco = 1 - lerp(f, B4_CENA17_FRAMES - 40, B4_CENA17_FRAMES - 10, 0, 0.6); // acalma no fim
  const pulso = teste?.pulso ?? PALMA; // palma virada para a câmera (dedos para cima)
  // corpo: leve quique de alegria e peso no pé esquerdo
  const quique = 0.006 * Math.abs(Math.sin((f / FPS) * Math.PI * 1.6));
  const pose: Pose = {
    spine: [0, 0, -2 + 1.2 * aceno * 0.3],
    head: [-3, 4, 5 + 1.5 * Math.sin(f / 18)],
    "hand.R": [pulso[0], pulso[1], pulso[2] + 14 * aceno * balanco],
    "upperarm.L": [0, 0, 4],
  };
  const morphs: Morphs = { smile: 0.85, browUp: 0.45, wide: 0.1, lookRight: 0.05, blink: autoBlink(f, FPS, 37) };

  // câmera: nível do olhar do Pipo (0,95 m), 4,5 m à frente; dolly out lento de 3%
  const ALVO: V3 = [0.02, 0.6, PIPO.pos[2]];
  const POS: V3 = [0.02, 0.95, PIPO.pos[2] + 5.4];
  const k = lerp(f, 0, B4_CENA17_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const pos = POS.map((v, i) => v + (v - ALVO[i]) * 0.03 * k) as V3;
  const titulo = lerp(f, T17.titulo, T17.titulo + 7, 0, 1, Easing.out(Easing.cubic));
  const cues = visemesFromWords(fala17.words, FPS);

  return (
    <AbsoluteFill style={{ background: ESCOLA.ceu }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[ESCOLA.ceu]} />
        <fog attach="fog" args={[ESCOLA.ceu, 12, 34]} />
        <Cam {...(debugCam ?? { position: pos, target: ALVO, fov: 46 })} />
        <hemisphereLight args={["#f2fffb", "#5b8a6f", 0.95]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[-3, 7, 5]} intensity={1.65} color="#fff3dc" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={30} shadow-bias={-0.0004} />
        <pointLight position={[0.6, 2.0, 3.2]} intensity={1.1} distance={6} color="#fffdf2" />
        <Escola />
        <group position={[PIPO.pos[0], PIPO.pos[1] + quique, PIPO.pos[2]]}>
          <Cast3D
            id="pipo_v3"
            scale={1}
            rotY={PIPO.rotY}
            hide={["balloon"]}
            morphs={morphs}
            pose={pose}
            ik={{ "hand.R": { target: alvo, pole: teste?.cot ?? COTOVELO } }}
          />
        </group>
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css="linear-gradient(180deg, rgba(3,40,44,.72) 0%, rgba(3,40,44,.45) 16%, rgba(3,40,44,0) 27%, rgba(3,40,44,0) 100%)" /></AbsoluteFill>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      {titulo > 0.001 ? (
        <div style={{ position: "absolute", top: 110, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: titulo, transform: `scale(${0.92 + 0.08 * titulo})` }}>
          <div style={{ fontSize: 100 }}>escola em até</div>
          <div style={{ fontSize: 124, letterSpacing: -2, color: "#ffd84a" }}>uma semana</div>
        </div>
      ) : null}
      <AdesivoBola t={f - T17.bola} x={770} y={400} w={230} />
      <AdesivoRelogio t={f - T17.relogio} x={826} y={600} w={190} />
      <JanelaLupa cues={cues} de={3} ate={B4_CENA17_FRAMES + 30} topo={470} />
      <Legenda texto={fala17.text} palavras={fala17.words} />
      <Audio src={staticFile("voice/apendicite/pt-v4/escola.mp3")} />
      <Sequence from={T17.chime} layout="none"><Audio src={staticFile("sfx/chime.wav")} volume={0.3} /></Sequence>
      <Sequence from={T17.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.38} /></Sequence>
      <Sequence from={T17.bola} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>
      <Sequence from={T17.relogio} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
