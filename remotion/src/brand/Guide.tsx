// "Lupa": the channel's recurring guide character. Same block proportions as the patient (Bloco),
// with a fixed silhouette (mint hair tuft, big mint glasses, mint scarf, giant magnifying glass).
// Only the OUTFIT changes between niches; body, face and accessories stay identical.
import React from "react";
import type { V3 } from "../common/anim";
import { Block, MINT } from "../cataract/BlockKit";

export type Outfit = "jaleco" | "capacete" | "moletom";

const OUTFITS: Record<Outfit, { torso: string; arm: string; pants: string; trim: string }> = {
  jaleco: { torso: "#f4f7f7", arm: "#f4f7f7", pants: "#2b3a55", trim: MINT },
  capacete: { torso: "#f08a24", arm: "#e8e8e8", pants: "#2b3a55", trim: "#ffd23f" },
  moletom: { torso: "#2f7f86", arm: "#2f7f86", pants: "#2b3a55", trim: "#a9e8d3" },
};

const SKIN = "#c98a63";
const HAIR = "#2b2d42";
const FRAME = MINT;

export const GUIDE_NAME = "Lupa";

/** Giant magnifying glass held up beside the head (square, built from blocks like everything else). */
const Magnifier: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position} scale={[1.55, 1.55, 1.55]}>
    <Block size={[0.07, 0.15, 0.07]} position={[0, -0.2, 0]} color="#1f5d63" />
    {/* frame */}
    <Block size={[0.42, 0.045, 0.06]} position={[0, 0.2, 0]} color={MINT} />
    <Block size={[0.42, 0.045, 0.06]} position={[0, -0.12, 0]} color={MINT} />
    <Block size={[0.045, 0.32, 0.06]} position={[-0.2, 0.04, 0]} color={MINT} />
    <Block size={[0.045, 0.32, 0.06]} position={[0.2, 0.04, 0]} color={MINT} />
    {/* glint: two diagonal streaks so it reads as a lens */}
    <Block size={[0.16, 0.025, 0.012]} position={[-0.06, 0.1, 0.02]} rotation={[0, 0, 0.7]} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
    <Block size={[0.07, 0.02, 0.012]} position={[0.02, 0.03, 0.02]} rotation={[0, 0, 0.7]} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
    {/* glass */}
    <Block size={[0.36, 0.28, 0.01]} position={[0, 0.04, 0.01]} color="#d8fff0" emissive={MINT} emissiveIntensity={0.3} opacity={0.3} />
  </group>
);

