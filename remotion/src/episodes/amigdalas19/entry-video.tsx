// Ep19: entry próprio do vídeo completo PT (não mexe no Root.tsx).
// bash scripts/montar-entrega.sh src/episodes/amigdalas19/entry-video.tsx Ep19-Video-PT out/ep19 <nome>
import { Composition, registerRoot } from "remotion";
import { FPS } from "../lote/montagem";
import { EP } from "./falas";
import { Video } from "./Video";

registerRoot(() => <Composition id="Ep19-Video-PT" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={EP.total} />);
