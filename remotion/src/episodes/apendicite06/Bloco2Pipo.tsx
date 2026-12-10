// Ep. 06 (Apendicite), BLOCO 2: as duas cenas do Pipo na maca (cena 7 "pergunta" e cena 10 "piada").
// Mesmo consultório, mesma maca e mesma pose de mão da cena 3/6 (mão direita no umbigo, braço esquerdo largado): continuidade.
// Voz real (public/voice/apendicite/pt-v4/<id>.mp3 + .words.json): legenda palavra a palavra e boca pelos tempos reais.
//
// CENA 7 · pergunta (Pipo): "E o que é apêndice?"  PP, nível do olhar, estático. Pipo levanta a cabeça do travesseiro,
//   sobrancelhas altas, olha para a mãe (fora de quadro, do lado esquerdo dele, como na cena 6). `tick` no quadro 3.
// CENA 10 · piada (Pipo): "Tem um tubinho dentro de mim e eu nem sabia? Posso dar nome pra ele?"  PM, plongée leve, estático,
//   dolly in de 4% no fim. Olha a própria barriga de olhos arregalados; no "Posso dar nome" levanta o olhar para a câmera
//   (para a mãe), pedindo. Adesivo 2D do apêndice com olhinhos (no "tubinho") e crachá "MEU NOME É ___" (no "nome").
//   DECISÃO: sem "apoiado nos cotovelos" (o plano pedia "de leve"): o encosto da maca já levanta o tronco; apoiar os cotovelos
//   pede o braço atrás do corpo, fora do alcance natural do pipo_v3. Em troca: tronco sobe um pouco e a cabeça levanta.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import falaPergunta from "../../../public/voice/apendicite/pt-v4/pergunta.words.json";
import falaPiada from "../../../public/voice/apendicite/pt-v4/piada.words.json";
import { CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { camRosto, Cenario3D, encostoPara, NaMaca } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { AdesivoApendiceNome } from "./AdesivosBloco2";
import { COTOVELO_L, CURL_L, CURL_R, dobrarDedos, MAO_L, MAO_R, posarMaoDireita, PULSO_L } from "./Cena3";

const FPS = 30;
type V3 = [number, number, number];
const RESPIRO = 0.3;

/** Duração das cenas pela voz real (fala + respiro; na piada, tempo cômico de ~1 s depois do "ele?"). */
export const B2_CENA7_FRAMES = Math.ceil((falaPergunta.duration + RESPIRO) * FPS);
export const B2_CENA10_FRAMES = Math.ceil((falaPiada.duration + 1.0) * FPS);

const quadroDa = (words: { t: number; text: string }[], i: number) => Math.round(words[i].t * FPS);
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

const G = encostoPara("pipo_v3");
const CAB = camRosto("pipo_v3").target; // centro da cabeça (mundo)

/** Mãos iguais às cenas 3 e 6 (dedos dobrados numa cópia local, mão direita no umbigo). */
const posarPipo = (root: THREE.Object3D) => {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (o.name === "hand_R") dobrarDedos(mesh, 1, CURL_R, 22);
    if (o.name === "hand_L") dobrarDedos(mesh, -1, CURL_L, 22 * 0.6);
  });
  posarMaoDireita(root, MAO_R);
};

/** Sala + Pipo na maca, com a luz das cenas 3 e 6. */
const SalaPipo: React.FC<{ cam: { position: V3; target: V3; fov: number }; pose: Pose; morphs: Morphs }> = ({ cam, pose, morphs }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={["#0b4a50"]} />
      <Cam {...cam} />
      <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[2.5, 6, 4]} intensity={1.4} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={30} shadow-bias={-0.0004} />
      <pointLight position={[CAB[0] + 0.5, CAB[1] + 1.2, CAB[2] + 0.9]} intensity={1.6} distance={4} color="#ffe9c4" />
      <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel", "RailR", "RailBracketR", "RailKnobR"]} encosto={G} />
      <group scale={CAST_SCALE}>
        <NaMaca id="pipo_v3" encostoGraus={G} morphs={morphs} pose={pose} ik={{ "hand.L": { target: PULSO_L, pole: COTOVELO_L } }} onPosed={posarPipo} />
      </group>
    </ThreeCanvas>
  );
};

