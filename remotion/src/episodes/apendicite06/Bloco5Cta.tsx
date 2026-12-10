// Ep. 06 (Apendicite), BLOCO 5: CENA 19 = "cta" (plano 04c, cena 19; regra do canal: CTA só nos 2 últimos beats).
// Fala do Zeca: "Comente BARRIGA e mande pra quem cuida de criança!"
// Corte seco. PM, nível do olhar, estático, fundo liso petróleo. Zeca animado (o sorriso feliz é o da boca BASE do zeca_v3,
// então aqui não somamos `smile`: só a fala abre a boca, e entre as palavras ela fecha no sorriso — `bocaTriste(abertura, 0)`).
// Ele aponta com o braço esquerdo, do ombro, para a caixa de comentário 2D no canto de cima à direita. No "BARRIGA" a palavra
// é digitada na caixa; no "mande" um aviãozinho de papel (enviar) sai da caixa; Pixel entra aos pulinhos pelo canto de baixo e abana o rabo.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/apendicite/pt-v4/cta.words.json";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { aberturaDaBoca, bocaTriste } from "./rostoZeca";

const FPS = 30;
type V3 = [number, number, number];
export const B5_CENA19_FRAMES = Math.ceil((fala.duration + 0.3) * FPS);
const q = (i: number) => Math.round(fala.words[i].t * FPS);
export const T19 = { comente: q(0), barriga: q(1), mande: q(3), crianca: q(8) };

const CONTORNO = "#0b3a40";
const MENTA = "#5fe3b5";
const AMARELO = "#ffd84a";
const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"];

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const pop = (t: number, dur = 12, folga = 2.2) => (t < 0 ? 0 : interpolate(t, [0, dur], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(folga)) }));

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 60;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

export type AjusteC19 = { rotY: number; mao: V3; maoBaixa: V3; polo: V3; cam: { position: V3; target: V3; fov: number }; pixelDe: V3; pixelAte: V3 };
export const AJ19: AjusteC19 = {
  rotY: 0.22,
  // mão esquerda do Zeca (espaço do modelo: x = esquerda dele, y = cima, z = frente)
  maoBaixa: [0.36, 0.98, 0.08],
  mao: [0.55, 1.62, 0.42],
  polo: [0.75, 1.3, -0.2],
  cam: { position: [0.3, 1.42, 3.0], target: [0.3, 1.42, 0], fov: 42 },
  pixelDe: [1.3, 0, 0.5],
  pixelAte: [0.52, 0, 0.5],
};

