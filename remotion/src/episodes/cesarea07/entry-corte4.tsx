import { Composition, registerRoot } from "remotion";
import { Corte4, CORTE4_FRAMES } from "./Corte4";

registerRoot(() => <Composition id="Cesarea-Corte4" component={Corte4}
  width={1080} height={1920} fps={30} durationInFrames={CORTE4_FRAMES} defaultProps={{ trilha: true }} />);
