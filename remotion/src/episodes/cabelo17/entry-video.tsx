// Ep. 17: entry próprio do vídeo completo PT (não mexe no Root.tsx).
// bash scripts/montar-entrega.sh src/episodes/cabelo17/entry-video.tsx Ep17-Video-PT out/ep17 <nome>
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep17-Video-PT" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
