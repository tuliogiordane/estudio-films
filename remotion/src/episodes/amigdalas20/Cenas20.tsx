// Ep. 20: cenários de blocos e o elenco posado. Mundo em metros; quem está de frente olha para +z (câmera).
//  - <Consultorio20>: porta com estetoscópio desenhado, maca de exame (topo 0,55), balcão. <PipoMaca>: Pipo sentado na borda da maca,
//    pernas soltas, travesseiro no colo, mãos em cima do travesseiro. <MaoLanterna>: mão de luva com a lanterninha de exame (só a mão).
//  - <SalaCirurgia>: mesa infantil (topo 0,8), travesseiro, lençol até o peito, luz redonda suave. <PipoMesa>: Pipo deitado de costas,
//    braços por cima do lençol, mãos no peito (mesma pose aprovada do Ep. 19), sem instrumento nenhum.
//  - <Sala20>: sofá (assento 0,42), cobertor, mesinha, batente. <PipoSofa> (cobertor moldado por cima das pernas, mãos por cima dele),
//    <LupaSofa> (sentada ao lado), Zeca no batente (<ZecaBatente>, sem skate).
// Regras: braços inteiros; nada atravessa travesseiro, lençol, cobertor ou sofá; a criança está sempre vestida (camiseta/pijama).
import React from "react";
import * as THREE from "three";
import { MAOS_NO_PEITO, PIJAMA, PIJAMA_ESC } from "../amigdalas19/Quarto19";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { Luva } from "../rim14/Instrumentos";
import { MENTA, type V3 } from "../rim14/comum";

export type Ik = Record<string, { target: V3; pole?: V3 }>;
const SEM_BALAO = ["balloon", "ov_", "bib"];
const SEM_SAPATO = ["Cabedal", "Vira_lateral", "Colar_acolchoado", "Piso_de_borracha", "Cadarço"];
const SEM_SKATE = ["Skate", "Base do truck", "Eixo", "Roda", "Rolamento"];
const PIJAMA_TINT = { shirt_v2: PIJAMA, manga_barra: PIJAMA_ESC, pants_v2: PIJAMA_ESC, short_barra: PIJAMA, Meia: "#ffffff" };

const Bloco: React.FC<{ p: V3; s: V3; c: string; r?: number; rot?: V3 }> = ({ p, s, c, r = 0.75, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} /></mesh>
);
const Chao: React.FC<{ cor?: string; parede?: string }> = ({ cor = "#0e5a5f", parede = "#13686d" }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial color={cor} roughness={0.95} /></mesh>
    <Bloco p={[0, 2.0, -1.0]} s={[10, 4, 0.1]} c={parede} r={0.95} />
  </>
);

/** Pipo sentado (coxas na horizontal na altura `h` do quadril, canelas soltas). */
const SENTADO: Pose = { "thigh.L": [-90, 0, 2], "thigh.R": [-90, 0, -2], "shin.L": [80, 0, 0], "shin.R": [80, 0, 0] };

