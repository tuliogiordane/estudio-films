// Maquete 3D da barriga de perfil (camadas que se separam), bebê 3D dentro do útero, cortes menta e relógio.
// Eixos da maquete (metros): x = para a frente da barriga, y = para cima, z = largura do corpo.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Bebe } from "./Bebe";
import { MENTA } from "./Base";

const perfil = (k: number) => {
  const s = new THREE.Shape();
  const p = (x: number, y: number) => [x * k, (y - 0.7) * k + 0.7] as const;
  s.moveTo(...p(-0.5, -0.1));
  s.lineTo(...p(0.1, -0.1));
  s.bezierCurveTo(...p(0.3, -0.08), ...p(0.5, 0.1), ...p(0.62, 0.35));
  s.bezierCurveTo(...p(0.86, 0.75), ...p(0.8, 1.0), ...p(0.45, 1.3));
  s.bezierCurveTo(...p(0.3, 1.42), ...p(0.0, 1.5), ...p(-0.2, 1.5));
  s.lineTo(...p(-0.5, 1.45));
  s.lineTo(...p(-0.5, -0.1));
  return s;
};

const Camada: React.FC<{ k: number; cor: string; op: number; z: number; prof: number }> = ({ k, cor, op, z, prof }) => {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(perfil(k), { depth: prof, bevelEnabled: false }), [k, prof]);
  return (
    <mesh geometry={geo} position={[0, 0, z - prof / 2]} castShadow>
      <meshStandardMaterial color={cor} transparent opacity={op} roughness={0.7} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const Maquete: React.FC<{ sep: number; corte: number; corteU: number; f: number; fechado?: number; relogio?: number }> = ({ sep, corte, corteU, f, fechado = 0, relogio }) => {
  const bracos = 0.35 + 0.3 * Math.sin(f * 0.11);
  const mexe = Math.sin(f * 0.05) * 0.12;
  const bar = (c: number) => Math.max(0, c * (1 - fechado));
  return (
    <group>
      {/* base */}
      <mesh position={[0.1, -0.16, 0]} receiveShadow><cylinderGeometry args={[1.25, 1.3, 0.06, 48]} /><meshStandardMaterial color="#0f6a70" roughness={0.9} /></mesh>
      <Camada k={1} cor="#e9b08c" op={0.28} z={0.5 * sep} prof={0.05} />
      <Camada k={0.95} cor="#f7e08e" op={0.34} z={0.3 * sep} prof={0.05} />
      <Camada k={0.9} cor="#e88b8f" op={0.42} z={0.14 * sep} prof={0.05} />
      <Camada k={0.86} cor="#e7d9cf" op={0.25} z={-0.28 * sep} prof={0.05} />
      {/* útero */}
      <group position={[0.4, 0.72, 0]}>
        <mesh scale={[0.46, 0.52, 0.3]} castShadow><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color="#b9a1db" transparent opacity={0.45} roughness={0.5} depthWrite={false} /></mesh>
        <group position={[0.0, -0.05, 0]} rotation={[0, 0, 0.5 + mexe]}><Bebe scale={1.3} rotation={[0, 0, 1.45]} bracos={bracos} olhos="fechados" position={[0, -0.2, 0]} /></group>
      </group>
      {/* corte da pele (deitado = atravessa a largura) e do útero */}
      <mesh visible={corte > 0.01} position={[0.62, 0.36, 0.5 * sep]} rotation={[Math.PI / 2, 0, 0]} scale={[1, bar(corte), 1]}>
        <cylinderGeometry args={[0.022, 0.022, 0.62, 10]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={1.2} />
      </mesh>
      <mesh visible={corteU > 0.01} position={[0.5, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, bar(corteU), 1]}>
        <cylinderGeometry args={[0.022, 0.022, 0.5, 10]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={1.2} />
      </mesh>
      {relogio !== undefined && (
        <group position={[-0.1, 1.3, 1.1]} rotation={[0, -0.3, 0]} scale={relogio > 0 ? 1 : 0}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.06, 40]} /><meshStandardMaterial color="#fff7e8" /></mesh>
          <mesh position={[0, 0, 0.035]}><ringGeometry args={[0.29, 0.33, 40]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.6} /></mesh>
          <group position={[0, 0, 0.05]} rotation={[0, 0, -relogio * Math.PI * 2]}>
            <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.035, 0.26, 0.02]} /><meshStandardMaterial color="#0b4a50" /></mesh>
          </group>
          <mesh position={[0, 0, 0.05]}><sphereGeometry args={[0.035, 12, 10]} /><meshStandardMaterial color="#0b4a50" /></mesh>
        </group>
      )}
    </group>
  );
};
