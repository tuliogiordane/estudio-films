// Ep. 21: entry próprio do vídeo completo PT (não mexe no Root.tsx).
// bash scripts/montar-entrega.sh src/episodes/safena21/entry-video.tsx Ep21-Video-PT out/ep21 <nome>
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep21-Video-PT" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
