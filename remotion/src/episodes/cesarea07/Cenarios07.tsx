// Ep. 07: cenários de verdade. Consultório = cenario_sala_v1 (como miopia10/rim08); "como vai ser" = cenario_centro_v1 (centro cirúrgico).
// Importa (sem editar) CamC/LuzesSala do Ep. 10. Posições em METROS DA SALA; o grupo do elenco aplica CAST_SCALE (câmera em metros do mundo = sala × 1,5).
// Consultório: a câmera-base olha de +x para −x (na tela, +z fica à ESQUERDA). Bel sentada na beirada da maca, de frente para +x;
// Pipo à esquerda dela (+z), Lupa à direita (−z).
// Centro: mesa ao longo de x, cabeceira em +x (x 1,1), topo 0,97.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";
import { CamC, LuzesSala, type V3 } from "../miopia10/BlocoCSala";

export type Cam07 = { position: V3; target: V3; fov: number; roll?: number };
/** sala (m) → mundo */
export const M = (p: V3): V3 => [p[0] * CAST_SCALE, p[1] * CAST_SCALE, p[2] * CAST_SCALE];
export const cam = (position: V3, target: V3, fov: number): Cam07 => ({ position: M(position), target: M(target), fov });

export const ESC = { bel: 1.3, lupa: 1.3, pipo: 1.3 };
export const MACA_TOPO = 0.805;
export const MESA_TOPO = 0.97;
export const BEL_LIFT = 0.12;

export const SENTADA: Pose = {
  "thigh.L": [-86, 0, 3], "thigh.R": [-86, 0, -3],
  "shin.L": [82, 0, 0], "shin.R": [84, 0, 0],
  "foot.L": [-6, 0, 0], "foot.R": [-6, 0, 0],
};
/** Bel sentada na beirada da maca do consultório, de frente para +x. */
export const BEL_SALA: V3 = [0.86, MACA_TOPO + 0.1 - 0.9 * ESC.bel, 0.02];
export const PIPO_SALA: V3 = [1.42, 0, 0.48];
export const PIPO_ROT = 1.35;
export const LUPA_SALA: V3 = [1.6, 0, -0.5];
export const LUPA_ROT = 0.8;

/** Avental e touca do centro cirúrgico (só nas cenas "como vai ser"): cabelo preso sob a touca. */
export const TOUCA_HIDE = ["Cabelo", "Mechas", "Reflexos", "Brilho", "Brinco", "Corrente", "Pingente"];
export const AVENTAL = "#a8d5cf";
export const TOUCA = "#7cc3d6";
export const belCirurgia = { hide: TOUCA_HIDE, tint: { Vestido: AVENTAL, Base_do_cabelo: TOUCA }, liso: ["Vestido", "Base_do_cabelo"] };

export const Palco: React.FC<{ cen: "sala" | "centro"; cam: Cam07; children?: React.ReactNode; mundo?: React.ReactNode; esconde?: string[]; fundo?: string; teto?: boolean }> = ({ cen, cam, children, mundo, esconde = [], fundo = "#0b4a50", teto = false }) => {
  const { width, height } = useVideoConfig();
  return <AbsoluteFill style={{ background: fundo }}>
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[fundo]} />
      <CamC {...cam} />
      <LuzesSala quente={cen === "centro" ? [0.6, 3.4, 0.4] : [1.6, 2.6, 1.0]} />
      <Cenario3D id={cen === "sala" ? "cenario_sala_v1" : "cenario_centro_v1"} hide={[...(teto ? [] : ["Ceiling", "CeilPanel"]), ...esconde]} />
      {mundo}
      <group scale={CAST_SCALE}>{children}</group>
    </ThreeCanvas>
  </AbsoluteFill>;
};

type P = { morphs?: Morphs; pose?: Pose; pos?: V3; rotY?: number; ik?: Record<string, { target: V3; pole?: V3 }> };
export const BelSentada: React.FC<P & { cirurgia?: boolean }> = ({ morphs, pose, pos = BEL_SALA, rotY = Math.PI / 2, ik, cirurgia }) =>
  <Cast3D id="bel_v11" scale={ESC.bel} position={pos} rotY={rotY} lift={BEL_LIFT} morphs={{ "Gestação avançada": 1, ...morphs }}
    pose={{ ...SENTADA, ...pose }} ik={ik} {...(cirurgia ? belCirurgia : {})} />;
export const PipoEmPe: React.FC<P> = ({ morphs, pose, pos = PIPO_SALA, rotY = PIPO_ROT, ik }) =>
  <Cast3D id="pipo_v3" scale={ESC.pipo} position={pos} rotY={rotY} hide={["balloon"]} morphs={morphs} pose={pose} ik={ik} />;
