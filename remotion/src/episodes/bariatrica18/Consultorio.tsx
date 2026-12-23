// Ep. 18: consultório de blocos (mesa, duas cadeiras, folha, parede com janela e diploma) + Nico e Lupa SENTADOS à mesa.
// Mundo em metros (escala 1 dos GLB). Mesa no centro (tampo em y = MESA_Y); Nico do lado −x olhando para +x; Lupa do lado +x
// olhando para −x. Câmera de frente para a mesa fica em +z (Nico à esquerda da tela, Lupa à direita).
// Regras: mãos e antebraços SEMPRE acima do tampo (alvos de IK no tampo + 3 cm), cotovelo com polo para fora, para baixo e para
// trás (nunca dobra para dentro do corpo nem atravessa a mesa); coxas por baixo do tampo; pés no chão.
import React from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { segurarLupa } from "../catarata05/vidro";
import { MENTA, type V3 } from "../rim14/comum";

export const MESA_Y = 0.74;
export const MESA = { x: 0.34, z: 0.36 };
export const ASSENTO_Y = 0.43;
/** Altura do osso do quadril no bind (escala 1). */
const QUADRIL = { nico_v4: 0.92, lupa_v3: 0.88 } as const;
const SENTA: Pose = {
  "thigh.L": [-90, 0, 3], "thigh.R": [-90, 0, -3],
  "shin.L": [90, 0, 0], "shin.R": [90, 0, 0],
};
export const NICO = { x: -0.62, rotY: Math.PI / 2 };
export const LUPA = { x: 0.62, rotY: -Math.PI / 2 };
/** Ponto no espaço do personagem sentado (x = esquerda dele, y = altura do mundo, z = frente) → mundo. */
export const doSentado = (quem: typeof NICO, p: V3): V3 => {
  const v = new THREE.Vector3(p[0], 0, p[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), quem.rotY);
  return [quem.x + v.x, p[1], v.z];
};

const Bloco: React.FC<{ p: V3; s: V3; c: string; r?: number; m?: number }> = ({ p, s, c, r = 0.75, m = 0 }) => (
  <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} metalness={m} /></mesh>
);

const Cadeira: React.FC<{ x: number; virada: number }> = ({ x, virada }) => (
  <group position={[x, 0, 0]} rotation={[0, virada, 0]}>
    <Bloco p={[0, ASSENTO_Y - 0.03, 0.02]} s={[0.46, 0.06, 0.44]} c="#4fa3a0" />
    <Bloco p={[0, ASSENTO_Y + 0.3, -0.21]} s={[0.46, 0.56, 0.06]} c="#4fa3a0" />
    {[[-0.2, -0.17], [0.2, -0.17], [-0.2, 0.2], [0.2, 0.2]].map(([a, b]) => <Bloco key={`${a}${b}`} p={[a, (ASSENTO_Y - 0.06) / 2, b]} s={[0.04, ASSENTO_Y - 0.06, 0.04]} c="#2f6f73" />)}
  </group>
);

/** Consultório: chão, parede, janela, diploma (sem texto), mesa e cadeiras. `folha` = folha clara sob o modelo. */
export const Consultorio: React.FC<{ folha?: boolean }> = ({ folha = true }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
    <Bloco p={[0, 2.0, -1.3]} s={[8, 4, 0.1]} c="#11666b" r={0.95} />
    <group position={[-0.95, 1.55, -1.24]}>
      <Bloco p={[0, 0, 0]} s={[0.9, 0.8, 0.04]} c="#e7f2f3" />
      <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.78, 0.68]} /><meshBasicMaterial color="#bfe9f2" toneMapped={false} /></mesh>
      <Bloco p={[0, 0, 0.04]} s={[0.03, 0.68, 0.02]} c="#e7f2f3" />
    </group>
    <group position={[0.85, 1.6, -1.24]}>
      <Bloco p={[0, 0, 0]} s={[0.42, 0.32, 0.03]} c="#f3c623" />
      <Bloco p={[0, 0, 0.02]} s={[0.34, 0.24, 0.01]} c="#fffdf5" />
      <mesh position={[0, -0.04, 0.03]}><circleGeometry args={[0.035, 24]} /><meshBasicMaterial color={MENTA} /></mesh>
    </group>
    {/* mesa: tampo + saia fina + 4 pés nos cantos (longe dos joelhos) */}
    <Bloco p={[0, MESA_Y - 0.025, 0]} s={[MESA.x * 2, 0.05, MESA.z * 2]} c="#e8d8bd" r={0.6} />
    <Bloco p={[0, MESA_Y - 0.08, -MESA.z + 0.03]} s={[MESA.x * 2 - 0.06, 0.06, 0.03]} c="#cdb999" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <Bloco key={`${a}${b}`} p={[a * (MESA.x - 0.04), (MESA_Y - 0.05) / 2, b * (MESA.z - 0.04)]} s={[0.05, MESA_Y - 0.05, 0.05]} c="#cdb999" />)}
    {folha && <Bloco p={[0, MESA_Y + 0.002, 0]} s={[0.5, 0.004, 0.66]} c="#eef2ec" r={0.9} />}
    <Cadeira x={NICO.x} virada={NICO.rotY} />
    <Cadeira x={LUPA.x} virada={LUPA.rotY} />
  </group>
);

