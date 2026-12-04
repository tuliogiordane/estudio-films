import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { tween } from "../common/anim";
import "../common/fonts";
import { ClinicWorld } from "./ClinicWorld";
import { EyeWorld } from "./EyeWorld";
import { AnatomyLabels, BodyMap, Captions, FrontViewInset, Letterbox, Question, StageIndicator, TitleCard } from "./Overlays";
import { Soundtrack } from "./Sound";
import { SurgeryWorld } from "./SurgeryWorld";
import { UI, type Lang } from "./text";
import { T } from "./timeline";

export type CataractProps = { lang: Lang };

/** Mounts a layer only inside its frame range, with soft cross-fades (absolute frames). */
const Layer: React.FC<{ range: readonly [number, number]; fade?: number; blur?: number; children: React.ReactNode }> = ({
  range,
  fade = 20,
  blur = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < range[0] || frame > range[1]) return null;
  const o = tween(frame, range[0], range[0] + fade, range[0] === 0 ? 1 : 0, 1) * tween(frame, range[1] - fade, range[1], 1, 0);
  return <AbsoluteFill style={{ opacity: o, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

const Worlds: React.FC = () => {
  const frame = useCurrentFrame();
  // What the patient sees through the cloudy lens.
  const blur = tween(frame, T.pullBack[0], T.blurEnd, 16, 0);
  return (
    <>
      <Layer range={[0, T.intro[1]]} blur={frame < T.blurEnd ? blur : 0}>
        <ClinicWorld part="intro" />
      </Layer>
      <Layer range={T.atlas1}>
        <EyeWorld />
      </Layer>
      <Layer range={T.surgery}>
        <SurgeryWorld />
      </Layer>
      <Layer range={T.atlas2}>
        <EyeWorld />
      </Layer>
      <Layer range={[T.recovery[0], T.title[0] + 12]}>
        <ClinicWorld part="recovery" />
      </Layer>
    </>
  );
};

const Title: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  return frame >= T.title[0] ? <TitleCard lang={lang} /> : null;
};

export const CataractEpisode: React.FC<CataractProps> = ({ lang }) => (
  <AbsoluteFill style={{ background: "#0b4a50" }}>
    <Worlds />
    <Question lang={lang} />
    <Captions lang={lang} />
    <StageIndicator lang={lang} />
    <BodyMap />
    <AnatomyLabels lang={lang} />
    <FrontViewInset lang={lang} />
    <Title lang={lang} />
    <Letterbox />
    <Soundtrack titleLength={UI.title[lang].length} />
  </AbsoluteFill>
);
