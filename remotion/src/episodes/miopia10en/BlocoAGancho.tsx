// Ep. 10 (miopia a laser), BLOCO A · cena 1 = "gancho" (plano 04c, C1 cena 1). Fala do Nico: "Lupa, dá pra largar a lente de
// contato com laser?" QUADRO 0 = CAPA: a visão do Nico sem a lente (rua, ponto de ônibus lá na frente, tudo borrado) com a pergunta
// no alto desde o quadro 0. Aos ~1,3 s a câmera SAI pelo olho: a visão encolhe num círculo preso ao olho direito do Nico enquanto a
// câmera recua (dolly out) até o PP do rosto dele, apertando os olhos. Na palavra "lente" pipoca o adesivo 2D da lente de contato.
// Sem óculos (o Nico usava lentes de contato). Movimento só humano: cabeça e rosto; o resto é câmera.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { AdesivoLenteDedo } from "./Adesivos10";
import { CamA, FALAS, FPS, framesDe, lerp, mix3, qPal, SombraBase, SombraTopo, TituloA } from "./BlocoAComum";
import { naTela, type Cam, type V3 } from "./comum";
import { VisaoPlaca } from "./VisaoPlaca";

const fala = FALAS.gancho;
export const GANCHO_FRAMES = framesDe(fala); // 110

/** Olho direito do Nico (mundo; Nico na origem, de frente para +z, escala do canal), medido no GLB. */
const OLHO: V3 = [-0.09, 2.449, 0.17];
/** A câmera sai do olho: começa colada nele e recua até o PP do rosto. */
const CAM_PERTO: Cam = { position: [OLHO[0], OLHO[1], OLHO[2] + 0.09], target: [OLHO[0], OLHO[1], OLHO[2] - 1], fov: 30 };
const CAM_PP: Cam = { position: [0.05, 2.32, 2.8], target: [0.0, 2.26, 0.0], fov: 30 };
/** Visão de fundo atrás do Nico: a calçada do outro lado, bem desfocada. */
const CAM_FUNDO: Cam = { position: [3.4, 1.7, -3.0], target: [-6, 2.6, -12], fov: 40 };

export const T1 = {
  sai: [38, 84] as [number, number], // a câmera sai do olho (≈1,3 s a 2,8 s)
  lente: qPal(fala, 5), // "lente"
};

export const BlocoAGancho: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // --- câmera 3D (rosto): recua do olho até o PP; curva lenta no começo (parece sair de dentro)
  const s = lerp(f, T1.sai[0], T1.sai[1], 0, 1, Easing.inOut(Easing.cubic));
  const sPos = Math.pow(s, 1.6);
  const cam: Cam = { position: mix3(CAM_PERTO.position, CAM_PP.position, sPos), target: mix3(CAM_PERTO.target, CAM_PP.target, Math.pow(s, 2.4)), fov: 30 };
  // depois de assentar, um respiro de câmera (dolly out de 2%)
  const resto = lerp(f, T1.sai[1], GANCHO_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  if (resto > 0) cam.position = mix3(CAM_PP.position, [CAM_PP.position[0], CAM_PP.position[1], CAM_PP.position[2] + 0.06], resto);

  // --- círculo da visão: cobre a tela; encolhe até o tamanho do olho e some
  const [ox, oy] = naTela(OLHO, cam, width, height);
  const raio = lerp(f, T1.sai[0], T1.sai[1] - 6, 1500, 26, Easing.inOut(Easing.cubic));
  const visaoO = lerp(f, T1.sai[1] - 12, T1.sai[1], 1, 0);

  // --- Nico: aperta os olhos tentando ler a placa; fala; ergue as sobrancelhas na pergunta
  const BOCA = visemesFromWords(fala.words, FPS);
  const pergunta = lerp(f, qPal(fala, 7), qPal(fala, 9) + 6, 0, 1);
  const base: Morphs = { squint: 0.75 - 0.25 * pergunta, browDown: 0.45 * (1 - pergunta), browUp: 0.55 * pergunta, smile: 0.1 + 0.15 * pergunta, blink: f > T1.sai[1] ? autoBlink(f, FPS, 13) : 0 };
  const nico = falando(base, f, BOCA);
  const resp = Math.sin((f / FPS) * 0.45 * 2 * Math.PI);
  const nicoPose: Pose = { spine: [0.6 * resp, 0, 0], head: [-2 + 3 * pergunta, -4 + 6 * pergunta, 3 * pergunta] };

  const tit = 1; // a pergunta fica no alto desde o quadro 0
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {/* fundo: rua atrás do Nico, desfocada (profundidade de campo do PP) */}
      <VisaoPlaca desfoque={16} cam={CAM_FUNDO} />
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }}>
          <CamA position={cam.position} target={cam.target} fov={cam.fov} near={0.01} far={40} />
          <hemisphereLight args={["#eaf6ff", "#9a8f7a", 1.0]} />
          <ambientLight intensity={0.3} />
          <directionalLight position={[-3, 6, 5]} intensity={1.6} color="#fff3df" />
          <directionalLight position={[4, 2, -4]} intensity={0.7} color="#d9f4ff" />
          <group scale={CAST_SCALE}>
            <Cast3D id="nico_v4" scale={1} rotY={0} morphs={nico} pose={nicoPose} />
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      {/* a visão do Nico (POV borrado) presa ao olho dele, encolhendo: a câmera sai pelo olho */}
      {visaoO > 0.001 ? (
        <AbsoluteFill style={{ opacity: visaoO, clipPath: raio > 1400 ? undefined : `circle(${raio}px at ${ox}px ${oy}px)` }}>
          <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * lerp(f, 0, T1.sai[0], 0, 1)})` }}>
            <VisaoPlaca desfoque={20} aperta={0.55} />
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}
      {raio < 1400 && visaoO > 0.001 ? (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: visaoO }}>
          <circle cx={ox} cy={oy} r={raio} fill="none" stroke="rgba(6,30,34,.55)" strokeWidth={Math.max(4, raio * 0.06)} />
        </svg>
      ) : null}
      <SombraTopo o={tit} ate={26} />
      <SombraBase />
      <TituloA o={tit} linhas={[["ditch the lenses", 92, false], ["with a laser?", 112, true]]} />
      <AdesivoLenteDedo t={f - T1.lente} x={790} y={860} w={230} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/gancho.mp3")} />
      <Sequence from={T1.sai[0]} layout="none"><Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.32} /></Sequence>
      <Sequence from={T1.lente} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
