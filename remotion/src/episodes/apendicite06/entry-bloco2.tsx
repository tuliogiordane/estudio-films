// Ponto de entrada próprio do BLOCO 2 do Ep. 06 (não mexe no Root.tsx enquanto outro trabalho usa o projeto).
//   npx remotion render src/episodes/apendicite06/entry-bloco2.tsx Apendicite-Bloco2 out/ep06/bloco2.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/apendicite06/entry-bloco2.tsx Apendicite-Bloco2 out/ep06/bloco2-f0.png --frame=0
// Composições de conferência (uma por cena): Apendicite-B2-Cena7, -Interior (8 e 9), -Cena10.
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { ApendiciteBloco2, APENDICITE_BLOCO2_FRAMES } from "./Bloco2";
import { B2_INTERIOR_FRAMES, B2Interior } from "./Bloco2Interior";
import { B2_CENA10_FRAMES, B2_CENA7_FRAMES, B2Cena10, B2Cena7 } from "./Bloco2Pipo";

const RootBloco2: React.FC = () => (
  <Folder name="Ep06-Apendicite-Bloco2">
    <Composition id="Apendicite-Bloco2" component={ApendiciteBloco2} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_BLOCO2_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Apendicite-B2-Cena7" component={B2Cena7} width={1080} height={1920} fps={30} durationInFrames={B2_CENA7_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B2-Interior" component={B2Interior} width={1080} height={1920} fps={30} durationInFrames={B2_INTERIOR_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B2-Cena10" component={B2Cena10} width={1080} height={1920} fps={30} durationInFrames={B2_CENA10_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBloco2);
