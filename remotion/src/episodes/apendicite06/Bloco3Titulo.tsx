// Ep. 06 (Apendicite), BLOCO 3: CENA 13 = "surpresa3a" (cartão de título).
// Fala da Lupa: "O tratamento padrão é tirar o apêndice: a apendicectomia."
// Corte seco. PM, nível do olhar, estático (a palavra é o assunto). Fundo: o apêndice inflamado desfocado; no "tirar" ele
// sobe e some (tirar o apêndice). No "apendicectomia" a palavra aparece LETRA POR LETRA, no ritmo da fala (APENDI- / CECTOMIA),
// com `type` em cada letra; no fim, o sublinhado ondulado menta (assinatura do título do canal) e `marca`.
// A Lupa (de jaleco, pequena, no canto de baixo à esquerda) levanta a lupa na direção da palavra e olha para ela.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/apendicite/pt-v4/surpresa3a.words.json";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { camPD, CamFrente, Luzes, MENTA, OrgaosB3 } from "./Bloco3Apendice";

const FPS = 30;
type V3 = [number, number, number];
export const B3_CENA13_FRAMES = Math.ceil((fala.duration + 0.5) * FPS);
const q = (i: number) => Math.round(fala.words[i].t * FPS);

const PALAVRA = "APENDICECTOMIA";
const QUEBRA = 6; // APENDI- / CECTOMIA
export const T13 = {
  cabecalho: q(1), // "tratamento"
  tirar: q(4), // "tirar"
  digita: q(8), // "apendicectomia"
  porLetra: Math.max(2, (fala.words[8].d * FPS - 4) / PALAVRA.length),
};
const fimDigita = Math.round(T13.digita + T13.porLetra * PALAVRA.length);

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

/** Ajustes da Lupa (metros do mundo; o grupo aplica CAST_SCALE). */
export type AjusteC13 = { rotY: number; vidro: V3; normal: V3; polo: V3; lado: V3; torcao: number; rolo: number; cam: { position: V3; target: V3; fov: number } };
const AJ: AjusteC13 = {
  // 2026-12-14 (revisão do Tulio): sem levantar o braço; a Lupa fica em pé, de frente, com o braço relaxado ao lado do corpo,
  // olhando para o espectador.
  rotY: 0.0,
  vidro: [0.75, 1.9, 0.35],
  normal: [0.3, 0.2, 1],
  polo: [0.3, -1, -0.4],
  lado: [0, 0, 0],
  torcao: 0,
  rolo: 1.2,
  cam: { position: [0.81, 2.85, 11], target: [0.81, 2.85, 0], fov: 30 },
};

