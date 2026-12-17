// Ep. 10 (miopia a laser), BLOCO C · CENA 14 = "zeca" (plano 04c, cena 14). Fala do Zeca (filho da Lupa):
// "Mãe, eu também quero laser no olho!"
// PA, contra-plongée leve (28 mm), WHIP PAN curto: a câmera sai da Lupa/Nico e chicoteia para a esquerda, onde o Zeca acabou de
// entrar de supetão (o passo de entrada fica dentro do borrão do chicote). Sorrisão (o sorriso é da boca base do zeca_v3:
// `bocaTriste(abertura, 0)`), corpo inclinado para a frente, e a mão direita sobe até o lado do olho direito ("no olho!").
// Teto visível (de baixo para cima ele aparece). Som: whoosh no chicote, tap no passo.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/zeca.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { aberturaDaBoca, bocaTriste } from "../apendicite06/rostoZeca";
import { Chicote } from "../apendicite06/Chicote";
import { arco, duracao, lerp, mix3, qw, Sfx, SombraBase, sobe, type V3 } from "./BlocoCComum";
import { Sala, ZECA_POS } from "./BlocoCSala";

export const C14_FRAMES = duracao(fala);
const T = { mae: qw(fala, 0), quero: qw(fala, 2), laser: qw(fala, 4), olho: qw(fala, 7) };
const WHIP = 8;

const CAM_POS: V3 = [5.6, 1.5, 6.6];
const ALVO_ZECA: V3 = [2.4, 2.1, 3.3];
const ALVO_INI: V3 = [1.8, 2.3, 0.6];
const ZECA_ROT_CAM = 0.62; // de frente para a câmera

export const C14Zeca: React.FC = () => {
  const f = useCurrentFrame();
  const chicote = 1 - lerp(f, 0, WHIP, 0, 1, Easing.out(Easing.cubic));
  const alvo = mix3(ALVO_ZECA, ALVO_INI, chicote);
  // entrada: o último passo acontece dentro do borrão; depois um quique curto de empolgação
  const passo = lerp(f, 0, WHIP + 2, 0, 1, Easing.out(Easing.quad));
  const pos: V3 = [ZECA_POS[0] + 0.25 * (1 - passo), 0, ZECA_POS[2] + 0.55 * (1 - passo)];
  const quique = arco(f, WHIP + 1, WHIP + 11) * 0.03;
  const BOCA = visemesFromWords(fala.words, 30);
  const zeca: Morphs = falando({ browUp: 0.8, wide: 0.35, blink: f > 30 ? autoBlink(f, 30, 9) : 0 }, f, BOCA);
  // mão direita: do lado do corpo até o lado do olho direito (ombro e cotovelo), no "laser"/"olho"
  const mao = sobe(f, T.quero - 4, T.laser + 6);
  const maoR: V3 = mix3([-0.22, 0.86, 0.06], [-0.13, 1.66, 0.24], mao);
  const inclina = sobe(f, WHIP, WHIP + 12);
  return (
    <AbsoluteFill>
      <Chicote forca={70 * chicote}>
        <Sala
          cam={{ position: CAM_POS, target: alvo, fov: 40 }}
          teto
          esconde={["RailR", "RailBracketR", "RailKnobR"]}
          nico={{ morphs: { smile: 0.3, browUp: 0.4, lookLeft: 0.4, blink: autoBlink(f, 30, 3) }, pose: { head: [0, 18, 0] }, ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } } }}
          lupa={{ morphs: { smile: 0.4, browUp: 0.5, blink: autoBlink(f, 30, 21) }, rotY: 1.2, pose: { head: [0, 20, 0] } }}
          zeca={{
            pos: [pos[0], quique, pos[2]],
            rotY: ZECA_ROT_CAM,
            morphs: zeca,
            onPosed: bocaTriste(aberturaDaBoca(zeca), 0),
            pose: { spine: [8 * inclina, 0, 0], head: [-6 * inclina - 4 * arco(f, T.mae, T.mae + 14), 6, 4 * arco(f, T.olho, T.olho + 16)] },
            ik: { "hand.R": { target: maoR, pole: [-0.5, 1.15, -0.1] } },
          }}
        />
      </Chicote>
      <SombraBase />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/zeca.mp3")} />
      <Sfx de={0} som="whoosh" vol={0.32} />
      <Sfx de={WHIP + 1} som="tap" vol={0.25} />
    </AbsoluteFill>
  );
};
