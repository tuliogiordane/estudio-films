// Ep. 06 (Apendicite), BLOCO 5: CENA 18 = "socorro" (plano 04c, "C5 · Segurança e CTA", cena 18).
// Fala da Lupa: "Dor de barriga forte, ou que vai piorando? Procure o pronto-socorro na hora."
// Corte seco. PG da entrada do pronto-socorro (modelo novo, Bloco5ProntoSocorro.tsx), contra-plongée leve (o prédio parece
// "lugar de ajuda"), grande-angular suave, dolly in muito lento (4%) em direção à cruz.
// A Lupa (de jaleco, lupa na mão direita) está de pé à esquerda da porta, de frente para quem assiste. Na pergunta ela fala
// para a câmera; no "Procure" estende a mão esquerda aberta para a porta (gesto de apresentar, do ombro e do cotovelo) e
// olha para ela; a porta automática abre; no "pronto-socorro" a cruz menta acende (brilho FIXO, sem piscar) com `ding`.
// Texto no alto: primeiro a pergunta "DOR FORTE OU PIORANDO?" (pequena), depois "PRONTO-SOCORRO / NA HORA" (grande).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/apendicite/en-v4/socorro.words.json";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { LUPA_ESCALA } from "./Cena2";
import { ProntoSocorro, PS, PS_CRUZ } from "./Bloco5ProntoSocorro";

const FPS = 30;
type V3 = [number, number, number];
export const B5_CENA18_FRAMES = Math.ceil((fala.duration + 0.3) * FPS);
const q = (i: number) => Math.round(fala.words[i].t * FPS);
export const T18 = { pergunta: 6, procure: q(9), ps: q(12), fim: q(15) };

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 120;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/** Ponto do mundo → espaço do modelo (pos, rotY, escala), para alvos de IK. */
const paraModelo = (w: V3, pos: V3, rotY: number, s: number): V3 => {
  const dx = w[0] - pos[0], dy = w[1] - pos[1], dz = w[2] - pos[2];
  const c = Math.cos(-rotY), sn = Math.sin(-rotY);
  return [(dx * c + dz * sn) / s, dy / s, (-dx * sn + dz * c) / s];
};
/** Ponto no espaço "do personagem" (x = esquerda dele, y = cima, z = frente, metros do mundo) → mundo. */
const doPersonagem = (p: V3, pos: V3, rotY: number): V3 => {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  return [pos[0] + p[0] * c + p[2] * s, pos[1] + p[1], pos[2] - p[0] * s + p[2] * c];
};

export type AjusteC18 = { pos: V3; rotY: number; maoRepouso: V3; maoPorta: V3; cotovelo: V3; vidro: V3; normal: V3; polo: V3; rolo: number; torcao: number; cam0: { position: V3; target: V3; fov: number } };
export const AJ18: AjusteC18 = {
  pos: [-1.0, 0, 4.6],
  rotY: 0.38,
  // mão esquerda (espaço do personagem, metros do mundo): ao lado do corpo → aberta para a porta, na altura da cintura
  maoRepouso: [0.42, 1.08, 0.05],
  maoPorta: [0.95, 1.5, 0.45],
  cotovelo: [0.7, 1.1, -0.4],
  // lupa na mão direita, na frente do quadril, lente para a frente
  vidro: [-0.3, 1.28, 0.48],
  normal: [0.1, 0.25, 1],
  polo: [-0.4, -1, -0.5],
  rolo: 1.2,
  torcao: 0,
  cam0: { position: [0.25, 0.7, 12.2], target: [0.05, 3.45, 0], fov: 50 },
};

