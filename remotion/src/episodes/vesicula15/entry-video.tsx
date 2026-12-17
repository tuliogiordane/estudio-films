// Ep. 15: entry próprio do vídeo completo (não mexe no Root.tsx). Composições Ep15-Video-PT e Ep15-Video-EN.
// npx remotion render src/episodes/vesicula15/entry-video.tsx Ep15-Video-PT out/ep15/bruto.mp4 --concurrency=2
import { Composition, registerRoot } from "remotion";
import { FPS, linhaDoTempo } from "./falas";
import { Video } from "./Video";

registerRoot(() => (
  <>
    {(["pt", "en"] as const).map((lang) => (
      <Composition key={lang} id={`Ep15-Video-${lang.toUpperCase()}`} component={Video} width={1080} height={1920} fps={FPS} durationInFrames={linhaDoTempo(lang).total} defaultProps={{ lang }} />
    ))}
  </>
));
