// Ponto de entrada próprio do BLOCO 3 do Ep. 06 (não mexe no Root.tsx enquanto outro trabalho usa o projeto).
//   npx remotion render src/episodes/apendicite06/entry-bloco3.tsx Apendicite-Bloco3 out/ep06/bloco3.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/apendicite06/entry-bloco3.tsx Apendicite-Bloco3 out/ep06/bloco3-f0.png --frame=0
// Composições de conferência: Apendicite-B3-Inflama (cenas 11 e 12), -Titulo (13), -Leve (14).
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { ApendiciteBloco3, APENDICITE_BLOCO3_FRAMES } from "./Bloco3";
import { B3_CENA14_FRAMES, B3_INFLAMA_FRAMES, B3Inflama, B3Leve } from "./Bloco3Inflama";
import { B3_CENA13_FRAMES, B3Titulo } from "./Bloco3Titulo";

const RootBloco3: React.FC = () => (
  <Folder name="Ep06-Apendicite-Bloco3">
    <Composition id="Apendicite-Bloco3" component={ApendiciteBloco3} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_BLOCO3_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Apendicite-B3-Inflama" component={B3Inflama} width={1080} height={1920} fps={30} durationInFrames={B3_INFLAMA_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B3-Titulo" component={B3Titulo} width={1080} height={1920} fps={30} durationInFrames={B3_CENA13_FRAMES} defaultProps={{}} />
    <Composition id="Apendicite-B3-Leve" component={B3Leve} width={1080} height={1920} fps={30} durationInFrames={B3_CENA14_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBloco3);
