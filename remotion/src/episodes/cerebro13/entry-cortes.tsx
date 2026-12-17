// Ep. 13: entry próprio dos cortes 1 e 2 (não mexe no Root.tsx).
// npx remotion render src/episodes/cerebro13/entry-cortes.tsx Ep13-Corte1 out/ep13/corte1.mp4 --concurrency=2
import { Composition, registerRoot } from "remotion";
import { C1_FRAMES, Corte1 } from "./Corte1";
import { C2_FRAMES, Corte2 } from "./Corte2";

registerRoot(() => (
  <>
    <Composition id="Ep13-Corte1" component={Corte1} width={1080} height={1920} fps={30} durationInFrames={C1_FRAMES} />
    <Composition id="Ep13-Corte2" component={Corte2} width={1080} height={1920} fps={30} durationInFrames={C2_FRAMES} />
  </>
));
