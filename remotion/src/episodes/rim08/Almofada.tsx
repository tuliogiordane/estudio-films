// Ep. 08: ALMOFADA DO APARELHO DE ONDAS DE CHOQUE (litotripsia extracorpórea, aparelho genérico, sem marca) e os ANÉIS que
// convergem na pedra. A almofada é de água (cúpula azul-clara translúcida) presa a um cabeçote em blocos claros com faixa menta.
// Espaço local: a face da almofada que encosta na pele está na origem; +Z = para dentro do paciente (para onde vão as ondas).
// O cabeçote fica em -Z. Gire o grupo para +Z apontar para a pedra.
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, MENTA, MENTA_CLARO, mix, suave, type V3 } from "./comum";

const CORPO = "#e9edf1";
const CORPO_ESC = "#c9d2da";

export type AlmofadaChoqueProps = {
  /** Raio da almofada (unidades do mundo). */
  raio?: number;
  /** 0 = recuada (a 1,4 raio da pele) → 1 = encostada (a cúpula achata um pouco). */
  encosta: number;
  /** Distância da face até a pedra, ao longo de +Z (unidades do mundo). Os anéis fecham nesse ponto. */
  alcance?: number;
  /** Intensidade dos anéis (0..1). */
  ondas?: number;
  /** Fase acumulada dos anéis: cada número inteiro = um anel novo saindo da almofada. */
  fase?: number;
  /** Quantos anéis ao mesmo tempo. */
  aneis?: number;
  /** Mira no alvo (cruz menta no ponto focal), 0..1. */
  mira?: number;
  /** Desenha os anéis por cima de tudo (atravessam o corpo até a pedra). */
  sobrepor?: boolean;
};

export const AlmofadaChoque: React.FC<AlmofadaChoqueProps> = ({ raio = 0.3, encosta, alcance = 0.4, ondas = 0, fase = 0, aneis = 3, mira = 0, sobrepor = true }) => {
  const e = suave(0, 1, clamp01(encosta));
  const recuo = -1.4 * raio * (1 - e);
  const achata = 1 - 0.18 * suave(0.85, 1, clamp01(encosta));
  const geoCupula = useMemo(() => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const listaAneis = Array.from({ length: aneis }, (_, k) => {
    const t = fase / 1 - k / aneis;
    const fr = t - Math.floor(t);
    return fr;
  });
  return (
    <group>
      {/* aparelho (recua e encosta) */}
      <group position={[0, 0, recuo]}>
        {/* cúpula de água: o polo encosta na pele (z = 0) */}
        <group position={[0, 0, -0.42 * raio * achata]} rotation={[Math.PI / 2, 0, 0]} scale={[raio, 0.42 * raio * achata, raio]}>
          <mesh geometry={geoCupula} renderOrder={20}>
            <meshStandardMaterial color="#bfe9f2" emissive="#9fdcea" emissiveIntensity={0.35} transparent opacity={0.72} roughness={0.15} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
        {/* anel menta (aro da cúpula) */}
        <mesh position={[0, 0, -0.44 * raio]} renderOrder={21}>
          <torusGeometry args={[raio * 1.0, raio * 0.07, 12, 48]} />
          <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
        {/* cabeçote */}
        <mesh position={[0, 0, -0.44 * raio - 0.4 * raio]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[raio * 1.08, raio * 1.12, raio * 0.8, 40]} />
          <meshStandardMaterial color={CORPO} emissive={CORPO} emissiveIntensity={0.12} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, -0.44 * raio - 0.85 * raio]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[raio * 0.7, raio * 1.12, raio * 0.25, 40]} />
          <meshStandardMaterial color={CORPO_ESC} roughness={0.6} />
        </mesh>
        {/* braço */}
        <mesh position={[0, -raio * 0.2, -0.44 * raio - 1.6 * raio]}>
          <boxGeometry args={[raio * 0.7, raio * 0.6, raio * 1.4]} />
          <meshStandardMaterial color={CORPO} emissive={CORPO} emissiveIntensity={0.1} roughness={0.55} />
        </mesh>
        <mesh position={[0, -raio * 0.2, -0.44 * raio - 1.2 * raio]}>
          <boxGeometry args={[raio * 0.74, raio * 0.12, raio * 0.6]} />
          <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.3} />
        </mesh>
      </group>
      {/* anéis que convergem na pedra */}
      {ondas > 0.001
        ? listaAneis.map((fr, k) => {
            const z = fr * alcance;
            const r = mix(raio * 0.95, raio * 0.06, Math.pow(fr, 0.8));
            const o = ondas * suave(0, 0.12, fr) * (1 - suave(0.85, 1, fr));
            return (
              <mesh key={k} position={[0, 0, z]} renderOrder={90}>
                <torusGeometry args={[r, Math.max(0.004, raio * 0.035), 10, 64]} />
                <meshBasicMaterial color={k % 2 ? MENTA_CLARO : MENTA} transparent opacity={0.9 * o} depthTest={!sobrepor} depthWrite={false} toneMapped={false} />
              </mesh>
            );
          })
        : null}
      {/* mira no ponto focal */}
      {mira > 0.001 ? (
        <group position={[0, 0, alcance]}>
          {[0, Math.PI / 2].map((a) => (
            <mesh key={a} rotation={[0, 0, a]} renderOrder={91}>
              <boxGeometry args={[raio * 0.5, raio * 0.025, 0.001]} />
              <meshBasicMaterial color={MENTA_CLARO} transparent opacity={0.9 * mira} depthTest={false} depthWrite={false} toneMapped={false} />
            </mesh>
          ))}
          <mesh renderOrder={91}>
            <ringGeometry args={[raio * 0.13, raio * 0.16, 40]} />
            <meshBasicMaterial color={MENTA_CLARO} transparent opacity={0.9 * mira} depthTest={false} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/** Ponto focal da almofada no espaço local (para casar com a pedra). */
export const focoAlmofada = (alcance: number): V3 => [0, 0, alcance];

/** Posição e giro para a almofada encostar em `pele` apontando (+Z) para `alvo` (mundo). Devolve props de <group> e o `alcance`. */
export const miraAlmofada = (pele: V3, alvo: V3): { position: V3; quaternion: THREE.Quaternion; alcance: number } => {
  const d = new THREE.Vector3(alvo[0] - pele[0], alvo[1] - pele[1], alvo[2] - pele[2]);
  const alcance = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
  return { position: pele, quaternion: q, alcance };
};
