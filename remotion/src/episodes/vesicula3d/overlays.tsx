// HUD and 2D pieces of ep. 04 v2 (3D cast). Copied from ../vesicula/overlays.tsx; texts unchanged. Nothing here pulses.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { tween, window01 } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { projectToScreen } from "../../common/three-helpers";
import { MINT, outline } from "../../reels/ReelsOverlays";
import { H, W, type Lang, type ReelTimeline } from "../../reels/reelsTimeline";
import type { Story3D as Story } from "./story3d";
import { TEXT } from "../vesicula/text";

const OLIVE = "#7d8a3f";
const YELLOW = "#ffd84a";
const INK = "#06282b";

// ---------- BodyMapAbdomen ----------
// Inset top-left (left 36, top 150, 180 px wide): above the callout (480), clear of the subject band
// (560–1150) and of the captions (1180–1340). Front silhouette of Nico (viewer's left = his right):
// gallbladder lit; in beat pain the upper-belly zone (steady yellow) goes from the middle to his right;
// in beat shoulder a profile silhouette with the diaphragm and the shoulder joined by a thin line.
export const BodyMapAbdomen: React.FC<{ tl: ReelTimeline; story: Story }> = ({ tl, story }) => {
  const f = useCurrentFrame();
  const b = tl.beat;
  const front = Math.max(
    window01(f, b("stones").start, b("pain").end, 8),
    window01(f, story.WIPE[1], b("clip").end - 30, 8),
  );
  const side = window01(f, b("shoulder").start, b("shoulder").end, 8);
  const o = Math.max(front, side);
  if (o <= 0) return null;
  const inPain = f >= story.PAIN_NICO && f < b("pain").end;
  const zoneX = 66 - (story.painX(f) / 0.15) * 14;
  const nerve = tween(f, b("shoulder").start + 108, b("shoulder").start + 153, 0, 1);
  return (
    <div style={{ position: "absolute", left: 36, top: 150, opacity: o }}>
      <svg width="180" height="314" viewBox="0 0 132 230">
        <rect x="1.5" y="1.5" width="129" height="227" rx="20" fill="rgba(4,36,40,0.78)" stroke={MINT} strokeWidth="3" />
        {side > 0 ? (
          <g>
            <g fill="#a9cfe3">
              {/* profile of the 3D Nico: round head, rounded trunk, legs */}
              <ellipse cx="66" cy="38" rx="21" ry="22" />
              <rect x="61" y="58" width="10" height="10" rx="4" />
              <rect x="50" y="66" width="34" height="80" rx="15" />
              <rect x="54" y="142" width="24" height="76" rx="11" />
            </g>
            {/* arm crossing to the shoulder */}
            <rect x="60" y="74" width="12" height="54" rx="6" fill="#8fb9d0" />
            {/* diaphragm (curved line), faint gas under it, nerve line, shoulder */}
            <path d="M 52 104 Q 67 90 82 104" fill="none" stroke="#d9a88a" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="68" cy="106" rx="9" ry="3.5" fill="white" opacity="0.45" />
            <path d="M 67 97 L 66 66 L 58 72" fill="none" stroke="#fff1b8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="44" strokeDashoffset={44 * (1 - nerve)} />
            <circle cx="58" cy="72" r="6" fill={YELLOW} opacity={0.25 + 0.6 * nerve} />
          </g>
        ) : (
          <g>
            <g fill="#a9cfe3">
              {/* front of the 3D Nico: round head, rounded trunk, arms and legs */}
              <ellipse cx="66" cy="38" rx="21" ry="22" />
              <rect x="61" y="58" width="10" height="10" rx="4" />
              <rect x="40" y="66" width="52" height="80" rx="18" />
              <rect x="25" y="70" width="12" height="68" rx="6" />
              <rect x="95" y="70" width="12" height="68" rx="6" />
              <rect x="44" y="140" width="19" height="78" rx="9" />
              <rect x="69" y="140" width="19" height="78" rx="9" />
            </g>
            {inPain ? <ellipse cx={zoneX} cy="90" rx="13" ry="9" fill={YELLOW} opacity="0.45" /> : null}
            {/* liver edge + gallbladder (olive), steady mint ring */}
            <path d="M 40 84 L 78 84 L 70 92 L 40 94 Z" fill="#8f5a48" opacity="0.85" />
            <ellipse cx="52" cy="99" rx="5" ry="7.5" fill={OLIVE} transform="rotate(-25 52 99)" />
            <circle cx="52" cy="99" r="11" fill="none" stroke={MINT} strokeWidth="3" />
          </g>
        )}
      </svg>
    </div>
  );
};

