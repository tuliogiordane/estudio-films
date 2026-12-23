// Ep. 20: entry próprio do vídeo completo PT (não mexe no Root.tsx).
// bash scripts/montar-entrega.sh src/episodes/amigdalas20/entry-video.tsx Ep20-Video-PT out/ep20 <nome>
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep20-Video-PT" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
