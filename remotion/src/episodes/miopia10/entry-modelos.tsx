// Ponto de entrada PRIVADO dos modelos novos do Ep. 10 (miopia a laser). Não mexe no Root.tsx.
//   npx remotion still src/episodes/miopia10/entry-modelos.tsx Ep10-Olho out/testes/ep10-modelos/olho.png --frame=0
//   (parâmetros por --props='{"comprimento":26}')
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { VitrineAdesivos, VitrineAparelho, VitrineCornea, VitrineMapa, VitrineOlho, VitrinePov } from "./Vitrine";

const W = 1080, H = 1920, FPS = 30;

const RootModelos: React.FC = () => (
  <Folder name="Ep10-Miopia-Modelos">
    <Composition id="Ep10-Olho" component={VitrineOlho} width={W} height={H} fps={FPS} durationInFrames={90} defaultProps={{}} />
    <Composition id="Ep10-Mapa" component={VitrineMapa} width={W} height={H} fps={FPS} durationInFrames={150} defaultProps={{}} />
    <Composition id="Ep10-Cornea" component={VitrineCornea} width={W} height={H} fps={FPS} durationInFrames={90} defaultProps={{}} />
    <Composition id="Ep10-Pov" component={VitrinePov} width={W} height={H} fps={FPS} durationInFrames={60} defaultProps={{}} />
    <Composition id="Ep10-Aparelho" component={VitrineAparelho} width={W} height={H} fps={FPS} durationInFrames={60} defaultProps={{}} />
    <Composition id="Ep10-Adesivos" component={VitrineAdesivos} width={W} height={H} fps={FPS} durationInFrames={60} defaultProps={{}} />
  </Folder>
);

registerRoot(RootModelos);
