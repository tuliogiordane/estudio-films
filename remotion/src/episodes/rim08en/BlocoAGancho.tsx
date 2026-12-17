// Ep. 08 (pedra no rim), BLOCO A · cena 1 = "gancho" (plano 04c, C1 cena 1). Fala do Nico: "Ai! Como uma pedrinha tão pequena
// pode doer tanto?" QUADRO 0 = CAPA: sala da casa da Lupa, Nico curvado na ponta do sofá com a mão direita no FLANCO (lateral das
// costas, não na barriga), careta de dor; Zeca ao fundo, atrás do sofá, com o balde de pipoca (adesivo 2D) parado no ar.
// PM, holandês de 8°, push-in de 3% (~35 mm). Chamada "POR QUE DÓI TANTO?" inteira desde o quadro 0. Corte seco.
// Movimento só humano: o Nico respira, dobra um pouco mais no "Ai!" (coluna) e fala; o Zeca só no rosto. O resto é câmera.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { AdesivoPipoca } from "./BlocoAAdesivos";
import { Chamada, FALAS, FPS, framesDe, lerp, mix3, NICO_ESC, NICO_POS, qPal, SENTADO, SKATE, SombraBase, SombraTopo, ZECA_ESC, ZECA_POS, SalaBlocoA } from "./BlocoAComum";
import { logOssos } from "./BlocoASonda";
import { CamProps, LuzesCasa, naTela, type Cam, type V3 } from "./comum";

const fala = FALAS.gancho;
export const GANCHO_FRAMES = framesDe(fala); // 134

/** Câmera de frente (PM), holandês 8°; push-in de 3% ao longo da cena. */
export const CAM_GANCHO: Cam = { position: [0.85, 1.5, -4.3], target: [0.98, 1.33, 0], fov: 36, roll: 8 };
/** Mão direita do Nico no flanco direito (eixos do modelo: x = esquerda dele, z = frente). */
export const MAO_FLANCO = { target: [-0.215, 1.1, -0.1] as V3, pole: [-0.5, 1.25, -0.45] as V3 };
/** Mãos do Zeca segurando o balde na frente do peito (eixos do modelo). */
export const ZECA_MAOS = {
  "hand.R": { target: [-0.1, 1.2, 0.22] as V3, pole: [-0.4, 0.8, -0.2] as V3 },
  "hand.L": { target: [0.1, 1.2, 0.22] as V3, pole: [0.4, 0.8, -0.2] as V3 },
};
/** Ponto do balde (mundo) para o adesivo. */
const BALDE: V3 = [ZECA_POS[0], 1.5, ZECA_POS[2] - 0.3];

export const poseNicoDor = (f: number, curva = 1): Pose => {
  const resp = Math.sin((f / FPS) * 0.55 * 2 * Math.PI);
  // no "Ai!" ele se dobra um pouco mais e volta devagar
  const ai = lerp(f, 2, 10, 0, 1, Easing.out(Easing.cubic)) * (1 - lerp(f, 18, 60, 0, 0.6));
  return { ...SENTADO, spine: [16 + 5 * ai * curva + 0.8 * resp, 0, -4], neck: [-4, 0, 0], head: [-8 - 4 * ai * curva, 6, 4] };
};

export const BlocoAGancho: React.FC<{ log?: boolean; cam?: Cam }> = ({ log, cam: camIn }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // --- câmera: push-in de 3% (só a distância encurta) e o holandês fica
  const k = lerp(f, 0, GANCHO_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const c0 = camIn ?? CAM_GANCHO;
  const cam: Cam = { ...c0, position: mix3(c0.position, c0.target, 0.03 * k) };

  // --- Nico: careta de dor, fala; a dor cede um pouco na pergunta ("pode doer tanto?")
  const BOCA = visemesFromWords(fala.words, FPS);
  const pergunta = lerp(f, qPal(fala, 7), qPal(fala, 9) + 6, 0, 1);
  const base: Morphs = { browSad: 0.95 - 0.25 * pergunta, squint: 0.65 - 0.3 * pergunta, browUp: 0.25 * pergunta, frown: 0.8 - 0.3 * pergunta, small: 0.3, blink: f > 20 ? autoBlink(f, FPS, 7) : 0 };
  const nico = falando(base, f, BOCA);

  // --- Zeca: surpreso, olhando o Nico
  const zeca: Morphs = { browUp: 0.8, wide: 0.6, openSmall: 0.35, lookRight: 0.35, blink: autoBlink(f + 9, FPS, 5) };
  const [bx, by] = naTela(BALDE, cam, width, height);

  return (
    <AbsoluteFill style={{ background: "#3a2a20" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...cam} near={0.05} far={60} />
        <LuzesCasa />
        <SalaBlocoA mesa={false} />
        <Cast3D id="nico_v4" scale={NICO_ESC} position={NICO_POS} rotY={Math.PI} morphs={nico} pose={poseNicoDor(f)} ik={{ "hand.R": MAO_FLANCO }} onPosed={log ? logOssos("nico", /hand|forearm|head/) : undefined} />
        <Cast3D id="zeca_v3" scale={ZECA_ESC} position={ZECA_POS} rotY={Math.PI - 0.25} morphs={zeca} pose={{ head: [4, -8, 0] }} ik={ZECA_MAOS} hide={SKATE} onPosed={log ? logOssos("zeca", /hand|head|spine/) : undefined} />
      </ThreeCanvas>
      <AdesivoPipoca t={f + 30} x={bx - 85} y={by - 125} w={170} congela={1} />
      <SombraTopo o={1} ate={22} />
      <SombraBase />
      <Chamada o={1} linhas={[["why does it", 104, false], ["hurt so much?", 104, true]]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/en-v4/gancho.mp3")} />
      <Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.25} />
    </AbsoluteFill>
  );
};