/** Letras da palavra (as que ainda não apareceram ficam invisíveis, para a palavra não "andar"). */
const Palavra: React.FC<{ n: number; f: number }> = ({ n, f }) => {
  const linha = (de: number, ate: number, hifen: boolean) => (
    <div style={{ whiteSpace: "nowrap" }}>
      {PALAVRA.slice(de, ate).split("").map((c, i) => {
        const k = de + i;
        const t = f - (T13.digita + T13.porLetra * k);
        const o = t < 0 ? 0 : Math.min(1, t / 2);
        const s = t < 0 ? 0.6 : lerp(t, 0, 5, 0.6, 1, Easing.out(Easing.back(2)));
        return <span key={k} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - s) * 30}px) scale(${s})` }}>{c}</span>;
      })}
      {hifen ? <span style={{ opacity: n >= QUEBRA ? 1 : 0 }}>-</span> : null}
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 330, left: 20, right: 20, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", fontSize: 168, letterSpacing: -4, lineHeight: 0.95, textShadow: "0 8px 26px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
      {linha(0, QUEBRA, true)}
      {linha(QUEBRA, PALAVRA.length, false)}
    </div>
  );
};

/** Sublinhado ondulado menta, desenhado da esquerda para a direita. */
const Onda: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0) return null;
  const pts = Array.from({ length: 81 }, (_, i) => {
    const x = 160 + (i / 80) * 760;
    const y = 690 + Math.sin((i / 80) * Math.PI * 7) * 12;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={pts} fill="none" stroke={MENTA} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,.6))" }} />
    </svg>
  );
};

export const B3Titulo: React.FC<{ legenda?: boolean; aj?: Partial<AjusteC13>; log?: boolean }> = ({ legenda = true, aj: ajIn, log }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ, ...ajIn };

  // fundo: o apêndice inflamado, desfocado; no "tirar" sobe e some
  const sai = lerp(f, T13.tirar, T13.tirar + 24, 0, 1, Easing.inOut(Easing.cubic));
  const cab = lerp(f, T13.cabecalho, T13.cabecalho + 7, 0, 1, Easing.out(Easing.cubic));
  const n = Math.max(0, Math.min(PALAVRA.length, Math.floor((f - T13.digita) / T13.porLetra) + 1));
  const onda = lerp(f, fimDigita + 2, fimDigita + 16, 0, 1, Easing.out(Easing.cubic));

  // Lupa: calma, olha para a palavra; boca pela fala
  const cues = visemesFromWords(fala.words, FPS);
  const resp = Math.sin((f / FPS) * 0.5 * 2 * Math.PI);
  const base: Morphs = { smile: 0.5, browUp: 0.25, lookUp: 0, lookRight: 0, blink: autoBlink(f, FPS, 31) };
  const morphs = falando(base, f, cues);
  const olha = lerp(f, 0, 20, 0, 1);
  const pose: Pose = { spine: [0.6 * resp, 0, 0], neck: [0, 0, 0], head: [-2 * olha, 0, 0] };
  // 2026-12-14 (revisão do Tulio): nesta cena a Lupa só fala com o público: braços naturais ao lado do corpo, sem a lupa na mão.
  const esconderLupa = (root: THREE.Object3D) => { root.traverse((o) => { if (o.name.startsWith("mag_")) o.visible = false; }); };
  const posar = (root: THREE.Object3D) => {
    const r = segurarLupa(root, new THREE.Vector3(...aj.vidro), new THREE.Vector3(...aj.normal), aj.polo, aj.lado, { torcao: aj.torcao, rolo: aj.rolo });
    if (log) {
      const h = root.getObjectByName("head");
      console.log(`[c13] vidro ${r.c.toArray().map((v) => v.toFixed(2))} n ${r.n.toArray().map((v) => v.toFixed(2))} cabeça ${h ? h.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)) : "?"}`);
    }
  };

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 40%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      {sai < 1 ? (
        <AbsoluteFill style={{ filter: "blur(14px)", opacity: 0.55 * (1 - sai), transform: `translateY(${-160 * sai}px)` }}>
          <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }}>
            <CamFrente {...camPD(560, 980, 560)} />
            <Luzes />
            <OrgaosB3 inflama={1.12} cor={1} marco={0.0} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true, antialias: true }}>
          <Cam {...aj.cam} />
          <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.9]} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[2.5, 6, 6]} intensity={1.45} color="#fffaf0" />
          <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#5fe3b5" />
          <group scale={CAST_SCALE}>
            <Cast3D id="lupa_v3" scale={1.3} rotY={aj.rotY} morphs={morphs} pose={pose} onPosed={esconderLupa} />
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.55) 0%, rgba(3,40,44,.2) 20%, rgba(3,40,44,0) 34%, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      <div style={{ position: "absolute", top: 190, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 76, color: MENTA, textTransform: "uppercase", letterSpacing: 1, textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: cab, transform: `scale(${0.92 + 0.08 * cab})` }}>
        tratamento padrão
      </div>
      <Palavra n={n} f={f} />
      <Onda k={onda} />
      {legenda ? <Legenda texto={fala.text} palavras={fala.words} /> : null}
      <Audio src={staticFile("voice/apendicite/pt-v4/surpresa3a.mp3")} />
      <Sequence from={T13.cabecalho} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.35} /></Sequence>
      <Sequence from={T13.tirar} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.22} /></Sequence>
      {PALAVRA.split("").map((_, k) => (
        <Sequence key={k} from={Math.round(T13.digita + T13.porLetra * k)} layout="none"><Audio src={staticFile("sfx/type.wav")} volume={0.3} /></Sequence>
      ))}
      <Sequence from={fimDigita + 2} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
