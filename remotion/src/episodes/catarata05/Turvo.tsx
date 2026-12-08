// Ep. 05, trechos "turvo" (0–167) e "nico-janela" (167–234). Continua do último quadro do Mergulho05.
// Câmera fixa no olho em corte. O cristalino claro dá lugar ao turvo aos poucos (fusão de dois desenhos do mesmo olho);
// um quadro pequeno mostra a visão embaçando junto; depois a luz entra pela córnea e se espalha (ilustração).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import falaNico from "../../../public/voice/catarata-guia/pt-eleven/nico-janela.words.json";
import falaTurvo from "../../../public/voice/catarata-guia/pt-eleven/turvo.words.json";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho } from "./Estudo";
import { Etapa, Legenda, MiniaturaNena, Rotulo } from "./Legendas";
import { falando } from "./Mergulho";
import { TEXTO, type Lingua } from "./text";

export const NICO_EM = 167; // durações da decupagem: 167 + 67
export const TURVO05_FRAMES = NICO_EM + 67;

const FPS = 30;
const MENTA = "#5fe3b5";
const sombra = "0 4px 14px rgba(0,0,0,.85), 0 2px 3px rgba(0,0,0,.9)";
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

/** 0 = cristalino claro, 1 = turvo. Muda enquanto a Lupa diz "esse cristalino fica turvo". */
const turvacao = (f: number) => suave(f, 36, 104);
/** Embaçado da visão (px): acompanha o cristalino e completa em "a visão pode ficar embaçada". */
const embaco = (f: number) => 6 * turvacao(f) + 8 * suave(f, 100, 148);

const Cam: React.FC<{ position: [number, number, number]; target: [number, number, number]; fov: number }> = ({ position, target, fov }) => {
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

const Sala: React.FC = () => (
  <>
    <color attach="background" args={["#0b4a50"]} />
    <Lights lamp={[0.6, 4.2, 1.4]} />
    <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
  </>
);

/** O que a Vó Nena enxerga (a equipe na sala), cada vez mais embaçado. */
const Visao: React.FC<{ f: number; titulo: string }> = ({ f, titulo }) => {
  const entra = suave(f, 34, 46);
  const sai = 1 - suave(f, NICO_EM - 8, NICO_EM);
  const b = embaco(f);
  const k = b / 14;
  const W = 540;
  const H = 292;
  return (
    <div style={{ position: "absolute", left: 230, top: 246, width: W, height: H, opacity: entra * sai, transform: `scale(${0.86 + 0.14 * entra})`, borderRadius: 30, overflow: "hidden", border: `6px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.55)", background: "#0b4a50" }}>
      <div style={{ position: "absolute", inset: -24, filter: `blur(${b.toFixed(2)}px) contrast(${1 - 0.22 * k}) brightness(${1 + 0.06 * k})` }}>
        <ThreeCanvas width={W + 36} height={H + 36} shadows>
          <Cam position={[0, 2.3, 3.9]} target={[0, 2.02, 0]} fov={30} />
          <Sala />
          <group scale={CAST_SCALE}>
            <Cast3D id="nico_v4" scale={1} position={[-0.34, 0, 0.1]} rotY={0.18} expression="happy" morphs={{ blink: autoBlink(f, FPS, 5) }} />
            <Cast3D id="lupa_v3" scale={1} position={[0.36, 0, -0.1]} rotY={-0.2} expression="happy" morphs={{ blink: autoBlink(f, FPS, 40) }} />
          </group>
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center" }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#fff", background: "rgba(4,36,40,.82)", borderRadius: 24, padding: "5px 22px 7px" }}>{titulo}</span>
      </div>
    </div>
  );
};

/** Caminho da luz sobre o corte (coordenadas de tela): entra reta pela córnea, converge e se espalha no cristalino turvo. */
export const Luz: React.FC<{ f: number }> = ({ f }) => {
  const { width, height } = useVideoConfig();
  const t = f - NICO_EM;
  if (t < 0) return null;
  const chega = suave(t, 1, 19); // do alto até o cristalino
  const espalha = suave(t, 15, 38);
  const raios: [number, number][][] = [
    [[425, 440], [425, 585], [482, 862], [492, 915]],
    [[540, 440], [540, 556], [540, 840], [540, 925]],
    [[655, 440], [655, 585], [598, 862], [588, 915]],
  ];
  const caminho = (p: [number, number][]) => `M${p.map((q) => q.join(" ")).join(" L")}`;
  const corre = -t * 3.2;
  return (
    <AbsoluteFill>
      <svg width={width} height={height}>
        <defs>
          <radialGradient id="clarao">
            <stop offset="0%" stopColor="#fff3b8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fff3b8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={540} cy={935} rx={230} ry={96} fill="url(#clarao)" opacity={0.75 * espalha} />
        {raios.map((p, i) => (
          <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={caminho(p)} stroke="#ffd84a" strokeWidth={18} opacity={0.28} pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - chega)} />
            <path d={caminho(p)} stroke="#fff6cc" strokeWidth={7} pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - chega)} />
            {chega >= 1 ? <path d={caminho(p)} stroke="#fff" strokeWidth={9} strokeDasharray="14 62" strokeDashoffset={corre} /> : null}
          </g>
        ))}
        {raios.map((p, i) =>
          [-62, -37, -13, 11, 36, 60].map((ang, k) => {
            const [x, y] = p[3];
            const a = ((ang + (i - 1) * 9 + ((i + k) % 3) * 4) * Math.PI) / 180;
            const len = (220 + ((i * 5 + k * 7) % 6) * 30) * espalha;
            const x2 = x + Math.sin(a) * len;
            const y2 = y + Math.cos(a) * len;
            return (
              <g key={`${i}-${k}`} opacity={espalha > 0 ? 1 : 0} strokeLinecap="round">
                <linearGradient id={`e${i}${k}`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x2} y2={y2 + 0.1}>
                  <stop offset="0%" stopColor="#fff1b0" stopOpacity="1" />
                  <stop offset="55%" stopColor="#ffe27a" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#ffd84a" stopOpacity="0" />
                </linearGradient>
                <line x1={x} y1={y} x2={x2} y2={y2} stroke={`url(#e${i}${k})`} strokeWidth={17} opacity={0.22} />
                <line x1={x} y1={y} x2={x2} y2={y2} stroke={`url(#e${i}${k})`} strokeWidth={7} />
                <line x1={x} y1={y} x2={x2} y2={y2} stroke={`url(#e${i}${k})`} strokeWidth={5} strokeDasharray="10 44" strokeDashoffset={corre} />
              </g>
            );
          }),
        )}
      </svg>
    </AbsoluteFill>
  );
};

