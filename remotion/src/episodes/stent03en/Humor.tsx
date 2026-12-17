// Adereços de humor do ep. 03 (referências H1, H2): chave inglesa, desentupidor, cano entupido em corte, crochê (malha do stent), agulha de crochê e novelo.
// Tudo procedural (three.js), sem marca. Unidades: metros no espaço do personagem (Nico) ou unidades do corte (crochê).
import React, { useMemo } from "react";
import * as THREE from "three";

const AÇO = "#b9c6c9", MENTA = "#5fe3b5", BORRACHA = "#d6504a", MADEIRA = "#c99a63";

/** Chave inglesa ao longo de +Y (cabo embaixo, boca em cima), ~0,30 m. */
export const ChaveInglesa: React.FC<{ abre?: number }> = ({ abre = 0.02 }) => {
  const cabeca = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.032, 0); s.lineTo(0.032, 0); s.lineTo(0.036, 0.06); s.lineTo(0.03, 0.082);
    s.lineTo(abre + 0.012, 0.082); s.lineTo(abre + 0.012, 0.046); s.lineTo(-0.012, 0.046); s.lineTo(-0.012, 0.082);
    s.lineTo(-0.03, 0.082); s.lineTo(-0.036, 0.06); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 });
  }, [abre]);
  return (
    <group>
      <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.011, 0.014, 0.22, 16]} /><meshStandardMaterial color={AÇO} metalness={0.25} roughness={0.35} /></mesh>
      <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.0155, 0.0155, 0.1, 16]} /><meshStandardMaterial color={MENTA} roughness={0.5} /></mesh>
      <mesh geometry={cabeca} position={[0, 0.22, -0.007]}><meshStandardMaterial color={AÇO} metalness={0.25} roughness={0.35} /></mesh>
    </group>
  );
};

/** Desentupidor ao longo de +Y (copa embaixo, cabo em cima), ~0,34 m. */
export const Desentupidor: React.FC = () => {
  const copa = useMemo(() => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; const a = t * Math.PI * 0.5; p.push(new THREE.Vector2(0.006 + Math.sin(a) * 0.065, Math.cos(a) * 0.06)); }
    return new THREE.LatheGeometry(p, 28);
  }, []);
  return (
    <group>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.009, 0.009, 0.3, 14]} /><meshStandardMaterial color={MADEIRA} roughness={0.7} /></mesh>
      <mesh geometry={copa}><meshStandardMaterial color={BORRACHA} roughness={0.55} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Cano de metal visto de frente (eixo +Z): anel de aço com o entupimento (crescente marrom) estreitando o lúmen. Raio 0,13. */
export const CanoEntupido: React.FC = () => {
  const R = 0.13, E = 0.016, P = 0.22;
  const anel = useMemo(() => {
    const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, R - E, 0, Math.PI * 2, true); s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: P, bevelEnabled: false, curveSegments: 48 });
  }, []);
  const gunk = useMemo(() => {
    const s = new THREE.Shape(); const r = R - E + 0.002;
    // crescente: arco externo do fundo (π..2π) e arco interno mais alto (elipse), deixando só um furo pequeno no alto
    s.absarc(0, 0, r, Math.PI * 0.82, Math.PI * 2.18, false);
    for (let i = 0; i <= 24; i++) { const a = Math.PI * 2.18 - (i / 24) * Math.PI * 1.36; s.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.5 + r * 0.22); }
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: P * 0.5, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 40 });
  }, []);
  return (
    <group position={[0, 0, -P / 2]}>
      <mesh geometry={anel}><meshStandardMaterial color="#9fb3b6" metalness={0.25} roughness={0.4} /></mesh>
      <mesh geometry={gunk} position={[0, 0, P * 0.2]}><meshStandardMaterial color="#9a6b3c" roughness={0.85} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Malha de crochê (substitui a malha do stent num corte): tubo de laçadas de fio ao longo de +X. */
export const Croche: React.FC<{ comp?: number; raio?: number }> = ({ comp = 1.4, raio = 0.6 }) => {
  const laços = useMemo(() => {
    const L: { pos: THREE.Vector3; quat: THREE.Quaternion; }[] = [];
    const fileiras = 9, n = 12, passo = comp / (fileiras - 1);
    for (let k = 0; k < fileiras; k++) for (let i = 0; i < n; i++) {
      const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2;
      const pos = new THREE.Vector3(-comp / 2 + k * passo, Math.cos(a) * raio, Math.sin(a) * raio);
      // plano do laço contém o eixo X e a direção radial; leve inclinação alternada dá o aspecto de ponto
      const tang = new THREE.Vector3(0, -Math.sin(a), Math.cos(a));
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tang);
      q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ((i + k) % 2 ? 1 : -1) * 0.35));
      L.push({ pos, quat: q });
    }
    return L;
  }, [comp, raio]);
  const geo = useMemo(() => new THREE.TorusGeometry(0.11, 0.028, 10, 28), []);
  return (
    <group>
      {laços.map((l, i) => (
        <mesh key={i} geometry={geo} position={l.pos} quaternion={l.quat} scale={[1.15, 0.8, 1]}>
          <meshStandardMaterial color="#f08a8f" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/** Agulha de crochê (eixo +Y, ponta de gancho em cima) ~0,9 de comprimento nas unidades do corte. */
export const AgulhaCroche: React.FC = () => (
  <group>
    <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.035, 0.035, 0.8, 14]} /><meshStandardMaterial color="#d8dcdc" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.075, 0.075, 0.5, 16]} /><meshStandardMaterial color={MENTA} roughness={0.5} /></mesh>
    <mesh position={[0.025, 0.82, 0]} rotation={[0, 0, -0.5]}><torusGeometry args={[0.05, 0.022, 8, 16, Math.PI * 1.3]} /><meshStandardMaterial color="#d8dcdc" metalness={0.7} roughness={0.35} /></mesh>
  </group>
);

/** Novelo de fio com algumas voltas marcadas. */
export const Novelo: React.FC = () => (
  <group>
    <mesh><sphereGeometry args={[0.42, 32, 24]} /><meshStandardMaterial color="#f08a8f" roughness={0.9} /></mesh>
    {[0.0, 0.5, -0.5].map((t, i) => (
      <mesh key={i} rotation={[Math.PI / 2 + t, 0.3 * i, 0]}><torusGeometry args={[0.425, 0.02, 8, 48]} /><meshStandardMaterial color="#e06d74" roughness={0.9} /></mesh>
    ))}
  </group>
);
