// Ep. 03 (Stent, v3), CORTE 2 = cenas 4 a 8 (o problema por dentro): coração, placa, piada do Nico, estreitamento, coágulo.
// Voz v4 em public/voice/stent/pt-v4. Cenas 5 e 6 reaproveitam Placa03/Nico03.
//   npx remotion render src/index.ts Stent-Corte2 out/stent03/stent-corte2.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import falaCoronaria from "../../../public/voice/stent/pt-v4/coronaria.words.json";
import falaMenos from "../../../public/voice/stent/pt-v4/menos-fluxo.words.json";
import falaCoagulo from "../../../public/voice/stent/pt-v4/coagulo.words.json";
import { visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Etapa, Legenda, Rotulo } from "../catarata05/Legendas";
import { EstudoArteria } from "./Arteria";
import { Nico03, Placa03 } from "./Corte1";
import { FundoCoracao, JanelaNena } from "./PopupsCorte";

const FPS = 30;
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

export const C2_CENA4 = 150;
export const C2_CENA5 = 160;
export const C2_CENA6 = 140;
export const C2_CENA7 = 135;
export const C2_CENA8 = 150;
export const STENT_CORTE2_FRAMES = C2_CENA4 + C2_CENA5 + C2_CENA6 + C2_CENA7 + C2_CENA8;

const nenaAtenta = (t: number): Morphs => ({ browUp: 0.25 + 0.15 * Math.sin(t / 14), smile: 0.15 });
const nenaPreocupa = (t: number): Morphs => ({ browUp: 0.35 + 0.35 * suave(t, 30, 80), browSad: 0.2 + 0.5 * suave(t, 30, 80), wide: 0.3 * suave(t, 60, 100) });

/** Cena 4: a lente cresce e revela o coração; a luz menta corre pela coronária (rótulo). */
const Cena4: React.FC = () => {
  const f = useCurrentFrame();
  const raio = tween(f, 0, 26, 0, 150, Easing.out(Easing.cubic));
  const aro = 1 - tween(f, 20, 30, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <AbsoluteFill style={{ clipPath: `circle(${raio}% at 50% 62%)` }}>
        <FundoCoracao f={f} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - raio * 8, top: 1190 - raio * 8, width: raio * 16, height: raio * 16, borderRadius: "50%", border: "10px solid #9fe6cf", opacity: aro, boxSizing: "border-box" }} />
      <Etapa texto="1/4 · Placa" entra={20} />
      <Rotulo texto={"ARTÉRIA\nCORONÁRIA"} entra={50} ponto={[585, 832]} topo={250} />
      <JanelaNena de={30} ate={9999} reacao={nenaAtenta} />
      <JanelaLupa cues={visemesFromWords(falaCoronaria.words, FPS)} de={28} ate={C2_CENA4} />
      <Audio src={staticFile("voice/stent/pt-v4/coronaria.mp3")} />
      <Legenda texto={falaCoronaria.text} palavras={falaCoronaria.words} />
      <Sequence from={2} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.05} /></Sequence>
      <Sequence from={50} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cena 7: a câmera gira até o eixo da artéria; vão estreito e luz do fundo mais fraca. */
const Cena7: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoArteria placa={1} largura={tween(f, 0, C2_CENA7, 3.7, 3.1)} elev={tween(f, 0, 60, 18, 6)} azim={tween(f, 0, 60, 30, 3)} />
      <Etapa texto="1/4 · Placa" entra={-20} />
      <Rotulo texto={"MENOS\nFLUXO"} entra={70} ponto={[540, 900]} topo={380} />
      <JanelaNena de={-100} ate={9999} reacao={(t) => nenaPreocupa(t)} />
      <JanelaLupa cues={visemesFromWords(falaMenos.words, FPS)} de={-20} ate={C2_CENA7} />
      <Audio src={staticFile("voice/stent/pt-v4/menos-fluxo.mp3")} />
      <Legenda texto={falaMenos.text} palavras={falaMenos.words} />
      <Sequence from={70} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cena 8: fendas na placa e o coágulo cinza-lilás cresce até tapar a abertura. */
const Cena8: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoArteria placa={1} fenda={suave(f, 6, 50)} coagulo={suave(f, 50, 120)} largura={3.1} elev={6} azim={3 + 2 * Math.sin(f / 40)} />
      <Etapa texto="1/4 · Placa" entra={-20} />
      <Rotulo texto={"COÁGULO"} entra={95} ponto={[540, 900]} topo={380} />
      <JanelaNena de={-100} ate={9999} reacao={(t) => nenaPreocupa(t + 90)} />
      <JanelaLupa cues={visemesFromWords(falaCoagulo.words, FPS)} de={-20} ate={C2_CENA8} />
      <Audio src={staticFile("voice/stent/pt-v4/coagulo.mp3")} />
      <Legenda texto={falaCoagulo.text} palavras={falaCoagulo.words} />
      <Sequence from={95} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.032} /></Sequence>
    </AbsoluteFill>
  );
};

export const StentCorte2: React.FC = () => {
  const f = useCurrentFrame();
  const vol = 0.12 * Math.min(1, f / 30) * Math.min(1, (STENT_CORTE2_FRAMES - f) / 45);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Series>
        <Series.Sequence durationInFrames={C2_CENA4}><Cena4 /></Series.Sequence>
        <Series.Sequence durationInFrames={C2_CENA5}><Placa03 /></Series.Sequence>
        <Series.Sequence durationInFrames={C2_CENA6}><Nico03 /></Series.Sequence>
        <Series.Sequence durationInFrames={C2_CENA7}><Cena7 /></Series.Sequence>
        <Series.Sequence durationInFrames={C2_CENA8}><Cena8 /></Series.Sequence>
      </Series>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} />
    </AbsoluteFill>
  );
};
