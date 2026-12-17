// Ep. 15: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// npx remotion still src/episodes/vesicula15/entry-modelos.tsx Ep15-Modelos out/ep15/<nome>.png --props='{"q":"prancha"}' --concurrency=2
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep15-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "prancha" }} />
));
