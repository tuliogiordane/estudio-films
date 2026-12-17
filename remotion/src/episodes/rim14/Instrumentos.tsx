// Ep. 14: mãos enluvadas da equipe (Mao do Ep. 07, escala do mundo em metros) e pinça de ponta lisa (sem dente, sem corte).
// Plano 6B: as mãos encostam a artéria e a veia; plano 7: a pinça leva a ponta do ureter até a bexiga.
import React from "react";
import { Mao } from "../cesarea07v2/Maos";
import type { V3 } from "./comum";

/** Mão de luva no tamanho do Nico (a Mao do Ep. 07 tem ~0,2 m; aqui 0,7 → ~14 cm). */
export const Luva: React.FC<{ position: V3; rotation?: V3; open?: number; esq?: boolean; escala?: number }> = ({ position, rotation, open = 0.4, esq, escala = 0.7 }) => (
  <Mao position={position} rotation={rotation} open={open} esq={esq} scale={escala} sleeve={0.35} cor="#8fd3e8" manga="#a8d5cf" />
);

/** Pinça: duas hastes de aço com ponta arredondada. A PONTA fica na origem do grupo; as hastes sobem em +y. `abre` 0..1. */
export const Pinca: React.FC<{ position: V3; rotation?: V3; abre?: number; comp?: number }> = ({ position, rotation, abre = 0, comp = 0.15 }) => {
  // as hastes se unem no alto (como uma pinça de verdade) e as pontas se abrem embaixo
  const a = 0.018 + 0.07 * abre;
  const haste = (s: number) => (
    <group position={[0, comp, 0]} rotation={[0, 0, -s * a]}>
      <mesh position={[0, -comp / 2, 0]} castShadow><boxGeometry args={[0.0035, comp, 0.002]} /><meshStandardMaterial color="#e3eaec" metalness={0.35} roughness={0.3} /></mesh>
      <mesh position={[0, -comp + 0.002, 0]}><sphereGeometry args={[0.0032, 12, 8]} /><meshStandardMaterial color="#e3eaec" metalness={0.35} roughness={0.3} /></mesh>
      <mesh position={[0, -comp * 0.38, 0]}><boxGeometry args={[0.0075, comp * 0.25, 0.003]} /><meshStandardMaterial color="#b8c4c8" metalness={0.6} roughness={0.5} /></mesh>
    </group>
  );
  return (
    <group position={position} rotation={rotation}>
      {haste(1)}
      {haste(-1)}
      <mesh position={[0, comp, 0]}><boxGeometry args={[0.012, 0.008, 0.004]} /><meshStandardMaterial color="#e3eaec" metalness={0.35} roughness={0.3} /></mesh>
    </group>
  );
};
