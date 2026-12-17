// Ep. 07 v2 (cesárea, "álbum da espera"): base comum. Código novo; nada de src/episodes/cesarea07/.
// Unidades: METROS DA SALA; o grupo do elenco/cenário aplica CAST_SCALE (1,5). Câmeras também em metros da sala.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs, type WordTiming } from "../../brand/expressions";
import { CamC, LuzesSala, type V3 } from "../miopia10/BlocoCSala";
import { falando } from "../catarata05/Mergulho";
import { Legenda } from "../catarata05/Legendas";
import { FONT } from "../../common/fonts";
import { Quarto } from "./Quarto";

export type { V3 };
export const FPS = 30;
export const MENTA = "#5fe3b5";
export const M = (p: V3): V3 => [p[0] * CAST_SCALE, p[1] * CAST_SCALE, p[2] * CAST_SCALE];
export type Cam = { position: V3; target: V3; fov: number; roll?: number };
export const mcam = (c: Cam): Cam => ({ ...c, position: M(c.position), target: M(c.target) });

/** Falas (vozes aprovadas pt-v4). Duração do plano = voz + 0,3 s. */
export type Fala = { text: string; words: WordTiming[]; duration: number };
export const frames = (f: Fala, extra = 0.3) => Math.ceil((f.duration + extra) * FPS);

export const ESC = 1.3;
export const BEL_LIFT = 0.12;

/** Luzes macias para o quarto de bebê (quente) */
export const LuzesQuarto: React.FC = () => (
  <>
    <hemisphereLight args={["#fff6ea", "#9fd8cc", 1.0]} />
    <ambientLight intensity={0.5} />
    <directionalLight position={[3, 5, 5]} intensity={1.6} color="#fff3df" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0004} />
    <directionalLight position={[-4, 3, 3]} intensity={0.5} color="#bfeee0" />
    <pointLight position={[1.4, 2.3, 1.5]} intensity={1.0} distance={6} color="#ffe6b8" />
  </>
);

export const Palco: React.FC<{ cen: "quarto" | "centro" | "neutro"; cam: Cam; children?: React.ReactNode; mundo?: React.ReactNode; fundo?: string; esconde?: string[]; teto?: boolean }> = ({ cen, cam, children, mundo, fundo, esconde = [], teto = false }) => {
  const { width, height } = useVideoConfig();
  const bg = fundo ?? (cen === "quarto" ? "#f4e3c8" : cen === "centro" ? "#0b4a50" : "#0b4a50");
  const c = mcam(cam);
  return (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[bg]} />
        <CamC {...c} />
        {cen === "quarto" ? <LuzesQuarto /> : <LuzesSala quente={cen === "centro" ? [0.6, 3.4, 0.4] : undefined} />}
        {cen === "quarto" && <group scale={CAST_SCALE}><Quarto /></group>}
        {cen === "centro" && <Cenario3D id="cenario_centro_v1" hide={[...(teto ? [] : ["Ceiling", "CeilPanel"]), "TblSideRail", "TowerCable", ...esconde]} />}
        {mundo}
        <group scale={CAST_SCALE}>{children}</group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

type P = { morphs?: Morphs; pose?: Pose; pos?: V3; rotY?: number; ik?: Record<string, { target: V3; pole?: V3 }>; hide?: string[]; barriga?: number };
export const Bel: React.FC<P> = ({ morphs, pose, pos = [0, 0, 0], rotY = 0, ik, hide, barriga = 1 }) => (
  <Cast3D id="bel_v14" scale={ESC} position={pos} rotY={rotY} lift={BEL_LIFT} hide={hide} morphs={{ "Gestação avançada": barriga, ...morphs }} pose={pose} ik={ik} />
);
export const Lupa: React.FC<P> = ({ morphs, pose, pos = [0, 0, 0], rotY = 0, ik, hide = [] }) => (
  <Cast3D id="lupa_v3" scale={ESC} position={pos} rotY={rotY} hide={["mag", ...hide]} morphs={morphs} pose={pose} ik={ik} />
);
export const Pipo: React.FC<P> = ({ morphs, pose, pos = [0, 0, 0], rotY = 0, ik, hide = [] }) => (
  <Cast3D id="pipo_v3" scale={ESC} position={pos} rotY={rotY} hide={["balloon", ...hide]} morphs={morphs} pose={pose} ik={ik} />
);

/** Rosto falando: base + boca pelas palavras */
export const rostoFala = (base: Morphs, f: number, fala: Fala | null, off = 0): Morphs => {
  const b = { ...base, blink: autoBlink(f + off, FPS, 5 + off) };
  return fala ? falando(b, f, visemesFromWords(fala.words, FPS)) : b;
};

export const Callout: React.FC<{ texto: string; top?: number; entra?: number }> = ({ texto, top = 150, entra = 4 }) => {
  const f = useCurrentFrame();
  const o = Math.min(1, Math.max(0, (f - entra) / 8));
  return (
    <div style={{ position: "absolute", top, left: 50, right: 80, fontFamily: FONT, fontWeight: 900, fontSize: texto.length > 20 ? 68 : 80, lineHeight: 1.08, textAlign: "center", color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,.9)", opacity: o, transform: `translateY(${(1 - o) * -20}px)` }}>{texto}</div>
  );
};

/** Casca de um plano: fala + legenda + efeito */
export const Plano: React.FC<{ id: string; fala: Fala; sfx?: string; sfxVol?: number; callout?: string; calloutTop?: number; semLegenda?: boolean; children: React.ReactNode; veu?: boolean }> = ({ id, fala, sfx, sfxVol = 0.2, callout, calloutTop, semLegenda, children, veu = true }) => (
  <AbsoluteFill>
    {children}
    {veu && <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(3,32,35,.62),transparent 26%,transparent 72%,rgba(3,32,35,.4))", pointerEvents: "none" }} />}
    {callout && <Callout texto={callout} top={calloutTop} />}
    {!semLegenda && <Legenda texto={fala.text} palavras={fala.words} />}
    <Audio src={staticFile(`voice/cesarea/pt-v4/${id}.mp3`)} />
    {sfx && <Audio src={staticFile(`sfx/identidade/${sfx}.wav`)} volume={sfxVol} />}
  </AbsoluteFill>
);

/** Interpola uma câmera entre dois enquadramentos (suave) */
export const camLerp = (f: number, dur: number, a: Cam, b: Cam): Cam => {
  const t = Math.min(1, Math.max(0, f / dur));
  const s = t * t * (3 - 2 * t);
  const l = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * s, x[1] + (y[1] - x[1]) * s, x[2] + (y[2] - x[2]) * s];
  return { position: l(a.position, b.position), target: l(a.target, b.target), fov: a.fov + (b.fov - a.fov) * s, roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * s };
};
