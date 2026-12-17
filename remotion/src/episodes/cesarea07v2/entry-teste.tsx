import { Composition, registerRoot } from "remotion";
import { Teste } from "./Teste";
registerRoot(() => <Composition id="T" component={Teste} width={1080} height={1920} fps={30} durationInFrames={900} defaultProps={{ c: "1" }} />);
