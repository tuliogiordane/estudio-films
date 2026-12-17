// Ep. 08 (pedra no rim), BLOCO C · CENA 13 = "surpresa3c" (plano 04c, cena 13). Fala da Lupa:
// "Ou um tubo bem fino sobe pelo próprio caminho da urina até a pedra."
// Maquete de encanamento: a pedra grande travada perto da bexiga, a urina (bolinhas menta) parada em fila atrás dela e o ureter
// inchado acima. Um tubo fino entra por baixo da bexiga (a uretra fica fora do quadro: o quadro começa na bexiga), cruza a bexiga
// e SOBE pelo ureter, contra o fluxo, até tocar a pedra (luz na ponta no "pedra").
// Foto: PD, perfil 3/4, TILT UP puro (a câmera fica no lugar e só levanta o olhar) acompanhando a ponta do tubo e parando junto.
// É o único movimento para cima do vídeo (a pedra desceu). Callout URETEROSCOPIA. Mini-silhueta de costas no canto.
// Som: rotulo no callout, tap no toque.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/rim/en-v4/surpresa3c.words.json";
import { Legenda } from "../catarata05/Legendas";
import { MiniCostas } from "./Adesivos08";
import { CamProps, FundoAtlas, LuzesAtlas, type Cam } from "./comum";
import { BEXIGA_C, Maquete, pontoCaminho, R_PEDRA, U_TRAVA } from "./Maquete";
import { Chamada, duracao, lerp, mix3, qw, Sfx, sobe, type V3 } from "./BlocoCComum";

export const C13_FRAMES = duracao(fala);
const T = { tubo: qw(fala, 4), sobe: qw(fala, 5), caminho: qw(fala, 10), ate: qw(fala, 11), pedra: qw(fala, 13) };

const PEDRA_P = pontoCaminho(U_TRAVA);
const ALVO0: V3 = [BEXIGA_C[0] + 0.1, BEXIGA_C[1] + 0.1, 0];
const ALVO1: V3 = [PEDRA_P[0] - 0.05, PEDRA_P[1] - 0.15, PEDRA_P[2]];
const MEIO = mix3(ALVO0, ALVO1, 0.5);
const DIST = 7.4;
/** Câmera parada (perfil 3/4, nível do olhar no meio do caminho); só o alvo sobe. */
const CAM_POS: V3 = [MEIO[0] + DIST * 0.38, MEIO[1] + 0.1, MEIO[2] + DIST * 0.92];

export const C13Tubo: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // o tubo entra já na bexiga e sobe até a pedra; o toque acontece no "pedra"
  const toqueEm = T.pedra;
  const tubo = lerp(f, 4, toqueEm, 0.36, 1, Easing.inOut(Easing.sin));
  const toque = lerp(f, toqueEm - 2, toqueEm + 4, 0, 1) * (1 - 0.4 * lerp(f, toqueEm + 10, toqueEm + 24, 0, 1));
  // tilt up: o olhar segue a ponta, com um pouco de atraso, e para junto
  const tilt = sobe(f, 10, toqueEm + 6);
  const c: Cam = { position: CAM_POS, target: mix3(ALVO0, ALVO1, tilt), fov: 32 };
  // urina represada (fila atrás da pedra, quase parada)
  const avanco = 3 + f * 0.003;
  return (
    <AbsoluteFill>
      <FundoAtlas cy="44%">
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
          <CamProps {...c} />
          <LuzesAtlas />
          <Maquete avanco={avanco} travaEm={0} pedraU={U_TRAVA} pedraRaio={R_PEDRA} pedraNasce={1} dilata={0.6} tubo={tubo} toque={toque} />
        </ThreeCanvas>
      </FundoAtlas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,40,44,0) 0%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" }} />
      <MiniCostas o={lerp(f, 2, 12, 0, 1)} top={340} right={30} pulsa={(f / 30) * 0.8} />
      <Chamada f={f} entra={20} linhas={[{ txt: "Ureteroscopy", tam: 104 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/en-v4/surpresa3c.mp3")} />
      <Sfx de={0} som="whoosh-low" vol={0.2} />
      <Sfx de={20} som="identidade/rotulo" vol={0.4} />
      <Sfx de={toqueEm} som="tap" vol={0.3} />
    </AbsoluteFill>
  );
};
