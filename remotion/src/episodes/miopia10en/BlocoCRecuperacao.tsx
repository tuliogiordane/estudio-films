// Ep. 10 (miopia a laser), BLOCO C · CENA 11 = "recuperacao" (plano 04c, cena 11). Fala da Lupa:
// "A visão melhora em poucos dias, mas pode levar meses para firmar."
// Consultório do Ep. 06. Nico sentado na beirada da maca (direita), Lupa de pé à esquerda falando com ele.
// PM two-shot, nível do olhar, dolly in leve (35 mm). O Nico pisca devagar duas vezes ("testando" a vista) e relaxa, sorrindo.
// Adesivos 2D: estojo de lente FECHADO (ele não precisa mais dele) na "visão"; calendário DIAS → MESES ("dias" e "meses").
// Chamada FIRMA EM MESES no "meses". Som: pop nos adesivos, tick na folha do calendário.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/recuperacao.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { AdesivoCalendario, AdesivoEstojoLente } from "./Adesivos10";
import { arco, Chamada, duracao, lerp, mix3, qw, Sfx, SombraBase, sobe, type V3 } from "./BlocoCComum";
import { Sala, type CamC } from "./BlocoCSala";

export const C11_FRAMES = duracao(fala);
const T = { visao: qw(fala, 0), dias: qw(fala, 5), meses: qw(fala, 10), firmar: qw(fala, 12) };

const CAM0: CamC = { position: [8.3, 2.85, 3.55], target: [1.85, 2.35, 0.8], fov: 34 };
const CAM1: V3 = [7.55, 2.8, 3.25];

/** Piscada lenta e deliberada (0..1) centrada no quadro c. */
const piscaLenta = (f: number, c: number) => arco(f, c - 5, c + 6);

export const C11Recuperacao: React.FC<{ cam?: CamC }> = ({ cam }) => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(fala.words, 30);
  // Lupa: calma, sorriso, olha o Nico; a mão esquerda abre um gesto curto no "dias" e outro no "meses"
  const lupa = falando({ smile: 0.5, browUp: 0.2, lookDown: 0.25, lookRight: 0.35, blink: autoBlink(f, 30, 23) }, f, BOCA);
  const gesto = Math.max(arco(f, T.dias - 8, T.dias + 22), arco(f, T.meses - 8, T.meses + 30));
  const resp = Math.sin((f / 30) * 0.45 * 2 * Math.PI);
  const maoL: V3 = mix3([0.2, 0.86, 0.12], [0.3, 1.02, 0.2], gesto);
  // Nico: duas piscadas lentas no começo (a vista nova), depois sorri relaxado e pisca normal
  const relaxa = sobe(f, 30, 60);
  const pisca = Math.max(piscaLenta(f, 10), piscaLenta(f, 26), f > 60 ? autoBlink(f, 30, 7) : 0);
  const nico: Morphs = { smile: 0.25 + 0.4 * relaxa, browUp: 0.35 * (1 - relaxa) + 0.1, cheeks: 0.2 * relaxa, lookLeft: 0.3 * relaxa, lookUp: 0.1, blink: pisca };
  const k = sobe(f, 0, C11_FRAMES);
  const c: CamC = cam ?? { ...CAM0, position: mix3(CAM0.position, CAM1, k) };

  return (
    <AbsoluteFill>
      <Sala
        cam={c}
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{
          morphs: nico,
          pose: { spine: [2 + 0.6 * resp, 0, 0], head: [-3, 12 * relaxa, 2 * relaxa] },
          ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } },
        }}
        lupa={{
          morphs: lupa,
          pose: { spine: [2 + 0.5 * resp, -8, 0], neck: [0, 0, 0], head: [6, -14, 3] },
          ik: { "hand.L": { target: maoL, pole: [0.6, 0.9, -0.4] } },
        }}
      />
      <SombraBase />
      <AdesivoEstojoLente t={f - T.visao} x={735} y={960} w={265} abre={0} />
      <AdesivoCalendario t={f - T.dias} x={790} y={330} w={240} virada={lerp(f, T.meses - 2, T.meses + 10, 0, 1, Easing.linear)} frente="DAYS" verso="MONTHS" />
      <Chamada f={f} entra={T.meses} linhas={[{ txt: "settles in *months*", tam: 104 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/recuperacao.mp3")} />
      <Sfx de={T.visao} som="pop" vol={0.3} />
      <Sfx de={T.dias} som="pop" vol={0.3} />
      <Sfx de={T.meses + 2} som="tick" vol={0.35} />
      <Sfx de={T.meses} som="identidade/rotulo" vol={0.22} />
    </AbsoluteFill>
  );
};
