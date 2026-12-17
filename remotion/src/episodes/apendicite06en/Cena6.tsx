// Ep. 06 (Apendicite), CENA 6 = "confirma" (plano 04c, "C1 · A dor", cena 6; decupagem beat "confirma").
// Fala da Lupa: "Mas quem confirma é o médico, com exames." (3,2 s).
// Corte seco da barriga de vidro: o corpo do Pipo volta OPACO, no consultório (mesma maca e mesma pose da cena 3).
// Lupa de jaleco, de pé do outro lado da maca (de frente para a câmera), calma e segura, fala olhando o Pipo e segura a lupa
// sobre a barriga dele. O Pipo, deitado, com o mesmo desconforto leve e a mão no umbigo, olha para a mãe.
// PM two-shot, nível do olhar, dolly out leve de 3%. Lente ~35 mm.
// Título "SÓ O MÉDICO CONFIRMA" no alto (como nas cenas 1 e 4) e popup 2D de ULTRASSOM no "exames". `pop` e `chime`.
//   npx remotion still src/index.ts Apendicite-Cena6 out/ep06/cena6-f0.png --frame=0
// Voz real: public/voice/apendicite/en-v4/confirma.mp3 + .words.json (legenda e boca pelos tempos reais; duração = fala + 0,3 s).
import { ThreeCanvas } from "@remotion/three";
import fala from "../../../public/voice/apendicite/en-v4/confirma.words.json";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D, encostoPara, NaMaca, naMacaMundo } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { LUPA_ESCALA } from "./Cena2";
import { COTOVELO_L, CURL_L, CURL_R, dobrarDedos, MAO_L, MAO_R, posarMaoDireita, PULSO_L, UMBIGO_PIPO } from "./Cena3";
import { AdesivoUltrassom } from "./PopupUltrassom";

const FPS = 30;
export const APENDICITE_CENA6_FRAMES = Math.ceil((fala.duration + 0.3) * FPS);
type V3 = [number, number, number];

/** Só para a boca: palavras seguidas de silêncio no áudio terminam onde o som acaba. */
const FIM_DO_SOM: Record<number, number> = { 5: 2.05 };
const PALAVRAS_BOCA = fala.words.map((w, i) => (FIM_DO_SOM[i] ? { ...w, d: FIM_DO_SOM[i] - w.t } : w));
/** Quadro em que ela diz "exames" (o popup do ultrassom surge aqui). */
export const F_EXAMES = Math.round(fala.words[fala.words.length - 1].t * FPS);
const F_TITULO = Math.round(fala.words[7].t * FPS); // "confirms"

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

const ENCOSTO = encostoPara("pipo_v3");
const UMBIGO_W = naMacaMundo("pipo_v3", UMBIGO_PIPO, ENCOSTO);

/** Lupa de pé (sala, metros do modelo; o grupo aplica CAST_SCALE). */
export type AjusteC6 = { pos: V3; rotY: number; vidro: V3; normal: V3; polo: V3; lado: V3; torcao: number; rolo: number; esq: V3; poloEsq: V3 };
const AJ: AjusteC6 = {
  pos: [-0.15, 0, -0.5],
  rotY: 1.5,
  vidro: [0.43, 1.1, -0.45],
  normal: [0, -1, 0],
  // 2026-12-14 (revisão do Tulio): cotovelo para baixo (antes apontava para cima e para a frente e o braço parecia torcido);
  // `rolo` compensa a nova torção do antebraço e mantém o vidro à vista sobre a barriga do Pipo.
  polo: [0.2, -1, 0.6],
  lado: [0, 0, 0],
  torcao: 0,
  rolo: -1.5,
  esq: [0.15, 0.9, 0.05],
  poloEsq: [0.5, 0.5, -0.5],
};

