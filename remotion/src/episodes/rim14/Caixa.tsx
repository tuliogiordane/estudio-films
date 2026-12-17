// Ep. 14: caixa térmica (tampa articulada, faces internas visíveis de baixo, gelo em blocos, recipiente transparente com solução fria
// e o rim novo dentro) e a bancada. Sem cruz vermelha, sem texto, sem marca de país. Metros do mundo (Nico = 1,81 m).
import React, { useMemo } from "react";
import * as THREE from "three";
import { RimSolto } from "./Anatomia";
import type { V3 } from "./comum";

/** Medidas da caixa (metros): por fora. */
export const CAIXA = { l: 0.46, p: 0.32, a: 0.3, parede: 0.03 };
const BRANCO = "#eef3f1";
const AZUL = "#5aa8c8";

/** Cubo de gelo levemente irregular (cantos arredondados por deslocamento fixo dos vértices). */
const Gelo: React.FC<{ p: V3; r: V3; t: number; seed: number }> = ({ p, r, t, seed }) => {
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(t, t * 0.85, t, 2, 2, 2);
    const a = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      const k = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
      const j = (k - Math.floor(k) - 0.5) * t * 0.12;
      a.setXYZ(i, a.getX(i) * 0.92 + j, a.getY(i) * 0.92 - j * 0.5, a.getZ(i) * 0.92 + j * 0.7);
    }
    g.computeVertexNormals();
    return g;
  }, [t, seed]);
  return (
    <mesh geometry={geo} position={p} rotation={r} renderOrder={36}>
      <meshPhysicalMaterial color="#e8f7ff" roughness={0.12} transmission={0.0} transparent opacity={0.72} clearcoat={1} clearcoatRoughness={0.1} emissive="#cfefff" emissiveIntensity={0.25} depthWrite={false} />
    </mesh>
  );
};

/** Caixa térmica. `tampa` 0 = fechada, 1 = aberta (gira na dobradiça de trás). `cheia` mostra o gelo e o recipiente com o rim. */
export const CaixaTermica: React.FC<{ position?: V3; rotY?: number; tampa?: number; cheia?: boolean; semRecipiente?: boolean; rimMenta?: number; semParedeFrente?: boolean; floco?: number }> = ({ position = [0, 0, 0], rotY = 0, tampa = 0, cheia = true, semRecipiente = false, rimMenta = 0, semParedeFrente = false }) => {
  const { l, p, a, parede: e } = CAIXA;
  const gelos = useMemo(() => {
    const out: { p: V3; r: V3; t: number; seed: number }[] = [];
    let s = 1;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
      const x = -l / 2 + e + 0.03 + i * ((l - 2 * e - 0.06) / 6);
      const z = -p / 2 + e + 0.028 + j * ((p - 2 * e - 0.056) / 4);
      if (Math.abs(x) < 0.12 && Math.abs(z) < 0.08) continue; // vão do recipiente
      out.push({ p: [x, a * 0.55 + (s % 3) * 0.012, z], r: [s * 0.4, s * 0.9, s * 0.25], t: 0.04 + (s % 4) * 0.005, seed: s });
      s++;
    }
    return out;
  }, [l, p, a, e]);
  const ang = -tampa * 1.95; // ~112°
  const mat = <meshStandardMaterial color={BRANCO} roughness={0.55} />;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* fundo e paredes (por dentro um azul-claro, para ler o interior visto de baixo) */}
      <mesh position={[0, e / 2, 0]} castShadow receiveShadow><boxGeometry args={[l, e, p]} />{mat}</mesh>
      <mesh position={[-l / 2 + e / 2, a / 2, 0]} castShadow><boxGeometry args={[e, a, p]} />{mat}</mesh>
      <mesh position={[l / 2 - e / 2, a / 2, 0]} castShadow><boxGeometry args={[e, a, p]} />{mat}</mesh>
      <mesh position={[0, a / 2, -p / 2 + e / 2]} castShadow><boxGeometry args={[l, a, e]} />{mat}</mesh>
      {!semParedeFrente && <mesh position={[0, a / 2, p / 2 - e / 2]} castShadow><boxGeometry args={[l, a, e]} />{mat}</mesh>}
      {/* forro interno */}
      <mesh position={[0, e + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[l - 2 * e, p - 2 * e]} /><meshStandardMaterial color="#cfe6ef" roughness={0.8} /></mesh>
      {/* faixa e alças (azul sem símbolo) */}
      <mesh position={[0, a * 0.5, p / 2 + 0.001]}><planeGeometry args={[l * 0.98, 0.05]} /><meshStandardMaterial color={AZUL} roughness={0.6} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (l / 2 + 0.012), a * 0.78, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.012, 0.1, 6, 12]} /><meshStandardMaterial color={AZUL} roughness={0.5} /></mesh>
      ))}
      {/* tampa: dobradiça na borda de trás, no alto */}
      <group position={[0, a, -p / 2]} rotation={[ang, 0, 0]}>
        <mesh position={[0, 0.02, p / 2]} castShadow><boxGeometry args={[l + 0.01, 0.04, p + 0.01]} />{mat}</mesh>
        <mesh position={[0, -0.002, p / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[l - 0.04, p - 0.04]} /><meshStandardMaterial color="#cfe6ef" roughness={0.8} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.045, p / 2]}><boxGeometry args={[0.16, 0.012, 0.03]} /><meshStandardMaterial color={AZUL} roughness={0.5} /></mesh>
      </group>
      {cheia && (
        <>
          {gelos.map((g, i) => <Gelo key={i} {...g} />)}
          {!semRecipiente && <Recipiente position={[0, a * 0.42, 0]} rimMenta={rimMenta} />}
        </>
      )}
    </group>
  );
};

