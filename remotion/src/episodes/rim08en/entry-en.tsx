import { Composition, registerRoot } from "remotion";
import { RIM_COMPLETO_FRAMES, RimCompleto } from "./Completo";
registerRoot(() => <Composition id="Rim-EN" component={RimCompleto} width={1080} height={1920} fps={30} durationInFrames={RIM_COMPLETO_FRAMES} />);
