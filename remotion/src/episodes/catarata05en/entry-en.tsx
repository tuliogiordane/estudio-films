import { Composition, registerRoot } from "remotion";
import { Episodio05, EPISODIO05_FRAMES } from "./Episodio";
registerRoot(() => <Composition id="Catarata05-EN" component={Episodio05} width={1080} height={1920} fps={30} durationInFrames={EPISODIO05_FRAMES} defaultProps={{ lingua: "en" as const }} />);
