// Ponto de entrada PRIVADO do BLOCO C do Ep. 10 (miopia a laser): cenas 11 a 18. Não mexe no Root.tsx.
//   npx remotion render src/episodes/miopia10/entry-blocoC.tsx Miopia-BlocoC out/testes/ep10/blocoC.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/miopia10/entry-blocoC.tsx Miopia-BlocoC out/testes/ep10/blocoC-f0.png --frame=0
// Conferência por cena: MiopiaC-11 ... MiopiaC-18.
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { SondaSala } from "./BlocoCSala";
import { C11_FRAMES, C11Recuperacao } from "./BlocoCRecuperacao";
import { C12_FRAMES, C12Riscos1 } from "./BlocoCRiscos1";
import { C13_FRAMES, C13Riscos2 } from "./BlocoCRiscos2";
import { C14_FRAMES, C14Zeca } from "./BlocoCZeca";
import { C15_FRAMES, C15Candidato } from "./BlocoCCandidato";
import { C16_FRAMES, C16LenteExame } from "./BlocoCLenteExame";
import { C17_FRAMES, C17Cta } from "./BlocoCCta";
import { C18_FRAMES, C18Fecho } from "./BlocoCFecho";
import { MIOPIA_BLOCOC_FRAMES, MiopiaBlocoC } from "./BlocoC";

const W = 1080, H = 1920, FPS = 30;

const RootBlocoC: React.FC = () => (
  <Folder name="Ep10-Miopia-BlocoC">
    <Composition id="Miopia-BlocoC" component={MiopiaBlocoC} width={W} height={H} fps={FPS} durationInFrames={MIOPIA_BLOCOC_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="MiopiaC-11" component={C11Recuperacao} width={W} height={H} fps={FPS} durationInFrames={C11_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-12" component={C12Riscos1} width={W} height={H} fps={FPS} durationInFrames={C12_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-13" component={C13Riscos2} width={W} height={H} fps={FPS} durationInFrames={C13_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-14" component={C14Zeca} width={W} height={H} fps={FPS} durationInFrames={C14_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-15" component={C15Candidato} width={W} height={H} fps={FPS} durationInFrames={C15_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-16" component={C16LenteExame} width={W} height={H} fps={FPS} durationInFrames={C16_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-17" component={C17Cta} width={W} height={H} fps={FPS} durationInFrames={C17_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-18" component={C18Fecho} width={W} height={H} fps={FPS} durationInFrames={C18_FRAMES} defaultProps={{}} />
    <Composition id="MiopiaC-Sonda" component={SondaSala} width={W} height={H} fps={FPS} durationInFrames={30} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBlocoC);
