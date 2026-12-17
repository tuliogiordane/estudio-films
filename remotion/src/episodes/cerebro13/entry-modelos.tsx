// Ep. 13: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// npx remotion still src/episodes/cerebro13/entry-modelos.tsx Ep13-Modelos out/ep13/<nome>.png --props='{"q":"mapa"}'
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep13-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "mapa" }} />
));
