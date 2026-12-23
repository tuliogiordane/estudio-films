// Ep. 19: quarto do Pipo de blocos (cama de criança, travesseiro, coberta, mesinha com abajur, porta com batente) e o elenco
// posado: Pipo de PIJAMA (sentado na cama ou deitado de costas), Lupa sentada na beirada, Zeca no batente.
// Mundo em metros (escala 1). Cama ao longo de z: cabeceira em −z; o Pipo olha para +z (câmera). Porta à esquerda da tela (−x).
// Regras: criança SEMPRE vestida (pijama: camiseta e short lisos); deitado, os DOIS braços por cima da coberta (a coberta vai só até
// a cintura e as mãos repousam no peito, então nenhum pedaço do braço entra embaixo dela); quadril da Lupa na beirada e pernas
// para fora da cama; cotovelos com polo para fora e para trás.
import React from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { segurarLupa } from "../catarata05/vidro";
import { MENTA, type V3 } from "../rim14/comum";

export const COLCHAO = 0.44; // topo do colchão
export const CAMA = { x: 0.0, z0: -0.85, z1: 0.6, l: 0.82 }; // cabeceira em z0, pés em z1, largura l
export const PIJAMA = "#8fc9ef";
export const PIJAMA_ESC = "#5b9fd1";
const SEM_BALAO = ["balloon", "ov_", "bib"];
const SEM_SAPATO = ["Cabedal", "Vira_lateral", "Colar_acolchoado", "Piso_de_borracha", "Cadarço"];
const SEM_SKATE = ["Skate", "Base", "Eixo", "Roda", "Rolamento"];
const PIJAMA_TINT = { shirt_v2: PIJAMA, manga_barra: PIJAMA_ESC, pants_v2: PIJAMA_ESC, short_barra: PIJAMA, Meia: "#ffffff" };

const Bloco: React.FC<{ p: V3; s: V3; c: string; r?: number; rot?: V3 }> = ({ p, s, c, r = 0.75, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} /></mesh>
);

/** Quarto. `noite` 0..1 escurece a janela e acende o abajur (a luz geral vem do Palco com `forca` menor). */
export const Quarto: React.FC<{ noite?: number; porta?: boolean }> = ({ noite = 0, porta = true }) => {
  const ceu = new THREE.Color("#bfe9f2").lerp(new THREE.Color("#173a5c"), noite);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.75, 0.002, 0.2]} receiveShadow><circleGeometry args={[0.45, 40]} /><meshStandardMaterial color="#f3c623" roughness={0.95} /></mesh>
      <Bloco p={[0, 2.0, -1.05]} s={[8, 4, 0.1]} c="#11666b" r={0.95} />
      <Bloco p={[-1.2, 2.0, 0]} s={[0.1, 4, 4]} c="#0f5f64" r={0.95} />
      {/* janela com estrelinhas de noite */}
      <group position={[0.55, 1.45, -0.99]}>
        <Bloco p={[0, 0, 0]} s={[0.8, 0.7, 0.04]} c="#e7f2f3" />
        <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.7, 0.6]} /><meshBasicMaterial color={ceu} toneMapped={false} /></mesh>
        {noite > 0.5 && [[-0.2, 0.15], [0.12, 0.2], [0.22, -0.1], [-0.08, -0.05]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.03]}><circleGeometry args={[0.012, 8]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>)}
        <Bloco p={[0, 0, 0.04]} s={[0.03, 0.6, 0.02]} c="#e7f2f3" />
      </group>
      {/* porta com batente na parede lateral (−x), aberta para o corredor */}
      {porta && (
        <group position={[-1.14, 0, 0.55]}>
          <Bloco p={[0.02, 1.0, -0.47]} s={[0.08, 2.0, 0.08]} c="#e7f2f3" />
          <Bloco p={[0.02, 1.0, 0.47]} s={[0.08, 2.0, 0.08]} c="#e7f2f3" />
          <Bloco p={[0.02, 2.04, 0]} s={[0.08, 0.08, 1.02]} c="#e7f2f3" />
          <mesh position={[-0.01, 1.0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.86, 2.0]} /><meshBasicMaterial color="#f4e6b8" toneMapped={false} /></mesh>
          <Bloco p={[0.42, 1.0, -0.62]} s={[0.84, 1.96, 0.05]} c="#f3c623" rot={[0, -0.6, 0]} />
        </group>
      )}
      {/* cama de criança */}
      <group position={[CAMA.x, 0, 0]}>
        <Bloco p={[0, 0.17, (CAMA.z0 + CAMA.z1) / 2]} s={[CAMA.l + 0.06, 0.2, CAMA.z1 - CAMA.z0 + 0.06]} c="#e8c48f" />
        <Bloco p={[0, COLCHAO - 0.08, (CAMA.z0 + CAMA.z1) / 2]} s={[CAMA.l, 0.16, CAMA.z1 - CAMA.z0]} c="#f4f8f9" r={0.9} />
        <Bloco p={[0, 0.55, CAMA.z0 - 0.05]} s={[CAMA.l + 0.1, 1.1, 0.06]} c="#e8c48f" />
        <Bloco p={[0, 0.32, CAMA.z1 + 0.05]} s={[CAMA.l + 0.1, 0.64, 0.06]} c="#e8c48f" />
      </group>
      {/* mesinha + abajur (lado +x, na cabeceira) */}
      <Bloco p={[0.75, 0.27, -0.75]} s={[0.32, 0.54, 0.3]} c="#d8e6e8" />
      <mesh position={[0.75, 0.6, -0.75]}><cylinderGeometry args={[0.02, 0.05, 0.12, 16]} /><meshStandardMaterial color="#5a7a80" /></mesh>
      <mesh position={[0.75, 0.72, -0.75]}><cylinderGeometry args={[0.07, 0.11, 0.13, 24, 1, true]} /><meshStandardMaterial color="#ffe7a8" emissive="#ffd36b" emissiveIntensity={0.3 + 1.2 * noite} side={THREE.DoubleSide} /></mesh>
      {noite > 0 && <pointLight position={[0.72, 0.75, -0.6]} intensity={1.6 * noite} distance={3} color="#ffcf7a" />}
    </group>
  );
};