/** Caixa de comentário 2D (adesivo do canal: contorno branco grosso, traço petróleo). `t` = quadros desde que surgiu. */
const CaixaComentario: React.FC<{ t: number; tDigita: number; tCurtir: number; x: number; y: number; w?: number }> = ({ t, tDigita, tCurtir, x, y, w = 470 }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 2.2);
  const balanco = Math.sin(t / 10) * 1.5 * Math.min(1, t / 20);
  const PALAVRA = "BARRIGA";
  const n = tDigita < 0 ? 0 : Math.min(PALAVRA.length, Math.floor(tDigita / 2.4) + 1);
  const cur = pop(tCurtir, 10, 3);
  const h = w * 0.5;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h + 60, transform: `scale(${s}) rotate(${3 + balanco}deg)`, transformOrigin: "10% 100%", filter: "drop-shadow(0 14px 20px rgba(0,0,0,.5))" }}>
      <svg viewBox="0 0 400 230" width={w} height={(w * 230) / 400} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* balão: contorno branco, depois o traço petróleo e o fundo */}
        <path d="M30 14 H370 Q390 14 390 34 V156 Q390 176 370 176 H96 L52 216 L60 176 H30 Q10 176 10 156 V34 Q10 14 30 14 Z" fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
        <path d="M30 14 H370 Q390 14 390 34 V156 Q390 176 370 176 H96 L52 216 L60 176 H30 Q10 176 10 156 V34 Q10 14 30 14 Z" fill="#f6fbfa" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
        {/* avatar redondo menta com o "rostinho" */}
        <circle cx={58} cy={64} r={28} fill={MENTA} stroke={CONTORNO} strokeWidth={5} />
        <circle cx={50} cy={60} r={3.5} fill={CONTORNO} />
        <circle cx={66} cy={60} r={3.5} fill={CONTORNO} />
        <path d="M48 72 Q58 80 68 72" fill="none" stroke={CONTORNO} strokeWidth={4} strokeLinecap="round" />
        {/* linhas de "nome" e de "tempo" */}
        <rect x={100} y={44} width={120} height={14} rx={7} fill="#cfe3e0" />
        <rect x={232} y={44} width={50} height={14} rx={7} fill="#e3efed" />
        {/* campo digitado */}
        <text x={100} y={136} fontFamily={FONT} fontWeight={900} fontSize={54} fill={CONTORNO} letterSpacing={0}>{PALAVRA.slice(0, n)}</text>
        {tDigita >= 0 && n < PALAVRA.length ? <rect x={102 + n * 37} y={92} width={6} height={52} fill={MENTA} /> : null}
      </svg>
      {/* coração de "curtir" no canto da caixa */}
      {tCurtir >= 0 ? (
        <svg viewBox="0 0 100 100" width={112} height={112} style={{ position: "absolute", left: w - 92, top: h - 70, transform: `scale(${cur}) rotate(-10deg)` }}>
          <path d="M50 86 C20 64 8 48 8 32 C8 18 20 8 32 8 C40 8 46 12 50 20 C54 12 60 8 68 8 C80 8 92 18 92 32 C92 48 80 64 50 86 Z" fill="#fff" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
          <path d="M50 86 C20 64 8 48 8 32 C8 18 20 8 32 8 C40 8 46 12 50 20 C54 12 60 8 68 8 C80 8 92 18 92 32 C92 48 80 64 50 86 Z" fill="#ff8f8f" stroke={CONTORNO} strokeWidth={5} strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
};

/** Aviãozinho de papel (enviar): sai da caixa e voa para a direita, subindo. */
const Aviao: React.FC<{ t: number; x0: number; y0: number }> = ({ t, x0, y0 }) => {
  if (t < 0 || t > 40) return null;
  const s = pop(t, 8, 2.4);
  const u = interpolate(t, [6, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const o = 1 - interpolate(t, [32, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 100 100" width={130} height={130} style={{ position: "absolute", left: x0 + 260 * u, top: y0 - 170 * u - 30 * Math.sin(u * Math.PI), transform: `scale(${s}) rotate(${-18 - 10 * u}deg)`, opacity: o, filter: "drop-shadow(0 10px 14px rgba(0,0,0,.45))" }}>
      <path d="M8 48 L92 12 L62 90 L46 60 Z" fill="#fff" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
      <path d="M8 48 L92 12 L62 90 L46 60 Z" fill={MENTA} stroke={CONTORNO} strokeWidth={5} strokeLinejoin="round" />
      <path d="M46 60 L92 12" stroke={CONTORNO} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** Pixel: entra pelo canto de baixo à direita aos pulinhos (cachorro feliz), para na frente e abana o rabo.
 * No PM ele é baixo demais para aparecer em pé; os pulinhos o trazem ao quadro (cameo, abaixo da área essencial). */
const Pixel: React.FC<{ f: number; de: V3; ate: V3; entra: number }> = ({ f, de, ate, entra }) => {
  const t = f - entra;
  const PULO = 13;
  const anda = lerp(f, entra, entra + 2 * PULO, 0, 1, Easing.linear);
  const pos = mix(de, ate, anda);
  // 2 pulos para chegar + 2 pulinhos de alegria no "criança!"; entre eles, de pé (fora de quadro só a parte de baixo)
  const arco = (u: number, h: number) => (u > 0 && u < 1 ? h * Math.sin(Math.PI * u) : 0);
  const alto = arco(t / PULO, 0.55) + arco((t - PULO) / PULO, 0.45) + arco((f - T19.crianca) / PULO, 0.6) + arco((f - T19.crianca - PULO) / PULO, 0.5);
  const noAr = alto > 0.02;
  const rabo = Math.sin(f * 0.9) * 28; // abana rápido
  const vira = lerp(f, entra + 2 * PULO - 4, entra + 2 * PULO + 6, 0, 1);
  const pose: Pose = {
    // no ar: patas da frente para a frente e as de trás para trás (salto); no chão: em pé
    "foreleg.L": [noAr ? -30 : 0, 0, 0], "foreleg.R": [noAr ? -30 : 0, 0, 0],
    "hindleg.L": [noAr ? 25 : 0, 0, 0], "hindleg.R": [noAr ? 25 : 0, 0, 0],
    tail1: [0, rabo, 0],
    head: [-8, 0, 0],
  };
  if (t < 0) return null;
  return (
    <group position={[pos[0], alto, pos[2]]}>
      <Cast3D id="pixel_v2" scale={0.9} rotY={-Math.PI / 2 * (1 - vira) - 0.35 * vira} pose={pose} morphs={{ smile: 0.7, browUp: 0.5, open: 0.45, blink: autoBlink(f, FPS, 11) }} />
    </group>
  );
};

export const B5Cta: React.FC<{ legenda?: boolean; aj?: Partial<AjusteC19> }> = ({ legenda = true, aj: ajIn }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ19, ...ajIn };

  const cues = visemesFromWords(fala.words, FPS);
  const base: Morphs = { browUp: 0.5, squint: 0.12, lookRight: 0.25 * lerp(f, 4, 14, 0, 1) * (1 - lerp(f, T19.mande, T19.mande + 8, 0, 1)), blink: autoBlink(f, FPS, 40) };
  const zeca = falando(base, f, cues);
  // aponta a caixa: o braço sobe num gesto só (ombro e cotovelo) e fica; um "toque" de leve no BARRIGA
  const sobe = lerp(f, 0, 10, 0.55, 1, Easing.out(Easing.cubic));
  const toque = Math.sin(Math.PI * lerp(f, T19.barriga, T19.barriga + 10, 0, 1)) * 0.05;
  const mao = mix(aj.maoBaixa, aj.mao, sobe);
  const pose: Pose = {
    spine: [0, 6 * sobe, 0],
    neck: [0, 0, 0],
    head: [-2 - 6 * sobe, 8 * sobe * (1 - lerp(f, T19.mande, T19.mande + 8, 0, 1)), 3 * sobe],
  };
  const ik = { "hand.L": { target: [mao[0] + toque, mao[1] + toque, mao[2]] as V3, pole: aj.polo } };

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true, antialias: true }}>
        <Cam {...aj.cam} />
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[2.5, 6, 6]} intensity={1.45} color="#fffaf0" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
        <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#5fe3b5" />
        <Cast3D id="zeca_v3" scale={1} rotY={aj.rotY} hide={SKATE} morphs={zeca} pose={pose} ik={ik} onPosed={bocaTriste(aberturaDaBoca(zeca), 0)} />
        <Pixel f={f} de={aj.pixelDe} ate={aj.pixelAte} entra={T19.mande - 6} />
      </ThreeCanvas>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.5) 0%, rgba(3,40,44,.15) 18%, rgba(3,40,44,0) 30%, rgba(3,40,44,0) 76%, rgba(3,40,44,.45) 100%)" />
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
        <div style={{ fontSize: 64, color: "#fff", opacity: lerp(f, T19.comente, T19.comente + 6, 0, 1), transform: `scale(${0.85 + 0.15 * lerp(f, T19.comente, T19.comente + 8, 0, 1)})` }}>comente</div>
        <div style={{ fontSize: 138, lineHeight: 1, color: AMARELO, letterSpacing: -3, opacity: Math.min(1, pop(f - T19.barriga, 10, 2)), transform: `scale(${0.6 + 0.4 * pop(f - T19.barriga, 10, 2)})` }}>barriga</div>
      </div>
      <CaixaComentario t={f - 2} tDigita={f - T19.barriga} tCurtir={f - T19.crianca} x={560} y={372} />
      <Aviao t={f - T19.mande} x0={880} y0={560} />
      {legenda ? <Legenda texto={fala.text} palavras={fala.words} /> : null}
      <Audio src={staticFile("voice/apendicite/pt-v4/cta.mp3")} />
      <Sequence from={2} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.3} /></Sequence>
      {Array.from({ length: 7 }, (_, i) => (
        <Sequence key={i} from={Math.round(T19.barriga + i * 2.4)} layout="none"><Audio src={staticFile("sfx/type.wav")} volume={0.18} /></Sequence>
      ))}
      <Sequence from={T19.mande} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} /></Sequence>
      <Sequence from={T19.crianca} layout="none"><Audio src={staticFile("sfx/ding.wav")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
