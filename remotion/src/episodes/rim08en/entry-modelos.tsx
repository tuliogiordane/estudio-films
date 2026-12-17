// Ponto de entrada PRIVADO dos modelos novos do Ep. 08 (pedra no rim). Não mexe no Root.tsx.
//   npx remotion still src/episodes/rim08/entry-modelos.tsx Ep08-Maquete out/testes/ep08/modelos/maquete.png --frame=0
//   (parâmetros por --props='{"pedraU":0.6,"pedraNasce":1}')
import React from "react";
import { Composition, Folder, registerRoot } from "remotion";
import { Vitrine2D, VitrineChoque, VitrineMaquete, VitrineSala, VitrineTampa } from "./Vitrine";

const W = 1080, H = 1920, FPS = 30;

const RootModelos: React.FC = () => (
  <Folder name="Ep08-Rim-Modelos">
    <Composition id="Ep08-Maquete" component={VitrineMaquete} width={W} height={H} fps={FPS} durationInFrames={90} defaultProps={{}} />
    <Composition id="Ep08-Tampa" component={VitrineTampa} width={W} height={H} fps={FPS} durationInFrames={60} defaultProps={{ abre: 1 }} />
    <Composition id="Ep08-Choque" component={VitrineChoque} width={W} height={H} fps={FPS} durationInFrames={150} defaultProps={{}} />
    <Composition id="Ep08-Sala" component={VitrineSala} width={W} height={H} fps={FPS} durationInFrames={30} defaultProps={{}} />
    <Composition id="Ep08-2D" component={Vitrine2D} width={W} height={H} fps={FPS} durationInFrames={60} defaultProps={{}} />
  </Folder>
);

registerRoot(RootModelos);
