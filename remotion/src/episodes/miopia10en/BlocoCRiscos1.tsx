// Ep. 10 (miopia a laser), BLOCO C · CENA 12 = "riscos1" (plano 04c, cena 12). Fala da Lupa (fora de quadro):
// "Olho seco e um brilho em volta das luzes à noite são comuns, e costumam passar."
// PP 3/4 do Nico (50 mm), nível do olhar, estático, do lado da Lupa. Sem drama: no "Olho seco" ele pisca rápido duas vezes,
// apertando um pouco; o colírio 2D pinga ao lado do olho (drip). No "brilho" a lâmpada 2D acende com o brilho em volta (shimmer)
// e ele olha para ela, curioso. No "costumam passar" relaxa, sorri e faz um aceno curto com a cabeça.
// Chamada no alto em duas linhas: OLHO SECO (já no começo) e E BRILHO NAS LUZES (no "brilho").
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/riscos1.words.json";
import { autoBlink, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { AdesivoColirio, AdesivoLampada } from "./Adesivos10";
import { arco, Chamada, duracao, lerp, qw, Sfx, SombraBase, sobe } from "./BlocoCComum";
import { Sala, type CamC } from "./BlocoCSala";

export const C12_FRAMES = duracao(fala);
const T = { seco: qw(fala, 1), brilho: qw(fala, 3), luzes: qw(fala, 5), comuns: qw(fala, 9), costumam: qw(fala, 11) };

const CAM: CamC = { position: [4.35, 2.8, 2.05], target: [1.42, 2.42, 0.08], fov: 30 };

export const C12Riscos1: React.FC<{ cam?: CamC }> = ({ cam = CAM }) => {
  const f = useCurrentFrame();
  // piscadas rápidas de olho seco (duas) e um leve apertar
  const seco = Math.max(arco(f, 6, 12), arco(f, 15, 21));
  const aperta = arco(f, 2, 40) * 0.35;
  const olhaLuz = sobe(f, T.brilho + 4, T.brilho + 16) * (1 - sobe(f, T.costumam - 6, T.costumam + 6));
  const relaxa = sobe(f, T.costumam - 4, T.costumam + 10);
  const aceno = arco(f, T.costumam + 4, T.costumam + 20);
  const nico: Morphs = {
    squint: aperta + 0.1,
    browDown: 0.25 * arco(f, 0, 44),
    browUp: 0.35 * olhaLuz + 0.15 * relaxa,
    smile: 0.15 + 0.55 * relaxa,
    cheeks: 0.25 * relaxa,
    lookUp: 0.25 * olhaLuz,
    lookLeft: 0.3 * olhaLuz,
    blink: Math.max(seco, f > 50 ? autoBlink(f, 30, 13) : 0),
  };
  const resp = Math.sin((f / 30) * 0.4 * 2 * Math.PI);
  return (
    <AbsoluteFill>
      <Sala
        cam={cam}
        quente={[2.4, 3.6, 1.4]}
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{
          morphs: nico,
          pose: { spine: [2 + 0.6 * resp, 4, 0], head: [-2 - 5 * aceno - 4 * olhaLuz, 10 + 8 * olhaLuz, 3 * olhaLuz] },
          ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } },
        }}
      />
      <SombraBase />
      <AdesivoColirio t={f - 2} x={70} y={430} w={230} gota={lerp(f, 6, 40, 0, 1, Easing.linear)} />
      <AdesivoLampada t={f - T.brilho} x={770} y={420} w={250} brilho={lerp(f, T.brilho + 2, T.brilho + 30, 0, 1)} />
      <Chamada
        f={f}
        entra={0}
        linhas={[
          { txt: "*dry* eyes", tam: 104 },
          { txt: "and glare around lights", tam: 68, entra: T.brilho },
        ]}
      />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/riscos1.mp3")} />
      <Sfx de={2} som="pop" vol={0.28} />
      <Sfx de={6 + 0.45 * 34} som="drip" vol={0.35} />
      <Sfx de={T.brilho} som="pop" vol={0.28} />
      <Sfx de={T.brilho + 3} som="shimmer" vol={0.2} />
    </AbsoluteFill>
  );
};
