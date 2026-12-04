import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, tween, window01 } from "../common/anim";
import { FONT } from "../common/fonts";
import { projectToScreen } from "../common/three-helpers";
import { eyeCamera } from "./EyeWorld";
import { CAPTIONS, LABELS, UI, type Lang } from "./text";
import { CAPTION_TIMES, LABEL_TIMES, T } from "./timeline";
import { useTL } from "./tl";

const MINT = "#5fe3b5";
export const BAR = 22; // thin letterbox bars

const outline =
  "0 0 2px #06282b, 0 0 2px #06282b, 0 4px 0 #06282b, 3px 3px 0 #06282b, -3px 3px 0 #06282b, 3px -3px 0 #06282b, -3px -3px 0 #06282b, 0 8px 22px rgba(0,0,0,0.45)";

const panel: React.CSSProperties = {
  background: "rgba(4, 36, 40, 0.72)",
  border: "2px solid rgba(95,227,181,0.55)",
};

export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: BAR, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: BAR, background: "#000" }} />
  </AbsoluteFill>
);

export const Question: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const o = window01(frame, T.question[0], T.question[1], 10);
  if (o <= 0) return null;
  const y = tween(frame, T.question[0], T.question[0] + 14, 30, 0, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.08,
          color: "white",
          textAlign: "center",
          maxWidth: 1400,
          opacity: o,
          translate: `0 ${y}px`,
          textShadow: outline,
          letterSpacing: -1,
        }}
      >
        {UI.question[lang]}
      </div>
    </AbsoluteFill>
  );
};

