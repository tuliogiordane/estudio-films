// Ep. 08 (pedra no rim), BLOCO C · CENA 14 = "alerta" (plano 04c, cena 14). Fala da Lupa (fora do quadro):
// "Mas febre, calafrio ou dor forte demais pedem atendimento na hora."
// Consultório. O Nico sentado na beirada da maca, curvado, mãos nos joelhos (frio), com desconforto; tremor leve SÓ nos ombros
// (clavículas, poucos graus, a partir do "calafrio"). A manta do plano ficou de fora: adereço só em popup 2D (regra do Tulio).
// Foto: PM, nível do olhar, estático. Adesivos 2D: termômetro no alto à direita (à esquerda tapava o rosto) (sobe no "febre", passa da faixa da febre),
// placa PRONTO ATENDIMENTO à direita (y 600-900) com a seta empurrando no "atendimento na hora".
// Callout FEBRE + DOR = URGÊNCIA. Som: rotulo, pop no termômetro, ding na placa. Firme, sem pânico.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/rim/pt-v4/alerta.words.json";
import { autoBlink, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { PlacaPronto, Termometro } from "./Adesivos08";
import { Chamada, duracao, lerp, qw, Sfx, SombraBase, sobe, type V3 } from "./BlocoCComum";
import { Consultorio, type CamS } from "./BlocoCSala";

export const C14_FRAMES = duracao(fala);
const T = { febre: qw(fala, 1), calafrio: qw(fala, 2), dor: qw(fala, 4), pedem: qw(fala, 7), atendimento: qw(fala, 8), hora: qw(fala, 10) };

export const CAM_ALERTA: CamS = { position: [6.6, 2.75, 2.55], target: [1.3, 2.3, -0.5], fov: 31 };

export const C14Alerta: React.FC<{ cam?: CamS }> = ({ cam = CAM_ALERTA }) => {
  const f = useCurrentFrame();
  const frio = sobe(f, T.calafrio - 2, T.calafrio + 10);
  // tremor pequeno nos ombros (2 frequências, ~1,5°): só a partir do "calafrio"
  const tr = frio * (1.4 * Math.sin((f / 30) * 2 * Math.PI * 6.5) + 0.6 * Math.sin((f / 30) * 2 * Math.PI * 9.3 + 1));
  const abraca = sobe(f, 0, 12);
  const nico: Morphs = { browSad: 0.75, small: 0.6, frown: 0.25, lookLeft: 0.2, blink: autoBlink(f, 30, 13) };
  // mãos nos braços do lado oposto (abraço de frio); do joelho até o braço no começo
  // mãos apertando os joelhos (segura o frio sem adereço)
  const maoL: V3 = [0.15 - 0.03 * abraca, 0.98, 0.24 + 0.02 * abraca];
  const maoR: V3 = [-0.15 + 0.03 * abraca, 0.98, 0.24 + 0.02 * abraca];
  const resp = Math.sin((f / 30) * 0.5 * 2 * Math.PI);
  return (
    <AbsoluteFill>
      <Consultorio
        cam={cam}
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{
          morphs: nico,
          pose: { spine: [6 * abraca + 0.6 * resp, 0, 0], head: [6, 10, 0], "clavicle.L": [0, 0, tr], "clavicle.R": [0, 0, -tr] },
          ik: { "hand.L": { target: maoL, pole: [0.5, 1.0, -0.2] }, "hand.R": { target: maoR, pole: [-0.5, 1.0, -0.2] } },
        }}
      />
      <SombraBase />
      <Termometro t={f - T.febre} x={860} y={400} w={160} sobe={lerp(f, T.febre + 2, T.calafrio + 16, 0.1, 1)} />
      <PlacaPronto t={f - (T.pedem - 2)} x={560} y={760} w={470} seta={lerp(f, T.atendimento, C14_FRAMES, 0, 1)} />
      <Chamada f={f} entra={15} linhas={[{ txt: "Febre + dor", tam: 104 }, { txt: "= *urgência*", tam: 104 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/pt-v4/alerta.mp3")} />
      <Sfx de={15} som="identidade/rotulo" vol={0.4} />
      <Sfx de={T.febre} som="pop" vol={0.28} />
      <Sfx de={T.pedem - 2} som="ding" vol={0.25} />
    </AbsoluteFill>
  );
};
