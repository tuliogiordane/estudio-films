// Ep. 11: cenários de blocos e elenco posado. Mundo em metros (escala 1); a Nena olha para +z quando rotY = 0.
//  - <Consultorio> com a MACA (Nena sentada com o quadril na beirada, pernas penduradas para fora, sem tocar a maca).
//  - <Salao>: piso xadrez menta, parede azul-petróleo, luzinhas de baile.
//  - <Corredor>: corredor de hospital de blocos com corrimão.
//  - <PistaRegua>: faixa de xadrez com as marcas SEMANAS e MESES (rótulos em 2D, no Modelos/montagem), desembocando no salão.
//  - <Andador>: andador de 4 pés com os punhos na altura das mãos da Nena (0,62 m); as mãos vão aos punhos por IK.
// Regras: movimento só humano (joelho de 0 a 90°, sem girar sobre o joelho); braços inteiros; mão no xale sem atravessar o ombro.
import React from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { segurarLupa } from "../catarata05/vidro";
import { MENTA, type V3 } from "../rim14/comum";

type Ik = Record<string, { target: V3; pole?: V3 }>;
const Bloco: React.FC<{ p: V3; s: V3; c: string; r?: number; rot?: V3; e?: number }> = ({ p, s, c, r = 0.75, rot, e = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} emissive={e ? c : "#000"} emissiveIntensity={e} />
  </mesh>
);

/* ---------------------------------- consultório e maca ---------------------------------- */
export const MACA = { x: 0, z: 0, topo: 0.6, l: 0.6, c: 1.7 }; // maca ao longo de x; a Nena senta na borda da frente (+z)
export const Consultorio: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
    <Bloco p={[0, 2, -0.9]} s={[8, 4, 0.1]} c="#11666b" r={0.95} />
    <Bloco p={[0.9, 1.5, -0.84]} s={[0.6, 0.45, 0.03]} c="#f4f8f9" />
    <Bloco p={[0.9, 1.5, -0.82]} s={[0.4, 0.04, 0.01]} c={MENTA} e={0.4} />
    {/* maca: base, colchão e cabeceira, de blocos */}
    <Bloco p={[MACA.x, MACA.topo - 0.25, MACA.z - MACA.l / 2]} s={[MACA.c - 0.1, 0.42, 0.1]} c="#d8e6e8" />
    <Bloco p={[MACA.x, MACA.topo - 0.06, MACA.z - MACA.l / 2]} s={[MACA.c, 0.12, MACA.l]} c="#a8d5cf" r={0.9} />
    <Bloco p={[MACA.x, MACA.topo - 0.002, MACA.z - MACA.l / 2]} s={[MACA.c - 0.04, 0.004, MACA.l - 0.04]} c="#f4f8f9" r={0.95} />
    {[-1, 1].map((s) => <Bloco key={s} p={[MACA.x + s * (MACA.c / 2 - 0.08), (MACA.topo - 0.12) / 2, MACA.z - MACA.l / 2]} s={[0.06, MACA.topo - 0.12, MACA.l - 0.1]} c="#b9c4cc" />)}
    {/* degrau na frente da maca, no chão (os pés dela ficam no ar, acima dele) */}
    <Bloco p={[0.45, 0.07, 0.28]} s={[0.4, 0.14, 0.26]} c="#b9c4cc" />
  </group>
);

const SENTADA: Pose = { "thigh.L": [-90, 0, 2], "thigh.R": [-90, 0, -2], "shin.L": [88, 0, 0], "shin.R": [88, 0, 0], "foot.L": [-12, 0, 0], "foot.R": [-12, 0, 0] };
/** Mão direita apoiada em cima do joelho direito (Nena sentada; espaço do modelo). */
export const MAO_NO_JOELHO: Ik = { "hand.R": { target: [-0.14, 0.74, 0.27], pole: [-0.5, 0.8, -0.1] }, "hand.L": { target: [0.17, 0.74, 0.19], pole: [0.5, 0.8, -0.1] } };
/** Nena sentada na beirada da maca. O quadril fica 0,1 acima do colchão e 0,12 para dentro da borda; `joelhoR` = flexão do joelho
 * direito em graus (88 = pendurada, 45 = meio esticada, 0 = esticada); o esquerdo fica pendurado. */
export const NENA_MACA = { x: 0.05, z: MACA.z - 0.12 };
export const NenaNaMaca: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Ik; joelhoR?: number; bodyOpacity?: number; onPosed?: (r: THREE.Object3D) => void; hide?: string[] }> = ({ morphs, pose, ik, joelhoR = 88, bodyOpacity, onPosed, hide }) => (
  <group position={[NENA_MACA.x, MACA.topo + 0.1 - 0.66, NENA_MACA.z]}>
    <Cast3D id="nena_v4" scale={1} rotY={0} morphs={morphs} pose={{ ...SENTADA, "shin.R": [joelhoR, 0, 0], ...pose }} ik={ik} bodyOpacity={bodyOpacity} onPosed={onPosed} hide={hide} />
  </group>
);
/** Ponto do espaço da Nena sentada → mundo. */
export const daNenaMaca = (p: V3): V3 => [p[0] + NENA_MACA.x, p[1] + MACA.topo + 0.1 - 0.66, p[2] + NENA_MACA.z];