export const ApendiciteCena6: React.FC<{ debugCam?: { position: V3; target: V3; fov: number }; aj?: Partial<AjusteC6>; semLupa?: boolean; log?: boolean; lupaInclina?: number; lupaCabeca?: V3; pipoCabeca?: V3 }> = ({ debugCam, aj: ajIn, semLupa, log, lupaInclina = 22, lupaCabeca = [-9, 25, 4], pipoCabeca = [18, -5, -6] }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ, ...ajIn };
  const g = ENCOSTO;

  // --- Pipo: mesma pose da cena 3 (mão no umbigo, braço esquerdo largado), cabeça virada para a mãe
  const resp = Math.sin((f / FPS) * 0.55 * 2 * Math.PI);
  const pipoPose: Pose = {
    spine: [g + 0.8 * resp, 0, 0],
    head: [-g * 0.5 + pipoCabeca[0], pipoCabeca[1], pipoCabeca[2]],
    "hand.L": MAO_L,
  };
  const posarPipo = (root: THREE.Object3D) => {
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (o.name === "hand_R") dobrarDedos(mesh, 1, CURL_R, 22);
      if (o.name === "hand_L") dobrarDedos(mesh, -1, CURL_L, 22 * 0.6);
    });
    posarMaoDireita(root, MAO_R);
  };
  const pipo: Morphs = { browSad: 0.8, small: 0.5, frown: 0.4, squint: 0.2, lookUp: 0.55, lookLeft: 0.25, blink: autoBlink(f, FPS, 47) };

  // --- Lupa: calma e segura; fala olhando o Pipo
  const BOCA = visemesFromWords(PALAVRAS_BOCA, FPS);
  const lupaBase: Morphs = { smile: 0.45, browUp: 0.15, lookDown: 0.6, lookLeft: 0.5, blink: autoBlink(f, FPS, 29) };
  const lupa = falando(lupaBase, f, BOCA);
  // aceno curto e firme com a cabeça em "médico" e em "exames" (segurança); a lupa fica parada (pegada fixa)
  const aceno = [2, 10].reduce((a, i) => {
    const t0 = fala.words[i].t * FPS;
    const u = (f - t0 + 2) / 10;
    return a + (u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0);
  }, 0);
  const lupaPose: Pose = {
    spine: [lupaInclina + 0.6 * resp, 0, 0],
    neck: [0, 0, 0], // pescoço reto: girar o pescoço faz o cachecol furar o queixo
    head: [lupaCabeca[0] + 2.5 * aceno, lupaCabeca[1], lupaCabeca[2]],
  };
  const posarLupa = (root: THREE.Object3D) => {
    const centro = new THREE.Vector3(...aj.vidro).multiplyScalar(CAST_SCALE);
    const r = segurarLupa(root, centro, new THREE.Vector3(...aj.normal), aj.polo, aj.lado, { torcao: aj.torcao, rolo: aj.rolo });
    if (log) console.log(`[lupa] vidro ${r.c.toArray().map((v) => v.toFixed(3))} normal ${r.n.toArray().map((v) => v.toFixed(2))} umbigo ${UMBIGO_W.map((v) => v.toFixed(3))}`);
  };

  // --- câmera: PM two-shot ao nível do olhar, dolly out de 3%
  const CAM_ALVO: V3 = [0.3, 1.8, -1.05];
  const CAM_POS: V3 = [5.0, 3.55, 2.3];
  const dolly = lerp(f, 0, APENDICITE_CENA6_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const camPos: V3 = [0, 1, 2].map((i) => CAM_POS[i] + (CAM_POS[i] - CAM_ALVO[i]) * 0.03 * dolly) as V3;

  const titulo = lerp(f, F_TITULO, F_TITULO + 7, 0, 1, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        {debugCam ? <Cam {...debugCam} /> : <Cam position={camPos} target={CAM_ALVO} fov={35} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
        <ambientLight intensity={0.32} />
        <directionalLight position={[2.5, 6, 4]} intensity={1.4} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={30} shadow-bias={-0.0004} />
        {/* grade do lado da câmera fora (como no Ep. 03): ela cruzava a mão e a lupa da Lupa */}
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel", "RailR", "RailBracketR", "RailKnobR"]} encosto={g} />
        <group scale={CAST_SCALE}>
          <NaMaca id="pipo_v3" encostoGraus={g} morphs={pipo} pose={pipoPose} ik={{ "hand.L": { target: PULSO_L, pole: COTOVELO_L } }} onPosed={posarPipo} />
          <group position={aj.pos}>
            <Cast3D id="lupa_v3" scale={LUPA_ESCALA} rotY={aj.rotY} hide={semLupa ? ["mag"] : undefined} morphs={lupa} pose={lupaPose} onPosed={semLupa ? undefined : posarLupa} />
          </group>
        </group>
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css="linear-gradient(180deg, rgba(3,40,44,.7) 0%, rgba(3,40,44,.42) 15%, rgba(3,40,44,0) 24%, rgba(3,40,44,0) 100%)" /></AbsoluteFill>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      <div style={{ position: "absolute", top: 120, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: titulo, transform: `scale(${0.92 + 0.08 * titulo})` }}>
        <div style={{ fontSize: 100 }}>only the <span style={{ color: "#ffd84a" }}>doctor</span></div>
        <div style={{ fontSize: 124, letterSpacing: -2 }}>confirms</div>
      </div>
      <AdesivoUltrassom t={f - F_EXAMES} x={760} y={360} w={260} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/apendicite/en-v4/confirma.mp3")} />
      <Sequence from={F_TITULO} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.5} /></Sequence>
      <Sequence from={F_EXAMES} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>
      <Sequence from={F_EXAMES + 2} layout="none"><Audio src={staticFile("sfx/chime.wav")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
