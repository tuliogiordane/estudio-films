// Ep. 13, CORTE 1 "Acordado": 1 gancho/capa (PM, plongée, parado 1 s e dolly in) → 2 nome (PC, arco de 25°, a Lupa entra no quadro
// com o arco) → a câmera sobe em grua por cima do pano até o zenital (o corte 2 começa exatamente dali).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { CerebroMapa, type V3 } from "./Cerebro";
import { Chamada, FALAS, FPS, framesDe, K, lerp, mix3, mixOrbita, orbita, PopupLupa, qp, Som, SombraTopo, Trilha, type Orbita } from "./Comum";
import { BalaoReticencias, Etapa, TituloCapa } from "./Hud";
import { Camera, LuzesMapa, Palco } from "./Palco";
import { Apoios, CABECA, NicoDeitado, SalaCenario, Tenda } from "./Sala";
import { ix, LANG, voz } from "./lang";
import { T } from "./text";

const tx = T(LANG);
export const F_GANCHO = framesDe(FALAS.gancho);
export const F_NOME = framesDe(FALAS.nome);
export const C1_FRAMES = F_GANCHO + F_NOME;
const GRUA = 36;

const C = CABECA;
/** Capa: levemente de cima, com 20° de roll para o rosto deitado não parecer torto. */
export const CAPA: Orbita = { alvo: [C[0] + 0.07, C[1] + 0.13, 0.1], yaw: 4, pitch: 10, dist: 2.5, fov: 34, roll: 20 };
const PERTO: Orbita = { alvo: [C[0] + 0.04, C[1] + 0.09, 0.1], yaw: 2, pitch: 10, dist: 2.2, fov: 34, roll: 16 };
const PC0: Orbita = { alvo: [C[0] - 0.08, C[1] + 0.12, 0.1], yaw: 16, pitch: 8, dist: 2.45, fov: 34, roll: 6 };
const PC1: Orbita = { alvo: [C[0] - 0.2, C[1] + 0.15, 0.1], yaw: -9, pitch: 8, dist: 2.95, fov: 34, roll: 0 };
/** Fim da grua: zenital sobre a janela do pano (o corte 2 parte daqui). */
export const TOPO: Orbita = { alvo: [C[0], C[1] + 0.39, 0.08], yaw: 0, pitch: 90, dist: 1.9, fov: 34, roll: 0 };

/** Fundo petróleo atrás do paciente (contraste para a capa e o holograma). */
export const Fundo: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <mesh position={[0, 1.7, -0.75]}>
    <planeGeometry args={[7, 2.4]} />
    <meshBasicMaterial color="#0d565c" transparent opacity={o} />
  </mesh>
);

/** A sala com o Nico deitado, igual em todas as tomadas. */
export const Mesa: React.FC<{ morphs: Morphs; pose?: Pose; janela?: number; fundo?: number; children?: React.ReactNode }> = ({ morphs, pose, janela = 0.5, fundo = 1, children }) => (
  <>
    <SalaCenario semLuminarias />
    <group scale={K}>
      {fundo > 0 && <Fundo o={fundo} />}
      <Apoios />
      <NicoDeitado morphs={morphs} pose={pose} />
      <Tenda janela={janela} avanco={0.46} />
      {children}
    </group>
  </>
);

/** Mapa de luzes flutuando acima do pano: desenho holográfico do hemisfério esquerdo, com facho até o campo. */
const Holograma: React.FC<{ f: number; desce: number }> = ({ f, desce }) => (
  <div style={{ position: "absolute", left: 520, top: 565 + 6 * Math.sin(f / 14), width: 540, height: 400, transform: `scale(${1 + 0.06 * desce})` }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 46% at 50% 45%, rgba(3,30,34,.75) 0%, rgba(3,30,34,.45) 60%, rgba(3,30,34,0) 100%)" }} />
    <svg width={540} height={400} style={{ position: "absolute", inset: 0 }}>
      <path d="M110 215 L250 385 L300 385 L450 215 Z" fill="rgba(95,227,181,.16)" />
      <ellipse cx="275" cy="385" rx="46" ry="10" fill="none" stroke="#5fe3b5" strokeWidth="5" />
    </svg>
    <ThreeCanvas width={540} height={400} style={{ position: "absolute", inset: 0 }} gl={{ alpha: true }}>
      <Camera position={[0, 0.05, 2.35]} target={[0, 0, 0]} fov={30} />
      <LuzesMapa />
      <CerebroMapa modo="holo" acesas={{ fala: 1, mover: 0.55, sentir: 0.25 }} rotation={[0, -Math.PI / 2 + 0.06 * Math.sin(f / 30), 0]} />
    </ThreeCanvas>
  </div>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const fala = FALAS.gancho;
  const d = lerp(f, 30, F_GANCHO, 0, 1, Easing.inOut(Easing.sin));
  const cam = orbita(mixOrbita(CAPA, PERTO, d));
  // o Nico "conversa" sem voz: boca mexe, sobrancelhas acompanham, pisca (nunca no quadro 0)
  const fala_boca = f < 3 ? 0.25 : Math.max(0, Math.sin(f * 0.75) * 0.6 + Math.sin(f * 0.29) * 0.3);
  const nico: Morphs = { smile: 0.4, open: 0.12 + 0.4 * fala_boca, browUp: 0.3 + 0.15 * Math.sin(f / 17), blink: f < 30 ? 0 : autoBlink(f, FPS, 50) };
  return (
    <AbsoluteFill>
      <Palco cam={cam} luzes="sala" fundo="#0b4a50">
        <Mesa morphs={nico} janela={0.75 + 0.2 * Math.sin(f / 9)} />
      </Palco>
      <SombraTopo />
      <TituloCapa texto={tx.gancho} top={312} />
      <Holograma f={f} desce={d} />
      <BalaoReticencias x={840} y={1140} f={f + 10} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile(voz("gancho"))} />
    </AbsoluteFill>
  );
};