// ───────────── consultório ─────────────
export const MACA20 = { x: 0.15, z: -0.3, topo: 0.55 };
export const PORTA20 = { x: -0.75 };
export const Consultorio20: React.FC = () => (
  <group>
    <Chao parede="#1a6c70" />
    {/* porta com estetoscópio desenhado (feito de tubinhos) */}
    <group position={[PORTA20.x, 0, -0.94]}>
      <Bloco p={[0, 1.0, 0]} s={[0.85, 2.0, 0.04]} c="#f3c623" />
      <Bloco p={[-0.45, 1.03, 0.02]} s={[0.07, 2.06, 0.06]} c="#e7f2f3" />
      <Bloco p={[0.45, 1.03, 0.02]} s={[0.07, 2.06, 0.06]} c="#e7f2f3" />
      <Bloco p={[0, 2.07, 0.02]} s={[0.97, 0.07, 0.06]} c="#e7f2f3" />
      <mesh position={[0.3, 1.0, 0.03]}><sphereGeometry args={[0.03, 16, 12]} /><meshStandardMaterial color="#9aa6ad" metalness={0.4} /></mesh>
      <group position={[0, 1.45, 0.025]}>
        <mesh rotation={[0, 0, Math.PI]}><torusGeometry args={[0.12, 0.012, 10, 40, Math.PI]} /><meshStandardMaterial color="#0b3a40" /></mesh>
        <mesh position={[0, -0.22, 0]}><cylinderGeometry args={[0.012, 0.012, 0.22, 10]} /><meshStandardMaterial color="#0b3a40" /></mesh>
        <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.02, 24]} /><meshStandardMaterial color={MENTA} /></mesh>
      </group>
    </group>
    {/* maca de exame */}
    <group position={[MACA20.x, 0, MACA20.z]}>
      <Bloco p={[0, MACA20.topo / 2 - 0.05, 0]} s={[1.3, MACA20.topo - 0.1, 0.55]} c="#d8e6e8" />
      <Bloco p={[0, MACA20.topo - 0.04, 0]} s={[1.34, 0.08, 0.6]} c="#8fd3c6" r={0.9} />
      <Bloco p={[0, MACA20.topo + 0.002, 0]} s={[1.2, 0.006, 0.5]} c="#ffffff" r={0.95} />
    </group>
    {/* balcão com pote de algodão */}
    <group position={[1.25, 0, -0.65]}>
      <Bloco p={[0, 0.45, 0]} s={[0.8, 0.9, 0.45]} c="#e7f2f3" />
      <Bloco p={[0, 0.91, 0]} s={[0.84, 0.04, 0.5]} c="#8fd3c6" />
      <mesh position={[-0.2, 0.99, 0]}><cylinderGeometry args={[0.06, 0.06, 0.12, 20]} /><meshStandardMaterial color="#bfe9f2" transparent opacity={0.8} /></mesh>
    </group>
  </group>
);

