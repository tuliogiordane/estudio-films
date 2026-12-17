// Janelas (popups) do ep. 03 no padrão do Ep. 05: quadro redondo de borda menta com o personagem falando/reagindo,
// adesivos 2D dos adereços de humor (chave inglesa, desentupidor) e o fundo do coração em atlas.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { autoBlink, type Morphs } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { falando } from "../catarata05/Mergulho";
import { ModeloBlender } from "./ModelosBlender";

const MENTA = "#5fe3b5";
const FPS = 30;
type V3 = [number, number, number];

const CamJ: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/** Quadro redondo genérico com a cabeça de um personagem. `t` = quadro local do popup. */
const Janela: React.FC<{ id: "nico_v4" | "nena_v4"; esq?: number; dir?: number; topo: number; D: number; rotY: number; morphs: Morphs; cabeca: [number, number, number]; cam: { position: V3; target: V3; fov: number }; entra: number; sai: number; nome?: string }> = ({ id, esq, dir, topo, D, rotY, morphs, cabeca, cam, entra, sai, nome }) => (
  <div style={{ position: "absolute", left: esq, right: dir, top: topo, width: D, textAlign: "center", transform: `scale(${entra})`, opacity: sai, transformOrigin: "50% 50%" }}>
    <div style={{ width: D, height: D, borderRadius: "50%", overflow: "hidden", border: `7px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2" }}>
      <ThreeCanvas width={D} height={D} shadows>
        <CamJ {...cam} />
        <color attach="background" args={["#8fc9c2"]} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <group scale={CAST_SCALE}>
          <Cast3D id={id} scale={1} rotY={rotY} expression="neutral" morphs={morphs} pose={{ head: cabeca }} />
        </group>
      </ThreeCanvas>
    </div>
    {nome ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,.85)", marginTop: 6 }}>{nome}</div> : null}
  </div>
);

/** Vó Nena ao vivo no canto superior direito: reage ao que está sendo dito. `reacao(f)` devolve o rosto em cada quadro local. */
export const JanelaNena: React.FC<{ de: number; ate: number; reacao: (f: number) => Morphs; cabeca?: (f: number) => [number, number, number] }> = ({ de, ate, reacao, cabeca }) => {
  const f = useCurrentFrame();
  if (f < de || f >= ate) return null;
  const t = f - de;
  const entra = tween(f, de, de + 10, 0, 1, Easing.out(Easing.back(1.5)));
  const sai = 1 - tween(f, ate - 8, ate - 1, 0, 1);
  return <Janela id="nena_v4" dir={50} topo={120} D={188} rotY={-0.12} morphs={{ ...reacao(t), blink: autoBlink(f, FPS, 23) }} cabeca={cabeca ? cabeca(t) : [0, 0, 0]} cam={{ position: [0.04, 1.8, 2.5], target: [0, 1.78, 0], fov: 12 }} entra={entra} sai={sai} nome="Grandma Nena" />;
};

/** Nico no quadro redondo, falando. `cues` = visemas da fala; `de` = quadro local de entrada. */
export const JanelaNico: React.FC<{ de: number; cues: import("../../brand/expressions").VisemeCue[]; base: (t: number) => Morphs; cabeca: (t: number) => [number, number, number] }> = ({ de, cues, base, cabeca }) => {
  const f = useCurrentFrame();
  if (f < de) return null;
  const t = f - de;
  const entra = tween(t, 0, 9, 0, 1, Easing.out(Easing.back(1.6)));
  return <Janela id="nico_v4" esq={50} topo={900} D={300} rotY={0.22} morphs={falando({ ...base(t), blink: t < 30 ? 0 : autoBlink(t, FPS, 60) }, t, cues)} cabeca={cabeca(t)} cam={{ position: [0.12, 2.36, 2.5], target: [0, 2.27, 0], fov: 21 }} entra={entra} sai={1} />;
};

/** Adesivo 2D: surge com "pop" (escala com folga) e balança. `t` = quadro local desde que apareceu (negativo = ainda não). */
export const Adesivo: React.FC<{ t: number; x: number; y: number; w: number; giro: number; balanco: number; children: React.ReactNode }> = ({ t, x, y, w, giro, balanco, children }) => {
  if (t < 0) return null;
  const s = tween(t, 0, 12, 0, 1, Easing.out(Easing.back(2.2)));
  const r = giro + Math.sin(t / 5) * balanco * Math.min(1, t / 20);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: w, transform: `scale(${s}) rotate(${r}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <svg viewBox="0 0 200 200" width={w} height={w}>{children}</svg>
    </div>
  );
};

const CONTORNO = "#0b3a40";
export const AdesivoChave: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 250 }) => {
  // chave combinada: boca aberta em cima, anel embaixo, cabo reto no meio
  const corpo = (
    <g>
      <rect x={88} y={60} width={24} height={86} fill="currentColor" />
      <circle cx={100} cy={44} r={40} fill="currentColor" />
      <circle cx={100} cy={160} r={32} fill="currentColor" />
    </g>
  );
  const mascara = (
    <mask id="chave-m">
      <rect x={0} y={0} width={200} height={200} fill="#fff" />
      <rect x={86} y={-4} width={28} height={50} fill="#000" />
      <circle cx={100} cy={160} r={13} fill="#000" />
    </mask>
  );
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={28} balanco={9}>
      <defs>{mascara}</defs>
      <g mask="url(#chave-m)" style={{ color: "#fff" }} stroke="#fff" strokeWidth={22} strokeLinejoin="round">{corpo}</g>
      <g mask="url(#chave-m)" style={{ color: "#cfdadb" }} stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round">{corpo}</g>
      <rect x={88} y={92} width={24} height={46} fill={MENTA} stroke={CONTORNO} strokeWidth={6} />
      <path d="M72 30 Q76 18 88 14" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
    </Adesivo>
  );
};
export const AdesivoDesentupidor: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 250 }) => {
  const copa = "M36 176 Q36 120 100 112 Q164 120 164 176 Q100 156 36 176 Z";
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-14} balanco={7}>
      <rect x={91} y={6} width={18} height={118} rx={9} fill="#fff" stroke="#fff" strokeWidth={22} />
      <path d={copa} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <rect x={91} y={6} width={18} height={118} rx={9} fill="#c99a63" stroke={CONTORNO} strokeWidth={6} />
      <path d={copa} fill="#d6504a" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      <path d="M58 150 Q62 128 84 120" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    </Adesivo>
  );
};