// ---------- Labels of the two structures (one at a time, thin line, cleared after the pulse) ----------
const Label: React.FC<{ text: string; ax: number; ay: number; lx: number; ly: number; o: number }> = ({ text, ax, ay, lx, ly, o }) => (
  <AbsoluteFill style={{ opacity: o }}>
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={ax} y1={ay} x2={lx} y2={ly} stroke="white" strokeWidth="4" />
      <circle cx={ax} cy={ay} r="8" fill="white" />
    </svg>
    <div style={{ position: "absolute", left: lx, top: ly, translate: "-50% -50%", fontFamily: FONT, fontWeight: 800, fontSize: 46, color: "white", textShadow: outline, whiteSpace: "nowrap", background: "rgba(4,36,40,0.55)", padding: "4px 16px", borderRadius: 12 }}>
      {text}
    </div>
  </AbsoluteFill>
);
export const StructureLabels: React.FC<{ lang: Lang; story: Story }> = ({ lang, story }) => {
  const f = useCurrentFrame();
  const v = story.labelsAt(f);
  if (v.duct <= 0 && v.artery <= 0) return null;
  const cam = story.lupaCam(f);
  const d = projectToScreen(story.LABEL_ANCHOR.duct, cam, W, H);
  const a = projectToScreen(story.LABEL_ANCHOR.artery, cam, W, H);
  return (
    <>
      {v.duct > 0 ? <Label text={TEXT[lang].duct} ax={d.x} ay={d.y} lx={Math.max(230, d.x - 60)} ly={Math.min(1120, d.y + 210)} o={v.duct} /> : null}
      {v.artery > 0 ? <Label text={TEXT[lang].artery} ax={a.x} ay={a.y} lx={Math.min(780, Math.max(300, a.x + 260))} ly={Math.max(612, a.y - 70)} o={v.artery} /> : null}
    </>
  );
};

/** Soft white glow over the two structures during the single pulse (pairs with the 3D shells). */
export const PulseGlow: React.FC<{ story: Story }> = ({ story }) => {
  const f = useCurrentFrame();
  const p = story.pulseAt(f);
  if (p <= 0 || p >= 1) return null;
  const c = projectToScreen([-1.1, 0.45, 0], story.lupaCam(f), W, H);
  const o = Math.sin(Math.PI * p) * 0.42;
  const r = 260 + 220 * p;
  return <div style={{ position: "absolute", left: c.x - r, top: c.y - r, width: r * 2, height: r * 2, borderRadius: "50%", opacity: o, background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.45) 38%, rgba(255,255,255,0) 70%)", mixBlendMode: "screen" }} />;
};

// ---------- GradeMil: 3 in 1,000 (beat risk, after the pull-back) ----------
export const GradeMil: React.FC<{ tl: ReelTimeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const r = tl.beat("risk");
  const o = window01(f, r.start + 80, r.end, 8);
  if (o <= 0) return null;
  const lit = tween(f, r.start + 106, r.start + 114, 0, 1);
  const COLS = 40;
  const ROWS = 25;
  const S = 13;
  const HOT = new Set([7 * COLS + 31, 15 * COLS + 9, 21 * COLS + 22]);
  return (
    <div style={{ position: "absolute", left: (W - (COLS * S + 36)) / 2, top: 790, opacity: o, padding: 18, borderRadius: 26, background: "rgba(4,36,40,0.82)", border: `3px solid ${MINT}` }}>
      <svg width={COLS * S} height={ROWS * S} viewBox={`0 0 ${COLS * S} ${ROWS * S}`}>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const x = (i % COLS) * S;
          const y = Math.floor(i / COLS) * S;
          const hot = HOT.has(i);
          return <rect key={i} x={x + 1} y={y + 1} width={S - 2} height={S - 2} rx="2" fill={hot ? YELLOW : "#a9cfe3"} opacity={hot ? 0.35 + 0.65 * lit : 0.3} />;
        })}
        {[...HOT].map((i) => (
          <circle key={`ring${i}`} cx={(i % COLS) * S + S / 2} cy={Math.floor(i / COLS) * S + S / 2} r={S * 1.25} fill="none" stroke={YELLOW} strokeWidth="3" opacity={lit} />
        ))}
      </svg>
    </div>
  );
};

