// Ep. 17: bloco em corte do couro cabeludo (feito por nós; o BodyParts3D não tem folículo).
// Camadas conferidas em atlas de histologia: epiderme fina, derme grossa, gordura (hipoderme) com lóbulos.
// Cada folículo: bainha (tubo) da superfície até o bulbo; bulbo com papila; glândula sebácea ao lado; fio saindo da pele.
// O folículo "terminal" (grande) desce até a gordura; o miniaturizado pelo DHT fica raso, curto e com fio fino e claro.
// Unidade: 1 = ~1 mm. O bloco fica de frente para +z (a face da frente é o corte).
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";

const PELE = { epi: "#e9b9a0", derme: "#e4a296", gordura: "#f3d58c", bainha: "#c98670", bulbo: "#b86a55", papila: "#f2b7a6", sebacea: "#f4e2a6", fio: "#3a2a1f", fioFino: "#8c6b55" };
export const BLOCO = { w: 2.6, d: 1.4, epi: 0.1, derme: 1.0, gordura: 0.7 };

export type Foliculo = {
  x: number;
  /** 1 = terminal (grande); ~0.35 = miniaturizado */
  tam?: number;
  /** comprimento do fio acima da pele (0..1) */
  fio?: number;
  /** contorno menta do "escudo" na raiz (0..1) */
  escudo?: number;
  /** raiz acesa em menta (quando o fio caiu e a raiz ficou) */
  raizMenta?: number;
};

const Contorno: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o <= 0.01 ? null : <group>{children}</group>);

const UmFoliculo: React.FC<Foliculo> = ({ x, tam = 1, fio = 1, escudo = 0, raizMenta = 0 }) => {
  const s = clamp01(tam);
  const fundo = -mix(0.35, BLOCO.epi + BLOCO.derme + 0.35, s); // terminal entra na gordura
  const rB = mix(0.06, 0.15, s);
  const rT = mix(0.035, 0.075, s);
  const rFio = mix(0.012, 0.03, s);
  const L = clamp01(fio) * mix(0.45, 0.95, s);
  const corFio = s > 0.6 ? PELE.fio : PELE.fioFino;
  const alt = -fundo;
  const z = 0.0;
  const m = clamp01(raizMenta);
  const corBulbo = new THREE.Color(PELE.bulbo).lerp(new THREE.Color(MENTA), m * 0.7).getStyle();
  const desenha = (esc: number, mat: (c: string) => React.ReactNode) => (
    <group scale={esc}>
      <mesh position={[0, fundo / 2, 0]}><cylinderGeometry args={[rT, rT * 1.1, alt, 18]} />{mat(PELE.bainha)}</mesh>
      <mesh position={[0, fundo, 0]} scale={[1, 1.25, 1]}><sphereGeometry args={[rB, 20, 14]} />{mat(corBulbo)}</mesh>
    </group>
  );
  return (
    <group position={[x, 0, z]}>
      {desenha(1, (c) => <meshStandardMaterial color={c} roughness={0.55} />)}
      {/* papila (o "motor" do fio) */}
      <mesh position={[0, fundo - rB * 0.35, rB * 0.55]} scale={[1, 1.2, 0.6]}><sphereGeometry args={[rB * 0.45, 14, 10]} /><meshStandardMaterial color={PELE.papila} /></mesh>
      {/* glândula sebácea ao lado da bainha */}
      <group position={[rT + 0.05 * mix(0.6, 1, s), -BLOCO.epi - 0.22 * mix(0.6, 1, s), 0]} scale={mix(0.55, 1, s)}>
        <mesh><sphereGeometry args={[0.07, 12, 10]} /><meshStandardMaterial color={PELE.sebacea} roughness={0.5} /></mesh>
        <mesh position={[0.06, -0.05, 0]}><sphereGeometry args={[0.055, 12, 10]} /><meshStandardMaterial color={PELE.sebacea} roughness={0.5} /></mesh>
      </group>
      {/* fio: de dentro do bulbo até acima da pele */}
      {L > 0.001 && (
        <mesh position={[0, (fundo + L) / 2, 0.01]}><cylinderGeometry args={[rFio * 0.8, rFio, L - fundo, 10]} /><meshStandardMaterial color={corFio} roughness={0.5} /></mesh>
      )}
      {/* escudo: contorno menta (casca de dentro para fora) em volta da bainha e do bulbo */}
      <Contorno o={escudo}>
        <group>
          <mesh position={[0, fundo / 2, 0]} renderOrder={5}><cylinderGeometry args={[rT + 0.025, rT * 1.1 + 0.025, alt, 18, 1, true]} /><meshBasicMaterial color={MENTA} transparent opacity={0.5 * escudo} depthWrite={false} /></mesh>
          <mesh position={[0, fundo, 0]} scale={[1, 1.25, 1]} renderOrder={5}><sphereGeometry args={[rB + 0.03, 20, 14]} /><meshBasicMaterial color={MENTA} transparent opacity={0.5 * escudo} depthWrite={false} /></mesh>
        </group>
      </Contorno>
    </group>
  );
};

