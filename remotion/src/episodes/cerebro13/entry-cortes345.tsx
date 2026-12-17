// Ep. 13: entry dos cortes 3, 4 e 5 e do vídeo completo (não mexe no Root.tsx).
import React from "react";
import { AbsoluteFill, Composition, registerRoot, Sequence } from "remotion";
import { SemTrilha, Trilha } from "./Comum";
import { C1_FRAMES, Corte1 } from "./Corte1";
import { C2_FRAMES, Corte2 } from "./Corte2";
import { C3_FRAMES, Corte3 } from "./Corte3";
import { C4_FRAMES, Corte4 } from "./Corte4";
import { C5_FRAMES, Corte5 } from "./Corte5";

const PARTES = [[Corte1, C1_FRAMES], [Corte2, C2_FRAMES], [Corte3, C3_FRAMES], [Corte4, C4_FRAMES], [Corte5, C5_FRAMES]] as const;
const TOTAL = PARTES.reduce((a, p) => a + p[1], 0);
/** Os cinco cortes em sequência, com uma só trilha contínua (usado para gerar o áudio final). */
const Completo: React.FC = () => {
  let de = 0;
  return (
    <AbsoluteFill>
      <SemTrilha.Provider value={true}>
        {PARTES.map(([C, n], i) => { const from = de; de += n; return <Sequence key={i} from={from} durationInFrames={n}><C /></Sequence>; })}
      </SemTrilha.Provider>
      <Trilha total={TOTAL} />
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <>
    <Composition id="Ep13-Corte3" component={Corte3} width={1080} height={1920} fps={30} durationInFrames={C3_FRAMES} />
    <Composition id="Ep13-Corte4" component={Corte4} width={1080} height={1920} fps={30} durationInFrames={C4_FRAMES} />
    <Composition id="Ep13-Corte5" component={Corte5} width={1080} height={1920} fps={30} durationInFrames={C5_FRAMES} />
    <Composition id="Ep13-Completo" component={Completo} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
  </>
));
