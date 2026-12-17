// Ep. 12: sala de blocos (tapete, sofá, almofada, cobertor, TV, janela com sol) + Pipo sempre vestido + Lupa de moletom.
// Mundo: tapete no centro; sofá atrás (z = −0.75), TV à esquerda da tela (−x), janela na parede de trás. Pipo de frente para +z.
import React from "react";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { segurarLupa } from "../catarata05/vidro";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";

export const PIPO_ROUPA = ["balloon", "ov_", "bib"]; // sem balão e sem macacão: camiseta + bermuda
export const LUPA_MOLETOM = ["coat", "lapel", "mag_shine"]; // sem jaleco
export const MOLETOM = "#f08a5d";
const SOFA = "#4fa3a0";

const B: React.FC<{ p: V3; s: V3; c: string; r?: number; rot?: V3 }> = ({ p, s, c, r = 0.7, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} /></mesh>
);

/** `sol` 0..1 = posição do sol na janela (mesmo dia: anda pouco). `tv` 0..1 = TV ligada. */
export const Sala: React.FC<{ sol?: number; tv?: number; desenhoTV?: React.ReactNode }> = ({ sol = 0.3, tv = 0 }) => (
  <group>
    {/* chão e parede */}
    <B p={[0, -0.01, -0.2]} s={[4, 0.02, 3]} c="#cfa77c" />
    <B p={[0, 1.8, -1.1]} s={[4, 3.6, 0.06]} c="#e8f1ec" />
    {/* tapete redondo menta */}
    <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.85, 48]} /><meshStandardMaterial color="#8fd8c0" roughness={0.95} /></mesh>
    {/* janela com sol */}
    <group position={[0.65, 1.45, -1.06]}>
      <mesh><planeGeometry args={[0.8, 0.7]} /><meshBasicMaterial color="#bfe6f7" /></mesh>
      <mesh position={[mix(-0.25, 0.2, clamp01(sol)), mix(0.1, 0.22, Math.sin(clamp01(sol) * Math.PI)), 0.005]}><circleGeometry args={[0.07, 32]} /><meshBasicMaterial color="#ffd84a" /></mesh>
      <B p={[0, 0, 0.02]} s={[0.035, 0.7, 0.03]} c="#ffffff" />
      <B p={[0, 0, 0.02]} s={[0.8, 0.035, 0.03]} c="#ffffff" />
    </group>
    {/* sofá */}
    <group position={[0.35, 0, -0.75]}>
      <B p={[0, 0.2, 0]} s={[1.3, 0.24, 0.55]} c={SOFA} />
      <B p={[0, 0.5, -0.22]} s={[1.3, 0.42, 0.14]} c={SOFA} />
      <B p={[-0.68, 0.36, 0]} s={[0.12, 0.32, 0.55]} c={SOFA} />
      <B p={[0.68, 0.36, 0]} s={[0.12, 0.32, 0.55]} c={SOFA} />
      <B p={[-0.3, 0.355, 0.04]} s={[0.6, 0.07, 0.48]} c="#63b8b4" />
      <B p={[0.3, 0.355, 0.04]} s={[0.6, 0.07, 0.48]} c="#63b8b4" />
      {/* almofada amarela */}
      <mesh position={[0.42, 0.47, -0.08]} rotation={[0.3, -0.3, 0.1]} scale={[1, 1, 0.45]} castShadow><sphereGeometry args={[0.13, 24, 16]} /><meshStandardMaterial color="#ffd84a" roughness={0.9} /></mesh>
    </group>
    {/* TV de blocos */}
    <group position={[-1.05, 0, -0.55]} rotation={[0, 0.7, 0]}>
      <B p={[0, 0.25, 0]} s={[0.7, 0.5, 0.35]} c="#b98a5e" />
      <B p={[0, 0.78, 0]} s={[0.78, 0.48, 0.06]} c="#263238" />
      <mesh position={[0, 0.78, 0.032]}><planeGeometry args={[0.7, 0.4]} /><meshBasicMaterial color={tv > 0.5 ? "#bff2df" : "#1b2a30"} /></mesh>
    </group>
  </group>
);

/** Cobertor por cima do Pipo deitado no sofá (caixa macia). */
export const Cobertor: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation }) => (
  <mesh position={position} rotation={rotation} castShadow><boxGeometry args={[0.55, 0.06, 0.4]} /><meshStandardMaterial color="#f7c6d0" roughness={0.95} /></mesh>
);

/** Pipo sempre vestido (camiseta + bermuda). `vidro` < 1 para a anatomia por baixo. */
export const Pipo: React.FC<{ position?: V3; rotY?: number; rot?: V3; pose?: Record<string, [number, number, number]>; ik?: Record<string, { target: V3; pole?: V3 }>; morphs?: Record<string, number>; vidro?: number; onPosed?: (r: THREE.Object3D) => void }> = ({ position = [0, 0, 0], rotY = 0, rot, pose, ik, morphs, vidro = 1, onPosed }) => (
  <group position={position} rotation={rot}>
    <Cast3D id="pipo_v3" scale={1} rotY={rotY} hide={PIPO_ROUPA} pose={pose} ik={ik} morphs={morphs} bodyOpacity={vidro} onPosed={onPosed} />
  </group>
);

/** Lupa de moletom (sem jaleco). A lupa SEMPRE por `segurarLupa` (cotovelo com polo atrás e para fora).
 * `ajoelhada`: joelho esquerdo no tapete, pé direito à frente; o corpo desce `DESCE` metros. */
const DESCE = 0.4;
export const LupaMoletom: React.FC<{ pos: V3; rotY?: number; alvo?: V3; ajoelhada?: boolean; morphs?: Record<string, number>; pose?: Record<string, [number, number, number]>; ik?: Record<string, { target: V3; pole?: V3 }> }> = ({ pos, rotY = 0, alvo = [-0.3, 0.78, 0.12], ajoelhada, morphs, pose, ik }) => {
  const y = ajoelhada ? -DESCE : 0;
  const base = new THREE.Vector3(pos[0], pos[1] + y, pos[2]);
  const paraMundo = (p: V3) => new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(base);
  const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  const joelho: Record<string, V3> = ajoelhada ? { "thigh.L": [-5, 0, 0] as V3, "shin.L": [95, 0, 0] as V3, "foot.L": [40, 0, 0] as V3, "thigh.R": [-88, 0, 4] as V3, "shin.R": [88, 0, 0] as V3 } : {};
  return (
    <group position={base.toArray()}>
      <Cast3D id="lupa_v3" scale={1} rotY={rotY} hide={LUPA_MOLETOM} tint={{ shirt_v2: MOLETOM }} liso={["shirt_v2"]} morphs={morphs} pose={{ ...joelho, ...pose }} ik={ik}
        onPosed={(root) => { segurarLupa(root, paraMundo([alvo[0], alvo[1] + (ajoelhada ? 0 : 0), alvo[2]]), normal, [-0.45, 0.95, -0.35], [0, 0, 0], { torcao: 0, rolo: 1.6 }); }} />
    </group>
  );
};
void MENTA;