/** Posições da Lupa (metros da sala): em pé além da cabeceira, virada para o Nico e um pouco para a câmera. */
const LUPA_POS: V3 = [-1.2, 0, 0.12];
const VIDRO0: V3 = [-1.02, 1.3, 0.55];
const VIDRO1: V3 = [-0.98, 1.68, 0.5];

const Nome: React.FC = () => {
  const f = useCurrentFrame();
  const fala = FALAS.nome;
  const boca = visemesFromWords(fala.words, FPS);
  const sobe = lerp(f, 40, 75, 0, 1);
  const arco = lerp(f, 14, 80, 0, 1);
  const fim = F_NOME;
  const g = lerp(f, fim - GRUA, fim - 1, 0, 1, Easing.inOut(Easing.cubic));
  const base = mixOrbita(PERTO, PC0, lerp(f, 0, 14, 0, 1));
  const antes = mixOrbita(base, PC1, arco);
  const cam = orbita(mixOrbita(antes, TOPO, g));
  const lupa = falando({ smile: 0.55, browUp: 0.25, lookLeft: 0, blink: autoBlink(f, FPS, 19) }, f, boca);
  const olha = lerp(f, 58, 72, 0, 1);
  const nico: Morphs = { smile: 0.3 + 0.25 * olha, browUp: 0.25, lookLeft: 0.8 * olha, blink: f > 88 && f < 95 ? Math.sin(((f - 88) / 6) * Math.PI) : autoBlink(f, FPS, 70) };
  const posarLupa = (root: THREE.Object3D) => {
    segurarLupa(root, new THREE.Vector3(...mix3(VIDRO0, VIDRO1, sobe)).multiplyScalar(K), new THREE.Vector3(0.2, 0.2, 1), [0.3, 0.6, 0.6], [0, 0, 0], { torcao: 0, rolo: 2.3 });
  };
  const hud = 1 - lerp(f, fim - GRUA, fim - GRUA + 10, 0, 1);
  return (
    <AbsoluteFill>
      <Palco cam={cam} luzes="sala" fundo="#0b4a50">
        <Mesa morphs={nico} janela={0.5 + 0.5 * g} fundo={1 - lerp(g, 0.55, 0.9, 0, 1)}>
          <group position={LUPA_POS}>
            <Cast3D id="lupa_v3" scale={1} rotY={0.85} hide={["mag_shine"]} morphs={lupa} pose={{ head: [10, 0, 0], spine: [4, 0, 0] }} onPosed={posarLupa} />
          </group>
        </Mesa>
      </Palco>
      <AbsoluteFill style={{ opacity: hud }}>
        <SombraTopo />
        <Etapa texto={tx.etapa1} />
        <Chamada texto={tx.nome} f={f} entra={qp(fala, ix(2, 2))} />
      </AbsoluteFill>
      <PopupLupa fala={fala} f={f} sai={24} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile(voz("nome"))} />
    </AbsoluteFill>
  );
};

export const Corte1: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    <Sequence durationInFrames={F_GANCHO}><Gancho /></Sequence>
    <Sequence from={F_GANCHO} durationInFrames={F_NOME}><Nome /></Sequence>
    <Trilha total={C1_FRAMES} />
    <Som de={30} arq="identidade/zoom-entra" vol={0.3} />
    <Som de={F_GANCHO} arq="whoosh" vol={0.16} />
    <Som de={F_GANCHO + qp(FALAS.nome, ix(2, 2))} arq="identidade/rotulo" vol={0.35} />
    <Som de={C1_FRAMES - GRUA} arq="identidade/zoom-sai" vol={0.3} />
  </AbsoluteFill>
);