type Ik = Record<string, { target: V3; pole?: V3 }>;
/** Alvos de mão no tampo, no espaço do personagem sentado (mundo: y real; x/z do personagem). `perto` = distância do quadril. */
export const maoNoTampo = (lado: "L" | "R", perto = 0.33, abre = 0.14): { target: V3; pole: V3 } => {
  const s = lado === "L" ? 1 : -1;
  return { target: [s * abre, MESA_Y + 0.035, perto], pole: [s * 0.5, MESA_Y - 0.25, -0.15] };
};

/** Personagem sentado na cadeira do seu lado. IK em espaço local do modelo: y LOCAL = y do mundo − desce. */
const Sentado: React.FC<{ id: "nico_v4" | "lupa_v3"; quem: typeof NICO; pose?: Pose; ik?: Ik; morphs?: Morphs; inclina?: number; hide?: string[]; onPosed?: (r: THREE.Object3D) => void }> = ({ id, quem, pose, ik, morphs, inclina = 0, hide, onPosed }) => {
  const desce = ASSENTO_Y + 0.08 - QUADRIL[id];
  const ikLocal: Ik | undefined = ik && Object.fromEntries(Object.entries(ik).map(([k, v]) => [k, { target: [v.target[0], v.target[1] - desce, v.target[2]] as V3, pole: v.pole && ([v.pole[0], v.pole[1] - desce, v.pole[2]] as V3) }]));
  return (
    <group position={[quem.x, desce, 0]}>
      <Cast3D id={id} scale={1} rotY={quem.rotY} hide={hide} morphs={morphs} pose={{ ...SENTA, spine: [inclina, 0, 0], ...pose }} ik={ikLocal} onPosed={onPosed} />
    </group>
  );
};

export const NicoSentado: React.FC<{ pose?: Pose; ik?: Ik; morphs?: Morphs; inclina?: number }> = ({ pose, ik = { "hand.L": maoNoTampo("L"), "hand.R": maoNoTampo("R") }, morphs, inclina }) => (
  <Sentado id="nico_v4" quem={NICO} pose={pose} ik={ik} morphs={morphs} inclina={inclina} />
);

/** Lupa sentada. A lupa vai SEMPRE por `segurarLupa`; `lente` = centro do vidro no espaço dela (x = esquerda dela, y = MUNDO, z = frente).
 * Sem `lente`, a mão direita repousa no tampo e a lupa fica de pé ao lado (adereço-assinatura). */
export const LupaSentada: React.FC<{ lente?: V3; normal?: V3; ik?: Ik; morphs?: Morphs; inclina?: number; pose?: Pose }> = ({ lente, normal, ik, morphs, inclina = 0, pose }) => {
  const ikBase: Ik = { "hand.L": maoNoTampo("L", 0.36), ...(lente ? {} : { "hand.R": maoNoTampo("R", 0.36) }), ...ik };
  return (
    <Sentado id="lupa_v3" quem={LUPA} pose={pose} ik={ikBase} morphs={morphs} inclina={inclina} hide={["mag_shine"]}
      onPosed={lente ? (root) => {
        const c = new THREE.Vector3(...doSentado(LUPA, lente));
        const n = new THREE.Vector3(...(normal ?? [0, 0, 1])).applyAxisAngle(new THREE.Vector3(0, 1, 0), LUPA.rotY);
        segurarLupa(root, c, n.normalize(), [-0.45, 0.95, -0.35], [0, 0, 0], { torcao: 0, rolo: 1.6 });
      } : undefined} />
  );
};
