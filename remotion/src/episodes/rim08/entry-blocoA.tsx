// Ponto de entrada PRIVADO do BLOCO A do Ep. 08 (pedra no rim). Não mexe no Root.tsx.
//   npx remotion render src/episodes/rim08/entry-blocoA.tsx Rim-BlocoA out/testes/ep08/blocoA.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/rim08/entry-blocoA.tsx Rim-A-Gancho out/testes/ep08/blocoA/gancho-f0.png --frame=0 --scale=0.4
//   Ids: Rim-BlocoA (595 q) · Rim-A-Gancho · Rim-A-Onde · Rim-A-Formacao · Rim-A-Trava · Rim-A-Sonda (medição)
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { BlocoA, BLOCO_A_FRAMES } from "./BlocoA";
import { BlocoAGancho, GANCHO_FRAMES } from "./BlocoAGancho";
import { BlocoASonda } from "./BlocoASonda";
import { BlocoAOnde, ONDE_FRAMES } from "./BlocoAOnde";
import { BlocoAFormacao, BlocoATrava, FORMACAO_FRAMES, TRAVA_FRAMES } from "./BlocoAMaquete";

const W = 1080, H = 1920, FPS = 30;

const RootBlocoA: React.FC = () => (
  <Folder name="Ep08-Rim-BlocoA">
    <Composition id="Rim-BlocoA" component={BlocoA} width={W} height={H} fps={FPS} durationInFrames={BLOCO_A_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Rim-A-Gancho" component={BlocoAGancho} width={W} height={H} fps={FPS} durationInFrames={GANCHO_FRAMES} defaultProps={{}} />
    <Composition id="Rim-A-Onde" component={BlocoAOnde} width={W} height={H} fps={FPS} durationInFrames={ONDE_FRAMES} defaultProps={{}} />
    <Composition id="Rim-A-Formacao" component={BlocoAFormacao} width={W} height={H} fps={FPS} durationInFrames={FORMACAO_FRAMES} defaultProps={{}} />
    <Composition id="Rim-A-Trava" component={BlocoATrava} width={W} height={H} fps={FPS} durationInFrames={TRAVA_FRAMES} defaultProps={{}} />
    <Composition id="Rim-A-Sonda" component={BlocoASonda} width={W} height={H} fps={FPS} durationInFrames={1} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBlocoA);