/** Recipiente transparente com a solução fria (azul-gelo, sem cor de sangue) e o rim dentro. */
export const Recipiente: React.FC<{ position?: V3; rimMenta?: number }> = ({ position = [0, 0, 0], rimMenta = 0 }) => (
  <group position={position}>
    <mesh renderOrder={37}>
      <cylinderGeometry args={[0.085, 0.075, 0.12, 40, 1, true]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.05} transparent opacity={0.28} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.075, 40]} /><meshStandardMaterial color="#dff1f8" /></mesh>
    {/* solução: topo da lâmina um pouco abaixo da borda */}
    <mesh position={[0, -0.012, 0]} renderOrder={38}>
      <cylinderGeometry args={[0.082, 0.075, 0.095, 40]} />
      <meshPhysicalMaterial color="#bfe6f2" roughness={0.1} transparent opacity={0.32} depthWrite={false} emissive="#9fd8ea" emissiveIntensity={0.15} />
    </mesh>
    {/* rim deitado, polo inferior para a câmera; escala 1,35 (o rim do Nico é de adulto achatado; aqui aparece inteiro) */}
    <RimSolto position={[0, -0.025, 0]} rotation={[-Math.PI / 2.4, 0.2, 0.3]} scale={1.35} menta={rimMenta} />
  </group>
);

/** Bancada simples na altura da cintura do Nico (~0,95 m), tampo claro e pés finos. */
export const Bancada: React.FC<{ position?: V3; l?: number; p?: number; alt?: number }> = ({ position = [0, 0, 0], l = 0.9, p = 0.5, alt = 0.95 }) => (
  <group position={position}>
    <mesh position={[0, alt - 0.02, 0]} castShadow receiveShadow><boxGeometry args={[l, 0.04, p]} /><meshStandardMaterial color="#d8e4e2" roughness={0.6} /></mesh>
    <mesh position={[0, alt - 0.05, 0]}><boxGeometry args={[l - 0.04, 0.02, p - 0.04]} /><meshStandardMaterial color="#9fb7b6" roughness={0.6} /></mesh>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
      <mesh key={i} position={[sx * (l / 2 - 0.04), (alt - 0.04) / 2, sz * (p / 2 - 0.04)]} castShadow><cylinderGeometry args={[0.018, 0.018, alt - 0.04, 12]} /><meshStandardMaterial color="#8aa3a3" roughness={0.4} metalness={0.4} /></mesh>
    ))}
  </group>
);
