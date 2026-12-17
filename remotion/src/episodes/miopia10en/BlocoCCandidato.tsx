// Ep. 10 (miopia a laser), BLOCO C · CENA 15 = "candidato" (plano 04c, cena 15). Fala da Lupa:
// "Calma, filho: precisa ter 18 anos ou mais e o grau parado há um ano."
// Two-shot PM (35 mm), nível do olhar, estático: mãe e filho, sem bronca. O Zeca entrou pela esquerda (cena 14) e ficou ali;
// a Lupa vira para ele, sorrindo, e levanta a mão do lado dele com calma ("Calma, filho"). O Zeca continua sorrindo (ele nunca
// fica sério): no "18 anos" as sobrancelhas caem e a cabeça inclina ("ah, mãe..."), mas o sorriso fica.
// Adesivos: selo menta 18+ no "18"; calendário 1 ANO no "grau parado". Chamada: 18+ E GRAU ESTÁVEL HÁ 1 ANO. Som: pop, marca.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/candidato.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { bocaTriste } from "../apendicite06/rostoZeca";
import { AdesivoCalendario, SeloIdade } from "./Adesivos10";
import { arco, Chamada, duracao, mix3, qw, Sfx, SombraBase, sobe, type V3 } from "./BlocoCComum";
import { Sala, type CamC } from "./BlocoCSala";

export const C15_FRAMES = duracao(fala);
const T = { calma: qw(fala, 0), filho: qw(fala, 1), precisa: qw(fala, 4), dezoito: qw(fala, 7), grau: qw(fala, 12), parado: qw(fala, 13), ano: qw(fala, 16) };

const CAM: CamC = { position: [8.9, 2.85, 5.1], target: [2.25, 2.4, 2.45], fov: 34 };

export const C15Candidato: React.FC<{ cam?: CamC }> = ({ cam = CAM }) => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(fala.words, 30);
  const lupa = falando({ smile: 0.55, browUp: 0.3, lookLeft: 0.35, lookDown: 0.2, blink: autoBlink(f, 30, 17) }, f, BOCA);
  // mão direita (a do lado do Zeca) sobe com calma no "Calma" e desce devagar depois do "filho"
  const mao = sobe(f, 0, 12) * (1 - 0.55 * sobe(f, T.precisa + 4, T.precisa + 24));
  const maoR: V3 = mix3([-0.2, 0.84, 0.1], [-0.3, 1.14, 0.3], mao);
  const resp = Math.sin((f / 30) * 0.45 * 2 * Math.PI);
  const ah = sobe(f, T.dezoito + 4, T.dezoito + 16);
  const zeca: Morphs = { browUp: 0.6 * (1 - ah) + 0.1, browSad: 0.75 * ah, lookRight: 0.35, lookUp: 0.1, blink: autoBlink(f, 30, 5) };
  return (
    <AbsoluteFill>
      <Sala
        cam={cam}
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{ morphs: { smile: 0.35, lookLeft: 0.45, blink: autoBlink(f, 30, 29) }, pose: { head: [0, 24, 0] }, ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } } }}
        lupa={{
          rotY: 0.75,
          morphs: lupa,
          pose: { spine: [2 + 0.5 * resp, 6, 0], neck: [0, 0, 0], head: [6, 10, -3 + 4 * arco(f, T.filho - 2, T.filho + 18)] },
          ik: { "hand.R": { target: maoR, pole: [-0.6, 0.9, -0.3] } },
        }}
        zeca={{
          rotY: 2.0,
          morphs: zeca,
          onPosed: bocaTriste(0, 0),
          pose: { spine: [3 - 4 * ah, 0, 0], head: [-4, -6, -9 * ah] },
        }}
      />
      <SombraBase />
      <SeloIdade t={f - T.dezoito} cx={540} cy={470} d={230} />
      <AdesivoCalendario t={f - T.parado} x={800} y={840} w={215} frente="1 YEAR" verso="1 YEAR" />
      <Chamada f={f} entra={T.dezoito} linhas={[{ txt: "*18+* and a stable", tam: 92 }, { txt: "prescription for 1 year", tam: 74 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/candidato.mp3")} />
      <Sfx de={T.dezoito} som="pop" vol={0.32} />
      <Sfx de={T.dezoito + 3} som="identidade/marca" vol={0.22} />
      <Sfx de={T.parado} som="pop" vol={0.28} />
    </AbsoluteFill>
  );
};
