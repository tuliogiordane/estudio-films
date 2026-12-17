// Ep. 03 (stent) EM INGLÊS: os 5 cortes em sequência (cortes secos), cada um com a sua trilha A, como no v3 em PT.
import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { STENT_CORTE1_FRAMES, StentCorte1 } from "./StentCorte1";
import { STENT_CORTE2_FRAMES, StentCorte2 } from "./StentCorte2";
import { STENT_CORTE3_FRAMES, StentCorte3 } from "./StentCorte3";
import { STENT_CORTE4_FRAMES, StentCorte4 } from "./StentCorte4";
import { STENT_CORTE5_FRAMES, StentCorte5 } from "./StentCorte5";

const CORTES = [[StentCorte1, STENT_CORTE1_FRAMES], [StentCorte2, STENT_CORTE2_FRAMES], [StentCorte3, STENT_CORTE3_FRAMES], [StentCorte4, STENT_CORTE4_FRAMES], [StentCorte5, STENT_CORTE5_FRAMES]] as const;
export const STENT_COMPLETO_FRAMES = CORTES.reduce((a, [, n]) => a + n, 0);
export const StentCompleto: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    <Series>
      {CORTES.map(([C, n], i) => <Series.Sequence key={i} durationInFrames={n}><C /></Series.Sequence>)}
    </Series>
  </AbsoluteFill>
);
