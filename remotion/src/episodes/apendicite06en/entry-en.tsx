import { Composition, registerRoot } from "remotion";
import { APENDICITE_COMPLETO_FRAMES, ApendiciteCompleto } from "./Completo";
registerRoot(() => <Composition id="Apendicite-EN" component={ApendiciteCompleto} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_COMPLETO_FRAMES} />);
