// HUD/FX that only exist in the cataract Reels (moved unchanged from src/reels/ReelsOverlays.tsx).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, keyNum, tween, window01 } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { projectToScreen } from "../../common/three-helpers";
import { EYE, eyeCamera } from "../../cataract/EyeWorld";
import { MINT, outline } from "../../reels/ReelsOverlays";
import { H, W, type Lang } from "../../reels/reelsTimeline";
import { beat, TR } from "./timeline";

/** Vision meter (like the reference's thermometer HUD). */
export const VisionGauge: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const show = Math.max(
    window01(frame, beat("blurry").start, beat("cataract").end, 8),
    window01(frame, beat("empty").start, beat("empty").end, 8),
    window01(frame, beat("clear").start, beat("answer").end, 8),
    window01(frame, beat("days").start, beat("days").end, 8),
  );
  if (show <= 0) return null;
  const v = keyNum(frame, [
    [beat("blurry").start, 100],
    [beat("blurry").start + 40, 40],
    [beat("cloudy").start + 30, 40],
    [beat("cloudy").start + 80, 25],
    [beat("empty").start, 25],
    [beat("empty").start + 30, 5],
    [beat("clear").start, 5],
    [beat("clear").start + 70, 100],
  ]);
  const color = v > 70 ? MINT : v > 30 ? "#ffb347" : "#ff5d5d";
  return (
    <div style={{ position: "absolute", left: 36, top: 120, opacity: show, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "white", textShadow: outline }}>{lang === "pt" ? "VISÃO" : "VISION"}</div>
      <div style={{ width: 46, height: 230, borderRadius: 23, background: "rgba(5,30,33,0.75)", border: "4px solid white", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${v}%`, background: color }} />
      </div>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: color, border: "4px solid white", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#06282b" }}>
        {Math.round(v)}%
      </div>
    </div>
  );
};

/** Rewind effect at the cut back in time. */
export const RewindFX: React.FC = () => {
  const frame = useCurrentFrame();
  const b = beat("rewind");
  const o = window01(frame, b.start, b.start + 26, 3);
  if (o <= 0) return null;
  const shift = Math.sin(frame * 2.1) * 8;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0 3px, transparent 3px 9px)", translate: `0 ${shift}px` }} />
      <AbsoluteFill style={{ background: "rgba(10,20,40,0.25)" }} />
      <svg width="150" height="110" viewBox="0 0 150 110" style={{ position: "absolute", left: 60, top: 90 }}>
        <polygon points="70,10 70,100 10,55" fill="white" />
        <polygon points="140,10 140,100 80,55" fill="white" />
      </svg>
    </AbsoluteFill>
  );
};

/** "Too big" problem: red arrow from the lens to the small cut, with a red X. */
export const TooBigFX: React.FC = () => {
  const frame = useCurrentFrame();
  const b = beat("tooBig");
  const o = window01(frame, b.start + 4, b.end, 6);
  if (o <= 0) return null;
  const cam = eyeCamera(frame, TR, true);
  const lens = projectToScreen([EYE.lensX, 0, 0.05], cam, W, H);
  const cut = projectToScreen([EYE.entry[0], EYE.entry[1], 0.05], cam, W, H);
  const draw = tween(frame, b.start + 6, b.start + 26, 0, 1, Easing.out(Easing.cubic));
  const x = interpolate(frame, [b.start + 30, b.start + 38], [0, 1], clamp);
  const ex = lens.x + (cut.x - lens.x) * draw;
  const ey = lens.y + (cut.y - lens.y) * draw;
  const ang = Math.atan2(cut.y - lens.y, cut.x - lens.x);
  return (
    <svg width={W} height={H} style={{ position: "absolute", opacity: o }}>
      <line x1={lens.x} y1={lens.y} x2={ex} y2={ey} stroke="#ff3b3b" strokeWidth={14} strokeLinecap="round" />
      <polygon
        points={`${ex},${ey} ${ex - 38 * Math.cos(ang - 0.5)},${ey - 38 * Math.sin(ang - 0.5)} ${ex - 38 * Math.cos(ang + 0.5)},${ey - 38 * Math.sin(ang + 0.5)}`}
        fill="#ff3b3b"
      />
      <g transform={`translate(${cut.x} ${cut.y - 120}) scale(${x})`}>
        <circle r="62" fill="#ff3b3b" stroke="white" strokeWidth="6" />
        <line x1="-28" y1="-28" x2="28" y2="28" stroke="white" strokeWidth="14" strokeLinecap="round" />
        <line x1="28" y1="-28" x2="-28" y2="28" stroke="white" strokeWidth="14" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Front-view inset of the capsulorhexis (circle being drawn). */
export const FrontView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const o = window01(frame, TR.frontView[0], TR.frontView[1], 8);
  if (o <= 0) return null;
  const p = tween(frame, TR.rhexis[0], TR.rhexis[1], 0, 1, Easing.linear);
  const circ = 2 * Math.PI * 62;
  return (
    <div style={{ position: "absolute", right: 40, top: 860, width: 300, padding: 16, borderRadius: 26, background: "rgba(4,36,40,0.78)", border: `3px solid ${MINT}`, opacity: o, textAlign: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "white", marginBottom: 6 }}>{lang === "pt" ? "Vista de frente" : "Front view"}</div>
      <svg width="264" height="264" viewBox="-132 -132 264 264">
        <circle r="128" fill="#f2eee4" />
        <circle r="98" fill="#6e4626" />
        <circle r="94" fill="#d6caa2" />
        <circle r="62" fill="#e9e1c4" opacity={p > 0.98 ? 1 : 0.35} />
        <circle r="62" fill="none" stroke={MINT} strokeWidth="8" strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} transform="rotate(-90)" strokeLinecap="round" opacity={p > 0.001 ? 1 : 0} />
      </svg>
    </div>
  );
};
