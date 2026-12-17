// Ponto de entrada PRIVADO do BLOCO C do Ep. 08 (pedra no rim): cenas 11 a 16. Não mexe no Root.tsx.
//   npx remotion render src/episodes/rim08/entry-blocoC.tsx Rim-BlocoC out/testes/ep08/blocoC.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/rim08/entry-blocoC.tsx Rim-BlocoC out/testes/ep08/blocoC/f0.png --frame=0 --scale=0.4
// Conferência por cena: Ep08C-11 ... Ep08C-16. Sonda do Nico de bruços: Ep08-Sonda (câmera por --props).
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { SondaBrucos } from "./BlocoCSala";
import { C11_FRAMES, C11Maior } from "./BlocoCMaior";
import { C12_FRAMES, C12Choque } from "./BlocoCChoque";
import { C13_FRAMES, C13Tubo } from "./BlocoCTubo";
import { C14_FRAMES, C14Alerta } from "./BlocoCAlerta";
import { C15_FRAMES, C15Cta } from "./BlocoCCta";
import { C16_FRAMES, C16Fecho } from "./BlocoCFecho";
import { BLOCO_C_FRAMES, RimBlocoC } from "./BlocoC";

const W = 1080, H = 1920, FPS = 30;

const RootBlocoC: React.FC = () => (
  <Folder name="Ep08-Rim-BlocoC">
    <Composition id="Rim-BlocoC" component={RimBlocoC} width={W} height={H} fps={FPS} durationInFrames={BLOCO_C_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Ep08C-11" component={C11Maior} width={W} height={H} fps={FPS} durationInFrames={C11_FRAMES} defaultProps={{}} />
    <Composition id="Ep08C-12" component={C12Choque} width={W} height={H} fps={FPS} durationInFrames={C12_FRAMES} defaultProps={{}} />
    <Composition id="Ep08C-13" component={C13Tubo} width={W} height={H} fps={FPS} durationInFrames={C13_FRAMES} defaultProps={{}} />
    <Composition id="Ep08C-14" component={C14Alerta} width={W} height={H} fps={FPS} durationInFrames={C14_FRAMES} defaultProps={{}} />
    <Composition id="Ep08C-15" component={C15Cta} width={W} height={H} fps={FPS} durationInFrames={C15_FRAMES} defaultProps={{}} />
    <Composition id="Ep08C-16" component={C16Fecho} width={W} height={H} fps={FPS} durationInFrames={C16_FRAMES} defaultProps={{}} />
    <Composition id="Ep08-Sonda" component={SondaBrucos} width={W} height={H} fps={FPS} durationInFrames={30} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBlocoC);