export const Guide: React.FC<{
  outfit?: Outfit;
  frame?: number;
  mouth?: "smile" | "open";
  lupa?: boolean;
}> = ({ outfit = "jaleco", frame = 0, mouth = "smile", lupa = true }) => {
  const o = OUTFITS[outfit];
  const blink = frame % 130 > 123 ? 0.15 : 1;
  const eye = (x: number) => (
    <group position={[x, 1.8, -0.255]} scale={[1, blink, 1]}>
      <Block size={[0.1, 0.075, 0.012]} position={[0, 0, 0]} color="#f7f4ee" />
      <Block size={[0.056, 0.064, 0.012]} position={[0, 0, -0.006]} color="#10222a" />
    </group>
  );
  return (
    <group>
      {/* legs + shoes */}
      <Block size={[0.2, 0.62, 0.22]} position={[-0.13, 0.34, 0]} color={o.pants} />
      <Block size={[0.2, 0.62, 0.22]} position={[0.13, 0.34, 0]} color={o.pants} />
      <Block size={[0.22, 0.08, 0.3]} position={[-0.13, 0.04, -0.03]} color="#f2f2f2" />
      <Block size={[0.22, 0.08, 0.3]} position={[0.13, 0.04, -0.03]} color="#f2f2f2" />
      {/* torso */}
      <Block size={[0.62, 0.92, 0.34]} position={[0, 1.08, 0]} color={o.torso} />
      <Block size={[0.66, 0.06, 0.36]} position={[0, 0.64, 0]} color={o.trim} />
      {/* outfit details */}
      {outfit === "jaleco" ? (
        <>
          <Block size={[0.08, 0.7, 0.02]} position={[-0.12, 1.16, -0.175]} color={o.trim} />
          <Block size={[0.14, 0.12, 0.02]} position={[0.2, 1.1, -0.175]} color="#dfe9e9" />
        </>
      ) : null}
      {outfit === "capacete" ? (
        <>
          <Block size={[0.64, 0.07, 0.36]} position={[0, 1.2, 0]} color="#e9e9e9" />
          <Block size={[0.64, 0.07, 0.36]} position={[0, 0.9, 0]} color="#e9e9e9" />
        </>
      ) : null}
      {outfit === "moletom" ? <Block size={[0.3, 0.1, 0.04]} position={[0, 0.85, -0.185]} color="#1f5d63" /> : null}
      {/* left arm down */}
      <Block size={[0.16, 0.34, 0.18]} position={[-0.4, 1.36, 0]} color={o.arm} />
      <Block size={[0.14, 0.36, 0.16]} position={[-0.4, 1.02, 0]} color={SKIN} />
      {/* right arm raised with the magnifier */}
      <Block size={[0.16, 0.34, 0.18]} position={[0.4, 1.36, 0]} color={o.arm} />
      <Block size={[0.14, 0.42, 0.16]} position={[0.54, 1.62, -0.06]} rotation={[0, 0, -0.45]} color={SKIN} />
      <Block size={[0.14, 0.14, 0.14]} position={[0.66, 1.88, -0.1]} color={SKIN} />
      {lupa ? <Magnifier position={[0.72, 2.2, -0.12]} /> : null}
      {/* neck + scarf */}
      <Block size={[0.18, 0.1, 0.18]} position={[0, 1.58, 0]} color={SKIN} />
      <Block size={[0.34, 0.12, 0.34]} position={[0, 1.55, 0]} color={MINT} />
      <Block size={[0.1, 0.34, 0.04]} position={[0.1, 1.36, -0.19]} color={MINT} />
      {/* head */}
      <Block size={[0.5, 0.52, 0.5]} position={[0, 1.88, 0]} color={SKIN} />
      <Block size={[0.54, 0.12, 0.54]} position={[0, 2.17, 0.01]} color={HAIR} />
      <Block size={[0.54, 0.3, 0.12]} position={[0, 2.01, 0.22]} color={HAIR} />
      <Block size={[0.08, 0.22, 0.5]} position={[-0.26, 2.03, 0.02]} color={HAIR} />
      <Block size={[0.08, 0.22, 0.5]} position={[0.26, 2.03, 0.02]} color={HAIR} />
      {/* signature mint tuft */}
      <Block size={[0.16, 0.2, 0.16]} position={[0.02, 2.33, 0.0]} color={MINT} />
      <Block size={[0.1, 0.12, 0.1]} position={[0.08, 2.47, 0.0]} color={MINT} />
      {outfit === "capacete" ? (
        <>
          <Block size={[0.6, 0.12, 0.6]} position={[0, 2.26, 0.0]} color="#ffd23f" />
          <Block size={[0.5, 0.12, 0.08]} position={[0, 2.2, -0.3]} color="#ffd23f" />
        </>
      ) : null}
      {eye(-0.12)}
      {eye(0.12)}
      <Block size={[0.07, 0.09, 0.05]} position={[0, 1.74, -0.27]} color="#b97a55" />
      {mouth === "open" ? (
        <Block size={[0.11, 0.08, 0.012]} position={[0, 1.65, -0.256]} color="#5a2723" />
      ) : (
        <Block size={[0.16, 0.026, 0.012]} position={[0, 1.66, -0.256]} color="#7d3a30" />
      )}
      {/* big mint glasses (signature) */}
      <group position={[0, 1.8, -0.285]}>
        {[-0.12, 0.12].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Block size={[0.2, 0.024, 0.02]} position={[0, 0.085, 0]} color={FRAME} />
            <Block size={[0.2, 0.024, 0.02]} position={[0, -0.085, 0]} color={FRAME} />
            <Block size={[0.024, 0.19, 0.02]} position={[-0.098, 0, 0]} color={FRAME} />
            <Block size={[0.024, 0.19, 0.02]} position={[0.098, 0, 0]} color={FRAME} />
            <Block size={[0.17, 0.15, 0.01]} position={[0, 0, 0.002]} color="#cfeee5" opacity={0.18} />
          </group>
        ))}
        <Block size={[0.06, 0.024, 0.02]} position={[0, 0.02, 0]} color={FRAME} />
      </group>
    </group>
  );
};
