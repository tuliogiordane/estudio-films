// Ep. 21: entry do vídeo completo EN (o primeiro import troca o idioma).
// bash scripts/montar-entrega.sh src/episodes/safena21/entry-video-en.tsx Ep21-Video-EN out/ep21 <nome>
import "../lote/en";
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep21-Video-EN" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
