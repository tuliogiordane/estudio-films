// Mãos de blocos (luva azul-clara da equipe e mãos das irmãs). Metros da sala; mão ≈ 0,2 m. Eixo: dedos para +y, palma para +z.
import React from "react";

const Dedo: React.FC<{ x: number; len: number; ang: number; curl: number; cor: string; r?: number }> = ({ x, len, ang, curl, cor, r = 0.02 }) => (
  <group position={[x, 0.07, 0]} rotation={[-curl * 1.1, 0, ang]}>
    <mesh position={[0, len / 2, 0]} castShadow><capsuleGeometry args={[r, len, 6, 12]} /><meshStandardMaterial color={cor} roughness={0.55} /></mesh>
  </group>
);

/** open: 0 = punho · 1 = mão aberta. Polegar abre junto. */
export const Mao: React.FC<{ cor?: string; manga?: string; open?: number; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; sleeve?: number; esq?: boolean }> = ({ cor = "#8fd3e8", manga = "#a8d5cf", open = 1, position, rotation, scale = 1, sleeve = 0.5, esq }) => {
  const c = 1 - open;
  const s = esq ? -1 : 1;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow scale={[1, 1, 0.55]}><sphereGeometry args={[0.075, 20, 16]} /><meshStandardMaterial color={cor} roughness={0.55} /></mesh>
      <Dedo x={-0.045} len={0.07} ang={0.08} curl={c} cor={cor} />
      <Dedo x={-0.015} len={0.085} ang={0.02} curl={c} cor={cor} />
      <Dedo x={0.015} len={0.08} ang={-0.03} curl={c} cor={cor} />
      <Dedo x={0.043} len={0.06} ang={-0.1} curl={c} cor={cor} r={0.017} />
      <group position={[s * 0.07, 0.0, 0.02]} rotation={[0, 0, -s * (0.6 + 0.5 * open)]}>
        <mesh position={[0, 0.04, 0]} castShadow><capsuleGeometry args={[0.022, 0.06, 6, 12]} /><meshStandardMaterial color={cor} roughness={0.55} /></mesh>
      </group>
      <mesh position={[0, -sleeve / 2 - 0.05, 0]} castShadow><cylinderGeometry args={[0.062, 0.068, sleeve, 18]} /><meshStandardMaterial color={manga} roughness={0.8} /></mesh>
    </group>
  );
};
