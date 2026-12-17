// Ep. 08 (pedra no rim), BLOCO C: o CONSULTÓRIO (cenario_sala_v1, o mesmo do Ep. 06/10) com o elenco do bloco.
// Baseado em miopia10/BlocoCSala.tsx (mesmas posições do Nico sentado, Lupa e Zeca), com duas coisas a mais:
//  - `stencil` no ThreeCanvas (a TampaCostas recorta o interior por stencil);
//  - o Nico DE BRUÇOS na maca com o encosto deitado (encosto 0°): cabeça para a cabeceira (−z), rosto apoiado nos braços.
// Câmera-base olha de +x para −x: na tela, +z fica à ESQUERDA e −z à DIREITA.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";
import { CamC, LUPA_ESC, LUPA_POS, LUPA_ROT, LuzesSala, NICO_ESCALA, NICO_POS, NICO_ROT, SENTADO, SKATE, ZECA_POS, ZECA_ROT } from "../miopia10/BlocoCSala";
import type { V3 } from "./BlocoCComum";

export { CamC, NICO_ESCALA, NICO_POS, NICO_ROT, LUPA_POS, ZECA_POS, SENTADO };
export type CamS = { position: V3; target: V3; fov: number; roll?: number };

/* ───────────── Nico de bruços ─────────────
 * Model (Cast3D, escala 1) → sala: primeiro Rx(+90°) (cabeça para +z, frente para baixo), depois Ry(180°) (cabeça para −z).
 * Resultado: (x, y, z)_modelo → (−x, −z, −y) × BRUCOS_ESC + BRUCOS_POS. O lado DIREITO do Nico (x do modelo < 0) fica em +x da sala. */
/** Pés do Nico (origem do modelo) na sala, em metros. Ajustado no teste de pernas (out/testes/ep08/blocoC). */
/** Escala do Nico de bruços: 1,1 (sentado é 1,25). Com 1,25 ele mede 2,26 m da sala e a maca reta tem 1,95 m: os pés ficavam
 * no ar. Em 1,1 (1,99 m) a cabeça fica no fim do encosto deitado e só a ponta dos pés passa da beirada, como numa maca real. */
export const BRUCOS_ESC = 1.1;
export const BRUCOS_POS: V3 = [0.5, 0.945, 1.0];
/** Pose de bruços: rosto de lado sobre os antebraços cruzados, pés para fora da beirada, com a ponta para baixo. */
export const BRUCOS_POSE: Pose = {
  head: [0, -55, 0],
  neck: [0, -15, 0],
  "foot.L": [0, 0, 0],
  "foot.R": [0, 0, 0],
  "thigh.L": [-3, 0, -2],
  "thigh.R": [-3, 0, 2],
};
/** Mãos sob o queixo (espaço do modelo, escala 1): cotovelos abertos para os lados e apoiados no colchão. */
export const BRUCOS_IK: Record<string, { target: V3; pole?: V3 }> = {
  "hand.L": { target: [0.09, 1.43, 0.085], pole: [0.7, 1.45, 0.1] },
  "hand.R": { target: [-0.11, 1.41, 0.085], pole: [-0.7, 1.45, 0.1] },
};

const _mBrucos = (() => {
  const m = new THREE.Matrix4().makeTranslation(...BRUCOS_POS);
  m.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
  m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
  m.multiply(new THREE.Matrix4().makeScale(BRUCOS_ESC, BRUCOS_ESC, BRUCOS_ESC));
  return m;
})();
/** Ponto do modelo do Nico (escala 1; x = esquerda dele, y = cima, z = frente) → sala (metros, sem CAST_SCALE). */
export const brucosSala = (p: V3): V3 => new THREE.Vector3(...p).applyMatrix4(_mBrucos).toArray() as V3;
/** Idem, já no mundo (× CAST_SCALE). */
export const brucosMundo = (p: V3): V3 => brucosSala(p).map((v) => v * CAST_SCALE) as V3;

