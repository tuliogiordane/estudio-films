// Ep. 08 (pedra no rim), BLOCO B · cena 9 (beat surpresa2), maquete.
//   "Nem sempre. Quando é pequena, costuma sair sozinha, pela urina."
//   PD de PERFIL, ~50 mm: a câmera fica PARADA no lugar e só INCLINA para baixo (tilt down lento), seguindo uma pedrinha pequena
//   (metade da que trava) que desce junto com as bolinhas até a bexiga; o tilt para quando ela chega. O fluxo corre livre.
//   Chamada em 2 linhas: PEDRA PEQUENA / COSTUMA SAIR SOZINHA.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/rim/en-v4/surpresa2.words.json";
import { Legenda } from "../catarata05/Legendas";
import { Chamada, duracao, lerp, Sfx, SombraBase, VOZ } from "./BlocoBComum";
import { CamProps, FundoAtlas, LuzesAtlas, type Cam, type V3 } from "./comum";
import { Maquete, pontoCaminho, R_PEDRINHA, U_FIM, U_INI } from "./Maquete";

export const B_SAI_FRAMES = duracao(fala);
const T = { desce: [10, 116] as [number, number], chamada: 30 };
const U0 = U_INI + 0.05;
const U1 = U_FIM + 0.035;

/** Posição da pedrinha: anda com a urina (ritmo quase constante, entra devagar na bexiga). */
export const uPedrinha = (f: number) => lerp(f, T.desce[0], T.desce[1], U0, U1, Easing.bezier(0.3, 0, 0.45, 1));

/** Câmera fixa à altura do meio do ureter; só o alvo desce (tilt). */
const POS = (() => {
  const m = pontoCaminho((U_INI + U_FIM) / 2);
  const dist = 9.2;
  return [m[0] + dist * 0.38, m[1] + 0.1, m[2] + dist * 0.92] as V3;
})();
export const camSai = (f: number): Cam => {
  const p = pontoCaminho(uPedrinha(f));
  return { position: POS, target: [p[0] + 0.05, p[1] + 0.32, p[2]], fov: 30 };
};

export const BSai: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = uPedrinha(f);
  return (
    <FundoAtlas cy="55%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...camSai(f)} />
        <LuzesAtlas />
        <Maquete avanco={1.3 + (0.2 * f) / 30} travaEm={null} pedraNasce={1} pedraU={u} pedraRaio={R_PEDRINHA} />
      </ThreeCanvas>
      <SombraBase topo={0.35} />
      <Chamada f={f} entra={T.chamada} topo={150} linhas={[{ txt: "Small stones", tam: 84 }, { txt: "usually *pass on their own*", tam: 66 }]} />
      {legenda ? <Legenda texto={fala.text} palavras={fala.words} /> : null}
      <Audio src={staticFile(VOZ("surpresa2"))} />
      <Sfx de={T.chamada} som="identidade/rotulo" vol={0.4} />
      <Sfx de={T.desce[1] - 4} som="pop" vol={0.25} />
    </FundoAtlas>
  );
};