/** Névoa de DHT: bolinhas cinza macias descendo de cima. `desce` 0..1. `desvia` empurra para os lados nos x protegidos. */
export const NevoaDHT: React.FC<{ desce: number; o?: number; desvia?: number[]; largura?: number }> = ({ desce, o = 1, desvia = [], largura = BLOCO.w }) => {
  const pts = useMemo(() => {
    let s = 3;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: 120 }, () => ({ x: (r() - 0.5) * largura, y: r() * 1.4, z: (r() - 0.3) * 0.6, k: 0.03 + r() * 0.05 }));
  }, [largura]);
  if (o <= 0.01) return null;
  return (
    <group>
      {pts.map((p, i) => {
        let y = p.y + 1.9 - 1.9 * clamp01(desce);
        let x = p.x;
        for (const dx of desvia) {
          const dd = x - dx;
          if (Math.abs(dd) < 0.35 && y < 0.5) { x = dx + Math.sign(dd || 1) * 0.35; y = Math.max(y, 0.1); }
        }
        y = Math.max(y, 0.04 + p.k);
        return (
          <mesh key={i} position={[x, y, p.z]} renderOrder={50}>
            <sphereGeometry args={[p.k, 10, 8]} />
            <meshBasicMaterial color="#7d878a" transparent opacity={0.45 * o} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Bloco em corte com três folículos. */
export const CouroCabeludo: React.FC<{ foliculos: Foliculo[]; position?: V3; rotation?: V3; scale?: number; children?: React.ReactNode }> = ({ foliculos, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, children }) => {
  const { w, d, epi, derme, gordura } = BLOCO;
  const lobulos = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) out.push([-w / 2 + 0.2 + i * 0.35 + (j % 2) * 0.17, -epi - derme - 0.18 - j * 0.33, 0.0]);
    return out;
  }, [w, epi, derme]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* camadas (o bloco vai de z = −d até 0; a face z = 0 é o corte) */}
      <mesh position={[0, -epi / 2, -d / 2]}><boxGeometry args={[w, epi, d]} /><meshStandardMaterial color={PELE.epi} roughness={0.65} /></mesh>
      <mesh position={[0, -epi - derme / 2, -d / 2]}><boxGeometry args={[w, derme, d]} /><meshStandardMaterial color={PELE.derme} roughness={0.7} /></mesh>
      <mesh position={[0, -epi - derme - gordura / 2, -d / 2]}><boxGeometry args={[w, gordura, d]} /><meshStandardMaterial color={PELE.gordura} roughness={0.6} /></mesh>
      {/* lóbulos de gordura na face do corte */}
      {lobulos.map((p, i) => <mesh key={i} position={p} scale={[1, 0.85, 0.25]}><sphereGeometry args={[0.15, 14, 10]} /><meshStandardMaterial color="#f7e0a3" roughness={0.5} /></mesh>)}
      {foliculos.map((f, i) => <UmFoliculo key={i} {...f} />)}
      {children}
    </group>
  );
};
