// Ep. 10 (miopia a laser), VÍDEO COMPLETO: blocos A, B e C em sequência, cortes secos, com UMA trilha A contínua e baixa
// (os blocos entram com a trilha desligada; voz e efeitos continuam dentro das cenas). Mesmo volume do Ep. 06.
// Indicador de etapa (sempre o EtapaB): 1/4 no olho-cinema (bloco A), 2/4 e 3/4 (bloco B), 4/4 (bloco C, até o CTA).
// O único pulso de luz do vídeo é o da cena 8 (BlocoBFoco).
//   npx remotion render src/index.ts Miopia-Completo out/ep10/miopia-completo.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { MIOPIA_BLOCOA_FRAMES, MiopiaBlocoA } from "./BlocoA";
import { MIOPIA_BLOCOB_FRAMES, MiopiaBlocoB } from "./BlocoB";
import { MIOPIA_BLOCOC_FRAMES, MiopiaBlocoC } from "./BlocoC";

const BLOCOS = [
  [MiopiaBlocoA, MIOPIA_BLOCOA_FRAMES],
  [MiopiaBlocoB, MIOPIA_BLOCOB_FRAMES],
  [MiopiaBlocoC, MIOPIA_BLOCOC_FRAMES],
] as const;

export const MIOPIA_COMPLETO_FRAMES = BLOCOS.reduce((a, [, n]) => a + n, 0);

export const MiopiaCompleto: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    {BLOCOS.map(([Bloco, n], i) => (
      <Sequence key={i} from={BLOCOS.slice(0, i).reduce((a, [, m]) => a + m, 0)} durationInFrames={n}>
        <Bloco trilha={false} />
      </Sequence>
    ))}
    <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={(q) => 0.12 * Math.min(1, q / 45) * Math.max(0, Math.min(1, (MIOPIA_COMPLETO_FRAMES - 1 - q) / 60))} />
  </AbsoluteFill>
);