/** Coração em corte de atlas (modelo do Blender) com leve giro; `f` = quadro local. */
export const FundoCoracao: React.FC<{ f: number }> = ({ f }) => {
  const { width, height } = useVideoConfig();
  const giro = Math.sin(f / 60) * 0.18 - 0.1;
  const largura = interpolate(f, [0, 150], [6.2, 5.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <CamAtlas largura={largura} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-6, 9, 10]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <ModeloBlender id="coracao" rot={[0, giro, 0]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
const CamAtlas: React.FC<{ largura: number }> = ({ largura }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const alturaVisivel = (largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    const alvo = new THREE.Vector3(0, 0.2 - (105 / height) * alturaVisivel, 0);
    camera.fov = FOV; camera.near = 0.5; camera.far = 200;
    camera.position.set(alvo.x, alvo.y, alvo.z + d);
    camera.lookAt(alvo); camera.updateProjectionMatrix();
  }, [camera, largura, width, height]);
  return null;
};

/** Adesivo 2D do crochê (novelo e agulha), desenho plano. */
export const AdesivoCroche: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 260 }) => (
  <Adesivo t={t} x={x} y={y} w={w} giro={-10} balanco={6}>
    <circle cx={86} cy={116} r={56} fill="#fff" stroke="#fff" strokeWidth={22} />
    <rect x={150} y={20} width={14} height={160} rx={7} transform="rotate(32 157 100)" fill="#fff" stroke="#fff" strokeWidth={22} />
    <circle cx={86} cy={116} r={56} fill="#e9739b" stroke={CONTORNO} strokeWidth={6} />
    <path d="M38 100 Q86 74 134 104 M32 124 Q86 96 140 130 M46 152 Q88 126 130 154" fill="none" stroke="#ffd0e0" strokeWidth={6} strokeLinecap="round" />
    <rect x={150} y={20} width={14} height={160} rx={7} transform="rotate(32 157 100)" fill="#c99a63" stroke={CONTORNO} strokeWidth={6} />
    <path d="M128 126 Q150 118 152 96" fill="none" stroke="#e9739b" strokeWidth={6} strokeLinecap="round" />
  </Adesivo>
);

/** Adesivo 2D: cartela de comprimidos (sem marca, sem nome). */
export const AdesivoComprimidos: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 250 }) => (
  <Adesivo t={t} x={x} y={y} w={w} giro={-8} balanco={5}>
    <rect x={30} y={40} width={140} height={120} rx={18} fill="#fff" stroke="#fff" strokeWidth={22} />
    <rect x={30} y={40} width={140} height={120} rx={18} fill="#d9e4e6" stroke={CONTORNO} strokeWidth={6} />
    {[0, 1, 2].map((c) => [0, 1].map((r) => (
      <g key={`${c}${r}`}>
        <ellipse cx={62 + c * 38} cy={78 + r * 46} rx={15} ry={19} fill="#fff" stroke={CONTORNO} strokeWidth={5} />
        <path d={`M${54 + c * 38} ${68 + r * 46} Q${58 + c * 38} ${62 + r * 46} ${64 + c * 38} ${62 + r * 46}`} fill="none" stroke={MENTA} strokeWidth={5} strokeLinecap="round" />
      </g>
    )))}
  </Adesivo>
);

/** Adesivo 2D: relógio (horário do remédio). */
export const AdesivoRelogio: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 220 }) => {
  const min = t * 6, hora = t * 0.5;
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={9} balanco={5}>
      <circle cx={100} cy={100} r={72} fill="#fff" stroke="#fff" strokeWidth={22} />
      <circle cx={100} cy={100} r={72} fill="#f6fbfa" stroke={CONTORNO} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={100} y1={38} x2={100} y2={i % 3 ? 46 : 52} stroke={CONTORNO} strokeWidth={i % 3 ? 4 : 6} strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />)}
      <line x1={100} y1={100} x2={100} y2={58} stroke={CONTORNO} strokeWidth={8} strokeLinecap="round" transform={`rotate(${min} 100 100)`} />
      <line x1={100} y1={100} x2={100} y2={72} stroke={MENTA} strokeWidth={10} strokeLinecap="round" transform={`rotate(${90 + hora} 100 100)`} />
      <circle cx={100} cy={100} r={7} fill={CONTORNO} />
    </Adesivo>
  );
};