/* ---------------------------------- salão ---------------------------------- */
export const Salao: React.FC<{ luzes?: boolean; lateral?: boolean }> = ({ luzes = true, lateral = true }) => {
  const n = 12, t = 0.5;
  return (
    <group>
      {Array.from({ length: n * n }, (_, k) => {
        const i = k % n, j = Math.floor(k / n);
        return (
          <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[(i - n / 2 + 0.5) * t, 0, (j - n / 2 + 0.5) * t]} receiveShadow>
            <planeGeometry args={[t, t]} /><meshStandardMaterial color={(i + j) % 2 ? "#5fe0b8" : "#e9f7f2"} roughness={0.55} />
          </mesh>
        );
      })}
      <Bloco p={[0, 2, -2.6]} s={[8, 4, 0.1]} c="#0b4c55" r={0.95} />
      {lateral && <Bloco p={[-2.6, 2, 0]} s={[0.1, 4, 6]} c="#0a434b" r={0.95} />}
      {luzes && [-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => (
        <mesh key={i} position={[x, 2.2 + 0.15 * Math.sin(i * 1.7), -2.5]}><sphereGeometry args={[0.07, 16, 12]} />
          <meshStandardMaterial color={["#ffd36b", "#5fe0b8", "#ff9fb0", "#ffd36b", "#8fd0ff"][i]} emissive={["#ffd36b", "#5fe0b8", "#ff9fb0", "#ffd36b", "#8fd0ff"][i]} emissiveIntensity={1.4} /></mesh>
      ))}
      {luzes && <Bloco p={[0, 2.32, -2.52]} s={[3.6, 0.012, 0.012]} c="#e9f7f2" />}
    </group>
  );
};

/* ---------------------------------- corredor ---------------------------------- */
export const Corredor: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3, 12]} /><meshStandardMaterial color="#d9e3e2" roughness={0.6} /></mesh>
    <Bloco p={[-1.2, 1.5, 0]} s={[0.1, 3, 12]} c="#e8f1f0" r={0.9} />
    <Bloco p={[-1.13, 0.9, 0]} s={[0.05, 0.05, 12]} c={MENTA} />
    <Bloco p={[-1.14, 0.06, 0]} s={[0.04, 0.12, 12]} c="#0e5a5f" />
    {[-3, 0, 3].map((z) => <Bloco key={z} p={[-1.14, 1.4, z]} s={[0.03, 0.5, 0.8]} c="#11666b" />)}
  </group>
);

/* ---------------------------------- pista-régua ---------------------------------- */
/** Faixa de xadrez ao longo de x (de x0 a x1), em z = 0. Marcas em x das SEMANAS e dos MESES (blocos menta acesos por `acende`). */
export const REGUA = { x0: -1.5, x1: 6, semanas: [0.6, 1.6] as [number, number], meses: 4.2 };
export const PistaRegua: React.FC<{ acende?: number; meses?: number }> = ({ acende = 0, meses = 0 }) => {
  const t = 0.4, n = Math.round((REGUA.x1 - REGUA.x0) / t);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.002, 0]} receiveShadow><planeGeometry args={[14, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
      {Array.from({ length: n * 2 }, (_, k) => {
        const i = k % n, j = Math.floor(k / n);
        return (
          <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[REGUA.x0 + (i + 0.5) * t, 0, (j - 0.5) * t]} receiveShadow>
            <planeGeometry args={[t, t]} /><meshStandardMaterial color={(i + j) % 2 ? "#5fe0b8" : "#e9f7f2"} roughness={0.55} />
          </mesh>
        );
      })}
      {/* trecho de 3 a 6 semanas: faixa menta acesa ao lado da pista */}
      <Bloco p={[(REGUA.semanas[0] + REGUA.semanas[1]) / 2, 0.03, -0.48]} s={[REGUA.semanas[1] - REGUA.semanas[0], 0.06, 0.1]} c={MENTA} e={0.3 + acende} />
      <Bloco p={[REGUA.meses, 0.03, -0.48]} s={[0.1, 0.06, 0.1]} c="#ffd36b" e={0.3 + meses} />
      {[REGUA.semanas[0], REGUA.semanas[1], REGUA.meses].map((x, i) => <Bloco key={i} p={[x, 0.25, -0.48]} s={[0.04, 0.5, 0.04]} c="#e9f7f2" />)}
    </group>
  );
};