export const LupaEmPe: React.FC<P & { hide?: string[] }> = ({ morphs, pose, pos = LUPA_SALA, rotY = LUPA_ROT, ik, hide = [] }) =>
  <Cast3D id="lupa_v3" scale={ESC.lupa} position={pos} rotY={rotY} hide={["mag", ...hide]} morphs={morphs} pose={pose} ik={ik} />;

/* ───────── Bel deitada na mesa do centro (cabeça em +x, rosto para cima) ───────── */
export const CABECA_X = 1.1;
const PES_BEL = 1.545; // pés → centro da cabeça (escala 1)
export const BEL_DEITADA_ALT = MESA_TOPO + 0.15;
export const PEITO_X = CABECA_X - 0.36 * ESC.bel; // onde fica o pano
export const BelDeitada: React.FC<{ morphs?: Morphs; pose?: Pose }> = ({ morphs, pose }) =>
  <group position={[CABECA_X - PES_BEL * ESC.bel, BEL_DEITADA_ALT, 0]} rotation={[0, -Math.PI / 2, 0]}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <Cast3D id="bel_v11" scale={ESC.bel} rotY={0} lift={BEL_LIFT} {...belCirurgia}
        hide={[...TOUCA_HIDE, "Perna", "shoe", "sole", "Borda"]}
        morphs={{ "Gestação avançada": 1, ...morphs }} pose={{ head: [-6, 0, 0], ...pose }} />
    </group>
  </group>;

/** Lençol sobre o corpo, do peito aos pés, com a barriga; cai pelos lados da mesa. */
export const Lencol: React.FC<{ cor?: string }> = ({ cor = "#8fd0c6" }) => {
  const g = useMemo(() => {
    const x0 = CABECA_X - PES_BEL * ESC.bel - 0.08, x1 = PEITO_X + 0.06;
    const geo = new THREE.PlaneGeometry(1, 1, 80, 60);
    const p = geo.attributes.position;
    const bx = CABECA_X - 0.64 * ESC.bel;
    for (let i = 0; i < p.count; i++) {
      const x = x0 + (p.getX(i) + 0.5) * (x1 - x0);
      const u = p.getY(i) * 2;
      const z0 = u * 0.62;
      const barriga = 0.36 * Math.exp(-(((x - bx) / 0.25) ** 2));
      const corpo = 0.1 + barriga * Math.exp(-((z0 / 0.27) ** 2));
      const larg = 0.24 + 0.05 * Math.exp(-(((x - bx) / 0.3) ** 2));
      let y = MESA_TOPO + 0.03 + corpo * Math.sqrt(Math.max(0, 1 - (z0 / (larg + 0.06)) ** 2)) + 0.07 * Math.sqrt(Math.max(0, 1 - (z0 / (larg + 0.06)) ** 2));
      const fora = Math.max(0, Math.abs(z0) - 0.32);
      y -= fora * 2.2;
      y += Math.sin(x * 21 + z0 * 7) * 0.006;
      p.setXYZ(i, x, y, Math.sign(z0) * (Math.min(Math.abs(z0), 0.32) + fora * 0.25));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  return <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.2} roughness={0.95} side={THREE.DoubleSide} /></mesh>;
};

/** Pano azul em pé na altura do peito (a mãe não vê nada do outro lado). `puxa` (0..1) = leve ondulação do pano quando a equipe trabalha. */
export const Pano: React.FC<{ puxa?: number; alto?: number }> = ({ puxa = 0, alto = 0.5 }) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.5, alto, 30, 16);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getX(i), y = p.getY(i);
      const dobra = Math.sin(z * 14) * 0.012 + puxa * 0.03 * Math.exp(-((z / 0.3) ** 2)) * (0.5 - y / alto);
      p.setXYZ(i, dobra, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }, [puxa, alto]);
  return <group position={[PEITO_X, MESA_TOPO + 0.08 + alto / 2, 0]}>
    <mesh geometry={g} castShadow><meshStandardMaterial color="#3f8fc0" emissive="#3f8fc0" emissiveIntensity={0.18} roughness={0.95} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, alto / 2 + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 1.55, 10]} /><meshStandardMaterial color="#c9d6d6" metalness={0.4} roughness={0.4} /></mesh>
  </group>;
};

/* ───────── Mãos da equipe: luva lilás + punho do avental ───────── */
const Sph: React.FC<{ pos: V3; size: V3; color: string }> = ({ pos, size, color }) =>
  <mesh position={pos} scale={size} castShadow><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.15} roughness={0.7} /></mesh>;