/* ───────────────────────── CENA 7 · pergunta ───────────────────────── */
export type CamDebug = { position: V3; target: V3; fov: number };
/** Câmera relativa ao centro da cabeça (para testes): pos e alvo = deslocamentos. */
export type CamRel = { pos: V3; alvo: V3; fov: number };
const rel = (c: CamRel): CamDebug => ({ position: [CAB[0] + c.pos[0], CAB[1] + c.pos[1], CAB[2] + c.pos[2]], target: [CAB[0] + c.alvo[0], CAB[1] + c.alvo[1], CAB[2] + c.alvo[2]], fov: c.fov });
export const CAM7: CamRel = { pos: [0.5, 1.25, 2.3], alvo: [0.03, -0.12, 0.25], fov: 28 };
export const CAM10: CamRel = { pos: [1.1, 1.5, 2.6], alvo: [0.12, -0.25, 0.55], fov: 34 };
export const B2Cena7: React.FC<{ debugCam?: CamDebug; legenda?: boolean; cr?: CamRel }> = ({ debugCam, legenda = true, cr = CAM7 }) => {
  const f = useCurrentFrame();
  const resp = Math.sin((f / FPS) * 0.55 * 2 * Math.PI);
  // levanta a cabeça do travesseiro nos primeiros quadros (pescoço normal) e inclina de leve, curioso
  const sobe = suave(f, 0, 12);
  const inclina = suave(f, 14, 30);
  const pose: Pose = {
    spine: [G + 0.8 * resp + 3 * sobe, 0, 0],
    head: [-G * 0.5 + 16 + 20 * sobe, -6 * sobe, -6 + 10 * inclina],
    "hand.L": MAO_L,
  };
  const BOCA = visemesFromWords(falaPergunta.words, FPS);
  // curioso: sobrancelhas altas, olhos abertos, olhando para cima e para a mãe (lado esquerdo dele)
  const base: Morphs = { browUp: 0.85 * sobe, wide: 0.35 * sobe, browSad: 0.25, small: 0.25, lookUp: 0.22, lookLeft: 0.3, blink: autoBlink(f, FPS, 50) };
  const rosto = falando(base, f, BOCA, 0.8);

  const cam = debugCam ?? rel(cr);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <SalaPipo cam={cam} pose={pose} morphs={rosto} />
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.35) 0%, rgba(3,40,44,0) 14%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" />
      {legenda ? <Legenda texto={falaPergunta.text} palavras={falaPergunta.words} /> : null}
      <Audio src={staticFile("voice/apendicite/pt-v4/pergunta.mp3")} />
      <Sequence from={3} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENA 10 · piada ───────────────────────── */
const W = falaPiada.words;
const F_TUBINHO = quadroDa(W, 2);
const F_POSSO = quadroDa(W, 10);
const F_NOME = quadroDa(W, 12);
export const B2Cena10: React.FC<{ debugCam?: CamDebug; cr?: CamRel; teste?: { head?: V3; spine?: number; morphs?: Morphs } }> = ({ debugCam, cr = CAM10, teste }) => {
  const f = useCurrentFrame();
  const resp = Math.sin((f / FPS) * 0.6 * 2 * Math.PI);
  // olha a barriga (cabeça levantada, queixo para baixo) e, no "Posso dar nome", levanta o olhar para a mãe (câmera)
  const olhaBarriga = suave(f, 0, 10);
  const pede = suave(f, F_POSSO - 6, F_POSSO + 8);
  const pose: Pose = {
    spine: [G + 0.8 * resp + 6 * olhaBarriga, 0, 0],
    head: [-G * 0.5 + 18 + 26 * olhaBarriga - 22 * pede, 4 * pede, -4 + 9 * pede],
    "hand.L": MAO_L,
  };
  if (teste?.head) pose.head = teste.head;
  if (teste?.spine !== undefined) pose.spine = [G + teste.spine, 0, 0];
  const BOCA = visemesFromWords(W, FPS);
  // espanto (olhos arregalados, sobrancelhas no alto) → pedido doce (sorriso, sobrancelhas de dentro levantadas)
  const espanto = olhaBarriga * (1 - 0.6 * pede);
  const fim = suave(f, F_NOME + 14, F_NOME + 26); // depois do "ele?": sorrisinho esperando a resposta
  const base: Morphs = {
    browUp: 0.95 * espanto + 0.35 * pede,
    browSad: 0.5 * pede,
    wide: 0.25 * espanto + 0.1 * pede, // 'wide' alto puxa a íris para cima (parecia olhar o teto)
    lookDown: olhaBarriga * (1 - pede),
    lookUp: 0.25 * pede,
    smile: 0.55 * pede + 0.25 * fim,
    blink: f < F_POSSO + 12 ? 0 : autoBlink(f, FPS, 40),
  };
  const rosto = falando({ ...base, ...teste?.morphs }, f, BOCA, 0.9);

  const { position: CAM_POS, target: CAM_ALVO, fov } = rel(cr);
  const dolly = suave(f, F_NOME, B2_CENA10_FRAMES);
  const pos = [0, 1, 2].map((i) => CAM_POS[i] + (CAM_ALVO[i] - CAM_POS[i]) * 0.04 * dolly) as V3;
  const cam = debugCam ?? { position: pos, target: CAM_ALVO, fov };
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <SalaPipo cam={cam} pose={pose} morphs={rosto} />
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.35) 0%, rgba(3,40,44,0) 14%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" />
      <AdesivoApendiceNome t={f - F_TUBINHO} tCracha={f - F_NOME} x={700} y={560} w={330} />
      <Legenda texto={falaPiada.text} palavras={falaPiada.words} />
      <Audio src={staticFile("voice/apendicite/pt-v4/piada.mp3")} />
      <Sequence from={F_TUBINHO} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.45} /></Sequence>
      <Sequence from={F_NOME} layout="none"><Audio src={staticFile("sfx/chime.wav")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