export const B5Socorro: React.FC<{ legenda?: boolean; aj?: Partial<AjusteC18>; log?: boolean }> = ({ legenda = true, aj: ajIn, log }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ18, ...ajIn };

  // cruz acende no "pronto-socorro" e fica; porta automática abre no "Procure"
  const luz = lerp(f, T18.ps - 2, T18.ps + 8, 0, 1, Easing.out(Easing.cubic));
  const abre = lerp(f, T18.procure + 4, T18.procure + 26, 0, 1);

  // câmera: dolly in de 4% em direção à cruz, a fala inteira
  const k = lerp(f, 0, B5_CENA18_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const camPos = mix(aj.cam0.position, PS_CRUZ, 0.04 * k);

  // Lupa: firme e carinhosa; na pergunta olha a câmera; no "Procure" apresenta a porta e olha para ela
  const gesto = lerp(f, T18.procure - 8, T18.procure + 8, 0, 1);
  const volta = lerp(f, T18.fim - 2, T18.fim + 12, 0, 1);
  const olhaPorta = gesto * (1 - 0.7 * volta);
  const cues = visemesFromWords(fala.words, FPS);
  const resp = Math.sin((f / FPS) * 0.45 * 2 * Math.PI);
  const base: Morphs = { smile: 0.3 + 0.25 * volta, browUp: 0.3 - 0.15 * gesto, browDown: 0.1 * gesto, lookRight: 0.55 * olhaPorta, blink: autoBlink(f, FPS, 17) };
  const morphs = falando(base, f, cues);
  const pose: Pose = {
    spine: [0.6 * resp, 4 * olhaPorta, 0],
    neck: [0, 0, 0],
    head: [-3 + 2 * olhaPorta, 18 * olhaPorta, -2 * olhaPorta],
    "hand.L": [0, 0, -40 * gesto],
  };
  const maoMundo = doPersonagem(mix(aj.maoRepouso, aj.maoPorta, gesto), aj.pos, aj.rotY);
  const ik = {
    "hand.L": { target: paraModelo(maoMundo, aj.pos, aj.rotY, LUPA_ESCALA), pole: paraModelo(doPersonagem(aj.cotovelo, aj.pos, aj.rotY), aj.pos, aj.rotY, LUPA_ESCALA) },
  };
  const vidroMundo = new THREE.Vector3(...doPersonagem(aj.vidro, aj.pos, aj.rotY));
  const n = doPersonagem(aj.normal, [0, 0, 0], aj.rotY);
  const posar = (root: THREE.Object3D) => {
    const r = segurarLupa(root, vidroMundo, new THREE.Vector3(...n), aj.polo as [number, number, number], [0, 0, 0], { torcao: aj.torcao, rolo: aj.rolo });
    if (log) {
      const h = root.getObjectByName("head");
      console.log(`[c18] vidro ${r.c.toArray().map((v) => v.toFixed(2))} cabeça ${h ? h.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)) : "?"}`);
    }
  };

  // textos no alto
  const t1 = lerp(f, T18.pergunta, T18.pergunta + 8, 0, 1, Easing.out(Easing.cubic)) * (1 - lerp(f, T18.procure - 6, T18.procure, 0, 1));
  const t2 = lerp(f, T18.procure, T18.procure + 9, 0, 1, Easing.out(Easing.back(1.6)));
  const t3 = lerp(f, T18.fim - 4, T18.fim + 6, 0, 1, Easing.out(Easing.back(2)));

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${PS.ceuTopo} 0%, ${PS.ceu} 60%)` }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true, antialias: true }}>
        <fog attach="fog" args={[PS.ceu, 22, 60]} />
        <Cam position={camPos} target={aj.cam0.target} fov={aj.cam0.fov} />
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
        <ambientLight intensity={0.33} />
        <directionalLight position={[-4, 9, 8]} intensity={1.5} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={9} shadow-camera-bottom={-3} shadow-camera-far={40} shadow-bias={-0.0004} />
        <pointLight position={[aj.pos[0] + 0.6, 3.0, aj.pos[2] + 1.8]} intensity={1.4} distance={5} color="#ffe9c4" />
        <ProntoSocorro luz={luz} abre={abre} />
        <group position={aj.pos}>
          <Cast3D id="lupa_v3" scale={LUPA_ESCALA} rotY={aj.rotY} morphs={morphs} pose={pose} ik={ik} onPosed={posar} />
        </group>
      </ThreeCanvas>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.62) 0%, rgba(3,40,44,.35) 14%, rgba(3,40,44,0) 26%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" />
      {/* pergunta (pequena) */}
      <div style={{ position: "absolute", top: 180, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#fff", textTransform: "uppercase", letterSpacing: 0.5, textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: t1, transform: `scale(${0.92 + 0.08 * t1})` }}>
        <span style={{ color: PS.amarelo }}>severe</span> pain or <span style={{ color: PS.amarelo }}>getting worse</span>?
      </div>
      {/* resposta (grande) */}
      {t2 > 0 ? (
        <div style={{ position: "absolute", top: 140, left: 20, right: 20, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
          <div style={{ fontSize: 100, letterSpacing: -4, whiteSpace: "nowrap", opacity: Math.min(1, t2), transform: `scale(${0.7 + 0.3 * t2})` }}>emergency room</div>
          <div style={{ fontSize: 120, letterSpacing: -2, color: PS.amarelo, opacity: Math.min(1, t3), transform: `scale(${0.6 + 0.4 * t3})` }}>right away</div>
        </div>
      ) : null}
      {legenda ? <Legenda texto={fala.text} palavras={fala.words} /> : null}
      <Audio src={staticFile("voice/apendicite/en-v4/socorro.mp3")} />
      <Sequence from={T18.pergunta} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.3} /></Sequence>
      <Sequence from={T18.procure + 4} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.15} /></Sequence>
      <Sequence from={T18.ps - 2} layout="none"><Audio src={staticFile("sfx/ding.wav")} volume={0.2} /></Sequence>
      <Sequence from={T18.fim - 4} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
