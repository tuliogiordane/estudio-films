// Ponto de entrada PRIVADO do BLOCO B do Ep. 08 (pedra no rim): beats surpresa1a, surpresa1b, silencio, pergunta-nico,
// surpresa2 e piada (cenas 5 a 10). Não mexe no Root.tsx.
//   npx remotion still  src/episodes/rim08/entry-blocoB.tsx Rim-BlocoB out/testes/ep08/blocoB/f0.png --frame=0 --scale=0.4
//   npx remotion render src/episodes/rim08/entry-blocoB.tsx Rim-BlocoB out/testes/ep08/blocoB.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { BLOCO_B_FRAMES, RimBlocoB } from "./BlocoB";
import { B_ONDAS_A_FRAMES, B_ONDAS_B_FRAMES, BOndasA, BOndasB } from "./BlocoBOndas";
import { B_SILENCIO_FRAMES, BSilencio } from "./BlocoBSilencio";
import { B_PERGUNTA_FRAMES, B_PIADA_FRAMES, BPergunta, BPiada } from "./BlocoBConsultorio";
import { B_SAI_FRAMES, BSai } from "./BlocoBSai";

const W = 1080, H = 1920, FPS = 30;

const RootBlocoB: React.FC = () => (
  <Folder name="Ep08-Rim-BlocoB">
    <Composition id="Rim-BlocoB" component={RimBlocoB} width={W} height={H} fps={FPS} durationInFrames={BLOCO_B_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Rim-B-OndasA" component={BOndasA} width={W} height={H} fps={FPS} durationInFrames={B_ONDAS_A_FRAMES} defaultProps={{}} />
    <Composition id="Rim-B-OndasB" component={BOndasB} width={W} height={H} fps={FPS} durationInFrames={B_ONDAS_B_FRAMES} defaultProps={{}} />
    <Composition id="Rim-B-Silencio" component={BSilencio} width={W} height={H} fps={FPS} durationInFrames={B_SILENCIO_FRAMES} defaultProps={{}} />
    <Composition id="Rim-B-Pergunta" component={BPergunta} width={W} height={H} fps={FPS} durationInFrames={B_PERGUNTA_FRAMES} defaultProps={{}} />
    <Composition id="Rim-B-Sai" component={BSai} width={W} height={H} fps={FPS} durationInFrames={B_SAI_FRAMES} defaultProps={{}} />
    <Composition id="Rim-B-Piada" component={BPiada} width={W} height={H} fps={FPS} durationInFrames={B_PIADA_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBlocoB);