/** Pipo sentado na borda da maca (de frente, +z), travesseiro no colo, mãos em cima dele. */
export const TRAVESSEIRO_COLO: V3 = [0, 0.66, 0.17]; // espaço do modelo
const MAOS_TRAVESSEIRO: Ik = { "hand.R": { target: [-0.08, 0.68, 0.2], pole: [-0.4, 0.6, -0.1] }, "hand.L": { target: [0.08, 0.68, 0.2], pole: [0.4, 0.6, -0.1] } };
export const PipoMaca: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Ik; travesseiro?: boolean; boca?: number }> = ({ morphs, pose, ik, travesseiro = true }) => {
  const y = MACA20.topo + 0.06 - 0.5;
  const z = MACA20.z + 0.1;
  return (
    <group position={[MACA20.x, y, z]}>
      <Cast3D id="pipo_v3" scale={1} rotY={0} hide={SEM_BALAO} morphs={morphs} pose={{ ...SENTADO, ...pose }} ik={ik ?? (travesseiro ? MAOS_TRAVESSEIRO : undefined)} />
      {travesseiro && <mesh position={TRAVESSEIRO_COLO} scale={[1, 0.42, 0.62]} castShadow><sphereGeometry args={[0.17, 28, 18]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>}
    </group>
  );
};
export const doPipoMaca = (p: V3): V3 => [p[0] + MACA20.x, p[1] + MACA20.topo + 0.06 - 0.5, p[2] + MACA20.z + 0.1];

/** Mão de luva (da especialista) com a lanterninha de exame. A luz sai em +z local da lanterna. Só a mão aparece. */
export const MaoLanterna: React.FC<{ position: V3; rotation?: V3; luz?: number }> = ({ position, rotation, luz = 1 }) => (
  <group position={position} rotation={rotation}>
    <Luva position={[0, 0, 0]} rotation={[0, 0, 0]} open={0.25} escala={0.32} />
    <group position={[0.0, 0.02, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[0.011, 0.011, 0.13, 16]} /><meshStandardMaterial color="#e3eaec" metalness={0.4} roughness={0.3} /></mesh>
      <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.013, 0.011, 0.018, 16]} /><meshStandardMaterial color="#0b3a40" /></mesh>
      <mesh position={[0, 0.08, 0]}><circleGeometry args={[0.01, 16]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>
      {luz > 0 && <pointLight position={[0, 0.1, 0]} intensity={0.4 * luz} distance={0.5} color="#fff6c8" />}
    </group>
  </group>
);

// ───────────── sala de cirurgia (sem instrumento) ─────────────
export const MESA20 = { topo: 0.8, l: 0.7, z0: -0.85, z1: 0.6 };
const COLCHAO19 = 0.44;
/** Mesa, travesseiro, lençol até o peito e a luz redonda (suave). */
export const SalaCirurgia: React.FC<{ luz?: number }> = ({ luz = 1 }) => (
  <group>
    <Chao cor="#0d5157" parede="#11666b" />
    <Bloco p={[0, MESA20.topo / 2 - 0.06, (MESA20.z0 + MESA20.z1) / 2]} s={[0.35, MESA20.topo - 0.12, 0.6]} c="#9aa6ad" />
    <Bloco p={[0, MESA20.topo - 0.04, (MESA20.z0 + MESA20.z1) / 2]} s={[MESA20.l, 0.08, MESA20.z1 - MESA20.z0]} c="#8fd3c6" r={0.9} />
    {/* luz redonda de teto, macia */}
    <group position={[0, 2.25, -0.2]}>
      <mesh><cylinderGeometry args={[0.38, 0.42, 0.1, 40]} /><meshStandardMaterial color="#e7f2f3" /></mesh>
      <mesh position={[0, -0.051, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.32, 40]} /><meshBasicMaterial color={new THREE.Color("#fffaf0").multiplyScalar(0.6 + 0.4 * luz)} toneMapped={false} /></mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.025, 0.025, 1.0, 10]} /><meshStandardMaterial color="#cfd9e0" /></mesh>
    </group>
  </group>
);
/** Pipo deitado na mesa (mesma pose do Ep. 19, subida para a altura da mesa) + travesseiro + lençol menta-claro até o peito. */
export const PipoMesa: React.FC<{ morphs?: Morphs; respira?: number; ik?: Ik }> = ({ morphs = { blink: 1, smile: 0.25 }, respira = 0, ik = MAOS_NO_PEITO }) => {
  const dy = MESA20.topo - COLCHAO19;
  const ate = -0.27; // lençol até o peito (logo abaixo das mãos)
  return (
    <group position={[0, dy, 0]}>
      <group position={[0, COLCHAO19 + 0.06, -0.7 + 0.995]} rotation={[-Math.PI / 2, 0, 0]}>
        <Cast3D id="pipo_v3" scale={1} rotY={0} hide={[...SEM_BALAO, ...SEM_SAPATO]} tint={PIJAMA_TINT} liso={["shirt_v2", "pants_v2"]} morphs={morphs}
          pose={{ spine: [respira * 2, 0, 0], head: [25, 0, 0] }} ik={ik} />
      </group>
      <mesh position={[0, COLCHAO19 + 0.05, -0.68]} scale={[1, 0.38, 0.55]} castShadow><sphereGeometry args={[0.24, 28, 18]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
      <mesh position={[0, COLCHAO19 + 0.06, (ate + MESA20.z1) / 2]} castShadow receiveShadow>
        <boxGeometry args={[MESA20.l + 0.04, 0.12, MESA20.z1 - ate]} />
        <meshStandardMaterial color="#d6f2ea" roughness={0.95} />
      </mesh>
      <mesh position={[0, COLCHAO19 + 0.12, ate + 0.04]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.035, MESA20.l - 0.04, 6, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
    </group>
  );
};

// ───────────── sala de casa ─────────────
export const SOFA = { z: -0.35, assento: 0.42, l: 1.7 };
export const MESINHA20 = { x: 0.1, z: 0.45, topo: 0.36 };
export const BATENTE = { x: -1.45, z: -0.2 };
export const Sala20: React.FC<{ mesinha?: boolean }> = ({ mesinha = true }) => (
  <group>
    <Chao />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.25]} receiveShadow><circleGeometry args={[1.1, 48]} /><meshStandardMaterial color="#e9b54a" roughness={0.95} /></mesh>
    {/* quadro na parede */}
    <group position={[0.55, 1.45, -0.94]}>
      <Bloco p={[0, 0, 0]} s={[0.5, 0.36, 0.03]} c="#f3c623" />
      <mesh position={[0, 0, 0.02]}><planeGeometry args={[0.42, 0.28]} /><meshBasicMaterial color="#bfe9f2" toneMapped={false} /></mesh>
    </group>
    {/* sofá de blocos */}
    <group position={[0, 0, SOFA.z]}>
      <Bloco p={[0, (SOFA.assento - 0.06) / 2, 0.02]} s={[SOFA.l, SOFA.assento - 0.06, 0.6]} c="#6f8fd8" />
      <Bloco p={[0, SOFA.assento - 0.03, 0.04]} s={[SOFA.l - 0.1, 0.06, 0.55]} c="#8aa6e8" r={0.9} />
      <Bloco p={[0, 0.72, -0.25]} s={[SOFA.l, 0.66, 0.16]} c="#6f8fd8" rot={[-0.08, 0, 0]} />
      {[-1, 1].map((s) => <Bloco key={s} p={[s * (SOFA.l / 2 + 0.05), 0.33, 0]} s={[0.12, 0.66, 0.64]} c="#5d7cc4" />)}
    </group>
    {/* batente da porta da sala (parede lateral à esquerda da tela) */}
    <group position={[BATENTE.x, 0, BATENTE.z]}>
      <Bloco p={[0, 1.02, -0.46]} s={[0.08, 2.04, 0.08]} c="#e7f2f3" />
      <Bloco p={[0, 1.02, 0.46]} s={[0.08, 2.04, 0.08]} c="#e7f2f3" />
      <Bloco p={[0, 2.06, 0]} s={[0.08, 0.08, 1.0]} c="#e7f2f3" />
      <Bloco p={[-0.06, 2.0, -1.6]} s={[0.06, 4, 2.3]} c="#0f5f64" r={0.95} />
      <Bloco p={[-0.06, 2.0, 1.6]} s={[0.06, 4, 2.3]} c="#0f5f64" r={0.95} />
      <Bloco p={[-0.06, 3.05, 0]} s={[0.06, 1.9, 1.0]} c="#0f5f64" r={0.95} />
    </group>
    {mesinha && (
      <group position={[MESINHA20.x, 0, MESINHA20.z]}>
        <Bloco p={[0, MESINHA20.topo - 0.02, 0]} s={[0.7, 0.04, 0.42]} c="#e8c48f" />
        {[[-0.3, -0.17], [0.3, -0.17], [-0.3, 0.17], [0.3, 0.17]].map(([x, z], i) => <Bloco key={i} p={[x, (MESINHA20.topo - 0.04) / 2, z]} s={[0.04, MESINHA20.topo - 0.04, 0.04]} c="#c9a36d" />)}
      </group>
    )}
  </group>
);

