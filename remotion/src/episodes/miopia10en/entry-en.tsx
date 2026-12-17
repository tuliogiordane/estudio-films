import { Composition, registerRoot } from "remotion";
import { MIOPIA_COMPLETO_FRAMES, MiopiaCompleto } from "./Completo";
registerRoot(() => <Composition id="Miopia-EN" component={MiopiaCompleto} width={1080} height={1920} fps={30} durationInFrames={MIOPIA_COMPLETO_FRAMES} />);
