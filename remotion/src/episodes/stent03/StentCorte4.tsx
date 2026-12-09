// Ep. 03 (Stent, v3), CORTE 4 = cenas 11 a 14 (o reparo na artéria): balão, stent (único pulso de luz), piada do crochê, reestenose.
//   npx remotion render src/index.ts Stent-Corte4 out/stent03/stent-corte4.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import falaBalao from "../../../public/voice/stent/pt-v4/balao.words.json";
import falaStent from "../../../public/voice/stent/pt-v4/stent.words.json";
import falaCroche from "../../../public/voice/stent/pt-v4/croche.words.json";
import falaMas from "../../../public/voice/stent/pt-v4/mas.words.json";
import { visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Etapa, Legenda, Rotulo } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { CenaBalaoStent, estadoStent, FRAMES_BALAO, FRAMES_MAS, FRAMES_STENT, SequenciaBalao, SequenciaMas, SequenciaStent } from "./BalaoStent";
import { AdesivoCroche, JanelaNena, JanelaNico } from "./PopupsCorte";

const FPS = 30;
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
export const C4_CROCHE = 150;
export const STENT_CORTE4_FRAMES = FRAMES_BALAO + FRAMES_STENT + C4_CROCHE + FRAMES_MAS;

const nenaAtenta = (t: number): Morphs => ({ browUp: 0.25 + 0.1 * Math.sin(t / 12), smile: 0.1 });
const nenaPreocupa = (t: number): Morphs => ({ browUp: 0.3 * suave(t, 60, 100), browSad: 0.4 * suave(t, 60, 100), smile: 0 });

const Cena11: React.FC = () => (
  <AbsoluteFill>
    <SequenciaBalao />
    <Etapa texto="3/4 · Reparo" entra={0} />
    <Rotulo texto={"BALÃO"} entra={60} ponto={[540, 930]} topo={380} />
    <JanelaNena de={-100} ate={9999} reacao={nenaAtenta} />
    <JanelaLupa cues={visemesFromWords(falaBalao.words, FPS)} de={-20} ate={FRAMES_BALAO} />
    <Audio src={staticFile("voice/stent/pt-v4/balao.mp3")} />
    <Legenda texto={falaBalao.text} palavras={falaBalao.words} />
    <Sequence from={0} layout="none"><Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.04} /></Sequence>
    <Sequence from={60} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
    <Sequence from={66} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.04} /></Sequence>
  </AbsoluteFill>
);

const Cena12: React.FC = () => (
  <AbsoluteFill>
    <SequenciaStent />
    <Etapa texto="3/4 · Reparo" entra={-20} />
    <Rotulo texto={"STENT"} entra={85} ponto={[540, 930]} topo={380} />
    <JanelaNena de={-100} ate={9999} reacao={(t) => nenaAtenta(t + 100)} />
    <JanelaLupa cues={visemesFromWords(falaStent.words, FPS)} de={-20} ate={FRAMES_STENT} />
    <Audio src={staticFile("voice/stent/pt-v4/stent.mp3")} />
    <Legenda texto={falaStent.text} palavras={falaStent.words} />
    <Sequence from={36} layout="none"><Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.06} /></Sequence>
    <Sequence from={85} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
  </AbsoluteFill>
);

/** Cena 13: a imagem do stent fica parada; a piada acontece no popup da Nena (fala) e num adesivo 2D de crochê. Nico ri no outro popup. */
const Cena13: React.FC = () => {
  const f = useCurrentFrame();
  const tCroche = Math.round(falaCroche.words[8].t * FPS) - 4;
  const cues = visemesFromWords(falaCroche.words, FPS);
  const ri = suave(f, 70, 90);
  const nena = (t: number): Morphs => falando({ browUp: 0.35 * (1 - ri), smile: 0.3 + 0.7 * ri, squint: 0.6 * ri }, t, cues);
  const nico = (t: number): Morphs => ({ smile: 0.4 + 0.5 * suave(t, 60, 90), browUp: 0.3, squint: 0.4 * suave(t, 70, 95) });
  return (
    <AbsoluteFill>
      <CenaBalaoStent {...estadoStent(159)} />
      <Etapa texto="3/4 · Reparo" entra={-20} />
      <JanelaNena de={-100} ate={9999} reacao={(t) => nena(t - 100)} cabeca={(t) => [0, 3 * Math.sin((t - 100) / 6) * ri, 0]} />
      <JanelaNico de={0} cues={[]} base={nico} cabeca={() => [0, 0, 0]} />
      <AdesivoCroche t={f - tCroche} x={420} y={760} />
      <Audio src={staticFile("voice/stent/pt-v4/croche.mp3")} />
      <Legenda texto={falaCroche.text} palavras={falaCroche.words} />
      <Sequence from={tCroche} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.05} /></Sequence>
    </AbsoluteFill>
  );
};

const Cena14: React.FC = () => (
  <AbsoluteFill>
    <SequenciaMas />
    <Etapa texto="3/4 · Reparo" entra={-20} />
    <Rotulo texto={"PODE ESTREITAR\nDE NOVO"} entra={70} ponto={[540, 930]} topo={330} />
    <JanelaNena de={-100} ate={9999} reacao={(t) => nenaPreocupa(t)} />
    <JanelaLupa cues={visemesFromWords(falaMas.words, FPS)} de={-20} ate={FRAMES_MAS} />
    <Audio src={staticFile("voice/stent/pt-v4/mas.mp3")} />
    <Legenda texto={falaMas.text} palavras={falaMas.words} />
    <Sequence from={70} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
  </AbsoluteFill>
);

export const StentCorte4: React.FC = () => {
  const f = useCurrentFrame();
  const vol = 0.12 * Math.min(1, f / 30) * Math.min(1, (STENT_CORTE4_FRAMES - f) / 45);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Series>
        <Series.Sequence durationInFrames={FRAMES_BALAO}><Cena11 /></Series.Sequence>
        <Series.Sequence durationInFrames={FRAMES_STENT}><Cena12 /></Series.Sequence>
        <Series.Sequence durationInFrames={C4_CROCHE}><Cena13 /></Series.Sequence>
        <Series.Sequence durationInFrames={FRAMES_MAS}><Cena14 /></Series.Sequence>
      </Series>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} />
    </AbsoluteFill>
  );
};
