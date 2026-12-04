// Generic vertical episode (Reels/Shorts). Everything episode-specific comes from
// the registry in src/episodes/ (scenes, HUD, sound hits, end-card word, voice folder).
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { clamp } from "../common/anim";
import "../common/fonts";
import { EPISODES, type EpisodeDef, type EpisodeId } from "../episodes";
import { Hit, segmentsOf, sfx } from "./reelsKit";
import { LEAD, type Lang } from "./reelsTimeline";
import { Callouts, EndCard, WordCaptions, type VoiceDurations } from "./ReelsOverlays";

export type ReelsProps = { episode: EpisodeId; lang: Lang; voice: boolean; durations?: VoiceDurations };

const Music: React.FC<{ voice: boolean; duration: number }> = ({ voice, duration }) => {
  const f = useCurrentFrame();
  const v = voice ? 0.13 : 0.22;
  return <Audio name="music" src={sfx("music-loop")} loop volume={interpolate(f, [0, 10, duration - 30, duration], [0, v, v, 0], clamp)} />;
};

const Soundtrack: React.FC<{ ep: EpisodeDef; lang: Lang; voice: boolean; durations: VoiceDurations }> = ({ ep, lang, voice, durations }) => {
  const { tl } = ep;
  const word = ep.endCardWord[lang];
  return (
    <>
      <Music voice={voice} duration={tl.duration} />
      {voice
        ? tl.beats
            .filter((b) => durations[b.id] !== undefined)
            .map((b) => (
              <Sequence key={b.id} from={b.start + LEAD} durationInFrames={b.end - b.start} name={`voz: ${b.id}`} layout="none">
                <Audio src={staticFile(`${ep.voiceDir}/${lang}/${b.id}.mp3`)} volume={1} />
              </Sequence>
            ))
        : null}
      {/* a whoosh on every scene change */}
      {segmentsOf(tl)
        .slice(1)
        .map((s) => (
          <Hit key={s.start} at={s.start - 6} name={ep.whooshFor?.(s.scene, s.beats[0]) ?? "whoosh"} volume={0.4} dur={40} />
        ))}
      {/* a pop on every yellow callout */}
      {tl.beats
        .filter((b) => b.callout)
        .map((b) => (
          <Hit key={`pop-${b.id}`} at={b.start + (ep.calloutDelay?.(b) ?? (b.index === 0 ? 6 : 10))} name="pop" volume={0.5} dur={15} />
        ))}
      {ep.Sfx ? <ep.Sfx /> : null}
      {/* one key click per letter of the end card */}
      {Array.from({ length: word.length }).map((_, i) => (
        <Hit key={`type-${i}`} at={tl.endCard[0] + 4 + i * 3} name="type" volume={0.35} dur={8} />
      ))}
    </>
  );
};

export const ReelsEpisode: React.FC<ReelsProps> = ({ episode, lang, voice, durations = {} }) => {
  const ep = EPISODES[episode];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ep.Scenes />
      {ep.Overlays ? <ep.Overlays lang={lang} /> : null}
      <Callouts lang={lang} ep={ep} />
      <WordCaptions lang={lang} durations={voice ? durations : {}} tl={ep.tl} />
      <EndCard tl={ep.tl} word={ep.endCardWord[lang]} />
      <Soundtrack ep={ep} lang={lang} voice={voice} durations={durations} />
    </AbsoluteFill>
  );
};

/** Reads voice durations written by scripts/voice/generate-voice.mjs (if present) from the episode's voice folder. */
export const calculateReelsMetadata: CalculateMetadataFunction<ReelsProps> = async ({ props }) => {
  const ep = EPISODES[props.episode];
  const base = { durationInFrames: ep.tl.duration };
  if (!props.voice) return { ...base, props };
  try {
    const res = await fetch(staticFile(`${ep.voiceDir}/manifest.json`));
    if (!res.ok) return { ...base, props };
    const manifest = (await res.json()) as Partial<Record<Lang, Record<string, { duration: number }>>>;
    const durations: VoiceDurations = {};
    for (const [id, v] of Object.entries(manifest[props.lang] ?? {})) durations[id] = v.duration;
    return { ...base, props: { ...props, durations } };
  } catch {
    return { ...base, props };
  }
};
