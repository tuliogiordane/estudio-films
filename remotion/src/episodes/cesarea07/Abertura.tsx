import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { Chamada, SombraTopo } from "../rim08/BlocoAComum";
import { BelSentada, Palco, PipoEmPe } from "./Cenarios07";
import fala from "../../../public/voice/cesarea/pt-v4/gancho.words.json";

export const ABERTURA_FRAMES = Math.ceil((fala.duration + 0.3) * 30);
/** Quadro 0 = capa: consultório, Pipo e a barriga da Bel juntos e grandes, câmera na altura do Pipo (contra-plongée leve). */
export const Abertura: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  const f = useCurrentFrame();
  const push = Math.min(1, Math.max(0, (f - 15) / (ABERTURA_FRAMES - 15))) * 0.04;
  const k = 1 - push;
  const T: [number, number, number] = [1.55, 2.0, 0.3];
  const C: [number, number, number] = [6.0, 2.1, 0.75];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Palco cen="sala" cam={{ position: [T[0] + (C[0] - T[0]) * k, T[1] + (C[1] - T[1]) * k, T[2] + (C[2] - T[2]) * k], target: T, fov: 40 }}>
        <BelSentada morphs={{ smile: 0.35, blink: autoBlink(f + 23, 30, 5) }} pose={{ head: [10, 0, 0] }} />
        <PipoEmPe morphs={falando({ browUp: 0.5, blink: autoBlink(f, 30, 6) }, f, visemesFromWords(fala.words, 30))} pose={{ head: [-6, -25, 0] }} />
      </Palco>
      <SombraTopo o={1} />
      <Chamada o={1} linhas={[["POR ONDE", 105, false], ["O BEBÊ SAI?", 112, true]]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/cesarea/pt-v4/gancho.mp3")} />
      {musica && <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.10} />}
      <Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
