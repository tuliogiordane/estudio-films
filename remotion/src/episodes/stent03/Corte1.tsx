// Ep. 03, CORTE 1 (gancho até o Nico encanador): 6 falas com voz v4, legenda palavra a palavra, janelas (Lupa, Nena, Nico) e adesivos
// de humor só em popup, como no Ep. 05. A Vó Nena aparece o tempo todo: deitada no gancho/mergulho e numa janela ao vivo nos planos internos.
//   npx remotion render src/index.ts Corte1-Stent03 out/stent03/corte1.mp4 --crf 20 --concurrency=2 --timeout=120000
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import falaHook from "../../../public/voice/stent/pt-v4/hook.words.json";
import falaPlaca from "../../../public/voice/stent/pt-v4/placa.words.json";
import falaNico from "../../../public/voice/stent/pt-v4/nico-encanador.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Sombra, SOMBRA_CAPA } from "../catarata05/Capa";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Etapa, Legenda, Rotulo } from "../catarata05/Legendas";
import { CenaPaciente } from "../catarata05/Paciente";
import { EstudoArteria } from "./Arteria";
import { MERGULHO03_FRAMES, Mergulho03 } from "./Mergulho03";
import { AdesivoChave, AdesivoDesentupidor, JanelaNena, JanelaNico } from "./PopupsCorte";

const FPS = 30;
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const GANCHO03_FRAMES = 145;
export const PLACA03_FRAMES = 160;
export const NICO03_FRAMES = 140;
export const CORTE1_FRAMES = GANCHO03_FRAMES + MERGULHO03_FRAMES + PLACA03_FRAMES + NICO03_FRAMES;

const POS: V = [0.38, 3.55, -0.68];
const ALVO: V = [1.62, 1.97, -0.13];

/** O quadro 0 já é a capa: Nena em close com a pergunta; a câmera se afasta devagar. */
export const Gancho03: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const longe = suave(f, 0, GANCHO03_FRAMES);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CenaPaciente cam={{ position: mix(mix(POS, ALVO, 0.1), mix(POS, ALVO, -0.14), longe), target: ALVO, fov: 33 }} morphs={{ browUp: 0.45, wide: 0.25, smile: 0.15, blink: autoBlink(f, FPS, 17) }} />
      </ThreeCanvas>
      <Sombra css={SOMBRA_CAPA} />
      <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
        <div style={{ fontSize: 74 }}>desentupir o coração</div>
        <div style={{ fontSize: 150, color: "#ffd84a", letterSpacing: -3 }}>pelo pulso?</div>
      </div>
      <Audio src={staticFile("voice/stent/pt-v4/hook.mp3")} />
      {f > 0 ? <Legenda texto={falaHook.text} palavras={falaHook.words} /> : null}
      <Sequence from={3} layout="none"><Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.05} /></Sequence>
    </AbsoluteFill>
  );
};

const nenaPlaca = (t: number): Morphs => ({ browUp: 0.3 + 0.3 * suave(t, 60, 80), browSad: 0.25, smile: 0.1 });
export const Placa03: React.FC = () => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(falaPlaca.words, FPS);
  void BOCA;
  const placa = tween(f, 24, 126, 0, 1, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoArteria placa={placa} largura={tween(f, 0, PLACA03_FRAMES, 4.4, 3.7)} elev={18} azim={tween(f, 0, PLACA03_FRAMES, 22, 30)} />
      <Etapa texto="1/4 · Placa" entra={-20} />
      <Rotulo texto={"PLACA\nDE GORDURA"} entra={112} ponto={[470, 1010]} topo={380} />
      <JanelaNena de={-100} ate={9999} reacao={(t) => nenaPlaca(t - 100)} />
      <JanelaLupa cues={visemesFromWords(falaPlaca.words, FPS)} de={-20} ate={PLACA03_FRAMES} />
      <Audio src={staticFile("voice/stent/pt-v4/placa.mp3")} />
      <Legenda texto={falaPlaca.text} palavras={falaPlaca.words} />
      <Sequence from={112} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
    </AbsoluteFill>
  );
};

/** Nena: surpresa no "Ah!", curiosa no "cano entupido", gargalhada no "encanador". */
const nenaRi = (t: number): Morphs => {
  const ri = suave(t, 86, 96);
  return { browUp: 0.3 + 0.3 * suave(t, 0, 8) * (1 - ri), wide: 0.4 * suave(t, 0, 8) * (1 - ri), smile: 0.2 + 0.8 * ri, squint: 0.6 * ri, open: 0.5 * ri * (0.6 + 0.4 * Math.sin(t / 2)) };
};
export const Nico03: React.FC = () => {
  const f = useCurrentFrame();
  const cues = visemesFromWords(falaNico.words, FPS);
  const tChave = Math.round(falaNico.words[5].t * FPS) - 4;
  const tDesent = Math.round(falaNico.words[7].t * FPS) - 4;
  const ah = suave(f, 0, 6) * (1 - suave(f, 12, 22));
  const base = (t: number): Morphs => ({ smile: 0.45 + 0.4 * suave(t, 80, 92), browUp: 0.35 + 0.65 * ah + 0.3 * suave(t, 80, 90), wide: 0.5 * ah });
  const cabeca = (t: number): [number, number, number] => [interpolate4(t), -5 * suave(t, 80, 92), 3 * ah];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoArteria placa={1} largura={3.7} elev={18} azim={30} />
      <Etapa texto="1/4 · Placa" entra={-20} />
      <JanelaNena de={-100} ate={9999} reacao={(t) => nenaRi(t - 100)} />
      <JanelaNico de={0} cues={cues} base={base} cabeca={cabeca} />
      <AdesivoChave t={f - tChave} x={400} y={900} />
      <AdesivoDesentupidor t={f - tDesent} x={650} y={930} />
      <Sequence layout="none">
        <Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.04} />
        <Audio src={staticFile("voice/stent/pt-v4/nico-encanador.mp3")} />
        <Legenda texto={falaNico.text} palavras={falaNico.words} />
      </Sequence>
      <Sequence from={tChave} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.05} /></Sequence>
      <Sequence from={tDesent} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.05} /></Sequence>
    </AbsoluteFill>
  );
};
const interpolate4 = (t: number) => (t < 7 ? -5 * (t / 7) : t < 18 ? -5 + 6 * ((t - 7) / 11) : t < 38 ? 1 - 1 * ((t - 18) / 20) : 0);

export const Corte1Stent03: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    <Series>
      <Series.Sequence name="gancho" durationInFrames={GANCHO03_FRAMES}><Gancho03 /></Series.Sequence>
      <Series.Sequence name="mergulho" durationInFrames={MERGULHO03_FRAMES}><Mergulho03 /></Series.Sequence>
      <Series.Sequence name="placa" durationInFrames={PLACA03_FRAMES}><Placa03 /></Series.Sequence>
      <Series.Sequence name="nico" durationInFrames={NICO03_FRAMES}><Nico03 /></Series.Sequence>
    </Series>
    <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={(q) => 0.12 * Math.min(1, q / 45) * Math.min(1, (CORTE1_FRAMES - q) / 60)} />
  </AbsoluteFill>
);