/* ---------------------------------- andador ---------------------------------- */
/** Andador visto no espaço da Nena (origem nos pés dela; ela olha para +z). Punhos em y 0,62, x ±0,22, z 0,30. */
export const ANDADOR = { y: 0.62, x: 0.22, z: 0.3 };
export const Andador: React.FC = () => {
  const cano = "#c9d3da", pe = "#0e5a5f";
  const P = (x: number, z: number) => <Bloco p={[x, ANDADOR.y / 2, z]} s={[0.025, ANDADOR.y, 0.025]} c={cano} r={0.3} />;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          {P(s * ANDADOR.x, ANDADOR.z - 0.12)}{P(s * ANDADOR.x, ANDADOR.z + 0.2)}
          <Bloco p={[s * ANDADOR.x, ANDADOR.y, ANDADOR.z + 0.04]} s={[0.03, 0.03, 0.36]} c={cano} r={0.3} />
          <Bloco p={[s * ANDADOR.x, ANDADOR.y + 0.02, ANDADOR.z]} s={[0.045, 0.045, 0.13]} c="#2c3e44" r={0.8} />
          <Bloco p={[s * ANDADOR.x, 0.22, ANDADOR.z + 0.04]} s={[0.02, 0.02, 0.34]} c={cano} r={0.3} />
          {[ANDADOR.z - 0.12, ANDADOR.z + 0.2].map((z, i) => <mesh key={i} position={[s * ANDADOR.x, 0.015, z]}><cylinderGeometry args={[0.022, 0.022, 0.03, 12]} /><meshStandardMaterial color={pe} /></mesh>)}
        </group>
      ))}
      <Bloco p={[0, ANDADOR.y - 0.02, ANDADOR.z + 0.2]} s={[2 * ANDADOR.x, 0.025, 0.025]} c={cano} r={0.3} />
    </group>
  );
};
/** Mãos nos punhos do andador (espaço da Nena de pé); cotovelos para trás e para fora. */
export const MAOS_ANDADOR: Ik = {
  "hand.L": { target: [ANDADOR.x, ANDADOR.y + 0.035, ANDADOR.z], pole: [0.45, 0.75, -0.35] },
  "hand.R": { target: [-ANDADOR.x, ANDADOR.y + 0.035, ANDADOR.z], pole: [-0.45, 0.75, -0.35] },
};
/** Fases do passinho com andador (pés no chão ou mal saindo dele; joelho dobra no máximo ~25°). */
export const PASSO: Record<"a" | "b" | "c", Pose> = {
  a: { spine: [8, 0, 0], "thigh.L": [-14, 0, 0], "shin.L": [10, 0, 0], "thigh.R": [6, 0, 0], "shin.R": [4, 0, 0], "foot.L": [4, 0, 0] },
  b: { spine: [8, 0, 0], "thigh.L": [-4, 0, 0], "shin.L": [4, 0, 0], "thigh.R": [-12, 0, 0], "shin.R": [24, 0, 0], "foot.R": [-8, 0, 0] },
  c: { spine: [8, 0, 0], "thigh.L": [6, 0, 0], "shin.L": [4, 0, 0], "thigh.R": [-14, 0, 0], "shin.R": [10, 0, 0], "foot.R": [4, 0, 0] },
};
export const NenaAndador: React.FC<{ pos?: V3; rotY?: number; fase?: keyof typeof PASSO; morphs?: Morphs; andador?: boolean; pose?: Pose }> = ({ pos = [0, 0, 0], rotY = 0, fase = "a", morphs, andador = true, pose }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Cast3D id="nena_v4" scale={1} rotY={0} morphs={morphs} pose={pose ?? PASSO[fase]} ik={MAOS_ANDADOR} />
    {andador && <Andador />}
  </group>
);

/** Nena de pé (salão). `xale` = mão esquerda ajeita o xale no ombro direito, por cima do poncho (não entra no ombro).
 * `passinho` = passo lateral pequeno, os dois pés no chão. */
export const XALE: Ik = { "hand.L": { target: [-0.07, 0.97, 0.13], pole: [0.4, 0.75, 0.05] } };
export const PASSINHO: Pose = { "thigh.R": [0, 0, -7], "thigh.L": [0, 0, 3], spine: [0, 0, 2] };
export const NenaDePe: React.FC<{ pos?: V3; rotY?: number; morphs?: Morphs; pose?: Pose; ik?: Ik }> = ({ pos = [0, 0, 0], rotY = 0, morphs, pose, ik }) => (
  <group position={pos}><Cast3D id="nena_v4" scale={1} rotY={rotY} morphs={morphs} pose={pose} ik={ik} /></group>
);

/** Lupa de pé. Com `lente` (mundo), segura a lupa ali (pegada fixa); sem, a lupa fica baixada. */
const PEGADA = { torcao: 0, rolo: 1.6 };
export const LupaDePe: React.FC<{ pos?: V3; rotY?: number; morphs?: Morphs; pose?: Pose; ik?: Ik; lente?: V3; polo?: V3 }> = ({ pos = [0, 0, 0], rotY = 0, morphs, pose, ik, lente, polo = [-0.45, 0.95, -0.35] }) => (
  <group position={pos}>
    <Cast3D id="lupa_v3" scale={1} rotY={rotY} morphs={morphs} pose={pose} ik={ik} hide={["mag_shine"]}
      onPosed={(root) => {
        const c = lente ? new THREE.Vector3(...lente) : new THREE.Vector3(-0.3, 0.72, 0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(new THREE.Vector3(...pos));
        segurarLupa(root, c, new THREE.Vector3(0, 0, 1), lente ? polo : [-0.45, 0.6, -0.2], [0, 0, 0], PEGADA);
      }} />
  </group>
);
