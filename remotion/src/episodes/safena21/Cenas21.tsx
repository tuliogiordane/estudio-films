// Ep. 21: sala da Vó Nena (blocos) e o elenco posado. Mundo em metros; a Nena olha para +z (câmera).
//  - <Sala21>: chão, parede, tapete, janela, quadro, POLTRONA baixa (assento 0,27; encosto atrás do quadril; braços em x ±0,43, por fora
//    do poncho, que vai a ±0,34), MESINHA de centro à direita da tela (+x) com a maquete do coração, BANQUINHO do Pipo.
//  - <NenaPoltrona>: Nena sentada (fica sentada o vídeo todo; acabou de fazer o joelho), quadril 0,1 acima do assento, pés no chão.
//  - <PipoSala>: Pipo de pé no chão (ou no banquinho), à esquerda da Nena na tela (+x do mundo = esquerda dela).
//  - <Carrinho> e <Cancela> (placa com o texto de text.ts em textura de canvas).
// Regras: braços inteiros e visíveis; mãos em cima da coxa ou do braço da poltrona, nunca dentro; abraço simples (mão dela nas costas
// dele, por fora da camiseta); nada atravessa o poncho.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { MENTA, type V3 } from "../rim14/comum";

type Ik = Record<string, { target: V3; pole?: V3 }>;
const SEM_BALAO = ["balloon", "ov_", "bib"];

const Bloco: React.FC<{ p: V3; s: V3; c: string; r?: number; rot?: V3 }> = ({ p, s, c, r = 0.75, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} /></mesh>
);

export const ASSENTO = 0.27;
export const POLTRONA = { x: 0, z: -0.05, braco: 0.43 };
export const MESINHA = { x: 0.78, z: 0.42, topo: 0.42 };
export const BANQUINHO = { x: 0.62, z: 0.12, topo: 0.16 };

export const Sala21: React.FC<{ mesinha?: boolean; banquinho?: boolean }> = ({ mesinha = true, banquinho = false }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 9]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.002, 0.35]} receiveShadow><circleGeometry args={[0.95, 48]} /><meshStandardMaterial color="#e9b54a" roughness={0.95} /></mesh>
    <Bloco p={[0, 2.0, -0.75]} s={[9, 4, 0.1]} c="#13686d" r={0.95} />
    {/* janela e quadro (a parede não fica vazia) */}
    <group position={[-1.0, 1.45, -0.69]}>
      <Bloco p={[0, 0, 0]} s={[0.75, 0.8, 0.04]} c="#e7f2f3" />
      <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.65, 0.7]} /><meshBasicMaterial color="#bfe9f2" toneMapped={false} /></mesh>
      <Bloco p={[0, 0, 0.04]} s={[0.03, 0.7, 0.02]} c="#e7f2f3" />
    </group>
    <group position={[0.85, 1.35, -0.69]}>
      <Bloco p={[0, 0, 0]} s={[0.42, 0.32, 0.03]} c="#f3c623" />
      <mesh position={[0, 0, 0.02]}><planeGeometry args={[0.34, 0.24]} /><meshBasicMaterial color="#f6e7c8" toneMapped={false} /></mesh>
    </group>
    {/* poltrona baixa (blocos arredondados por cápsulas) */}
    <group position={[POLTRONA.x, 0, POLTRONA.z]}>
      <Bloco p={[0, ASSENTO / 2 - 0.02, 0.02]} s={[0.78, ASSENTO - 0.04, 0.56]} c="#c4556b" />
      <Bloco p={[0, ASSENTO - 0.025, 0.04]} s={[0.74, 0.05, 0.5]} c="#d8697e" r={0.9} />
      <Bloco p={[0, 0.55, -0.24]} s={[0.78, 0.62, 0.14]} c="#c4556b" rot={[-0.08, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloco p={[s * (POLTRONA.braco + 0.05), 0.3, 0.0]} s={[0.1, 0.36, 0.58]} c="#b84c62" />
          <mesh position={[s * (POLTRONA.braco + 0.05), 0.49, 0.0]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.055, 0.5, 6, 16]} /><meshStandardMaterial color="#d8697e" roughness={0.9} /></mesh>
        </group>
      ))}
    </group>
    {mesinha && (
      <group position={[MESINHA.x, 0, MESINHA.z]}>
        <Bloco p={[0, MESINHA.topo - 0.02, 0]} s={[0.62, 0.04, 0.48]} c="#e8c48f" />
        {[[-0.26, -0.19], [0.26, -0.19], [-0.26, 0.19], [0.26, 0.19]].map(([x, z], i) => <Bloco key={i} p={[x, (MESINHA.topo - 0.04) / 2, z]} s={[0.04, MESINHA.topo - 0.04, 0.04]} c="#c9a36d" />)}
      </group>
    )}
    {banquinho && (
      <group position={[BANQUINHO.x, 0, BANQUINHO.z]}>
        <mesh position={[0, BANQUINHO.topo - 0.015, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 0.03, 32]} /><meshStandardMaterial color="#5fb7d4" /></mesh>
        <mesh position={[0, (BANQUINHO.topo - 0.03) / 2, 0]}><cylinderGeometry args={[0.11, 0.13, BANQUINHO.topo - 0.03, 24]} /><meshStandardMaterial color="#4aa3c2" /></mesh>
      </group>
    )}
  </group>
);

