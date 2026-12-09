// Ep. 03 (Stent), cena 1: Vó Nena sentada na maca com roupa pré-cirúrgica e Lupa sentada num banco à frente,
// segurando o braço dela (pulso para cima) com a mão esquerda e a lupa com a direita.
// Medidas em metros (espaço da sala `cenario_sala_v1`); a escala do elenco é CAST_SCALE.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useCallback, useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { segurarLupa, type Pegada } from "../catarata05/vidro";

type V3 = [number, number, number];
export type CamC = { position: V3; target: V3; fov: number };

const Cam: React.FC<CamC> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/** Maca: colchão plano de z = -0,44 a +0,78, topo em y = 0,805, centro em x = 0,504. */
export const MACA_SALA = { x: 0.504, topo: 0.805, zPe: 0.78 };
const AVENTAL = "#a8d5cf"; // mesma cor do avental da Vó Nena no Ep. 05 (centro cirúrgico)
const SEM_NENA = ["poncho", "glasses"]; // sem poncho e sem óculos (óculos fora para a cirurgia)

export const BANCO = { x: 0.55, z: 1.5, topo: 0.52 };

/** Posição (sala) onde fica a origem de cada personagem sentado: o quadril assenta no assento. */
const NENA_POS: V3 = [MACA_SALA.x, MACA_SALA.topo + 0.1 - 0.66, 0.62];
const LUPA_POS: V3 = [BANCO.x, BANCO.topo + 0.09 - 0.88, BANCO.z];

const SENTADA: Pose = {
  "thigh.L": [-90, 0, 0], "thigh.R": [-90, 0, 0],
  "shin.L": [88, 0, 0], "shin.R": [88, 0, 0],
  "foot.L": [-12, 0, 0], "foot.R": [-12, 0, 0],
};

const Banco: React.FC = () => (
  <group position={[BANCO.x, 0, BANCO.z]}>
    <mesh position={[0, BANCO.topo - 0.02, 0]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.2, 0.05, 40]} /><meshStandardMaterial color="#2f8f95" emissive="#2f8f95" emissiveIntensity={0.2} roughness={0.8} /></mesh>
    <mesh position={[0, (BANCO.topo - 0.05) / 2, 0]} castShadow><cylinderGeometry args={[0.03, 0.03, BANCO.topo - 0.05, 16]} /><meshStandardMaterial color="#b9c4cc" emissive="#b9c4cc" emissiveIntensity={0.3} /></mesh>
    <mesh position={[0, 0.02, 0]} castShadow><cylinderGeometry args={[0.17, 0.17, 0.04, 32]} /><meshStandardMaterial color="#b9c4cc" emissive="#b9c4cc" emissiveIntensity={0.3} /></mesh>
  </group>
);

const PEGADA: Pegada = { torcao: 0, rolo: (-87.5 * Math.PI) / 180 };

export type AjusteLupa = { centro: V3; normal: V3; polo: V3; lado: V3; torcao: number; esq: V3; poloEsq: V3 };
export const AJUSTE: AjusteLupa = { centro: [0.42, 1.14, 1.0], normal: [-1, 0.1, 0.1], polo: [0.9, 0.9, 0], lado: [0, -0.28, 0], torcao: -0.8, esq: [0.186, 1.24, 0.74], poloEsq: [0.5, -0.5, -0.3] };

export const NENA_MAO_ESTENDIDA: V3 = [-0.14, 0.8, 0.3];
export const Consultorio: React.FC<{ lupaRotY?: number; lupaSolta?: boolean; nenaHide?: string[]; nenaPos?: V3; lupaPos?: V3; nenaMao?: V3; nenaRotY?: number; aj?: Partial<AjusteLupa>; cam: CamC; nena?: Morphs; lupa?: Morphs; nenaPose?: Pose; lupaPose?: Pose; extra?: React.ReactNode }> = ({ lupaRotY = Math.PI, lupaSolta = false, nenaHide = SEM_NENA, nenaPos = NENA_POS, lupaPos = LUPA_POS, nenaMao = NENA_MAO_ESTENDIDA, nenaRotY = 0, aj: ajIn, cam, nena, lupa, nenaPose, lupaPose, extra }) => {
  const aj = { ...AJUSTE, ...ajIn };
  const { width, height } = useVideoConfig();
  const wrist = new THREE.Vector3(...NENA_POS).add(new THREE.Vector3(0, 0, 0));
  void wrist;
  // mundo (escala do elenco): vidro da lupa à frente do antebraço da Nena, voltado para a câmera
  const posar = useCallback((root: THREE.Object3D) => {
    const centro = new THREE.Vector3(...aj.centro).multiplyScalar(CAST_SCALE);
    segurarLupa(root, centro, new THREE.Vector3(...aj.normal), aj.polo, aj.lado, { ...PEGADA, torcao: aj.torcao });
  }, [JSON.stringify(aj)]);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <Cam {...cam} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel", "Body", "Bezel", "Mattress_Back", "BackFrame", "Pillow", "Rail", "IV", "Cable", "Pole", "WallLeft", "TileLeft", "BaseLeft", "Cork"]} />
        <group scale={CAST_SCALE}>
          <Banco />
          <group position={nenaPos}>
            <Cast3D id="nena_v4" scale={1} rotY={nenaRotY} hide={nenaHide} tint={{ shirt: AVENTAL, cuff: AVENTAL, pants: AVENTAL }} liso={["shirt", "cuff", "pants"]} morphs={nena} pose={{ ...SENTADA, "head": [-4, 0, 0], ...nenaPose }} ik={{ "hand.R": { target: nenaMao, pole: [-0.4, 0.7, 0.1] } }} />
          </group>
          <group position={lupaPos}>
            <Cast3D id="lupa_v3" scale={1} rotY={lupaRotY} morphs={lupa} pose={{ ...SENTADA, ...lupaPose }} hide={lupaSolta ? ["mag"] : undefined} ik={lupaSolta ? undefined : { "hand.L": { target: aj.esq, pole: aj.poloEsq } }} onPosed={lupaSolta ? undefined : posar} />
          </group>
          {extra}
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