/** Captions: centred at the top, max 8 words, gentle fades. */
export const Captions: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const active = CAPTION_TIMES.filter(([, a, b]) => frame >= a && frame < b);
  return (
    <AbsoluteFill>
      {active.map(([id, a, b]) => {
        const o = window01(frame, a, b, 8);
        const y = tween(frame, a, a + 10, 10, 0, Easing.out(Easing.cubic));
        return (
          <div
            key={id}
            style={{
              position: "absolute",
              top: BAR + 40,
              left: 440,
              right: 440,
              textAlign: "center",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 54,
              lineHeight: 1.12,
              color: "white",
              opacity: o,
              translate: `0 ${y}px`,
              textShadow: outline,
            }}
          >
            {CAPTIONS[id][lang]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const StageIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {(Object.keys(T.stages) as (keyof typeof T.stages)[]).map((k) => {
        const [a, b] = T.stages[k];
        const o = window01(frame, a, b, 8);
        if (o <= 0) return null;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              top: BAR + 34,
              left: 44,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 24px 12px 18px",
              borderRadius: 40,
              ...panel,
              opacity: o,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 30,
              color: "white",
            }}
          >
            <div style={{ width: 16, height: 16, borderRadius: 8, background: MINT }} />
            {UI.stages[k][lang]}
          </div>
        );
      })}
    </>
  );
};

/** Small body silhouette with the surgical site highlighted, during close-ups. */
export const BodyMap: React.FC = () => {
  const frame = useCurrentFrame();
  const o = Math.max(...T.bodyMap.map(([a, b]) => window01(frame, a, b, 10)));
  if (o <= 0) return null;
  const blink = 0.6 + 0.4 * Math.abs(Math.sin(frame / 9));
  return (
    <div style={{ position: "absolute", top: BAR + 30, right: 44, opacity: o }}>
      <svg width="120" height="210" viewBox="0 0 132 230">
        <rect x="0" y="0" width="132" height="230" rx="22" fill="rgba(4,36,40,0.72)" stroke="rgba(95,227,181,0.55)" strokeWidth="2" />
        <g fill="rgba(255,255,255,0.88)">
          <rect x="44" y="18" width="44" height="44" rx="6" />
          <rect x="58" y="62" width="16" height="8" />
          <rect x="38" y="70" width="56" height="74" rx="6" />
          <rect x="22" y="74" width="14" height="64" rx="5" />
          <rect x="96" y="74" width="14" height="64" rx="5" />
          <rect x="42" y="144" width="20" height="70" rx="5" />
          <rect x="70" y="144" width="20" height="70" rx="5" />
        </g>
        {/* viewer's left = the patient's right eye, seen from the front */}
        <circle cx="56" cy="38" r="5" fill={MINT} />
        <circle cx="56" cy="38" r={9 + 5 * blink} fill="none" stroke={MINT} strokeWidth="3" opacity={blink} />
      </svg>
    </div>
  );
};

/** Labels beside structures, joined by thin lines, one at a time. */
export const AnatomyLabels: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const tl = useTL();
  const { width, height } = useVideoConfig();
  const active = LABEL_TIMES.filter((l) => frame >= l.from && frame < l.to);
  if (active.length === 0) return null;
  const cam = eyeCamera(frame, tl, height > width);
  return (
    <AbsoluteFill>
      {active.map((l) => {
        const o = window01(frame, l.from, l.to, 8);
        const p = projectToScreen(l.point, cam, width, height);
        const draw = interpolate(frame, [l.from, l.from + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const ex = p.x + l.dx * draw;
        const ey = p.y + l.dy * draw;
        const textO = interpolate(frame, [l.from + 6, l.from + 14], [0, 1], clamp) * o;
        const alignRight = l.dx < 0;
        return (
          <React.Fragment key={l.id}>
            <svg width={width} height={height} style={{ position: "absolute", opacity: o }}>
              <line x1={p.x} y1={p.y} x2={ex} y2={ey} stroke="white" strokeWidth={3} />
              <circle cx={p.x} cy={p.y} r={9} fill={MINT} stroke="white" strokeWidth={3} />
            </svg>
            <div
              style={{
                position: "absolute",
                left: alignRight ? undefined : ex - 10,
                right: alignRight ? width - ex - 10 : undefined,
                top: l.dy < 0 ? ey - 64 : ey + 4,
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 46,
                color: "white",
                opacity: textO,
                textShadow: outline,
                whiteSpace: "nowrap",
              }}
            >
              {LABELS[l.key][lang]}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/** Front-view inset: the round opening of the capsule being drawn. */
export const FrontViewInset: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const [a, b] = T.frontView;
  const o = window01(frame, a, b, 10);
  if (o <= 0) return null;
  const p = tween(frame, T.rhexis[0], T.rhexis[1], 0, 1, Easing.linear);
  const circ = 2 * Math.PI * 62;
  const ang = -Math.PI / 2 + p * Math.PI * 2;
  return (
    <div style={{ position: "absolute", right: 44, top: 300, width: 300, padding: 18, borderRadius: 24, ...panel, opacity: o, textAlign: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "white", marginBottom: 8 }}>{UI.frontView[lang]}</div>
      <svg width="264" height="264" viewBox="-132 -132 264 264">
        <circle r="128" fill="#f2eee4" />
        <circle r="98" fill="#6e4626" />
        <circle r="96" fill="#d6caa2" />
        <circle r="96" fill="none" stroke="#5a361b" strokeWidth="14" opacity="0.5" />
        <circle r="62" fill="#e9e1c4" opacity={p > 0.98 ? 1 : 0.35} />
        <circle
          r="62"
          fill="none"
          stroke={MINT}
          strokeWidth="7"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - p)}
          transform="rotate(-90)"
          strokeLinecap="round"
          opacity={p > 0.001 ? 1 : 0}
        />
        {p > 0 && p < 1 ? <line x1={62 * Math.cos(ang)} y1={62 * Math.sin(ang)} x2={62 * Math.cos(ang) + 70} y2={62 * Math.sin(ang) - 90} stroke="#e6ecef" strokeWidth="5" /> : null}
      </svg>
    </div>
  );
};

/** Final 12 s title card: typed word, wavy mint underline, white line, short mint line, fade to black. */
export const TitleCard: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const word = UI.title[lang];
  const [s, e] = T.title;
  const typeStart = s + 20;
  const perLetter = 7;
  const typed = Math.max(0, Math.min(word.length, Math.floor((frame - typeStart) / perLetter) + 1));
  const typeEnd = typeStart + word.length * perLetter;
  const wave = tween(frame, typeEnd + 6, typeEnd + 36, 0, 1, Easing.out(Easing.cubic));
  const white = tween(frame, typeEnd + 34, typeEnd + 54, 0, 1, Easing.out(Easing.cubic));
  const mint = tween(frame, typeEnd + 50, typeEnd + 70, 0, 1, Easing.out(Easing.cubic));
  const bgIn = tween(frame, s, s + 12, 0, 1);
  const black = tween(frame, e - 60, e, 0, 1);
  const waveLen = 980;
  return (
    <AbsoluteFill style={{ background: "#0b4a50", opacity: bgIn, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -40 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 170, color: "white", letterSpacing: 8, textShadow: outline, height: 210 }}>
          {frame >= typeStart ? word.slice(0, typed) : ""}
          <span style={{ opacity: frame < typeEnd + 10 && Math.floor(frame / 8) % 2 === 0 ? 1 : 0, color: MINT }}>|</span>
        </div>
        <svg width="1000" height="60" viewBox="0 0 1000 60">
          <path
            d="M 30 30 Q 80 6 130 30 T 230 30 T 330 30 T 430 30 T 530 30 T 630 30 T 730 30 T 830 30 T 930 30 T 970 30"
            fill="none"
            stroke={MINT}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={waveLen}
            strokeDashoffset={waveLen * (1 - wave)}
            opacity={wave > 0.01 ? 1 : 0}
          />
        </svg>
        <div style={{ marginTop: 46, width: 620 * white, height: 8, borderRadius: 4, background: "white" }} />
        <div style={{ marginTop: 22, width: 240 * mint, height: 8, borderRadius: 4, background: MINT }} />
      </div>
      <AbsoluteFill style={{ background: "black", opacity: black }} />
    </AbsoluteFill>
  );
};
