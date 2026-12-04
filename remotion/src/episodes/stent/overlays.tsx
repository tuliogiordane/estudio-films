// HUD of ep. 03 (stent): flow meter (no digits) and the health notice on the last beat.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { window01 } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { MINT, outline } from "../../reels/ReelsOverlays";
import type { Lang, ReelTimeline } from "../../reels/reelsTimeline";

/**
 * MedidorFluxo: VisionGauge mould (bar 46x230, left 36, top 120) with the FLUXO/FLOW label,
 * WITHOUT badge, digits or "?" (Direção 2: no number without a source).
 */
export const MedidorFluxo: React.FC<{ lang: Lang; tl: ReelTimeline; level: (f: number) => number }> = ({ lang, tl, level }) => {
  const frame = useCurrentFrame();
  const b = tl.beat;
  const show = Math.max(
    window01(frame, b("wall").start, b("lupa").end, 8),
    // after the stent the annotations clear for the last ~25 frames (channel rule)
    window01(frame, b("balloon").start, b("stent").end - 20, 8),
    window01(frame, b("but").start, b("but").end, 8),
  );
  if (show <= 0) return null;
  const v = level(frame);
  const color = v > 70 ? MINT : v > 30 ? "#ffb347" : "#ff5d5d";
  return (
    <div style={{ position: "absolute", left: 36, top: 120, opacity: show, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "white", textShadow: outline }}>{lang === "pt" ? "FLUXO" : "FLOW"}</div>
      <div style={{ width: 46, height: 230, borderRadius: 23, background: "rgba(5,30,33,0.75)", border: "4px solid white", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${v}%`, background: color }} />
      </div>
    </div>
  );
};

// ---------- BodyMap ----------
// Front silhouette of Nico (viewer's left = his right arm). viewBox 0 0 132 230, as the ep. 01 body map.
const WRIST_PT: [number, number] = [29, 136];
const HEART_PT: [number, number] = [74, 95];
const ROUTE_PTS: [number, number][] = [WRIST_PT, [29, 106], [31, 80], [46, 75], [62, 78], [66, 86], HEART_PT];
const routeLen = ROUTE_PTS.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - ROUTE_PTS[i][0], p[1] - ROUTE_PTS[i][1]), 0);
const heartPath = (cx: number, cy: number, s: number) =>
  `M ${cx} ${cy + 6 * s} C ${cx - 9 * s} ${cy} ${cx - 7 * s} ${cy - 7 * s} ${cx} ${cy - 3 * s} C ${cx + 7 * s} ${cy - 7 * s} ${cx + 9 * s} ${cy} ${cx} ${cy + 6 * s} Z`;

/**
 * BodyMap: silhouette inset with the heart and the wrist lit, and the catheter route
 * (wrist → elbow → shoulder → heart) drawn while the catheter climbs (beat travel).
 * Top-right next to the FLUXO meter; top-left while the meter is hidden (wrist, travel),
 * so it never sits on Nico's face in the travel shot.
 */
export const BodyMap: React.FC<{ tl: ReelTimeline; route: (f: number) => number }> = ({ tl, route }) => {
  const frame = useCurrentFrame();
  const b = tl.beat;
  const right = Math.max(window01(frame, b("wall").start, b("lupa").end, 8), window01(frame, b("balloon").start, b("stent").end - 20, 8), window01(frame, b("but").start, b("but").end, 8));
  const left = window01(frame, b("wrist").start, b("travel").end, 8);
  const o = Math.max(right, left);
  if (o <= 0) return null;
  const inArm = left > 0;
  const blink = 0.6 + 0.4 * Math.abs(Math.sin(frame / 9));
  const wristOn = inArm;
  const heartOn = !inArm || frame >= b("travel").start + 134;
  const drawn = frame < b("travel").start ? 0 : frame < b("balloon").start ? route(frame) : frame < b("but").start ? 1 : 0;
  const dot = (p: [number, number], on: boolean) =>
    on ? (
      <>
        <circle cx={p[0]} cy={p[1]} r={9 + 5 * blink} fill="none" stroke={MINT} strokeWidth="3" opacity={blink} />
        <circle cx={p[0]} cy={p[1]} r="5" fill={MINT} />
      </>
    ) : null;
  return (
    <div style={{ position: "absolute", top: 130, ...(inArm ? { left: 36 } : { right: 36 }), opacity: o }}>
      <svg width="198" height="345" viewBox="0 0 132 230">
        <rect x="1.5" y="1.5" width="129" height="227" rx="20" fill="rgba(4,36,40,0.78)" stroke={MINT} strokeWidth="3" />
        <g fill="#a9cfe3">
          <rect x="44" y="16" width="44" height="44" rx="6" />
          <rect x="58" y="60" width="16" height="8" />
          <rect x="38" y="68" width="56" height="76" rx="6" />
          <rect x="22" y="72" width="14" height="66" rx="5" />
          <rect x="96" y="72" width="14" height="66" rx="5" />
          <rect x="42" y="144" width="20" height="72" rx="5" />
          <rect x="70" y="144" width="20" height="72" rx="5" />
        </g>
        <path d={heartPath(HEART_PT[0], HEART_PT[1], 1.6)} fill={heartOn ? "#ff7a7a" : "#d86a6a"} opacity={heartOn ? 1 : 0.75} />
        {drawn > 0 ? (
          <polyline
            points={ROUTE_PTS.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={routeLen}
            strokeDashoffset={routeLen * (1 - drawn)}
          />
        ) : null}
        {dot(WRIST_PT, wristOn)}
        {dot(HEART_PT, heartOn)}
      </svg>
    </div>
  );
};

// ---------- StentPill ----------
/**
 * StentPill (beat meds): two block pills (white and yellow) and a mini stent inside a mint
 * shield = "medicine against clots in the stent". No drug name, no duration.
 */
export const StentPill: React.FC<{ tl: ReelTimeline; beatId: string; at: number }> = ({ tl, beatId, at }) => {
  const frame = useCurrentFrame();
  const b = tl.beat(beatId);
  const t0 = b.start + at;
  // until the close-up on Nico's face ("Não pare sozinho")
  const o = window01(frame, t0, b.start + 82, 6);
  if (o <= 0) return null;
  const sc = interpolate(frame - t0, [0, 5, 9], [0.6, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = Math.sin((frame - t0) / 12) * 6;
  const zig = Array.from({ length: 4 }, (_, r) => {
    const y = 76 + r * 22;
    return `M 70 ${y} L 82 ${y + 9} L 94 ${y} L 106 ${y + 9} L 118 ${y} L 130 ${y + 9}`;
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 640,
        opacity: o,
        scale: String(sc),
        translate: `0 ${bob}px`,
        padding: 14,
        borderRadius: 30,
        background: "rgba(4,36,40,0.78)",
        border: "3px solid #5fe3b5",
      }}
    >
      <svg width="396" height="360" viewBox="0 0 330 300">
        {/* shield + mini stent */}
        <path d="M 100 30 L 172 52 L 172 128 C 172 178 140 206 100 222 C 60 206 28 178 28 128 L 28 52 Z" fill="rgba(4,36,40,0.82)" stroke={MINT} strokeWidth="9" strokeLinejoin="round" />
        <rect x="64" y="70" width="72" height="88" rx="10" fill="none" stroke="#9fb5b1" strokeWidth="6" />
        {zig.map((d) => (
          <path key={d} d={d} fill="none" stroke="#cfe0dc" strokeWidth="5" strokeLinejoin="round" />
        ))}
        {/* pill 1: capsule white/yellow */}
        <g transform="translate(212 92) rotate(-28)">
          <rect x="-58" y="-24" width="116" height="48" rx="24" fill="#ffffff" stroke="#071e21" strokeWidth="5" />
          <path d="M 0 -24 L 34 -24 A 24 24 0 0 1 34 24 L 0 24 Z" fill="#ffd84a" stroke="#071e21" strokeWidth="5" />
        </g>
        {/* pill 2: round tablet */}
        <g transform="translate(252 200)">
          <circle r="34" fill="#ffffff" stroke="#071e21" strokeWidth="5" />
          <line x1="-20" y1="0" x2="20" y2="0" stroke="#c9d4d6" strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

/** Last sentence of the narration line, e.g. "Isto não substitui consulta médica". */
const lastSentence = (text: string) => {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (parts[parts.length - 1] ?? text).replace(/[.!?]+$/, "");
};

/**
 * Health notice band (mandatory on the last beat, brand/identidade.md). Just above the word
 * captions (Direção 3: at 1430 it sat under the Shorts title/channel UI, y > 1380).
 * Pós-teste: 36 → 50 px, one line (PT ~850 px wide with padding), band 1126–~1206, under
 * Nico's chin and above the captions (1240).
 */
export const HealthNotice: React.FC<{ lang: Lang; tl: ReelTimeline; beatId: string }> = ({ lang, tl, beatId }) => {
  const frame = useCurrentFrame();
  const b = tl.beat(beatId);
  const o = window01(frame, b.start + 6, tl.endCard[0] + 4, 6);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 24, right: 24, top: 1126, display: "flex", justifyContent: "center", opacity: o }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.2,
          whiteSpace: "nowrap",
          color: "white",
          textShadow: "0 0 3px #071e21, 0 2px 0 #071e21",
          background: "rgba(4,36,40,0.72)",
          padding: "10px 28px",
          borderRadius: 18,
        }}
      >
        {lastSentence(b[lang])}
      </div>
    </div>
  );
};
