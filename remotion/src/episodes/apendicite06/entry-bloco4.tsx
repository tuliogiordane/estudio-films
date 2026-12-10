// Ponto de entrada próprio do BLOCO 4 do Ep. 06 (não mexe no Root.tsx enquanto outro trabalho usa o projeto).
//   npx remotion render src/episodes/apendicite06/entry-bloco4.tsx Apendicite-Bloco4 out/ep06/bloco4.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/apendicite06/entry-bloco4.tsx Apendicite-Bloco4 out/ep06/bloco4-f0.png --frame=0
// Composições de conferência: Apendicite-B4-Cirurgia (cenas 15 e 16), -Escola (17), -Lado (vista de lado do esquema, teste).
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { ApendiciteBloco4, APENDICITE_BLOCO4_FRAMES } from "./Bloco4";
import { B4_CIRURGIA_FRAMES, B4Cirurgia } from "./Bloco4Cirurgia";
import { B4_CENA17_FRAMES, B4Escola } from "./Bloco4Escola";

const RootBloco4: React.FC = () => (
  <Folder name="Ep06-Apendicite-Bloco4">
    <Composition id="Apendicite-Bloco4" component={ApendiciteBloco4} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_BLOCO4_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Apendicite-B4-Cirurgia" component={B4Cirurgia} width={1080} height={1920} fps={30} durationInFrames={B4_CIRURGIA_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B4-Escola" component={B4Escola} width={1080} height={1920} fps={30} durationInFrames={B4_CENA17_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBloco4);
