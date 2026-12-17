import { Composition, registerRoot } from "remotion";
import { Completo, TOTAL } from "./Completo";
registerRoot(() => <Composition id="Cesarea-EN" component={Completo} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