const LILAS = "#b29ce0";
/** Luva (metros da sala, mão ~ 0,19 m). Palma para −z local; dedos para +y. */
export const Luva: React.FC<{ position: V3; rotation?: V3; aberta?: boolean; s?: number }> = ({ position, rotation = [0, 0, 0], aberta = true, s = 1 }) =>
  <group position={position} rotation={rotation} scale={s}>
    <Sph pos={[0, 0, 0]} size={[0.05, 0.058, 0.022]} color={LILAS} />
    {[0, 1, 2, 3].map(i => <group key={i} position={[(i - 1.5) * 0.022, 0.05, 0]} rotation={[aberta ? 0 : 0.9, 0, aberta ? (1.5 - i) * 0.08 : 0]}>
      <Sph pos={[0, 0.032, 0]} size={[0.011, 0.04 - Math.abs(i - 1.5) * 0.005, 0.012]} color={LILAS} />
    </group>)}
    <group position={[-0.05, 0.0, 0]} rotation={[0, 0, aberta ? 0.9 : 0.4]}><Sph pos={[0, 0.025, 0]} size={[0.013, 0.03, 0.014]} color={LILAS} /></group>
    <mesh position={[0, -0.09, 0]}><cylinderGeometry args={[0.036, 0.042, 0.12, 16]} /><meshStandardMaterial color="#5aa7c9" emissive="#5aa7c9" emissiveIntensity={0.15} /></mesh>
  </group>;

/* ───────── Bebê limpinho na manta (metros da sala; ~0,5 m) ───────── */
export const Bebe: React.FC<{ choro?: number }> = ({ choro = 0.5 }) => {
  const PELE = "#e7b08c";
  return <group>
    {/* manta */}
    <Sph pos={[0, -0.13, 0]} size={[0.15, 0.2, 0.12]} color="#fff6e8" />
    <mesh position={[0, -0.02, 0.0]} rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.04, 12, 30, Math.PI * 1.2]} /><meshStandardMaterial color="#bfeee0" emissive="#bfeee0" emissiveIntensity={0.2} /></mesh>
    {/* cabeça */}
    <Sph pos={[0, 0.12, 0]} size={[0.105, 0.11, 0.1]} color={PELE} />
    <Sph pos={[0, 0.2, 0.01]} size={[0.06, 0.03, 0.05]} color="#5a3a2c" />
    <Sph pos={[-0.1, 0.12, 0]} size={[0.018, 0.028, 0.014]} color={PELE} />
    <Sph pos={[0.1, 0.12, 0]} size={[0.018, 0.028, 0.014]} color={PELE} />
    {/* bochechas, olhos fechados, nariz, boquinha */}
    <Sph pos={[-0.052, 0.09, -0.078]} size={[0.026, 0.02, 0.015]} color="#f2a8a0" />
    <Sph pos={[0.052, 0.09, -0.078]} size={[0.026, 0.02, 0.015]} color="#f2a8a0" />
    {[-1, 1].map(k => <mesh key={k} position={[k * 0.036, 0.125, -0.094]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.014, 0.0035, 6, 12, Math.PI]} /><meshStandardMaterial color="#4a2f25" /></mesh>)}
    <Sph pos={[0, 0.105, -0.1]} size={[0.012, 0.01, 0.01]} color="#d89a78" />
    <Sph pos={[0, 0.072, -0.092]} size={[0.016, 0.008 + 0.01 * choro, 0.008]} color="#9b4a48" />
    {/* bracinhos para fora da manta */}
    {[-1, 1].map(k => <group key={k} position={[k * 0.11, -0.02, -0.04]} rotation={[0, 0, k * 0.7]}>
      <mesh><capsuleGeometry args={[0.026, 0.07, 6, 12]} /><meshStandardMaterial color={PELE} emissive={PELE} emissiveIntensity={0.12} /></mesh>
      <Sph pos={[0, 0.06, 0]} size={[0.026, 0.026, 0.022]} color={PELE} />
    </group>)}
  </group>;
};

/* ───────── Bel SEMI-RECLINADA na mesa do centro (encosto erguido, rosto em pé para a câmera) ─────────
 * Quadril (início do osso spine) em RECL.x; o tronco sobe RECL.g graus para +x. Pano azul em pé logo abaixo do peito. */
