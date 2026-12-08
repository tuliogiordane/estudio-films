// Ep. 05, gancho: o quadro 0 é a capa aprovada (B). Depois a ponta sai pelo próprio eixo, a câmera recua um pouco
// do olho, a visão embaça e abre para o rosto da Vó Nena deitada, com a pergunta ainda na tela.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/catarata-guia/pt-eleven/hook.words.json";
import { autoBlink } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { CenaOlho, Pergunta, Sombra, SOMBRA_CAPA } from "./Capa";
import { Legenda } from "./Legendas";
import { CenaPaciente } from "./Paciente";
import { TEXTO, type Lingua } from "./text";

export const GANCHO05_FRAMES = 138; // duração da decupagem
const FPS = 30;
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// câmera do lado dos pés (a mesma direção do close já aprovado): o rosto aparece em pé na tela
const POS: V = [0.38, 3.55, -0.68];
const ALVO: V = [1.62, 1.97, -0.13];

export const Gancho05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rosto = suave(f, 66, 90);
  const embaca = 22 * suave(f, 46, 80);
  const limpa = 22 * (1 - suave(f, 72, 100));
  const longe = suave(f, 66, GANCHO05_FRAMES);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {rosto < 1 ? (
        <AbsoluteFill style={{ filter: embaca > 0 ? `blur(${embaca.toFixed(2)}px)` : undefined }}>
          <CenaOlho largura={38 + 10 * suave(f, 14, 84)} y={1000} operando recuo={suave(f, 14, 52)} />
        </AbsoluteFill>
      ) : null}
      {rosto > 0 ? (
        <AbsoluteFill style={{ opacity: rosto, filter: limpa > 0 ? `blur(${limpa.toFixed(2)}px)` : undefined }}>
          <ThreeCanvas width={width} height={height} shadows>
            <color attach="background" args={["#0b4a50"]} />
            <CenaPaciente cam={{ position: mix(mix(POS, ALVO, 0.1), mix(POS, ALVO, -0.16), longe), target: ALVO, fov: 33 }} morphs={{ browUp: 0.45, wide: 0.25, smile: 0.15, blink: autoBlink(f, FPS, 17) }} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      <Sombra css={SOMBRA_CAPA} />
      <Pergunta topo={330} linhas={TEXTO[lingua].pergunta} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.12} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/hook.mp3")} />
      {/* sem legenda no quadro 0: ele é a capa do feed */}
      {f > 0 ? <Legenda texto={fala.text} palavras={fala.words} /> : null}
      <Sequence from={15} layout="none">
        <Audio src={staticFile("sfx/shimmer-dull.wav")} volume={0.25} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Gancho 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
