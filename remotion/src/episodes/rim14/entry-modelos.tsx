// Ep. 14: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// npx remotion still src/episodes/rim14/entry-modelos.tsx Ep14-Modelos out/ep14/<nome>.png --props='{"q":"frente"}' --concurrency=2
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep14-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "frente" }} />
));
