// Ep. 06 (Apendicite), CENA 3 = "dor" (plano 04c, "C1 · A dor", cena 3; decupagem beat "dor").
// Pipo deitado na maca do consultório (cenario_sala_v1, encosto regulado para ele por `NaMaca`), mão DIREITA sobre o umbigo
// (a cena 4, barriga de vidro, começa com a mão no mesmo lugar), cara de dor leve, voz fraquinha.
// PP em plongée leve, câmera ESTÁTICA, vinda do pé da maca: olhar de cima reforça que ele é pequeno. Lente ~35 mm.
// Só o Pipo no quadro (sem Lupa/Zeca: não cabia sem tirar o centro dele). Sem rótulo. `tick` no quadro 3.
//   npx remotion still src/index.ts Apendicite-Cena3 out/ep06/cena3-f0.png --frame=0
// TODO(voz): a fala do Pipo ainda não foi gerada. A legenda e a boca usam uma temporização estimada (1,9 s).
//   Quando houver public/voice/apendicite/pt-v4/dor.mp3 + .words.json, trocar FALA_ESTIMADA pelo JSON e ligar o <Audio>.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { camRosto, Cenario3D, encostoPara, NaMaca } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs, type WordTiming } from "../../brand/expressions";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";

const FPS = 30;
export const APENDICITE_CENA3_FRAMES = 57;
type V3 = [number, number, number];

const TEXTO = "Dói bem aqui.";
/** Temporização estimada (sem voz ainda): mesma regra das cenas 1 e 2, fala lenta e baixinha. */
const FALA_ESTIMADA: { text: string; words: WordTiming[] } = (() => {
  const ws = TEXTO.split(" ");
  const ini = 0.2;
  const fim = 1.55;
  const peso = ws.map((w) => w.replace(/[^\p{L}]/gu, "").length + 1.5 + (/[,.]$/.test(w) ? 3 : 0));
  const tot = peso.reduce((a, b) => a + b, 0);
  let t = ini;
  return {
    text: TEXTO,
    words: ws.map((w, i) => {
      const d = ((fim - ini) * peso[i]) / tot;
      const pausa = /[,.]$/.test(w) ? 0.22 : 0.04;
      const out = { t, d: d - pausa, text: w.replace(/[,.?]/g, "") };
      t += d;
      return out;
    }),
  };
})();

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/** Umbigo do pipo_v3 no espaço do modelo (em pé): logo acima do cós do macacão (y 0,50), frente da barriga em z ≈ 0,085. */
export const UMBIGO_PIPO: V3 = [0, 0.545, 0.085];
/** Alvo do PULSO direito (espaço do modelo): com o punho dobrado, a palma cobre o umbigo e os dedos encostam no bolso do macacão. */
const PULSO_R: V3 = [-0.045, 0.55, 0.095];
const COTOVELO_R: V3 = [-0.4, 0.6, -0.05]; // cotovelo para fora, apoiado no colchão ao lado do corpo
/** Punho dobrado para a barriga: o antebraço sobe do colchão e a mão deita sobre o macacão (conferido de lado). */
const PUNHO_R: V3 = [35, 0, 0];

export const ApendiciteCena3: React.FC<{ debugCam?: { position: V3; target: V3; fov: number }; marca?: boolean; maoRot?: V3; pulso?: V3; cotovelo?: V3 }> = ({ debugCam, marca, maoRot = PUNHO_R, pulso = PULSO_R, cotovelo = COTOVELO_R }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const g = encostoPara("pipo_v3");

  // respiração curta e leve (dor) — só no tronco, a mão acompanha porque o alvo está no espaço do modelo
  const resp = Math.sin((f / FPS) * 0.55 * 2 * Math.PI);
  const pose: Pose = {
    spine: [g + 0.8 * resp, 0, 0],
    head: [-g * 0.5 + 32, 0, -5], // queixo um pouco para baixo (olha a barriga) e cabeça inclinada para o lado dele
    "hand.R": maoRot,
  };

  // dor leve: ponta de dentro da sobrancelha levantada, olhos um pouco baixos e meio fechados, boca pequena
  const BOCA = visemesFromWords(FALA_ESTIMADA.words, FPS);
  const base: Morphs = { browSad: 1, small: 0.6, frown: 0.55, squint: 0.38, lookDown: 0.65, blink: autoBlink(f, FPS, 59) };
  const rosto = falando(base, f, BOCA, 0.45); // voz fraquinha: boca abre pouco

  const cab = camRosto("pipo_v3").target; // centro da cabeça (mundo)
  const CAM_ALVO: V3 = [cab[0], cab[1], cab[2] + 0.47];
  const CAM_POS: V3 = [CAM_ALVO[0] + 0.32, CAM_ALVO[1] + 1.7, CAM_ALVO[2] + 1.48];

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        {debugCam ? <Cam {...debugCam} /> : <Cam position={CAM_POS} target={CAM_ALVO} fov={36} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
        <ambientLight intensity={0.32} />
        <directionalLight position={[2.5, 6, 4]} intensity={1.4} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={30} shadow-bias={-0.0004} />
        {/* luz quente e suave por cima do rosto (ternura), vinda do lado da câmera */}
        <pointLight position={[cab[0] + 0.5, cab[1] + 1.2, cab[2] + 0.9]} intensity={1.6} distance={4} color="#ffe9c4" />
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={g} />
        <group scale={CAST_SCALE}>
          <NaMaca
            id="pipo_v3"
            encostoGraus={g}
            morphs={rosto}
            pose={pose}
            ik={{ "hand.R": { target: pulso, pole: cotovelo } }}
          >
            {marca ? (
              <mesh position={UMBIGO_PIPO}><sphereGeometry args={[0.012, 12, 8]} /><meshBasicMaterial color="#ff00ff" depthTest={false} /></mesh>
            ) : null}
          </NaMaca>
        </group>
      </ThreeCanvas>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.35) 0%, rgba(3,40,44,0) 14%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" />
      <Legenda texto={FALA_ESTIMADA.text} palavras={FALA_ESTIMADA.words} />
      <Sequence from={3} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
