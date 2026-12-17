import { Composition, registerRoot } from "remotion";
import { Corte3, CORTE3_FRAMES, Corte3Scene } from "./Corte3";

registerRoot(() => <>
  <Composition id="Cesarea-Corte3" component={Corte3} width={1080} height={1920} fps={30} durationInFrames={CORTE3_FRAMES} />
  <Composition id="Cesarea-C3-Nascimento" component={Corte3Scene} width={1080} height={1920} fps={30} durationInFrames={162} defaultProps={{ id: "nascimento" }} />
</>);
