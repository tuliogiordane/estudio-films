// Ep. 08 (pedra no rim), VÍDEO COMPLETO: blocos A, B e C em sequência, cortes secos, com UMA trilha A contínua e baixa
// (os blocos entram com a trilha desligada; voz e efeitos continuam dentro das cenas). Mesmo volume dos Eps. 06 e 10.
// O único pulso de luz do vídeo é o da cena 12 (BlocoCChoque).
//   npx remotion render src/index.ts Rim-Completo out/ep08/rim-completo.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { BLOCO_A_FRAMES, BlocoA } from "./BlocoA";
import { BLOCO_B_FRAMES, RimBlocoB } from "./BlocoB";
import { BLOCO_C_FRAMES, RimBlocoC } from "./BlocoC";

const BLOCOS = [
  [BlocoA, BLOCO_A_FRAMES],
  [RimBlocoB, BLOCO_B_FRAMES],
  [RimBlocoC, BLOCO_C_FRAMES],
] as const;

export const RIM_COMPLETO_FRAMES = BLOCOS.reduce((a, [, n]) => a + n, 0);

export const RimCompleto: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    {BLOCOS.map(([Bloco, n], i) => (
      <Sequence key={i} from={BLOCOS.slice(0, i).reduce((a, [, m]) => a + m, 0)} durationInFrames={n}>
        <Bloco trilha={false} />
      </Sequence>
    ))}
    <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={(q) => 0.12 * Math.min(1, q / 45) * Math.max(0, Math.min(1, (RIM_COMPLETO_FRAMES - 1 - q) / 60))} />
  </AbsoluteFill>
);