/** Pipo sentado no sofá (encostado), cobertor por cima das pernas; mãos por cima do cobertor. `x` no sofá. */
export const PIPO_SOFA = { x: 0.28 };
const H_SOFA = SOFA.assento + 0.06;
const MAOS_COBERTOR: Ik = { "hand.R": { target: [-0.08, 0.62, 0.2], pole: [-0.4, 0.55, -0.1] }, "hand.L": { target: [0.08, 0.62, 0.2], pole: [0.4, 0.55, -0.1] } };
export const PipoSofa: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Ik; cobertor?: boolean }> = ({ morphs, pose, ik, cobertor = true }) => (
  <group position={[PIPO_SOFA.x, H_SOFA - 0.5, SOFA.z + 0.0]}>
    <Cast3D id="pipo_v3" scale={1} rotY={0} hide={SEM_BALAO} tint={PIJAMA_TINT} liso={["shirt_v2", "pants_v2"]} morphs={morphs} pose={{ ...SENTADO, spine: [-6, 0, 0], ...pose }} ik={ik ?? MAOS_COBERTOR} />
    {cobertor && (
      // cobertor dobrado por cima das coxas e caindo pela frente das canelas (formado por uma caixa arredondada + aba)
      <group>
        <mesh position={[0, 0.555, 0.15]} castShadow><boxGeometry args={[0.34, 0.07, 0.3]} /><meshStandardMaterial color="#f7a9b8" roughness={0.95} /></mesh>
        <mesh position={[0, 0.555, 0.3]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.036, 0.3, 6, 16]} /><meshStandardMaterial color="#f7a9b8" roughness={0.95} /></mesh>
        <mesh position={[0, 0.39, 0.33]} castShadow><boxGeometry args={[0.34, 0.33, 0.04]} /><meshStandardMaterial color="#f7a9b8" roughness={0.95} /></mesh>
      </group>
    )}
  </group>
);
export const doPipoSofa = (p: V3): V3 => [p[0] + PIPO_SOFA.x, p[1] + H_SOFA - 0.5, p[2] + SOFA.z];

