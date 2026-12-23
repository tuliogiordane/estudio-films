// Ep. 20: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// node scripts/modelos/quadros.mjs src/episodes/amigdalas20/entry-modelos.tsx Ep20-Modelos out/ep20 capa-pt,coracao-3,...
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep20-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "capa-pt" }} />
));
