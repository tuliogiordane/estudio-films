// Ep. 12: entry do vídeo completo EN (o primeiro import troca o idioma).
import "../lote/en";
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep12-Video-EN" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
