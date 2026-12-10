// Ep. 10 (miopia a laser), BLOCO C: o CONSULTÓRIO da Lupa (mesmo cenário do Ep. 06: `cenario_sala_v1`) com o elenco do bloco.
// Layout (metros da sala; o grupo do elenco aplica CAST_SCALE, como no Ep. 06):
//  - Nico (paciente, adulto) SENTADO na beirada da maca, do lado da janela/monitor, virado para +x; quadril na beirada, pernas penduradas.
//  - Lupa de pé à esquerda dele (lado do pé da maca, +z), meio virada para ele.
//  - Zeca (filho da Lupa) entra pela direita do quadro (lado da cabeceira, −z) na cena 14.
// Câmera-base olha de +x para −x: na tela, +z fica à ESQUERDA e −z à DIREITA (Lupa à esquerda, Nico à direita).
// Escalas: Lupa 1,3 e Zeca 1 (relação do Ep. 06); Nico 1,25 (adulto, da altura da Lupa). O Nico não usa óculos (lentes de contato).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";

export type V3 = [number, number, number];
export type CamC = { position: V3; target: V3; fov: number };

export const NICO_ESCALA = 1.25;
export const LUPA_ESC = 1.3; // = LUPA_ESCALA do Ep. 06
export const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"];

/** Maca (sala): colchão de z −0,44 a +0,78, topo 0,805, centro x 0,504. */
export const MACA = { x: 0.504, topo: 0.805 };
/** Nico sentado: origem do modelo (pés) tal que o quadril assenta na beirada da maca. */
export const NICO_POS: V3 = [0.86, MACA.topo + 0.1 - 0.92 * NICO_ESCALA, 0.05];
export const NICO_ROT = Math.PI / 2;
export const LUPA_POS: V3 = [1.42, 0, 1.04];
export const LUPA_ROT = 2.55; // 3/4: meio para o Nico, meio para a câmera
export const ZECA_POS: V3 = [1.62, 0, 2.05];
export const ZECA_ROT = 2.3; // 3/4: para a Lupa e para a câmera

export const SENTADO: Pose = {
  "thigh.L": [-88, 0, 3], "thigh.R": [-88, 0, -3],
  "shin.L": [80, 0, 0], "shin.R": [84, 0, 0],
  "foot.L": [-8, 0, 0], "foot.R": [-8, 0, 0],
};

export const CamC: React.FC<CamC & { roll?: number }> = ({ position, target, fov, roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aplica = () => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.up.set(0, 1, 0);
    camera.lookAt(...target);
    if (roll) camera.rotateZ((roll * Math.PI) / 180);
    camera.updateProjectionMatrix();
  };
  aplica();
  useLayoutEffect(aplica);
  return null;
};

/** Mundo → tela (px) para um ponto do mundo, com a câmera dada (adesivos presos a pessoas). */
export const telaDe = (p: V3, cam: CamC, w = 1080, h = 1920): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.05, 80);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};
/** Sala (metros) → mundo. */
export const mundo = (p: V3): V3 => [p[0] * CAST_SCALE, p[1] * CAST_SCALE, p[2] * CAST_SCALE];

export const LuzesSala: React.FC<{ quente?: V3 }> = ({ quente }) => (
  <>
    <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
    <ambientLight intensity={0.32} />
    <directionalLight position={[4.5, 6, 3.5]} intensity={1.4} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={30} shadow-bias={-0.0004} />
    <directionalLight position={[-3, 3, 4]} intensity={0.3} color="#5fe3b5" />
    {quente ? <pointLight position={quente} intensity={1.3} distance={4.5} color="#ffe9c4" /> : null}
  </>
);

export type Pessoa = { morphs?: Morphs; pose?: Pose; ik?: Record<string, { target: V3; pole?: V3 }>; onPosed?: (r: THREE.Object3D) => void; pos?: V3; rotY?: number; hide?: string[] };

/** A sala com quem estiver em cena. `nico`/`lupa`/`zeca` = undefined → fora. */
export const Sala: React.FC<{ cam: CamC & { roll?: number }; nico?: Pessoa; lupa?: Pessoa; zeca?: Pessoa; quente?: V3; esconde?: string[]; extra?: React.ReactNode; teto?: boolean }> = ({ cam, nico, lupa, zeca, quente, esconde = [], extra, teto = false }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CamC {...cam} />
        <LuzesSala quente={quente} />
        <Cenario3D id="cenario_sala_v1" hide={[...(teto ? [] : ["Ceiling", "CeilPanel"]), ...esconde]} />
        <group scale={CAST_SCALE}>
          {nico ? (
            <group position={nico.pos ?? NICO_POS}>
              <Cast3D id="nico_v4" scale={NICO_ESCALA} rotY={nico.rotY ?? NICO_ROT} morphs={nico.morphs} pose={{ ...SENTADO, ...nico.pose }} ik={nico.ik} onPosed={nico.onPosed} hide={nico.hide} />
            </group>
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
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Composição de sondagem (só conferência): a sala com todos, câmera por props. */
export const SondaSala: React.FC<{ cam?: CamC; semNico?: boolean; semLupa?: boolean; semZeca?: boolean; lupa?: Pessoa; zeca?: Pessoa }> = ({ cam = { position: [6.5, 3.2, 1.2], target: [1.2, 1.9, -0.2], fov: 40 }, semNico, semLupa, semZeca, lupa = {}, zeca = {} }) => (
  <Sala cam={cam} esconde={["RailR", "RailBracketR", "RailKnobR"]} nico={semNico ? undefined : {}} lupa={semLupa ? undefined : lupa} zeca={semZeca ? undefined : zeca} />
);
