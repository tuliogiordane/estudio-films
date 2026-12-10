// Ponto de entrada PRIVADO do BLOCO B do Ep. 10 (miopia a laser): cenas 6 a 10. Não mexe no Root.tsx.
// Conferência por cena: Miopia-B-Mapa (6+7), Miopia-B-Foco (8), Miopia-B-Lasik (9), Miopia-B-Prk (10).
//   npx remotion render src/episodes/miopia10/entry-blocoB.tsx Miopia-BlocoB out/testes/ep10/blocoB.mp4 --crf 20 --concurrency=2 --timeout=120000
//   npx remotion still  src/episodes/miopia10/entry-blocoB.tsx Miopia-BlocoB out/testes/ep10/blocoB-f0.png --frame=0
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { B_CENA10_FRAMES, B_CENA9_FRAMES, BLasik, BPrk } from "./BlocoBCornea";
import { B_CENA8_FRAMES, BFoco } from "./BlocoBFoco";
import { B_MAPA_FRAMES, BMapa } from "./BlocoBMapa";
import { MIOPIA_BLOCOB_FRAMES, MiopiaBlocoB } from "./BlocoB";

const W = 1080, H = 1920, FPS = 30;

const RootBlocoB: React.FC = () => (
  <Folder name="Ep10-Miopia-BlocoB">
    <Composition id="Miopia-BlocoB" component={MiopiaBlocoB} width={W} height={H} fps={FPS} durationInFrames={MIOPIA_BLOCOB_FRAMES} defaultProps={{ trilha: true }} />
    <Composition id="Miopia-B-Lasik" component={BLasik} width={W} height={H} fps={FPS} durationInFrames={B_CENA9_FRAMES} defaultProps={{}} />
    <Composition id="Miopia-B-Prk" component={BPrk} width={W} height={H} fps={FPS} durationInFrames={B_CENA10_FRAMES} defaultProps={{}} />
    <Composition id="Miopia-B-Foco" component={BFoco} width={W} height={H} fps={FPS} durationInFrames={B_CENA8_FRAMES} defaultProps={{}} />
    <Composition id="Miopia-B-Mapa" component={BMapa} width={W} height={H} fps={FPS} durationInFrames={B_MAPA_FRAMES} defaultProps={{}} />
  </Folder>
);

registerRoot(RootBlocoB);
