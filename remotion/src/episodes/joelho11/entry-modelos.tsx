// Ep. 11: entry próprio dos quadros de teste dos modelos (não mexe no Root.tsx).
// node scripts/modelos/quadros.mjs src/episodes/joelho11/entry-modelos.tsx Ep11-Modelos out/ep11 capa-pt,inteiro-3,...
import { Composition, registerRoot } from "remotion";
import { Modelos } from "./Modelos";

registerRoot(() => (
  <Composition id="Ep11-Modelos" component={Modelos} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={{ q: "capa-pt" }} />
));
