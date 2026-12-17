// Ep. 06 (Apendicite), VÍDEO COMPLETO: blocos 1 a 5 em sequência, cortes secos (o whip pan 1→2 e a lente-lupa 7→8 já estão
// dentro dos blocos), com UMA trilha A contínua e baixa (os blocos entram com trilha desligada).
//   npx remotion render src/index.ts Apendicite-Completo out/ep06/apendicite-completo.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { APENDICITE_BLOCO1_FRAMES, ApendiciteBloco1 } from "./Bloco1";
import { APENDICITE_BLOCO2_FRAMES, ApendiciteBloco2 } from "./Bloco2";
import { APENDICITE_BLOCO3_FRAMES, ApendiciteBloco3 } from "./Bloco3";
import { APENDICITE_BLOCO4_FRAMES, ApendiciteBloco4 } from "./Bloco4";
import { APENDICITE_BLOCO5_FRAMES, ApendiciteBloco5 } from "./Bloco5";

const BLOCOS = [
  [ApendiciteBloco1, APENDICITE_BLOCO1_FRAMES],
  [ApendiciteBloco2, APENDICITE_BLOCO2_FRAMES],
  [ApendiciteBloco3, APENDICITE_BLOCO3_FRAMES],
  [ApendiciteBloco4, APENDICITE_BLOCO4_FRAMES],
  [ApendiciteBloco5, APENDICITE_BLOCO5_FRAMES],
] as const;

export const APENDICITE_COMPLETO_FRAMES = BLOCOS.reduce((a, [, n]) => a + n, 0);

export const ApendiciteCompleto: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    {BLOCOS.map(([Bloco, n], i) => (
      <Sequence key={i} from={BLOCOS.slice(0, i).reduce((a, [, m]) => a + m, 0)} durationInFrames={n}>
        <Bloco trilha={false} />
      </Sequence>
    ))}
    <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={(q) => 0.12 * Math.min(1, q / 45) * Math.max(0, Math.min(1, (APENDICITE_COMPLETO_FRAMES - 1 - q) / 60))} />
  </AbsoluteFill>
);
