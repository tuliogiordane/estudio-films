import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Corte1, CORTE1_FRAMES } from "./Corte1";
import { Corte2, CORTE2_FRAMES } from "./Corte2";
import { Corte3, CORTE3_FRAMES } from "./Corte3";
import { Corte4, CORTE4_FRAMES } from "./Corte4";

export const TOTAL_FRAMES = CORTE1_FRAMES + CORTE2_FRAMES + CORTE3_FRAMES + CORTE4_FRAMES;
export const Completo: React.FC = () => <AbsoluteFill>
  <Sequence durationInFrames={CORTE1_FRAMES}><Corte1 musica={false} /></Sequence>
  <Sequence from={CORTE1_FRAMES} durationInFrames={CORTE2_FRAMES}><Corte2 musica={false} /></Sequence>
  <Sequence from={CORTE1_FRAMES + CORTE2_FRAMES} durationInFrames={CORTE3_FRAMES}><Corte3 musica={false} /></Sequence>
  <Sequence from={CORTE1_FRAMES + CORTE2_FRAMES + CORTE3_FRAMES} durationInFrames={CORTE4_FRAMES}><Corte4 trilha={false} /></Sequence>
  <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.10} loop />
</AbsoluteFill>;
