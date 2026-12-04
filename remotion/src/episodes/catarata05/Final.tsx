// Ep. 05, trechos "aviso" e "cta": de volta ao centro cirúrgico, Vó Nena de pé com os óculos ao lado da Lupa.
// No aviso a câmera fica parada; na chamada ela chega um pouco mais perto da Lupa, que mostra a palavra na tela.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import falaAviso from "../../../public/voice/catarata-guia/pt-ritmo/aviso.words.json";
import falaCta from "../../../public/voice/catarata-guia/pt-ritmo/cta-v2.words.json";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, EXPRESSIONS, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Legenda } from "./Legendas";
import { falando } from "./Mergulho";
import { TEXTO, type Lingua } from "./text";

export const AVISO05_FRAMES = 138; // durações da decupagem
export const CTA05_FRAMES = 123;
/** Quadro em que a Lupa diz "LENTE". */
const PALAVRA_EM = 92;
const FPS = 30;
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const BOCA_AVISO = visemesFromWords(falaAviso.words, FPS);
const BOCA_CTA = visemesFromWords(falaCta.words, FPS);

const Cam: React.FC<{ position: V; target: V; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

const Dupla: React.FC<{ f: number; k: number; lupa: Morphs; nena: Morphs; lupaPose: Pose; nenaPose: Pose; ik?: Record<string, { target: V; pole?: V }> }> = ({ k, lupa, nena, lupaPose, nenaPose, ik }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={["#0b4a50"]} />
      <Cam position={mix([0, 2.5, 6.8], [0.07, 2.5, 6.4], k)} target={mix([0, 1.88, 0.75], [0.05, 1.94, 0.75], k)} fov={33} />
      <Lights lamp={[0.6, 4.2, 1.4]} />
      <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
      <group scale={CAST_SCALE}>
        <Cast3D id="nena_v4" scale={1} position={[-0.28, 0, 0.72]} rotY={0.2} morphs={nena} pose={nenaPose} />
        <Cast3D id="lupa_v3" scale={1} position={[0.29, 0, 0.66]} rotY={-0.22} hide={["mag"]} morphs={lupa} pose={lupaPose} ik={ik} />
      </group>
    </ThreeCanvas>
  );
};

/** Fusão curta pelo verde escuro nas pontas do trecho. */
const Fusao: React.FC<{ f: number; fim: number }> = ({ f, fim }) => {
  const o = Math.max(1 - tween(f, 0, 6, 0, 1), tween(f, fim - 7, fim - 1, 0, 1));
  return <AbsoluteFill style={{ background: "#0b4a50", opacity: o }} />;
};

const Rotulagem: React.FC<{ lingua: string; f: number }> = ({ lingua, f }) =>
  lingua ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#0b4a50" }}>{lingua} · quadro {f}</div> : null;

export const Aviso05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const lupa = falando({ ...EXPRESSIONS.happy, smile: 0.5, blink: autoBlink(f, FPS, 31) }, f, BOCA_AVISO);
  const nena: Morphs = { smile: 0.55, blink: autoBlink(f, FPS, 9) };
  const olha = suave(f, 80, 96) * (1 - suave(f, 116, 130)); // Vó Nena confere com a Lupa em "médico"
  const aceno = interpolate(f, [92, 100, 108, 116, 124], [0, 7, -1, 5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = tween(f, 6, 18, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Dupla f={f} k={0} lupa={lupa} nena={nena} lupaPose={{ head: [interpolate(f, [0, 20, 40, 60, 80, 100, 137], [0, 3, -1, 2, -1, 2, 0]), -4 - 12 * olha, 0] }} nenaPose={{ head: [aceno, 6 + 16 * olha, 0] }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 262, textAlign: "center", opacity: o }}>
        <div style={{ display: "inline-block", background: "rgba(4,36,40,.86)", border: "3px solid #5fe3b5", borderRadius: 30, padding: "20px 36px 22px", fontFamily: FONT, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: "#fff", whiteSpace: "pre-line" }}>{tx.aviso}</div>
      </div>
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-ritmo/aviso.mp3")} />
      <Legenda texto={falaAviso.text} palavras={falaAviso.words} />
      <Fusao f={f} fim={AVISO05_FRAMES} />
      <Rotulagem lingua={rotulo ? "Aviso 05" : ""} f={f} />
    </AbsoluteFill>
  );
};

export const Cta05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const sobe = suave(f, 56, 86); // o braço sobe num gesto só, de ombro e cotovelo
  const lupa = falando({ ...EXPRESSIONS.happy, smile: 0.6, browUp: 0.3 * sobe, blink: autoBlink(f, FPS, 31) }, f, BOCA_CTA);
  const nena: Morphs = { smile: 0.55 + 0.25 * sobe, browUp: 0.35 * sobe, blink: autoBlink(f, FPS, 9) };
  const mao: V = [0.2 + 0.05 * sobe, 0.68 + 0.7 * sobe, 0.05 + 0.25 * sobe + 0.12 * Math.sin(Math.PI * sobe)];
  const entra = tween(f, PALAVRA_EM, PALAVRA_EM + 10, 0, 1, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Dupla f={f} k={suave(f, 0, 110)} lupa={lupa} nena={nena} lupaPose={{ head: [-5 * sobe, -4, 3 * sobe] }} nenaPose={{ head: [-6 * sobe, 6 + 10 * sobe, 0] }} ik={sobe > 0 ? { "hand.L": { target: mao, pole: [0.48, 0.7, -0.02] } } : undefined} />
      {f >= PALAVRA_EM ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 222, textAlign: "center", transform: `scale(${0.6 + 0.4 * entra})`, opacity: Math.min(1, entra), fontFamily: FONT, fontWeight: 900, color: "#fff" }}>
          <div style={{ display: "inline-block", background: "rgba(4,36,40,.92)", borderRadius: 40, padding: "20px 60px 28px", boxShadow: "0 16px 40px rgba(0,0,0,.35)" }}>
            <div style={{ fontSize: 58, lineHeight: 1.1 }}>{tx.comente}</div>
            <div style={{ fontSize: 156, lineHeight: 1.05, color: "#ffd84a" }}>{tx.palavra}</div>
          </div>
        </div>
      ) : null}
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-ritmo/cta-v2.mp3")} />
      <Legenda texto={falaCta.text} palavras={falaCta.words} />
      <Sequence from={PALAVRA_EM} layout="none">
        <Audio src={staticFile("sfx/ding.wav")} volume={0.3} />
      </Sequence>
      <Fusao f={f} fim={CTA05_FRAMES} />
      <Rotulagem lingua={rotulo ? "Chamada 05" : ""} f={f} />
    </AbsoluteFill>
  );
};
