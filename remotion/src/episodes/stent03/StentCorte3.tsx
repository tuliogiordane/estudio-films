// Ep. 03 (Stent, v3), CORTE 3 = cenas 9 e 10 (a viagem do pulso ao coração): acesso radial e cateter subindo pelo braço.
//   npx remotion render src/index.ts Stent-Corte3 out/stent03/stent-corte3.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import falaAcesso from "../../../public/voice/stent/pt-v4/acesso.words.json";
import falaCateter from "../../../public/voice/stent/pt-v4/cateter.words.json";
import { visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Etapa, Legenda, Rotulo } from "../catarata05/Legendas";
import { FRAMES_CATETER, PlanoCateter } from "./PlanoCateter";
import { JanelaNena } from "./PopupsCorte";
import { FRAMES_PUNCAO, SequenciaPuncao } from "./Puncao";

const FPS = 30;
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
export const STENT_CORTE3_FRAMES = FRAMES_PUNCAO + FRAMES_CATETER;

const nenaCuriosa = (t: number): Morphs => ({ browUp: 0.3 + 0.2 * suave(t, 20, 60), smile: 0.1, wide: 0.15 * suave(t, 80, 120) });

const Cena9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SequenciaPuncao />
      <Etapa texto="2/4 · Acesso" entra={0} />
      <Rotulo texto={"ACESSO\nRADIAL"} entra={30} ponto={[540, 800]} topo={250} />
      <JanelaNena de={-100} ate={9999} reacao={nenaCuriosa} />
      <JanelaLupa cues={visemesFromWords(falaAcesso.words, FPS)} de={-20} ate={FRAMES_PUNCAO} />
      <Audio src={staticFile("voice/stent/pt-v4/acesso.mp3")} />
      <Legenda texto={falaAcesso.text} palavras={falaAcesso.words} />
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.05} /></Sequence>
      <Sequence from={30} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
      <Sequence from={36} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.04} /></Sequence>
      {f < 0 ? null : null}
    </AbsoluteFill>
  );
};

const Cena10: React.FC = () => (
  <AbsoluteFill>
    <PlanoCateter />
    <Etapa texto="2/4 · O caminho" entra={0} />
    <JanelaNena de={-100} ate={9999} reacao={(t) => nenaCuriosa(t + 130)} />
    <JanelaLupa cues={visemesFromWords(falaCateter.words, FPS)} de={-20} ate={FRAMES_CATETER} />
    <Audio src={staticFile("voice/stent/pt-v4/cateter.mp3")} />
    <Legenda texto={falaCateter.text} palavras={falaCateter.words} />
    <Sequence from={6} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.04} /></Sequence>
    <Sequence from={128} layout="none"><Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.05} /></Sequence>
  </AbsoluteFill>
);

export const StentCorte3: React.FC = () => {
  const f = useCurrentFrame();
  const vol = 0.12 * Math.min(1, f / 30) * Math.min(1, (STENT_CORTE3_FRAMES - f) / 45);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Series>
        <Series.Sequence durationInFrames={FRAMES_PUNCAO}><Cena9 /></Series.Sequence>
        <Series.Sequence durationInFrames={FRAMES_CATETER}><Cena10 /></Series.Sequence>
      </Series>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} />
    </AbsoluteFill>
  );
};
