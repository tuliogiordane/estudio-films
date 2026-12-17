// Ep. 17: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// npx remotion still src/episodes/cabelo17/entry-modelos.tsx Ep17-Modelos out/ep17/<q>.png --props='{"q":"capa-pt"}' --concurrency=2 --gl=angle
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep17-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "capa-pt" }} />
));
