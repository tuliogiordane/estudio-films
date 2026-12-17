// Ep. 14: entry próprio do vídeo completo (não mexe no Root.tsx). Composições Ep14-Video-PT e Ep14-Video-EN.
// npx remotion render src/episodes/rim14/entry-video.tsx Ep14-Video-PT out/ep14/bruto.mp4 --concurrency=2
import { Composition, registerRoot } from "remotion";
import { FPS, linhaDoTempo } from "./falas";
import { Video } from "./Video";

registerRoot(() => (
  <>
    {(["pt", "en"] as const).map((lang) => (
      <Composition key={lang} id={`Ep14-Video-${lang.toUpperCase()}`} component={Video} width={1080} height={1920} fps={FPS} durationInFrames={linhaDoTempo(lang).total} defaultProps={{ lang }} />
    ))}
  </>
));