/** Travesseiro e coberta. `ate` = z onde a coberta começa (do lado da cabeça); ela vai até os pés. */
export const Roupas: React.FC<{ travesseiroZ?: number; ate?: number; travesseiroY?: number }> = ({ travesseiroZ = -0.68, ate = -0.12, travesseiroY = COLCHAO + 0.05 }) => (
  <group>
    <mesh position={[0, travesseiroY, travesseiroZ]} scale={[1, 0.38, 0.55]} castShadow><sphereGeometry args={[0.24, 28, 18]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
    <mesh position={[0, COLCHAO + 0.06, (ate + CAMA.z1) / 2]} castShadow receiveShadow scale={[1, 1, 1]}>
      <boxGeometry args={[CAMA.l + 0.04, 0.12, CAMA.z1 - ate]} />
      <meshStandardMaterial color="#f7a9b8" roughness={0.95} />
    </mesh>
    {/* barra dobrada da coberta */}
    <mesh position={[0, COLCHAO + 0.12, ate + 0.04]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.035, CAMA.l - 0.04, 6, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
  </group>
);

type Ik = Record<string, { target: V3; pole?: V3 }>;
/** Pipo sentado na cama, encostado no travesseiro, pernas esticadas por baixo da coberta. Quadril em (0, COLCHAO+0.05, zq). */
export const PIPO_SENTADO = { z: -0.45 };
export const PipoSentado: React.FC<{ pose?: Pose; ik?: Ik; morphs?: Morphs; inclina?: number }> = ({ pose, ik, morphs, inclina = 0 }) => (
  <group position={[0, COLCHAO + 0.05 - 0.5, PIPO_SENTADO.z]}>
    <Cast3D id="pipo_v3" scale={1} rotY={0} hide={[...SEM_BALAO, ...SEM_SAPATO]} tint={PIJAMA_TINT} liso={["shirt_v2", "pants_v2"]} morphs={morphs}
      pose={{ "thigh.L": [-90, 0, 2], "thigh.R": [-90, 0, -2], "shin.L": [4, 0, 0], "shin.R": [4, 0, 0], spine: [inclina, 0, 0], ...pose }} ik={ik} />
  </group>
);
/** Ponto do espaço do Pipo sentado (bind) → mundo. */
export const doPipoSentado = (p: V3): V3 => [p[0], p[1] + COLCHAO + 0.05 - 0.5, p[2] + PIPO_SENTADO.z];

/** Pipo DEITADO de costas, cabeça no travesseiro (−z), braços por cima da coberta com as mãos no peito. `respira` −1..1. */
export const MAOS_NO_PEITO: Ik = {
  "hand.L": { target: [0.055, 0.63, 0.075], pole: [0.35, 0.62, -0.08] },
  "hand.R": { target: [-0.055, 0.6, 0.08], pole: [-0.35, 0.6, -0.08] },
};
export const PIPO_DEITADO_Z = -0.7 + 0.995; // cabeça (centro 0,995 no bind) no travesseiro em z −0,70
export const PipoDeitado: React.FC<{ morphs?: Morphs; respira?: number; ik?: Ik }> = ({ morphs = { blink: 1, smile: 0.2 }, respira = 0, ik = MAOS_NO_PEITO }) => (
  // corpo do Pipo tem meia-espessura ~0,06: as costas encostam no colchão; o pescoço dobra 25° para a nuca afundar no travesseiro
  <group position={[0, COLCHAO + 0.06, PIPO_DEITADO_Z]} rotation={[-Math.PI / 2, 0, 0]}>
    <Cast3D id="pipo_v3" scale={1} rotY={0} hide={[...SEM_BALAO, ...SEM_SAPATO]} tint={PIJAMA_TINT} liso={["shirt_v2", "pants_v2"]} morphs={morphs}
      pose={{ spine: [respira * 2, 0, 0], head: [25, 0, 0] }} ik={ik} />
  </group>
);

/** Lupa sentada na BEIRADA da cama (lado +x), quadril na borda, quase de frente para a câmera (pernas para fora da cama), o rosto
 * virado para o Pipo pela coluna e pela cabeça.
 * `lente` = centro do vidro no MUNDO; `normal` no mundo. Sem `lente`, a lupa fica baixada ao lado da coxa. */
const PEGADA = { torcao: 0, rolo: 1.6 };
export const LUPA_CAMA = { x: CAMA.l / 2 + 0.03, z: -0.22, rotY: 0.35 };
export const LupaNaCama: React.FC<{ lente?: V3; normal?: V3; morphs?: Morphs; pose?: Pose; ik?: Ik; inclina?: number; chega?: number }> = ({ lente, normal = [0, 0, 1], morphs, pose, ik, inclina = 0, chega = 0 }) => {
  // `chega` (m): a Lupa se ajeita na cama para perto do Pipo (o quadril entra na cama; as pernas continuam para fora)
  const X = LUPA_CAMA.x - chega;
  const desce = COLCHAO + 0.05 - 0.88;
  return (
    <group position={[X, desce, LUPA_CAMA.z]}>
      <Cast3D id="lupa_v3" scale={1} rotY={LUPA_CAMA.rotY} hide={["mag_shine"]} morphs={morphs}
        pose={{ "thigh.L": [-90, 0, 6], "thigh.R": [-90, 0, -6], "shin.L": [88, 0, 0], "shin.R": [88, 0, 0], spine: [inclina, 0, 0], ...pose }} ik={ik}
        onPosed={(root) => {
          const c = lente ? new THREE.Vector3(...lente) : new THREE.Vector3(-0.3, 0.45 + 0.3, 0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), LUPA_CAMA.rotY).add(new THREE.Vector3(X, desce, LUPA_CAMA.z));
          const n = lente ? new THREE.Vector3(...normal) : new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), LUPA_CAMA.rotY);
          // a pegada (torção e rolo) é a MESMA no episódio todo; para o vidro ficar de frente para a câmera, só o cotovelo muda:
          // testamos alguns polos (posições de cotovelo que um braço humano faz) e ficamos com o que deixa o vidro mais de frente.
          if (!lente) { segurarLupa(root, c, n, [-0.45, 0.95, -0.35], [0, 0, 0], PEGADA); return; }
          let melhor: [number, number, number] = [-0.45, 0.95, -0.35], nota = -2;
          const ossos = ["upperarm.R", "forearm.R", "hand.R"].map((b) => root.getObjectByName(b) ?? root.getObjectByName(b.replace(".", ""))!);
          const q0 = ossos.map((o) => o.quaternion.clone());
          const volta = () => { ossos.forEach((o, k) => o.quaternion.copy(q0[k])); root.updateWorldMatrix(true, true); };
          for (const x of [-0.6, -0.3, 0.1]) for (const y of [0.6, 0.95, 1.3]) for (const z of [-0.4, 0, 0.3]) {
            volta();
            const r = segurarLupa(root, c, n, [x, y, z], [0, 0, 0], PEGADA);
            const d = Math.abs(r.n.dot(n.clone().normalize())) - (r.c.distanceTo(c) > 0.02 ? 1 : 0);
            if (d > nota) { nota = d; melhor = [x, y, z]; }
          }
          volta();
          segurarLupa(root, c, n, melhor, [0, 0, 0], PEGADA);
        }} />
    </group>
  );
};

/** Zeca de pé no batente da porta (lado −x), de frente para a cama. */
export const ZECA_PORTA = { x: -1.0, z: 0.35, rotY: Math.PI / 2 - 0.35 };
export const ZecaPorta: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Ik }> = ({ morphs, pose, ik }) => (
  <group position={[ZECA_PORTA.x, 0, ZECA_PORTA.z]}>
    <Cast3D id="zeca_v3" scale={1} rotY={ZECA_PORTA.rotY} hide={SEM_SKATE} morphs={morphs} pose={pose} ik={ik} />
  </group>
);
void MENTA;
