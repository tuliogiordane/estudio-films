import { Composition, registerRoot } from "remotion";
import { Corte2, CORTE2_FRAMES } from "./Corte2";

registerRoot(() => <Composition id="Cesarea-Corte2" component={Corte2}
  width={1080} height={1920} fps={30} durationInFrames={CORTE2_FRAMES} />);
