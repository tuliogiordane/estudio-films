// Ep. 08 (pedra no rim), BLOCO C · CENA 15 = "cta" (plano 04c, cena 15). Fala do Zeca:
// "Comente PEDRINHA e mande pra quem já passou por isso!"
// Consultório. PM do Zeca, nível do olhar, estático: sorrisão (boca base do zeca_v3), a mão esquerda (lado de fora do quadro)
// sobe e aponta a caixa de comentário 2D no alto à direita, que digita "PEDRINHA" junto com a fala. Ao fundo, o Nico melhor
// (sentado na maca, sorrindo). Callout COMENTE: PEDRINHA. Som: pop na caixa, ding quando a palavra termina de ser digitada.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/rim/pt-v4/cta.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { aberturaDaBoca, bocaTriste } from "../apendicite06/rostoZeca";
import { CaixaComentario } from "./Adesivos08";
import { arco, Chamada, duracao, lerp, mix3, qf, qw, Sfx, SombraBase, sobe, type V3 } from "./BlocoCComum";
import { Consultorio, type CamS } from "./BlocoCSala";

export const C15_FRAMES = duracao(fala);
const T = { comente: qw(fala, 0), pedrinha: qw(fala, 1), fimPedrinha: qf(fala, 1), mande: qw(fala, 3), isso: qw(fala, 9) };

/** Zeca mais para a frente e para o lado da janela, de frente para a câmera; o Nico fica visível atrás, à esquerda dele. */
export const ZECA_CTA: V3 = [2.25, 0, 2.15];
const ZECA_ROT = 0.95;
export const CAM_CTA: CamS = { position: [7.6, 2.55, 6.1], target: [2.9, 2.05, 2.6], fov: 33 };

export const C15Cta: React.FC<{ cam?: CamS }> = ({ cam = CAM_CTA }) => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(fala.words, 30);
  const zeca: Morphs = falando({ browUp: 0.7, wide: 0.25, lookUp: 0.15, lookRight: 0.2, blink: f > 20 ? autoBlink(f, 30, 7) : 0 }, f, BOCA);
  const aponta = sobe(f, 2, 14);
  const maoL: V3 = mix3([0.22, 0.86, 0.06], [0.36, 1.64, 0.3], aponta);
  const bate = arco(f, T.pedrinha, T.pedrinha + 10) * 0.04;
  return (
    <AbsoluteFill>
      <Consultorio
        cam={cam}
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{ morphs: { smile: 0.7, cheeks: 0.25, browUp: 0.2, lookRight: 0.3, blink: autoBlink(f, 30, 4) }, pose: { head: [0, -14, 0] }, ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } } }}
        zeca={{
          pos: ZECA_CTA,
          rotY: ZECA_ROT,
          morphs: zeca,
          onPosed: bocaTriste(aberturaDaBoca(zeca), 0),
          pose: { spine: [3, -6 * aponta, 0], head: [-4 - 5 * arco(f, T.comente, T.comente + 16), -8 * aponta, 4 * arco(f, T.mande, T.isso + 8)] },
          ik: { "hand.L": { target: [maoL[0], maoL[1] + bate, maoL[2]], pole: [0.7, 1.2, -0.2] } },
        }}
      />
      <SombraBase />
      <CaixaComentario t={f - T.comente} x={300} y={390} w={700} digitado={lerp(f, T.pedrinha, T.fimPedrinha + 2, 0, 1)} />
      <Chamada f={f} entra={10} linhas={[{ txt: "Comente:", tam: 92 }, { txt: "*pedrinha*", tam: 112 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/pt-v4/cta.mp3")} />
      <Sfx de={T.comente} som="pop" vol={0.3} />
      <Sfx de={T.fimPedrinha + 2} som="ding" vol={0.3} />
    </AbsoluteFill>
  );
};
