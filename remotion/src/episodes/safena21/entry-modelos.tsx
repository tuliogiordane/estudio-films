// Ep. 21: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// node scripts/modelos/quadros.mjs src/episodes/safena21/entry-modelos.tsx Ep21-Modelos out/ep21 capa-pt,coracao-3,...
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep21-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "capa-pt" }} />
));