export const RECL = { x: 0.3, g: 50 };
const PIVO_BEL = 0.98;
/** Modelo da Bel (em pé, escala 1) → sala, sem a dobra do tronco (vale para pernas, quadril e alvos de IK). */
export const belModeloSala = (p: V3): V3 => [RECL.x - PIVO_BEL * ESC.bel + p[1] * ESC.bel, BEL_DEITADA_ALT + p[2] * ESC.bel, p[0] * ESC.bel];
const rad = (RECL.g * Math.PI) / 180;
/** Ponto no tronco erguido, a `d` m do quadril ao longo do encosto. */
export const noEncosto = (d: number, alto = 0): V3 => [RECL.x + d * Math.cos(rad) - alto * Math.sin(rad), BEL_DEITADA_ALT - 0.137 + d * Math.sin(rad) + alto * Math.cos(rad), 0];
export const PANO_X = RECL.x + 0.1;
export const BelReclinada: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Record<string, { target: V3; pole?: V3 }> }> = ({ morphs, pose, ik }) =>
  <>
    <group position={[RECL.x - PIVO_BEL * ESC.bel, BEL_DEITADA_ALT, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <Cast3D id="bel_v11" scale={ESC.bel} rotY={0} lift={BEL_LIFT} {...belCirurgia}
          hide={[...TOUCA_HIDE, "Perna", "shoe", "sole", "Borda"]}
          morphs={{ "Gestação avançada": 1, ...morphs }} pose={{ spine: [RECL.g, 0, 0], head: [12, 0, 0], ...pose }} ik={ik} />
      </group>
    </group>
    {/* encosto acolchoado e travesseiro */}
    <group position={[RECL.x, MESA_TOPO + 0.0, 0]} rotation={[0, 0, rad]}>
      <mesh position={[0.4, -0.2, 0]} castShadow receiveShadow><boxGeometry args={[0.8, 0.09, 0.5]} /><meshStandardMaterial color="#e9eff0" emissive="#e9eff0" emissiveIntensity={0.15} roughness={0.8} /></mesh>
      <mesh position={[0.82, -0.06, 0]} scale={[0.14, 0.07, 0.26]} castShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.2} roughness={0.9} /></mesh>
    </group>
  </>;

/** Lençol das pernas até o pano, com a barriga (versão semi-reclinada). */
export const LencolRecl: React.FC<{ cor?: string }> = ({ cor = "#8fd0c6" }) => {
  const g = useMemo(() => {
    const x0 = RECL.x - 1.545 * ESC.bel + 0.65 * ESC.bel - 0.1, x1 = PANO_X + 0.02;
    const geo = new THREE.PlaneGeometry(1, 1, 80, 60);
    const p = geo.attributes.position;
    const bx = RECL.x - 0.08;
    for (let i = 0; i < p.count; i++) {
      const x = x0 + (p.getX(i) + 0.5) * (x1 - x0);
      const z0 = p.getY(i) * 2 * 0.62;
      const subida = Math.max(0, x - RECL.x) * Math.tan(rad) * 0.9;
      const barriga = 0.34 * Math.exp(-(((x - bx) / 0.22) ** 2));
      const larg = 0.25 + 0.05 * Math.exp(-(((x - bx) / 0.3) ** 2));
      const arco = Math.sqrt(Math.max(0, 1 - (z0 / (larg + 0.06)) ** 2));
      let y = MESA_TOPO + 0.03 + subida + (0.17 + barriga * Math.exp(-((z0 / 0.27) ** 2))) * arco;
      const fora = Math.max(0, Math.abs(z0) - 0.32);
      y -= fora * 2.2;
      y += Math.sin(x * 21 + z0 * 7) * 0.006;
      p.setXYZ(i, x, y, Math.sign(z0) * (Math.min(Math.abs(z0), 0.32) + fora * 0.25));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  return <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.2} roughness={0.95} side={THREE.DoubleSide} /></mesh>;
};

/** Pano azul em pé (semi-reclinada): na altura do peito, até pouco abaixo do queixo. */
export const PanoRecl: React.FC<{ puxa?: number }> = ({ puxa = 0 }) => {
  const alto = 0.5;
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.4, alto, 30, 16);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getX(i), y = p.getY(i);
      p.setXYZ(i, Math.sin(z * 14) * 0.012 + puxa * 0.03 * Math.exp(-((z / 0.3) ** 2)) * (0.5 - y / alto), y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }, [puxa]);
  return <group position={[PANO_X, MESA_TOPO + 0.1 + alto / 2, 0]}>
    <mesh geometry={g} castShadow><meshStandardMaterial color="#3f8fc0" emissive="#3f8fc0" emissiveIntensity={0.18} roughness={0.95} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, alto / 2 + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 1.45, 10]} /><meshStandardMaterial color="#c9d6d6" metalness={0.4} roughness={0.4} /></mesh>
  </group>;
};

/** Câmeras das cenas semi-reclinadas (mundo): do lado dos pés, um pouco acima do pano; rosto em pé. */
export const CAM_RECL: Cam07 = { position: [-1.5, 2.85, 2.5], target: [1.0, 2.3, -0.1], fov: 34 };
export const CAM_RECL3: Cam07 = { position: [-1.6, 2.9, 2.6], target: [0.95, 2.3, -0.4], fov: 36 };
