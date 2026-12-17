// Ep. 08 (pedra no rim), BLOCO C · CENA 11 = "surpresa3a" (plano 04c, cena 11). Fala da Lupa:
// "Se for maior, dá para tratar sem corte grande."
// Consultório: o Nico DE BRUÇOS na maca (encosto deitado), calmo, rosto de lado sobre os braços. A escotilha (TampaCostas) está nas
// costas, sobre o rim direito (o lado dele mais perto da câmera), e abre no começo; dentro, a pedra CRESCE no "maior".
// Foto: PM das costas, câmera do lado dos pés e um pouco acima (a tampa abre para a cabeça e não tapa o poço; as costelas ficam
// acima da pedra na tela). O plano pedia contra-plongée leve, mas de baixo não se vê dentro da tampa: ficou nível um pouco acima
// das costas. Estático, com um respiro de 2% de push-in no fim (prepara o corte para o close das ondas de choque).
// Som: whoosh no corte, tap na tampa.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/rim/en-v4/surpresa3a.words.json";
import { autoBlink } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { TampaCostas } from "./Tampa";
import { duracao, lerp, mix3, qw, Sfx, SombraBase, type V3 } from "./BlocoCComum";
import { brucosMundo, Consultorio, RIM_D_MODELO, type CamS } from "./BlocoCSala";

export const C11_FRAMES = duracao(fala);
const T = { maior: qw(fala, 2), tratar: qw(fala, 6), corte: qw(fala, 10) };

/** Ponto da escotilha no mundo (rim direito, um pouco para fora da pele) e o lado da moldura. */
export const ESCOTILHA: V3 = (() => {
  const r = brucosMundo(RIM_D_MODELO);
  return [r[0] - 0.02, r[1] + 0.045, r[2]];
})();
export const LADO_ESCOTILHA = 0.34;
/** Raio da pedra maior (relativo ao lado) antes e depois de crescer. */
export const PEDRA_R0 = 0.075;
export const PEDRA_R1 = 0.115;

export const CAM_COSTAS: CamS = { position: [1.78, 3.3, 1.8], target: [0.86, 1.55, -0.42], fov: 38 };
const CAM_COSTAS_FIM: V3 = [1.74, 3.23, 1.69];

/** Tampa nas costas do Nico de bruços (grupo no mundo, local +Z = para cima, +Y = para a cabeça). */
export const EscotilhaBrucos: React.FC<{ abre: number; raio: number; quebra?: number; pulso?: number; pedra?: number }> = ({ abre, raio, quebra = 0, pulso = 0, pedra = 1 }) => (
  <group position={ESCOTILHA} rotation={[-Math.PI / 2, 0, 0]}>
    <TampaCostas lado={LADO_ESCOTILHA} abre={abre} pedra={pedra} pedraEm="rim" pedraRaio={raio} quebra={quebra} pulso={pulso} corFora={"#d9cdb4"} />
  </group>
);

export const C11Maior: React.FC<{ cam?: CamS }> = ({ cam }) => {
  const f = useCurrentFrame();
  const abre = lerp(f, 4, 26, 0, 1, Easing.inOut(Easing.cubic));
  const cresce = lerp(f, T.maior, T.maior + 16, 0, 1, Easing.out(Easing.back(1.6)));
  const raio = PEDRA_R0 + (PEDRA_R1 - PEDRA_R0) * cresce;
  const k = lerp(f, T.corte - 6, C11_FRAMES, 0, 1, Easing.inOut(Easing.sin));
  const c: CamS = cam ?? { ...CAM_COSTAS, position: mix3(CAM_COSTAS.position, CAM_COSTAS_FIM, k) };
  // respiração calma (só o tronco sobe e desce um pouco)
  const resp = Math.sin((f / 30) * 0.32 * 2 * Math.PI);
  return (
    <AbsoluteFill>
      <Consultorio
        cam={c}
        encosto={0}
        esconde={["RailR", "RailBracketR", "RailKnobR", "RailPostR", "RailPlateR"]}
        nico={{ brucos: true, morphs: { smile: 0.25, blink: autoBlink(f, 30, 11) }, pose: { spine: [0.8 * resp, 0, 0] } }}
        extraMundo={<EscotilhaBrucos abre={abre} raio={raio} />}
      />
      <SombraBase />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/en-v4/surpresa3a.mp3")} />
      <Sfx de={0} som="whoosh" vol={0.3} />
      <Sfx de={6} som="tap" vol={0.22} />
      <Sfx de={T.maior + 2} som="pop" vol={0.18} />
    </AbsoluteFill>
  );
};
