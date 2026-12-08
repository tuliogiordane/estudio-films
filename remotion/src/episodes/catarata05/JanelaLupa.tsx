// Camada opcional: a Lupa falando num quadro pequeno por cima de um trecho em que só o procedimento aparece.
// Não altera a cena aprovada; a boca segue os tempos de palavra do mesmo áudio.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import falaCristalino from "../../../public/voice/catarata-guia/pt-eleven/cristalino.words.json";
import falaTurvo from "../../../public/voice/catarata-guia/pt-eleven/turvo.words.json";
import falaAnestesia from "../../../public/voice/catarata-guia/pt-eleven/anestesia.words.json";
import falaCalmante from "../../../public/voice/catarata-guia/pt-eleven/calmante.words.json";
import falaCapsulorrexe from "../../../public/voice/catarata-guia/pt-eleven/capsulorrexe.words.json";
import falaHidrodissecao from "../../../public/voice/catarata-guia/pt-eleven/hidrodissecao.words.json";
import falaLenteEntra from "../../../public/voice/catarata-guia/pt-eleven/lente-entra.words.json";
import falaLenteAbre from "../../../public/voice/catarata-guia/pt-eleven/lente-abre.words.json";
import falaSemPontos from "../../../public/voice/catarata-guia/pt-eleven/sem-pontos.words.json";
import falaFaco from "../../../public/voice/catarata-guia/pt-eleven/facoemulsificacao.words.json";
import falaIncisao from "../../../public/voice/catarata-guia/pt-eleven/incisao.words.json";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { autoBlink, EXPRESSIONS, visemesFromWords, type Morphs, type VisemeCue } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { Faco05 } from "./Faco";
import { Incisao05 } from "./Incisao";
import { falando } from "./Mergulho";
import type { Lingua } from "./text";

const FPS = 30;
const D = 216;

const Cam: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(-0.12, 2.24, 2.7);
    camera.fov = 15.5;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(0, 2.23, 0);
    camera.updateProjectionMatrix();
  });
  return null;
};

type JanelaProps = { cues: VisemeCue[]; de: number; ate: number; topo?: number };
export const JanelaLupa: React.FC<JanelaProps> = ({ cues, de, ate, topo = 1018 }) => {
  const f = useCurrentFrame();
  if (f < de || f >= ate) return null;
  const entra = tween(f, de, de + 10, 0, 1, Easing.out(Easing.back(1.5)));
  const sai = 1 - tween(f, ate - 8, ate - 1, 0, 1);
  const base: Morphs = { ...EXPRESSIONS.happy, smile: 0.5, browUp: 0.2, blink: autoBlink(f, FPS, 27) };
  const queixo = interpolate(f % 54, [0, 14, 30, 42, 54], [0, 3, -1, 2, 0]);
  const vira = interpolate(f % 90, [0, 30, 60, 90], [0, 4, -3, 0]);
  return (
    <div style={{ position: "absolute", left: 34, top: topo, width: D, height: D, borderRadius: "50%", overflow: "hidden", border: "7px solid #5fe3b5", boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2", transform: `scale(${entra})`, opacity: sai }}>
      <ThreeCanvas width={D} height={D} shadows>
        <Cam />
        <color attach="background" args={["#8fc9c2"]} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <group scale={CAST_SCALE}>
          <Cast3D id="lupa_v3" scale={1} rotY={-0.18} hide={["mag"]} morphs={falando(base, f, cues)} pose={{ head: [queixo - 7, vira, 0] }} />
        </group>
      </ThreeCanvas>
    </div>
  );
};

type P = { lingua?: Lingua };
export const TesteLupaIncisao: React.FC<P> = ({ lingua }) => (
  <AbsoluteFill>
    <Incisao05 lingua={lingua} />
    <JanelaLupa cues={visemesFromWords(falaIncisao.words, FPS)} de={2} ate={138} />
  </AbsoluteFill>
);
export const TesteLupaFaco: React.FC<P> = ({ lingua }) => (
  <AbsoluteFill>
    <Faco05 lingua={lingua} />
    <JanelaLupa cues={visemesFromWords(falaFaco.words, FPS)} de={2} ate={145} />
  </AbsoluteFill>
);

/** Falas narradas pela Lupa e o quadro do episódio em que cada uma começa (ordem da decupagem). */
const FALAS: [{ words: { t: number; d: number; text: string }[] }, number][] = [
  [falaCristalino, 386],
  [falaTurvo, 518],
  [falaAnestesia, 752],
  [falaCalmante, 919],
  [falaIncisao, 1016],
  [falaCapsulorrexe, 1154],
  [falaHidrodissecao, 1281],
  [falaFaco, 1378],
  [falaLenteEntra, 1523],
  [falaLenteAbre, 1653],
  [falaSemPontos, 1787],
];
const CUES = FALAS.flatMap(([fala, inicio]) => visemesFromWords(fala.words, FPS, inicio));

/** A Lupa no episódio inteiro, só quando a tela mostra o procedimento e é ela quem narra.
 * Fora: gancho (capa e pergunta), cenas em que ela ou o Nico já aparecem, o pulso de luz da lente e o "depois"
 * (ali o canto é do quadro "A visão"). No "sem pontos" o quadro vai para o alto, porque a lente ocupa o canto de baixo. */
export const LupaNoEpisodio: React.FC = () => (
  <>
    <JanelaLupa cues={CUES} de={454} ate={685} />
    <JanelaLupa cues={CUES} de={752} ate={1763} />
    <JanelaLupa cues={CUES} de={1791} ate={1919} topo={236} />
  </>
);
