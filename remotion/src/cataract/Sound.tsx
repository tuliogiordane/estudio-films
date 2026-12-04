import { Audio } from "@remotion/media";
import React from "react";
import { interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../common/anim";
import { DURATION, LABEL_TIMES, T } from "./timeline";

// Every sound is synthesised by scripts/sfx/generate-sfx.mjs (no stock audio).
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

const Hit: React.FC<{ at: number; name: string; volume?: number; dur?: number }> = ({ at, name, volume = 0.6, dur = 90 }) => (
  <Sequence from={at} durationInFrames={dur} name={`sfx: ${name}`} layout="none">
    <Audio src={sfx(name)} volume={volume} />
  </Sequence>
);

const RoomTone: React.FC = () => {
  const f = useCurrentFrame();
  return <Audio name="room tone" src={sfx("room")} loop volume={interpolate(f, [0, 30, DURATION - 60, DURATION], [0, 0.32, 0.32, 0], clamp)} />;
};

const Phaco: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return <Audio src={sfx("phaco")} volume={interpolate(f, [0, 12, dur - 12, dur], [0, 0.3, 0.3, 0], clamp)} />;
};

const every = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let f = from; f < to; f += step) out.push(f);
  return out;
};

export const Soundtrack: React.FC<{ titleLength: number }> = ({ titleLength }) => {
  const typeStart = T.title[0] + 20;
  const phacoDur = T.emulsify[1] - T.emulsify[0];
  return (
    <>
      <RoomTone />
      {/* quiet monitor beeps in the clinic and the operating room */}
      {[...every(12, 640, 36), ...every(1270, 1690, 30)].map((f) => (
        <Hit key={f} at={f} name="beep" volume={0.16} dur={20} />
      ))}
      {/* transitions between the block world and the atlas */}
      <Hit at={T.pullBack[0]} name="whoosh" volume={0.5} />
      <Hit at={T.pushIn[1] - 30} name="whoosh" volume={0.5} />
      <Hit at={T.atlas1[0]} name="whoosh-low" volume={0.5} />
      <Hit at={T.surgery[0]} name="whoosh-low" volume={0.45} />
      <Hit at={T.dive2[0]} name="whoosh" volume={0.5} />
      <Hit at={T.atlas2[0]} name="whoosh-low" volume={0.45} />
      <Hit at={T.recovery[0]} name="whoosh-low" volume={0.45} />
      <Hit at={T.toPov[0]} name="whoosh" volume={0.4} />
      <Hit at={T.title[0]} name="whoosh-low" volume={0.45} />
      {/* one soft tick per label */}
      {LABEL_TIMES.map((l) => (
        <Hit key={l.id} at={l.from} name="tick" volume={0.42} dur={15} />
      ))}
      <Hit at={T.raysCloudy[0]} name="shimmer-dull" volume={0.45} />
      <Hit at={T.drop[1]} name="drip" volume={0.5} dur={20} />
      <Hit at={T.keratomeIn[1] - 4} name="tap" volume={0.5} dur={20} />
      <Hit at={T.gelIn[0]} name="gel" volume={0.4} dur={80} />
      <Hit at={T.rhexis[0]} name="tap" volume={0.4} dur={20} />
      <Hit at={T.fluid[0]} name="gel" volume={0.35} dur={80} />
      <Sequence from={T.emulsify[0]} durationInFrames={phacoDur} name="sfx: phaco" layout="none">
        <Phaco dur={phacoDur} />
      </Sequence>
      <Hit at={T.iolUnfold[0]} name="unfold" volume={0.5} />
      <Hit at={T.pulse[0]} name="chime" volume={0.55} dur={70} />
      <Hit at={T.raysClear[0]} name="shimmer" volume={0.5} />
      <Hit at={T.toPov[1]} name="shimmer" volume={0.4} />
      {Array.from({ length: titleLength }).map((_, i) => (
        <Hit key={i} at={typeStart + i * 7} name="type" volume={0.4} dur={8} />
      ))}
    </>
  );
};