const BOCA_NICO = visemesFromWords(falaNico.words, FPS);

/** Nico no quadro pequeno: só cabeça e pescoço se mexem, pouco (um "ah!" e um aceno). */
const QuadroNico: React.FC<{ f: number }> = ({ f }) => {
  const t = f - NICO_EM;
  if (t < 0) return null;
  const entra = tween(t, 0, 9, 0, 1, Easing.out(Easing.back(1.6)));
  const ah = suave(t, 0, 6) * (1 - suave(t, 12, 22));
  const fala = suave(t, 44, 54);
  const base: Morphs = { smile: 0.45, browUp: 0.35 + 0.65 * ah + 0.3 * fala, wide: 0.5 * ah, blink: t < 30 ? 0 : autoBlink(t, FPS, 60) };
  const queixo = interpolate(t, [0, 7, 18, 38, 46, 58, 67], [0, -5, 1, 0, 6, 0, 1], { extrapolateRight: "clamp" });
  const D = 252;
  return (
    <div style={{ position: "absolute", left: 50, top: 972, width: D, height: D, borderRadius: "50%", overflow: "hidden", border: `8px solid ${MENTA}`, boxShadow: "0 14px 36px rgba(0,0,0,.6)", transform: `scale(${entra})`, background: "#0b4a50" }}>
      <ThreeCanvas width={D} height={D} shadows>
        <Cam position={[0.12, 2.36, 2.5]} target={[0, 2.27, 0]} fov={21} />
        <color attach="background" args={["#8fc9c2"]} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <group scale={CAST_SCALE}>
          <Cast3D id="nico_v4" scale={1} rotY={0.22} expression="neutral" morphs={falando(base, t, BOCA_NICO)} pose={{ head: [queixo, -6 * fala, 4 * ah] }} />
        </group>
      </ThreeCanvas>
    </div>
  );
};

const Antes: React.FC<{ f: number; kicker: string; texto: string }> = ({ f, kicker, texto }) => {
  const o = tween(f, NICO_EM, NICO_EM + 8, 0, 1);
  return (
    <div style={{ position: "absolute", top: 238, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 18}px)`, fontFamily: FONT, fontWeight: 900, color: "#fff", textShadow: sombra }}>
      <div style={{ fontSize: 56, color: "#ffd84a", lineHeight: 1.1 }}>{kicker}</div>
      <div style={{ fontSize: 82, lineHeight: 1.12 }}>{texto}</div>
    </div>
  );
};

export const Turvo05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const t = turvacao(f);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho vista="corte" turvo={0} />
      <AbsoluteFill style={{ opacity: t }}>
        <EstudoOlho vista="corte" turvo={1} />
      </AbsoluteFill>
      <Luz f={f} />
      <Etapa texto={tx.etapa1} entra={-20} />
      <div style={{ opacity: 1 - suave(f, NICO_EM - 8, NICO_EM) }}>
        <MiniaturaNena entra={-20} nome={tx.vo} />
      </div>
      {f < 34 ? (
        <AbsoluteFill style={{ opacity: 1 - suave(f, 20, 32) }}>
          <Rotulo texto={tx.cristalino} entra={-20} ponto={[668, 925]} />
        </AbsoluteFill>
      ) : null}
      <Visao f={f} titulo={tx.visao} />
      {f < NICO_EM ? (
        <AbsoluteFill style={{ opacity: 1 - suave(f, NICO_EM - 8, NICO_EM) }}>
          <Rotulo texto={tx.catarata} entra={70} ponto={[600, 1042]} topo={1126} abaixo />
        </AbsoluteFill>
      ) : (
        <Antes f={f} kicker={tx.antes} texto={tx.turvo} />
      )}
      <QuadroNico f={f} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={(q) => 0.22 * Math.min(1, q / 8)} />
      <Sequence durationInFrames={NICO_EM} layout="none">
        <Audio src={staticFile("voice/catarata-guia/pt-eleven/turvo.mp3")} />
        <Legenda texto={falaTurvo.text} palavras={falaTurvo.words} />
      </Sequence>
      <Sequence from={70} layout="none">
        <Audio src={staticFile("sfx/shimmer-dull.wav")} volume={0.3} />
      </Sequence>
      <Sequence from={NICO_EM} layout="none">
        <Audio src={staticFile("sfx/pop.wav")} volume={0.3} />
        <Audio src={staticFile("voice/catarata-guia/pt-eleven/nico-janela.mp3")} />
        <Legenda texto={falaNico.text} palavras={falaNico.words} />
      </Sequence>
      <Sequence from={TURVO05_FRAMES - 10} layout="none">
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Turvo 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