/** Ponto do espaço da Nena (bind, metros) → mundo, com ela sentada na poltrona. */
export const NENA_Y = ASSENTO + 0.1 - 0.66;
export const daNena = (p: V3): V3 => [p[0] + POLTRONA.x, p[1] + NENA_Y, p[2] + POLTRONA.z];
const SENTADA: Pose = { "thigh.L": [-90, 0, 2], "thigh.R": [-90, 0, -2], "shin.L": [88, 0, 0], "shin.R": [88, 0, 0], "foot.L": [-2, 0, 0], "foot.R": [-2, 0, 0] };
/** Mãos em cima das coxas (espaço do modelo). */
export const MAOS_NAS_COXAS: Ik = { "hand.R": { target: [-0.11, 0.745, 0.25], pole: [-0.45, 0.8, -0.1] }, "hand.L": { target: [0.11, 0.745, 0.25], pole: [0.45, 0.8, -0.1] } };
/** Mão direita aberta no peito (cotovelo junto do corpo, por fora do poncho). */
export const MAO_NO_PEITO: Ik = { "hand.R": { target: [-0.06, 0.93, 0.2], pole: [-0.5, 0.6, 0.1] }, "hand.L": MAOS_NAS_COXAS["hand.L"] };
/** Tapinha na coxa direita (mão um pouco acima da coxa) e a esquerda no peito. */
export const TAPINHA: Ik = { "hand.R": { target: [-0.1, 0.77, 0.3], pole: [-0.45, 0.8, -0.1] }, "hand.L": { target: [0.06, 0.93, 0.2], pole: [0.5, 0.6, 0.1] } };
/** Braços abertos (acolhe o abraço), cotovelos dobrados, mãos acima dos braços da poltrona. */
export const BRACOS_ABERTOS: Ik = { "hand.R": { target: [-0.36, 0.98, 0.22], pole: [-0.5, 0.7, -0.2] }, "hand.L": { target: [0.36, 0.98, 0.22], pole: [0.5, 0.7, -0.2] } };

export const NenaPoltrona: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Ik; bodyOpacity?: number; onPosed?: (r: THREE.Object3D) => void; opaque?: string[] }> = ({ morphs, pose, ik = MAOS_NAS_COXAS, bodyOpacity, onPosed, opaque }) => (
  <group position={[POLTRONA.x, NENA_Y, POLTRONA.z]}>
    <Cast3D id="nena_v4" scale={1} rotY={0} morphs={morphs} pose={{ ...SENTADA, ...pose }} ik={ik} bodyOpacity={bodyOpacity} onPosed={onPosed} opaque={opaque} />
  </group>
);

/** Pipo de pé (no chão ou no banquinho). `pos` = pés no mundo. */
export const PipoSala: React.FC<{ pos?: V3; rotY?: number; morphs?: Morphs; pose?: Pose; ik?: Ik; banquinho?: boolean }> = ({ pos = [0.62, 0, 0.12], rotY = -0.6, morphs, pose, ik, banquinho }) => (
  <group position={[pos[0], pos[1] + (banquinho ? BANQUINHO.topo : 0), pos[2]]}>
    <Cast3D id="pipo_v3" scale={1} rotY={rotY} hide={SEM_BALAO} morphs={morphs} pose={pose} ik={ik} />
  </group>
);

/** Carrinho de brinquedo de blocos (~0,1 m). Frente em +x local. */
export const Carrinho: React.FC<{ position?: V3; rotation?: V3; escala?: number }> = ({ position = [0, 0, 0], rotation, escala = 1 }) => (
  <group position={position} rotation={rotation} scale={escala}>
    <Bloco p={[0, 0.022, 0]} s={[0.1, 0.026, 0.05]} c="#e8473f" r={0.4} />
    <Bloco p={[-0.008, 0.045, 0]} s={[0.05, 0.022, 0.044]} c="#f06a5f" r={0.4} />
    <mesh position={[0.0, 0.046, 0]}><boxGeometry args={[0.03, 0.016, 0.046]} /><meshStandardMaterial color="#bfe9f2" roughness={0.2} /></mesh>
    {[[-0.03, -0.027], [0.03, -0.027], [-0.03, 0.027], [0.03, 0.027]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.012, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.01, 16]} /><meshStandardMaterial color="#222" /></mesh>
    ))}
  </group>
);

const usePlaca = (texto: string) => useMemo(() => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = "#0b3a40"; g.lineWidth = 16; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = "#0b3a40"; g.font = "900 92px Inter, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(texto, 256, 86);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}, [texto]);

/** Cancela (pedágio) com a placa: `abre` 0..1 levanta a barra. */
export const Cancela: React.FC<{ position?: V3; rotY?: number; abre?: number; texto: string; escala?: number }> = ({ position = [0, 0, 0], rotY = 0, abre = 0, texto, escala = 1 }) => {
  const tex = usePlaca(texto);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={escala}>
      <Bloco p={[0, 0.06, 0]} s={[0.03, 0.12, 0.03]} c="#f3c623" />
      <group position={[0, 0.1, 0]} rotation={[0, 0, (Math.PI / 2.2) * abre]}>
        {Array.from({ length: 6 }, (_, i) => <Bloco key={i} p={[0.022 + i * 0.03, 0, 0]} s={[0.03, 0.012, 0.012]} c={i % 2 ? "#e8473f" : "#ffffff"} r={0.5} />)}
      </group>
      <mesh position={[0, 0.17, 0.017]}><planeGeometry args={[0.13, 0.04]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 0.17, 0.0]}><boxGeometry args={[0.135, 0.045, 0.03]} /><meshStandardMaterial color="#0b3a40" /></mesh>
    </group>
  );
};
void MENTA;
