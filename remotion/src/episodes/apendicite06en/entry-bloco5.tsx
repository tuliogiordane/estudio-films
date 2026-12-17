// Ponto de entrada próprio do BLOCO 5 do Ep. 06 (não mexe no Root.tsx enquanto outro trabalho usa o projeto).
//   npx remotion render src/episodes/apendicite06/entry-bloco5.tsx Apendicite-Bloco5 out/ep06/bloco5.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/apendicite06/entry-bloco5.tsx Apendicite-Bloco5 out/ep06/bloco5-f0.png --frame=0
// Composições de conferência (uma por cena): Apendicite-B5-Cena18, -Cena19, -Cena20.
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { ApendiciteBloco5, APENDICITE_BLOCO5_FRAMES } from "./Bloco5";
import { B5_CENA18_FRAMES, B5Socorro } from "./Bloco5Socorro";
import { B5_CENA19_FRAMES, B5Cta } from "./Bloco5Cta";
import { B5_CENA20_FRAMES, B5Fecho } from "./Bloco5Fecho";

const RootBloco5: React.FC = () => (
  <Folder name="Ep06-Apendicite-Bloco5">
    <Composition id="Apendicite-Bloco5" component={ApendiciteBloco5} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_BLOCO5_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Apendicite-B5-Cena18" component={B5Socorro} width={1080} height={1920} fps={30} durationInFrames={B5_CENA18_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B5-Cena19" component={B5Cta} width={1080} height={1920} fps={30} durationInFrames={B5_CENA19_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B5-Cena20" component={B5Fecho} width={1080} height={1920} fps={30} durationInFrames={B5_CENA20_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBloco5);
