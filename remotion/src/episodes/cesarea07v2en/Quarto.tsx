// Quarto do bebê (cenário novo, só three.js): piso, paredes, berço, móbile girando, janela, varal de roupinhas, tapete, cômoda.
// Metros da sala. Parede do fundo em z = -2,2; câmera fica em z > 0 olhando para −z. Chão y = 0.
import React from "react";
import { useCurrentFrame } from "remotion";

const Cx: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: number }> = ({ p, s, c, r }) => (
  <mesh position={p} castShadow receiveShadow rotation={r ? [0, 0, r] : undefined}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.85} />
  </mesh>
);

const Berco: React.FC = () => {
  const barras = Array.from({ length: 11 }, (_, i) => -0.55 + i * 0.11);
  return (
    <group position={[-1.45, 0, -1.55]}>
      <Cx p={[0, 0.38, 0]} s={[1.35, 0.06, 0.8]} c="#f6efe4" />
      <Cx p={[0, 0.45, 0]} s={[1.25, 0.12, 0.7]} c="#bfe6dc" />
      {[-0.66, 0.66].map((x) => <Cx key={x} p={[x, 0.55, 0]} s={[0.05, 0.9, 0.84]} c="#fff7e8" />)}
      {[0.38, -0.38].map((z) => <Cx key={z} p={[0, 0.95, z]} s={[1.35, 0.05, 0.05]} c="#fff7e8" />)}
      {barras.map((x) => [0.38, -0.38].map((z) => <Cx key={`${x}${z}`} p={[x, 0.66, z]} s={[0.025, 0.55, 0.025]} c="#fff7e8" />))}
      {[[-0.64, 0.38], [0.64, 0.38], [-0.64, -0.38], [0.64, -0.38]].map(([x, z]) => <Cx key={`${x}${z}`} p={[x, 0.2, z]} s={[0.06, 0.4, 0.06]} c="#e9d6b4" />)}
    </group>
  );
};

const Movel: React.FC = () => {
  const f = useCurrentFrame();
  const g = (f / 30) * 0.9;
  const bichos = [["#ffd84a", 0], ["#5fe3b5", 2.09], ["#f59cb3", 4.19]] as const;
  return (
    <group position={[-1.45, 2.05, -1.55]}>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.012, 0.012, 0.6, 8]} /><meshStandardMaterial color="#d9c9a8" /></mesh>
      <group rotation={[0, g, 0]}>
        <Cx p={[0, 0, 0]} s={[0.6, 0.025, 0.025]} c="#e9d6b4" />
        <Cx p={[0, 0, 0]} s={[0.025, 0.025, 0.6]} c="#e9d6b4" />
        {bichos.map(([c, a], i) => (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.27, -0.2, 0]} castShadow><sphereGeometry args={[0.07, 18, 14]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
            <mesh position={[0.27, -0.09, 0]}><cylinderGeometry args={[0.004, 0.004, 0.22, 6]} /><meshStandardMaterial color="#cfc3a8" /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

export const Quarto: React.FC = () => (
  <group>
    {/* chão, paredes */}
    <mesh position={[0, -0.01, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9, 9]} /><meshStandardMaterial color="#e6c48f" roughness={0.9} /></mesh>
    <mesh position={[0, 1.6, -2.2]} receiveShadow><planeGeometry args={[9, 3.4]} /><meshStandardMaterial color="#fbe9c9" roughness={1} /></mesh>
    <Cx p={[0, 0.5, -2.19]} s={[9, 1.0, 0.02]} c="#bfe6dc" />
    <mesh position={[-3.1, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[9, 3.4]} /><meshStandardMaterial color="#f9e0b8" roughness={1} /></mesh>
    <mesh position={[3.1, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[9, 3.4]} /><meshStandardMaterial color="#f9e0b8" roughness={1} /></mesh>
    {/* tapete redondo */}
    <mesh position={[0.2, 0.005, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.5, 48]} /><meshStandardMaterial color="#f7b9a8" roughness={1} /></mesh>
    <mesh position={[0.2, 0.008, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.0, 1.1, 48]} /><meshStandardMaterial color="#fff3df" roughness={1} /></mesh>
    <Berco />
    <Movel />
    {/* janela */}
    <group position={[1.35, 1.5, -2.17]}>
      <Cx p={[0, 0, 0]} s={[1.2, 1.1, 0.04]} c="#fff7e8" />
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[1.05, 0.95]} /><meshBasicMaterial color="#cdeefc" /></mesh>
      <Cx p={[0, 0, 0.04]} s={[0.04, 0.95, 0.02]} c="#fff7e8" />
      <Cx p={[0, 0, 0.04]} s={[1.05, 0.04, 0.02]} c="#fff7e8" />
      <mesh position={[-0.28, 0.2, 0.036]}><circleGeometry args={[0.16, 24]} /><meshBasicMaterial color="#fff7d0" /></mesh>
    </group>
    {/* cômoda com cestinha */}
    <Cx p={[2.2, 0.4, -1.6]} s={[1.0, 0.8, 0.55]} c="#fff7e8" />
    <Cx p={[2.2, 0.82, -1.6]} s={[1.06, 0.05, 0.6]} c="#e9d6b4" />
    <Cx p={[2.0, 0.55, -1.32]} s={[0.4, 0.22, 0.02]} c="#bfe6dc" />
    <Cx p={[2.4, 0.55, -1.32]} s={[0.4, 0.22, 0.02]} c="#f7b9a8" />
    {/* trocador com roupinhas dobradas */}
    <Cx p={[1.75, 0.37, -0.42]} s={[0.95, 0.74, 0.5]} c="#fff7e8" />
    <Cx p={[1.75, 0.76, -0.42]} s={[1.0, 0.05, 0.55]} c="#e9d6b4" />
    <Cx p={[1.5, 0.82, -0.42]} s={[0.22, 0.07, 0.18]} c="#ffd84a" />
    <Cx p={[1.78, 0.82, -0.36]} s={[0.2, 0.06, 0.18]} c="#f59cb3" />
    <Cx p={[2.03, 0.82, -0.45]} s={[0.2, 0.05, 0.16]} c="#5fe3b5" />
    {/* varal de roupinhas na parede */}
    <mesh position={[-0.2, 2.3, -2.15]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 1.5, 6]} /><meshStandardMaterial color="#c9b690" /></mesh>
    {[["#ffd84a", -0.75], ["#f59cb3", -0.4], ["#5fe3b5", -0.05], ["#ffffff", 0.3]].map(([c, x], i) => (
      <group key={i} position={[(x as number) + 0.2 - 0.2, 2.18, -2.13]}>
        <Cx p={[0, 0, 0]} s={[0.18, 0.2, 0.01]} c={c as string} />
        <Cx p={[-0.12, 0.05, 0]} s={[0.07, 0.07, 0.01]} c={c as string} />
        <Cx p={[0.12, 0.05, 0]} s={[0.07, 0.07, 0.01]} c={c as string} />
      </group>
    ))}
  </group>
);
