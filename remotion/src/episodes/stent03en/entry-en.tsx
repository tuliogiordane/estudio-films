import { Composition, registerRoot } from "remotion";
import { STENT_COMPLETO_FRAMES, StentCompleto } from "./Completo";
registerRoot(() => <Composition id="Stent-EN" component={StentCompleto} width={1080} height={1920} fps={30} durationInFrames={STENT_COMPLETO_FRAMES} />);