/** Rim direito do Nico (modelo, escala 1): medido no Nico de pé (Tampa: [0,16; 1,58; 0,2] no mundo com escala 1,5 e rotY π),
 * um pouco para fora da pele das costas. */
export const RIM_D_MODELO: V3 = [-0.107, 1.05, -0.15];

export type Pessoa = { morphs?: Morphs; pose?: Pose; ik?: Record<string, { target: V3; pole?: V3 }>; onPosed?: (r: THREE.Object3D) => void; pos?: V3; rotY?: number; hide?: string[]; brucos?: boolean };

/** A sala com quem estiver em cena. `nico`/`lupa`/`zeca` = undefined → fora. `encosto` em graus (0 = maca reta). */
export const Consultorio: React.FC<{ cam: CamS; nico?: Pessoa; lupa?: Pessoa; zeca?: Pessoa; esconde?: string[]; extra?: React.ReactNode; extraMundo?: React.ReactNode; teto?: boolean; encosto?: number }> = ({ cam, nico, lupa, zeca, esconde = [], extra, extraMundo, teto = false, encosto }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: true }}>
        <color attach="background" args={["#0b4a50"]} />
        <CamC position={cam.position} target={cam.target} fov={cam.fov} roll={cam.roll} />
        <LuzesSala />
        <Cenario3D id="cenario_sala_v1" hide={[...(teto ? [] : ["Ceiling", "CeilPanel"]), ...esconde]} encosto={encosto} />
        <group scale={CAST_SCALE}>
          {nico ? (
            nico.brucos ? (
              <group position={nico.pos ?? BRUCOS_POS} rotation={[0, Math.PI, 0]}>
                <group rotation={[Math.PI / 2, 0, 0]}>
                  <Cast3D id="nico_v4" scale={BRUCOS_ESC} rotY={0} morphs={nico.morphs} pose={{ ...BRUCOS_POSE, ...nico.pose }} ik={nico.ik ?? BRUCOS_IK} onPosed={nico.onPosed} hide={nico.hide} />
                </group>
              </group>
            ) : (
              <group position={nico.pos ?? NICO_POS}>
                <Cast3D id="nico_v4" scale={NICO_ESCALA} rotY={nico.rotY ?? NICO_ROT} morphs={nico.morphs} pose={{ ...SENTADO, ...nico.pose }} ik={nico.ik} onPosed={nico.onPosed} hide={nico.hide} />
              </group>
            )
          ) : null}
          {lupa ? (
            <group position={lupa.pos ?? LUPA_POS}>
              <Cast3D id="lupa_v3" scale={LUPA_ESC} rotY={lupa.rotY ?? LUPA_ROT} morphs={lupa.morphs} pose={lupa.pose} ik={lupa.ik} onPosed={lupa.onPosed} hide={lupa.hide ?? ["mag"]} />
            </group>
          ) : null}
          {zeca ? (
            <group position={zeca.pos ?? ZECA_POS}>
              <Cast3D id="zeca_v3" scale={1} rotY={zeca.rotY ?? ZECA_ROT} morphs={zeca.morphs} pose={zeca.pose} ik={zeca.ik} onPosed={zeca.onPosed} hide={[...SKATE, ...(zeca.hide ?? [])]} />
            </group>
          ) : null}
          {extra}
        </group>
        {extraMundo}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Sonda (só conferência): Nico de bruços com câmera por props. */
export const SondaBrucos: React.FC<{ cam?: CamS; pos?: V3; pose?: Pose }> = ({ cam = { position: [4.2, 2.4, 1.6], target: [0.75, 1.25, -0.4], fov: 40 }, pos, pose }) => (
  <Consultorio cam={cam} encosto={0} esconde={["RailR", "RailBracketR", "RailKnobR"]} nico={{ brucos: true, pos, pose, morphs: { smile: 0.2 } }} />
);
