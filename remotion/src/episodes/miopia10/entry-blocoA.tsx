// Ponto de entrada PRIVADO do BLOCO A do Ep. 10 (miopia a laser). Não mexe no Root.tsx.
//   npx remotion render src/episodes/miopia10/entry-blocoA.tsx Miopia-BlocoA out/testes/ep10/blocoA.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/miopia10/entry-blocoA.tsx Miopia-A-Acolhe out/testes/ep10/a-acolhe-f0.png --frame=0
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { ACOLHE_FRAMES, BlocoAAcolhe } from "./BlocoAAcolhe";
import { BlocoAGancho, GANCHO_FRAMES } from "./BlocoAGancho";
import { BlocoACinema, CINEMA_FRAMES } from "./BlocoACinema";
import { MiopiaBlocoA, MIOPIA_BLOCOA_FRAMES } from "./BlocoA";

const W = 1080, H = 1920, FPS = 30;

const RootBlocoA: React.FC = () => (
  <Folder name="Ep10-Miopia-BlocoA">
    <Composition id="Miopia-BlocoA" component={MiopiaBlocoA} width={W} height={H} fps={FPS} durationInFrames={MIOPIA_BLOCOA_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Miopia-A-Gancho" component={BlocoAGancho} width={W} height={H} fps={FPS} durationInFrames={GANCHO_FRAMES} defaultProps={{}} />
    <Composition id="Miopia-A-Acolhe" component={BlocoAAcolhe} width={W} height={H} fps={FPS} durationInFrames={ACOLHE_FRAMES} defaultProps={{}} />
    <Composition id="Miopia-A-Cinema" component={BlocoACinema} width={W} height={H} fps={FPS} durationInFrames={CINEMA_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBlocoA);
