import { Composition, registerRoot } from "remotion";
import { Completo, TOTAL_FRAMES } from "./Completo";
registerRoot(() => <Composition id="Cesarea07-PT" component={Completo}
  width={1080} height={1920} fps={30} durationInFrames={TOTAL_FRAMES}/>);