/** Lupa sentada no sofá ao lado do Pipo (à direita dele na tela = −x), quadril 0,48 (pés no chão). */
const LUPA_SENTADA: Pose = { "thigh.L": [-90, 0, 3], "thigh.R": [-90, 0, -3], "shin.L": [90, 0, 0], "shin.R": [90, 0, 0] };
const MAOS_COLO_LUPA: Ik = { "hand.R": { target: [-0.1, 0.92, 0.27], pole: [-0.5, 1.0, -0.1] }, "hand.L": { target: [0.1, 0.92, 0.27], pole: [0.5, 1.0, -0.1] } };
export const LupaSofa: React.FC<{ x?: number; morphs?: Morphs; pose?: Pose; ik?: Ik }> = ({ x = -0.32, morphs, pose, ik }) => (
  <group position={[x, 0.48 - 0.88, SOFA.z - 0.02]}>
    <Cast3D id="lupa_v3" scale={1} rotY={0.15} hide={["mag"]} morphs={morphs} pose={{ ...LUPA_SENTADA, ...pose }} ik={ik ?? MAOS_COLO_LUPA} />
  </group>
);

/** Zeca no batente (sem skate), virado para o sofá. */
export const ZecaBatente: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Ik; pos?: V3; rotY?: number }> = ({ morphs, pose, ik, pos = [BATENTE.x + 0.15, 0, BATENTE.z], rotY = Math.PI / 2 - 0.25 }) => (
  <Cast3D id="zeca_v3" scale={1} position={pos} rotY={rotY} hide={SEM_SKATE} morphs={morphs} pose={pose} ik={ik} />
);

/** Caderno 3D aberto (blocos), para o colo do Pipo e a mesinha. Origem no centro, aberto para +y. */
export const Caderno3D: React.FC<{ position?: V3; rotation?: V3; escala?: number }> = ({ position, rotation, escala = 1 }) => (
  <group position={position} rotation={rotation} scale={escala}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.085, 0, 0]} rotation={[0, 0, -s * 0.08]}>
        <Bloco p={[0, 0, 0]} s={[0.17, 0.012, 0.22]} c="#fffdf5" r={0.95} />
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.0065, -0.08 + i * 0.032]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.14, 0.003]} /><meshBasicMaterial color="#9fc9cc" /></mesh>)}
      </group>
    ))}
    <Bloco p={[0, -0.009, 0]} s={[0.36, 0.006, 0.23]} c="#ff8a5c" />
    {/* sete tracinhos na página da direita */}
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0.03 + i * 0.019, 0.008, -0.04]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.006, 0.045]} /><meshBasicMaterial color="#0b3a40" /></mesh>)}
  </group>
);
