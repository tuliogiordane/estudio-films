// Ep. 05, trecho "depois": antes e depois no mesmo ângulo do trecho do cristalino turvo. O "antes" (luz espalhada)
// dá lugar à lente nova; a câmera recua o bastante para mostrar a luz chegando ao fundo do olho e a visão clareia.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/depois.words.json";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho, type Enquadre } from "./Estudo";
import { naTela } from "./Incisao";
import { Etapa, Legenda } from "./Legendas";
import { Olho } from "./Olho";
import { TEXTO, type Lingua } from "./text";
import { Luz, NICO_EM } from "./Turvo";

export const DEPOIS05_FRAMES = 136; // duração da decupagem
const FPS = 30;
const MENTA = "#5fe3b5";
const sombra = "0 4px 14px rgba(0,0,0,.85), 0 2px 3px rgba(0,0,0,.9)";
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
type V = [number, number, number];
/** Ponto de foco no fundo do olho, no meio; o nervo óptico sai de lado. */
const FOVEA = -10.75;

/** Começa no enquadre do "antes" e recua até caber o fundo do olho. */
const enquadre = (f: number): Enquadre => {
  const k = suave(f, 34, 80);
  return { largura: 15.4 + 18.6 * k, centro: [0, 8.9 - 10.4 * k, 0], elev: 15 };
};

const Cam: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(0, 2.3, 3.9);
    camera.fov = 30;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(0, 2.02, 0);
    camera.updateProjectionMatrix();
  });
  return null;
};

/** O que a Vó Nena enxerga: a mesma imagem do trecho do cristalino turvo, agora clareando. */
const Visao: React.FC<{ f: number; titulo: string }> = ({ f, titulo }) => {
  const entra = suave(f, 56, 68) * (1 - suave(f, 128, 136));
  if (entra <= 0) return null;
  const k = 1 - suave(f, 74, 110);
  const W = 350;
  const H = 240;
  return (
    <div style={{ position: "absolute", left: 40, top: 952, width: W, height: H, opacity: entra, transform: `scale(${0.88 + 0.12 * suave(f, 56, 68)})`, borderRadius: 28, overflow: "hidden", border: `6px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.55)", background: "#0b4a50" }}>
      <div style={{ position: "absolute", inset: -24, filter: `blur(${(14 * k).toFixed(2)}px) contrast(${1 - 0.22 * k}) brightness(${1 + 0.06 * k})` }}>
        <ThreeCanvas width={W + 36} height={H + 36} shadows>
          <Cam />
          <color attach="background" args={["#0b4a50"]} />
          <Lights lamp={[0.6, 4.2, 1.4]} />
          <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
          <group scale={CAST_SCALE}>
            <Cast3D id="nico_v4" scale={1} position={[-0.34, 0, 0.1]} rotY={0.18} expression="happy" morphs={{ blink: autoBlink(f, FPS, 5) }} />
            <Cast3D id="lupa_v3" scale={1} position={[0.36, 0, -0.1]} rotY={-0.2} expression="happy" morphs={{ blink: autoBlink(f, FPS, 40) }} />
          </group>
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center" }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#fff", background: "rgba(4,36,40,.82)", borderRadius: 22, padding: "4px 20px 6px" }}>{titulo}</span>
      </div>
    </div>
  );
};

/** Luz que atravessa a lente nova e se junta num ponto no fundo do olho (ilustração). */
const LuzNova: React.FC<{ f: number }> = ({ f }) => {
  const { width, height } = useVideoConfig();
  const chega = suave(f, 46, 92);
  if (chega <= 0) return null;
  const e = enquadre(f);
  const em = (x: number, y: number) => naTela([x, y, 0] as V, e, width, height);
  // reta e simétrica: o raio do meio desce em linha reta e os dos lados se fecham por igual
  const raios = [-1.7, 0, 1.7].map((x) => [em(x, 13.9), em(x, 12.2), em(x * 0.82, 7.7), em(0, FOVEA)]);
  const foco = em(0, FOVEA);
  const bate = suave(f, 86, 100);
  return (
    <svg width={width} height={height} style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="foco">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="1" />
          <stop offset="35%" stopColor="#ffe27a" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffd84a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {raios.map((p, i) => {
        const d = `M${p.map((q) => q.join(" ")).join(" L")}`;
        return (
          <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke="#ffd84a" strokeWidth={16} opacity={0.28} pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - chega)} />
            <path d={d} stroke="#fff6cc" strokeWidth={6} pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - chega)} />
            {chega >= 1 ? <path d={d} stroke="#fff" strokeWidth={8} strokeDasharray="14 62" strokeDashoffset={-f * 3.2} /> : null}
          </g>
        );
      })}
      <circle cx={foco[0]} cy={foco[1]} r={30 + 40 * bate} fill="url(#foco)" opacity={bate} />
    </svg>
  );
};

export const Depois05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const troca = suave(f, 16, 32);
  const o = tween(f, 28, 38, 0, 1) * (1 - suave(f, 128, 136));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho vista="corte" enquadre={enquadre(f)} desenho={<Olho conteudo="lente" nervoDeLado />} />
      <LuzNova f={f} />
      {troca < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - troca }}>
          <EstudoOlho vista="corte" turvo={1} />
          <Luz f={NICO_EM + 40 + f} />
        </AbsoluteFill>
      ) : null}
      <Etapa texto={tx.etapaResultado} entra={-20} />
      <div style={{ position: "absolute", top: 192, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${(1 - tween(f, 28, 38, 0, 1)) * 18}px)`, fontFamily: FONT, fontWeight: 900, color: "#fff", textShadow: sombra }}>
        <div style={{ fontSize: 56, color: "#ffd84a", lineHeight: 1.1 }}>{tx.depois}</div>
        <div style={{ fontSize: 82, lineHeight: 1.12 }}>{tx.nova}</div>
      </div>
      <Visao f={f} titulo={tx.visao} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/depois.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("sfx/rewind.wav")} volume={0.2} />
      <Sequence from={28} layout="none">
        <Audio src={staticFile("sfx/shimmer.wav")} volume={0.35} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Depois 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
