// Ep. 17: banheiro de blocos visto "de dentro do espelho", moldura 2D do espelho, vaso de blocos com unidades.
// Mundo: Nico de pé na origem, de frente para +z (para o espelho, que é a câmera). Parede de trás em z = −0.9.
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";

const AZULEJO = ["#d9efe9", "#cfe8e2", "#e3f4ef"];

/** Parede de azulejos em blocos atrás do Nico, janela com luz que muda (inverno 0 → verão 1), toalha e prateleira. */
export const Banheiro: React.FC<{ estacao?: number }> = ({ estacao = 0.5 }) => {
  const e = clamp01(estacao);
  const luz = new THREE.Color("#bcd6f0").lerp(new THREE.Color("#ffe1a0"), e);
  const tiles: React.ReactNode[] = [];
  for (let i = -6; i <= 6; i++)
    for (let j = 0; j < 14; j++) {
      const x = i * 0.2 + (j % 2) * 0.1, y = 0.1 + j * 0.2;
      if (x > 0.25 && x < 0.95 && y > 1.15 && y < 1.95) continue; // janela
      tiles.push(<mesh key={`${i}-${j}`} position={[x, y, -0.9]}><boxGeometry args={[0.19, 0.19, 0.04]} /><meshStandardMaterial color={AZULEJO[(i * 7 + j * 3 + 21) % 3]} roughness={0.35} /></mesh>);
    }
  return (
    <group>
      {tiles}
      {/* janela */}
      <mesh position={[0.6, 1.55, -0.93]}><planeGeometry args={[0.72, 0.82]} /><meshBasicMaterial color={luz} /></mesh>
      <mesh position={[0.6, 1.55, -0.9]}><boxGeometry args={[0.04, 0.82, 0.05]} /><meshStandardMaterial color="#f7fbfa" /></mesh>
      <mesh position={[0.6, 1.55, -0.9]}><boxGeometry args={[0.72, 0.04, 0.05]} /><meshStandardMaterial color="#f7fbfa" /></mesh>
      <pointLight position={[0.6, 1.6, -0.6]} color={luz} intensity={mix(0.6, 1.6, e)} distance={3} />
      {/* toalha menta pendurada e prateleira com potinhos */}
      <mesh position={[-0.75, 1.25, -0.84]}><boxGeometry args={[0.36, 0.5, 0.05]} /><meshStandardMaterial color={MENTA} roughness={0.9} /></mesh>
      <mesh position={[-0.75, 1.52, -0.82]}><cylinderGeometry args={[0.012, 0.012, 0.5, 10]} /><meshStandardMaterial color="#b0bec5" metalness={0.5} roughness={0.3} /></mesh>
      <mesh position={[-0.6, 1.85, -0.8]}><boxGeometry args={[0.5, 0.03, 0.16]} /><meshStandardMaterial color="#f7fbfa" /></mesh>
      {[-0.75, -0.6, -0.47].map((x, i) => <mesh key={x} position={[x, 1.91, -0.8]}><cylinderGeometry args={[0.03, 0.03, 0.09 + i * 0.02, 14]} /><meshStandardMaterial color={["#ffd84a", "#f7fbfa", "#8fd3e8"][i]} /></mesh>)}
    </group>
  );
};

/** Pia (na frente do Nico, embaixo do quadro). */
export const Pia: React.FC = () => (
  <group position={[0, 0, 0.38]}>
    <mesh position={[0, 0.86, 0]}><boxGeometry args={[0.9, 0.06, 0.34]} /><meshStandardMaterial color="#f7fbfa" roughness={0.3} /></mesh>
    <mesh position={[0, 0.84, 0.02]}><cylinderGeometry args={[0.16, 0.12, 0.05, 28]} /><meshStandardMaterial color="#e3f1f0" /></mesh>
    <mesh position={[0, 0.45, -0.05]}><boxGeometry args={[0.8, 0.76, 0.26]} /><meshStandardMaterial color="#cfe8e2" /></mesh>
  </group>
);

/** Moldura do espelho (2D, por cima da cena): borda arredondada + reflexos diagonais. */
export const MolduraEspelho: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 26, border: "22px solid #f4fbfa", borderRadius: 60, boxShadow: "0 0 0 6px #0b4a50 inset, 0 0 0 6px #0b4a50, 0 18px 40px rgba(0,0,0,.35)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.22 }}>
      <polygon points="70,700 210,560 210,640 70,780" fill="#fff" />
      <polygon points="70,820 250,640 250,670 70,850" fill="#fff" />
      <polygon points="880,1500 1010,1370 1010,1430 880,1560" fill="#fff" />
    </svg>
  </AbsoluteFill>
);

/** Vaso de blocos (estilo peça de montar) com unidades: cada uma 1 a 3 fios com raiz (bulbo) menta. */
export const VasoDeBlocos: React.FC<{ position?: V3; rotation?: V3; scale?: number; unidades?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, unidades = 4 }) => {
  const u = Math.round(unidades);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.08, 0.04, 0.05]} /><meshStandardMaterial color="#5fbfa0" roughness={0.4} /></mesh>
      {[-0.025, 0, 0.025].map((x) => [-0.012, 0.012].map((z) => <mesh key={`${x}${z}`} position={[x, -0.003, z]}><cylinderGeometry args={[0.008, 0.008, 0.006, 12]} /><meshStandardMaterial color="#5fbfa0" /></mesh>))}
      <mesh position={[0, 0.041, 0]}><boxGeometry args={[0.072, 0.003, 0.042]} /><meshStandardMaterial color="#6b4a32" roughness={1} /></mesh>
      {Array.from({ length: u }, (_, i) => {
        const x = -0.026 + (i * 0.052) / Math.max(1, u - 1);
        const n = 1 + ((i * 2 + 1) % 3);
        return (
          <group key={i} position={[x, 0.042, (i % 2) * 0.008 - 0.004]}>
            <mesh position={[0, 0.002, 0]}><sphereGeometry args={[0.004, 10, 8]} /><meshBasicMaterial color={MENTA} /></mesh>
            {Array.from({ length: n }, (_, k) => (
              <mesh key={k} position={[(k - (n - 1) / 2) * 0.003, 0.02, 0]} rotation={[0, 0, (k - (n - 1) / 2) * 0.18]}><cylinderGeometry args={[0.0008, 0.0012, 0.04, 5]} /><meshStandardMaterial color="#3a2a1f" /></mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};
