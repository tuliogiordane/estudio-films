import { Composition, registerRoot } from "remotion";
import { Corte1, CORTE1_FRAMES } from "./Corte1";
registerRoot(() => <Composition id="Cesarea-Corte1" component={Corte1} durationInFrames={CORTE1_FRAMES} width={1080} height={1920} fps={30}/>);