// ---------- Short reverse sweep into beat risk ("mas…": back in time, no flash) ----------
export const ReverseSweep: React.FC<{ tl: ReelTimeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const r = tl.beat("risk");
  const t = f - r.start + 2;
  if (t < 0 || t > 14) return null;
  const x = W * (1 - t / 12);
  const o = window01(t, 0, 14, 3);
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 60, width: 120, background: "linear-gradient(90deg, rgba(95,227,181,0) 0%, rgba(95,227,181,0.28) 50%, rgba(95,227,181,0) 100%)" }} />
      {[420, 860, 1300].map((y) => (
        <div key={y} style={{ position: "absolute", top: y, left: 0, right: 0, height: 3, background: "rgba(255,255,255,0.18)", transform: `translateX(${-t * 30}px)` }} />
      ))}
      <div style={{ position: "absolute", left: 40, top: 150, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "white", textShadow: outline }}>◀◀</div>
    </AbsoluteFill>
  );
};

// ---------- CartaoBloco: BILE (comment) → health notice (share) ----------
const lastSentence = (text: string) => {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const s = (parts[parts.length - 1] ?? text).replace(/[.!?]+$/, "");
  // drop a leading "MAS LEMBRE-SE," / "BUT REMEMBER," if the sentence carries it
  return s.replace(/^[A-ZÀ-Ý\s-]+,\s*/, "");
};
/** Split into (up to) 3 lines with the shortest longest line. */
const threeLines = (s: string) => {
  const w = s.toUpperCase().split(/\s+/).filter(Boolean);
  if (w.length <= 3) return w;
  let best: string[] = [s.toUpperCase()];
  let bestLen = Infinity;
  for (let i = 1; i < w.length - 1; i++)
    for (let j = i + 1; j < w.length; j++) {
      const ls = [w.slice(0, i), w.slice(i, j), w.slice(j)].map((x) => x.join(" "));
      // shortest longest line; ties broken by the most even lines
      const m = Math.max(...ls.map((x) => x.length)) * 100 - Math.min(...ls.map((x) => x.length));
      if (m < bestLen) {
        bestLen = m;
        best = ls;
      }
    }
  return best;
};
export const CartaoBloco: React.FC<{ lang: Lang; tl: ReelTimeline; story: Story }> = ({ lang, tl, story }) => {
  const f = useCurrentFrame();
  const c = story.card(f);
  if (!c) return null;
  const notice = c.face === "notice";
  const lines = notice ? threeLines(lastSentence(tl.beat("share")[lang])) : [];
  const o = tween(f, tl.endCard[0] - 15, tl.endCard[0], 1, 0);
  return (
    <div
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        translate: "-50% -50%",
        scale: `${c.scale * Math.max(0.02, c.flip)} ${c.scale}`,
        opacity: o,
        background: "white",
        border: `8px solid ${MINT}`,
        borderRadius: 30,
        boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
        padding: notice ? "26px 44px" : "22px 54px",
        fontFamily: FONT,
        fontWeight: 900,
        color: INK,
        textAlign: "center",
        whiteSpace: "nowrap",
      }}
    >
      {notice ? (
        lines.map((l) => (
          <div key={l} style={{ fontSize: 66, lineHeight: 1.12 }}>
            {l}
          </div>
        ))
      ) : (
        <div style={{ fontSize: 150, lineHeight: 1, letterSpacing: -2 }}>
          {TEXT[lang].cardWord}
          <div style={{ height: 12, borderRadius: 6, background: OLIVE, marginTop: 6 }} />
        </div>
      )}
    </div>
  );
};

/** Paper-plane icon leaving the card to the right (share). */
export const SendIcon: React.FC<{ story: Story }> = ({ story }) => {
  const f = useCurrentFrame();
  const s = story.sendIcon(f);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left: s.x, top: s.y, translate: "-50% -50%", opacity: s.o, rotate: "-18deg" }}>
      <svg width="150" height="120" viewBox="0 0 150 120">
        <path d="M 8 58 L 142 8 L 104 112 L 74 72 Z" fill={MINT} stroke="white" strokeWidth="7" strokeLinejoin="round" />
        <path d="M 142 8 L 74 72 L 66 108 L 58 66" fill="none" stroke="white" strokeWidth="7" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
