// Ep. 10 (miopia a laser), BLOCO A · cena 2 = "acolhe" (plano 04c, C1 cena 2). Fala da Lupa: "Em muitos casos, dá. E nada é
// trocado dentro do olho." Consultório do Ep. 06 (cenario_sala_v1). PM two-shot DE PERFIL, nível do olhar: Lupa à esquerda (de
// frente para a direita) e Nico à direita (de frente para a esquerda, olho de perfil, como o olho-cinema: luz vem da esquerda).
// A Lupa levanta a lupa e a segura do lado do rosto do Nico, na frente do olho (sem encostar); no fim, dolly in até o olho atrás do
// vidro e "match cut": o aro da lupa em volta do olho vira o contorno do olho-cinema (cena 3).
// Movimento só humano: a Lupa levanta o braço do ombro e do cotovelo (pegada travada, como no Ep. 05/06); o Nico respira e pisca.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { CamA, FALAS, FPS, framesDe, lerp, mix3, qPal, SombraBase } from "./BlocoAComum";
import type { V3 } from "./comum";

const fala = FALAS.acolhe;
export const ACOLHE_FRAMES = framesDe(fala); // 137

/** Posições (metros do modelo; o grupo aplica CAST_SCALE). */
export type AjAcolhe = {
  lupaPos: V3; lupaRot: number; nicoPos: V3; nicoRot: number;
  vidro0: V3; vidro1: V3; polo: V3; torcao: number; rolo: number;
  cam: { position: V3; target: V3; fov: number }; camFim: { position: V3; target: V3; fov: number };
};
export const AJ_ACOLHE: AjAcolhe = {
  lupaPos: [-1.38, 0, 1.0],
  lupaRot: 1.2,
  nicoPos: [-0.87, 0, 1.0],
  nicoRot: -Math.PI / 2,
  vidro0: [-1.17, 1.3, 1.36],
  vidro1: [-1.05, 1.665, 1.32],
  polo: [0.3, 0.6, 0.6],
  torcao: 0,
  rolo: 2.3,
  cam: { position: [-1.62, 2.3, 6.6], target: [-1.62, 2.0, 1.5], fov: 26 },
  camFim: { position: [-1.484, 2.46, 3.0], target: [-1.484, 2.449, 1.59], fov: 26 },
};

const logOlhos = (root: THREE.Object3D) => {
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (/^(eye|pupil)/.test(o.name)) {
      const b = new THREE.Box3().setFromObject(o);
      const c = b.getCenter(new THREE.Vector3());
      console.log(`[olho] ${o.name} ${c.toArray().map((v) => v.toFixed(3))} tam ${b.getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(3))}`);
    }
  });
};

export const BlocoAAcolhe: React.FC<{ aj?: Partial<AjAcolhe>; debugCam?: { position: V3; target: V3; fov: number }; log?: boolean }> = ({ aj: ajIn, debugCam, log }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ_ACOLHE, ...ajIn };

  // --- Lupa: fala calma, sorrindo, olhando o olho do Nico; levanta a lupa até a frente do olho dele
  const BOCA = visemesFromWords(fala.words, FPS);
  const lupaBase: Morphs = { smile: 0.55, browUp: 0.2, lookLeft: 0.6, blink: autoBlink(f, FPS, 19) };
  const lupa = falando(lupaBase, f, BOCA);
  const sobe = lerp(f, 6, 40, 0, 1, Easing.inOut(Easing.cubic));
  const resp = Math.sin((f / FPS) * 0.5 * 2 * Math.PI);
  const lupaPose: Pose = { spine: [4 + 0.5 * resp, 0, 0], neck: [0, 0, 0], head: [6, 0, 0] };
  const vidro = mix3(aj.vidro0, aj.vidro1, sobe);
  const posarLupa = (root: THREE.Object3D) => {
    const r = segurarLupa(root, new THREE.Vector3(...vidro).multiplyScalar(CAST_SCALE), new THREE.Vector3(0, 0, 1), aj.polo, [0, 0, 0], { torcao: aj.torcao, rolo: aj.rolo });
    if (log) console.log(`[lupa] vidro ${r.c.toArray().map((v) => v.toFixed(3))} normal ${r.n.toArray().map((v) => v.toFixed(2))}`);
  };

  // --- Nico: ouvindo, curioso, um sorriso que cresce no "dá"; não pisca durante o dolly final (o olho é o assunto)
  const da = lerp(f, qPal(fala, 3), qPal(fala, 3) + 10, 0, 1);
  const nico: Morphs = { smile: 0.15 + 0.35 * da, browUp: 0.25 + 0.2 * da, blink: f < 100 ? autoBlink(f, FPS, 11) : 0 };
  const nicoPose: Pose = { spine: [0.6 * resp, 0, 0], head: [-3, 0, 0] };

  // --- câmera: estática; dolly in até o olho do Nico a partir do "dentro do olho"
  const F_DOLLY = qPal(fala, 8) - 4;
  const d = lerp(f, F_DOLLY, ACOLHE_FRAMES, 0, 1, Easing.in(Easing.cubic));
  const cam = debugCam ?? { position: mix3(aj.cam.position, aj.camFim.position, d), target: mix3(aj.cam.target, aj.camFim.target, d), fov: aj.cam.fov + (aj.camFim.fov - aj.cam.fov) * d };

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CamA {...cam} />
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
        <ambientLight intensity={0.32} />
        <directionalLight position={[-2.0, 6, 5]} intensity={1.4} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={30} shadow-bias={-0.0004} />
        <pointLight position={[0.4, 2.6, 3.0]} intensity={0.9} distance={7} color="#fffdf2" />
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} />
        <group scale={CAST_SCALE}>
          <group position={aj.lupaPos}>
            <Cast3D id="lupa_v3" scale={1} rotY={aj.lupaRot} hide={["mag_shine"]} morphs={lupa} pose={lupaPose} onPosed={posarLupa} />
          </group>
          <group position={aj.nicoPos}>
            <Cast3D id="nico_v4" scale={1} rotY={aj.nicoRot} morphs={nico} pose={nicoPose} onPosed={log ? logOlhos : undefined} />
          </group>
        </group>
      </ThreeCanvas>
      <SombraBase />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/acolhe.mp3")} />
      <Sequence from={8} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} /></Sequence>
      <Sequence from={40} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
