// Ep18: entry próprio do vídeo completo PT (não mexe no Root.tsx).
// bash scripts/montar-entrega.sh src/episodes/bariatrica18/entry-video.tsx Ep18-Video-PT out/ep18 <nome>
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep18-Video-PT" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
