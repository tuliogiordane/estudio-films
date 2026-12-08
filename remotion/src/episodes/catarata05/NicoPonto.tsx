// Ep. 05, trecho "nico-ponto": corte rápido, Nico brinca ao lado da Lupa (mima um pontinho no ar, sem instrumento);
// a Lupa balança a cabeça sorrindo. Câmera fixa. Só gestos de ombro, cotovelo e pescoço.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/nico-ponto.words.json";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, EXPRESSIONS, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Legenda } from "./Legendas";
import { falando } from "./Mergulho";
import { NenaPaciente } from "./Paciente";
import type { Lingua } from "./text";

export const NICO_PONTO05_FRAMES = 93; // duração da decupagem
const FPS = 30;
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const BOCA = visemesFromWords(fala.words, FPS);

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

export const NicoPonto05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // Nico: pergunta olhando para a Lupa, vira para a câmera na piada, a mão faz dois "pontinhos" no ar
  const vira = suave(f, 34, 46);
  const mao = suave(f, 38, 54) * (1 - suave(f, 80, 92));
  const ponto = suave(f, 54, 60) * (1 - suave(f, 76, 80));
  const volta = ((f - 54) / 12) * Math.PI * 2;
  const maoNico: V = [-0.19 - 0.05 * mao + 0.035 * Math.sin(volta) * ponto, 0.66 + 0.58 * mao + 0.04 * (1 - Math.cos(volta)) * ponto, 0.04 + 0.24 * mao];
  const nico: Morphs = { smile: 0.4 + 0.2 * vira, browUp: 0.7 * (1 - vira) + 0.35, blink: autoBlink(f, FPS, 61) };
  // Lupa: olha para ele, depois balança a cabeça sorrindo
  const nega = suave(f, 62, 70) * (1 - suave(f, 86, 92));
  const balanca = Math.sin(((f - 62) / 18) * Math.PI * 2) * 11 * nega;
  const lupa: Morphs = { ...EXPRESSIONS.happy, smile: 0.6 + 0.4 * nega, browUp: 0.3, blink: autoBlink(f, FPS, 25) };
  const queixo = interpolate(f, [0, 8, 20, 34, 50, 62, 78, 92], [0, -4, 1, 0, 3, -2, 1, 0]);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <Cam position={[0, 2.5, 6.7]} target={[0, 1.88, 0.75]} fov={33} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
        <NenaPaciente morphs={{ smile: 0.2, blink: autoBlink(f, FPS, 11) }} />
        <group scale={CAST_SCALE}>
          <Cast3D id="nico_v4" scale={1} position={[-0.28, 0, 0.72]} rotY={0.22} morphs={falando(nico, f, BOCA)} pose={{ head: [queixo, 22 * (1 - vira) + 3, 3 * mao] }} ik={mao > 0 ? { "hand.R": { target: maoNico, pole: [-0.55, 0.75, -0.25] } } : undefined} />
          <Cast3D id="lupa_v3" scale={1} position={[0.29, 0, 0.66]} rotY={-0.26} hide={["mag"]} morphs={lupa} pose={{ head: [4 * nega, -20 * (1 - 0.45 * nega) + balanca, -4 * nega] }} />
        </group>
      </ThreeCanvas>
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("sfx/pop.wav")} volume={0.3} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/nico-ponto.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Nico ponto 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
