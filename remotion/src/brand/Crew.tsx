// The recurring crew, built from the same block language as the Bloco patient and the guide Lupa.
// Every character = fixed identity (silhouette, colours, signature prop). Only outfits/scenes change by niche.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../common/anim";
import { Block, MINT } from "../cataract/BlockKit";

type HairStyle = "short" | "bun" | "backcap" | "spikes";

/** Free arm pose (body coordinates): elbow and hand positions; the shoulder is fixed. Added for ep. 04. */
export type ArmPose = { elbow: V3; hand: V3 };

/** Block stretched between two points (arm segments of a posed arm). */
const Limb: React.FC<{ a: V3; b: V3; w: number; d: number; color: string; opacity?: number }> = ({ a, b, w, d, color, opacity }) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const m = A.add(B).multiplyScalar(0.5);
  return <Block size={[w, len + 0.04, d]} position={[m.x, m.y, m.z]} rotation={[e.x, e.y, e.z]} color={color} opacity={opacity} />;
};

const PosedArm: React.FC<{ side: 1 | -1; pose: ArmPose; sleeve: string; skin: string; opacity?: number }> = ({ side, pose, sleeve, skin, opacity }) => {
  const shoulder: V3 = [0.4 * side, 1.5, 0];
  return (
    <>
      <Block size={[0.17, 0.12, 0.19]} position={[0.4 * side, 1.49, 0]} color={sleeve} opacity={opacity} />
      <Limb a={shoulder} b={pose.elbow} w={0.16} d={0.18} color={sleeve} opacity={opacity} />
      <Limb a={pose.elbow} b={pose.hand} w={0.14} d={0.16} color={skin} opacity={opacity} />
      <Block size={[0.14, 0.14, 0.14]} position={pose.hand} color={skin} opacity={opacity} />
    </>
  );
};

type PersonProps = {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  topTrim?: string;
  bottom: string;
  shoes?: string;
  bodyScale?: V3;
  headScale?: number;
  /** "small" = short tight mouth (expression "desconforto leve", ep. 04) */
  mouth?: "smile" | "open" | "small";
  brows?: boolean;
  /** Brow tilt in radians; > 0 lifts the inner ends (worried / mild discomfort). Default 0. */
  browTilt?: number;
  frame?: number;
  /** raise the right arm (holding something above) */
  raiseRight?: boolean;
  /** Free poses for the arms (override the default down / raiseRight arms). */
  armR?: ArmPose;
  armL?: ArmPose;
  /** Opacity of the clothes and arms (translucent body, e.g. to show organs). Default opaque. */
  bodyOpacity?: number;
  children?: React.ReactNode; // extra props in body coordinates
  headChildren?: React.ReactNode; // extra items in head coordinates (origin = head centre)
};

const Hair: React.FC<{ style: HairStyle; color: string }> = ({ style, color }) => {
  switch (style) {
    case "short":
      return (
        <>
          <Block size={[0.54, 0.14, 0.54]} position={[0, 0.3, 0.01]} color={color} />
          <Block size={[0.54, 0.34, 0.12]} position={[0, 0.12, 0.22]} color={color} />
          <Block size={[0.08, 0.2, 0.5]} position={[-0.26, 0.16, 0.02]} color={color} />
          <Block size={[0.08, 0.2, 0.5]} position={[0.26, 0.16, 0.02]} color={color} />
        </>
      );
    case "bun":
      return (
        <>
          <Block size={[0.54, 0.14, 0.54]} position={[0, 0.3, 0.01]} color={color} />
          <Block size={[0.54, 0.4, 0.12]} position={[0, 0.1, 0.22]} color={color} />
          <Block size={[0.08, 0.3, 0.5]} position={[-0.26, 0.12, 0.02]} color={color} />
          <Block size={[0.08, 0.3, 0.5]} position={[0.26, 0.12, 0.02]} color={color} />
          <Block size={[0.22, 0.2, 0.22]} position={[0, 0.46, 0.08]} color={color} />
        </>
      );
    case "backcap":
      return (
        <>
          <Block size={[0.54, 0.1, 0.54]} position={[0, 0.28, 0.01]} color="#2a2a2a" />
          <Block size={[0.58, 0.14, 0.58]} position={[0, 0.34, 0.02]} color={color} />
          {/* visor turned to the back */}
          <Block size={[0.4, 0.04, 0.26]} position={[0, 0.3, 0.42]} color={color} />
          <Block size={[0.54, 0.2, 0.12]} position={[0, 0.1, 0.22]} color="#2a2a2a" />
        </>
      );
    case "spikes":
      return (
        <>
          <Block size={[0.54, 0.12, 0.54]} position={[0, 0.3, 0.01]} color={color} />
          <Block size={[0.14, 0.2, 0.14]} position={[-0.16, 0.44, 0]} color={color} />
          <Block size={[0.14, 0.28, 0.14]} position={[0.0, 0.48, 0]} color={color} />
          <Block size={[0.14, 0.2, 0.14]} position={[0.16, 0.44, 0]} color={color} />
          <Block size={[0.54, 0.26, 0.12]} position={[0, 0.14, 0.22]} color={color} />
        </>
      );
  }
};

/** Generic block person (same proportions as the patient). */
export const BlockPerson: React.FC<PersonProps> = ({
  skin,
  hair,
  hairStyle,
  top,
  topTrim,
  bottom,
  shoes = "#f2f2f2",
  bodyScale = [1, 1, 1],
  headScale = 1,
  mouth = "smile",
  brows = true,
  browTilt = 0,
  frame = 0,
  raiseRight = false,
  armR,
  armL,
  bodyOpacity,
  children,
  headChildren,
}) => {
  const op = bodyOpacity;
  const blink = frame % 125 > 119 ? 0.15 : 1;
  const eye = (x: number) => (
    <group position={[x, 0.0, -0.255]} scale={[1, blink, 1]}>
      <Block size={[0.11, 0.08, 0.012]} position={[0, 0, 0]} color="#f7f4ee" />
      <Block size={[0.058, 0.066, 0.012]} position={[0, 0, -0.006]} color="#10222a" />
    </group>
  );
  return (
    <group scale={bodyScale}>
      <Block size={[0.2, 0.62, 0.22]} position={[-0.13, 0.34, 0]} color={bottom} />
      <Block size={[0.2, 0.62, 0.22]} position={[0.13, 0.34, 0]} color={bottom} />
      <Block size={[0.22, 0.08, 0.3]} position={[-0.13, 0.04, -0.03]} color={shoes} />
      <Block size={[0.22, 0.08, 0.3]} position={[0.13, 0.04, -0.03]} color={shoes} />
      <Block size={[0.62, 0.92, 0.34]} position={[0, 1.08, 0]} color={top} opacity={op} />
      {topTrim ? <Block size={[0.66, 0.06, 0.36]} position={[0, 0.64, 0]} color={topTrim} opacity={op} /> : null}
      {/* left arm */}
      {armL ? (
        <PosedArm side={-1} pose={armL} sleeve={top} skin={skin} opacity={op} />
      ) : (
        <>
          <Block size={[0.16, 0.34, 0.18]} position={[-0.4, 1.36, 0]} color={top} opacity={op} />
          <Block size={[0.14, 0.36, 0.16]} position={[-0.4, 1.02, 0]} color={skin} opacity={op} />
        </>
      )}
      {/* right arm */}
      {armR ? (
        <PosedArm side={1} pose={armR} sleeve={top} skin={skin} opacity={op} />
      ) : (
        <Block size={[0.16, 0.34, 0.18]} position={[0.4, 1.36, 0]} color={top} opacity={op} />
      )}
      {armR ? null : raiseRight ? (
        <>
          <Block size={[0.14, 0.42, 0.16]} position={[0.54, 1.62, -0.06]} rotation={[0, 0, -0.45]} color={skin} />
          <Block size={[0.14, 0.14, 0.14]} position={[0.66, 1.88, -0.1]} color={skin} />
        </>
      ) : (
        <Block size={[0.14, 0.36, 0.16]} position={[0.4, 1.02, 0]} color={skin} opacity={op} />
      )}
      <Block size={[0.18, 0.1, 0.18]} position={[0, 1.58, 0]} color={skin} />
      {/* head (scaled around its centre) */}
      <group position={[0, 1.88, 0]} scale={[headScale, headScale, headScale]}>
        <Block size={[0.5, 0.52, 0.5]} position={[0, 0, 0]} color={skin} />
        <Hair style={hairStyle} color={hair} />
        {eye(-0.12)}
        {eye(0.12)}
        {brows ? (
          <>
            <Block size={[0.13, 0.025, 0.012]} position={[-0.12, 0.085, -0.256]} rotation={browTilt ? [0, 0, browTilt] : undefined} color={hair === "#f2f2f2" ? "#9a9a9a" : hair} />
            <Block size={[0.13, 0.025, 0.012]} position={[0.12, 0.085, -0.256]} rotation={browTilt ? [0, 0, -browTilt] : undefined} color={hair === "#f2f2f2" ? "#9a9a9a" : hair} />
          </>
        ) : null}
        <Block size={[0.07, 0.09, 0.05]} position={[0, -0.06, -0.27]} color={skin} emissive="#000000" />
        {mouth === "open" ? (
          <Block size={[0.12, 0.09, 0.012]} position={[0, -0.15, -0.256]} color="#5a2723" />
        ) : mouth === "small" ? (
          <Block size={[0.08, 0.03, 0.012]} position={[0, -0.15, -0.256]} color="#8a3f35" />
        ) : (
          <Block size={[0.16, 0.026, 0.012]} position={[0, -0.14, -0.256]} color="#8a3f35" />
        )}
        {headChildren}
      </group>
      {children}
    </group>
  );
};

// ---------- the cast ----------

/** Nico: the curious everyman (the viewer). Casual clothes here; the hospital gown lives in BlockKit's Patient. */
export const Nico: React.FC<{
  frame?: number;
  mouth?: "smile" | "open" | "small";
  /** Optional pose/expression (ep. 04): free arms, brow tilt, translucent body. */
  armR?: ArmPose;
  armL?: ArmPose;
  browTilt?: number;
  bodyOpacity?: number;
}> = ({ frame = 0, mouth = "smile", armR, armL, browTilt, bodyOpacity }) => (
  <BlockPerson skin="#e2ad83" hair="#3a2a1f" hairStyle="short" top="#4f86c6" topTrim="#3d6aa3" bottom="#3d4a63" mouth={mouth} frame={frame} armR={armR} armL={armL} browTilt={browTilt} bodyOpacity={bodyOpacity}>
    {/* signature: a mint backpack strap + pin so Nico reads in any outfit */}
    <Block size={[0.07, 0.8, 0.36]} position={[-0.2, 1.1, 0.02]} color={MINT} opacity={bodyOpacity} />
    <Block size={[0.07, 0.8, 0.36]} position={[0.2, 1.1, 0.02]} color={MINT} opacity={bodyOpacity} />
  </BlockPerson>
);

/** Pipo: the 6-year-old. Small body, huge head, orange spikes, red balloon. */
export const Pipo: React.FC<{ frame?: number; mouth?: "smile" | "open" }> = ({ frame = 0, mouth = "open" }) => (
  <group scale={[0.66, 0.66, 0.66]}>
    <BlockPerson skin="#f0b98f" hair="#f08a24" hairStyle="spikes" top="#ec5f8c" topTrim="#ffd23f" bottom="#3b8f9e" headScale={1.3} mouth={mouth} frame={frame} raiseRight>
      {/* balloon on a string */}
      <Block size={[0.015, 0.7, 0.015]} position={[0.7, 2.3, -0.1]} color="#dddddd" />
      <Block size={[0.4, 0.46, 0.4]} position={[0.7, 2.86, -0.1]} color="#e63946" emissive="#e63946" emissiveIntensity={0.15} />
      <Block size={[0.12, 0.08, 0.12]} position={[0.7, 2.6, -0.1]} color="#e63946" />
    </BlockPerson>
  </group>
);

/** Vó Nena: the warm wise grandmother. White bun, round glasses, striped shawl, teapot. */
export const VoNena: React.FC<{ frame?: number; mouth?: "smile" | "open" }> = ({ frame = 0, mouth = "smile" }) => (
  <BlockPerson
    skin="#d9a07a"
    hair="#f2f2f2"
    hairStyle="bun"
    top="#9b59b6"
    topTrim="#6c3483"
    bottom="#5b3a22"
    bodyScale={[1, 0.94, 1]}
    mouth={mouth}
    frame={frame}
    headChildren={
      <group position={[0, 0, -0.285]}>
        {[-0.12, 0.12].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Block size={[0.18, 0.022, 0.02]} position={[0, 0.075, 0]} color="#5b3a22" />
            <Block size={[0.18, 0.022, 0.02]} position={[0, -0.075, 0]} color="#5b3a22" />
            <Block size={[0.022, 0.17, 0.02]} position={[-0.09, 0, 0]} color="#5b3a22" />
            <Block size={[0.022, 0.17, 0.02]} position={[0.09, 0, 0]} color="#5b3a22" />
          </group>
        ))}
        <Block size={[0.06, 0.022, 0.02]} position={[0, 0.02, 0]} color="#5b3a22" />
      </group>
    }
  >
    {/* striped shawl */}
    <Block size={[0.84, 0.14, 0.44]} position={[0, 1.5, 0]} color="#e76f51" />
    <Block size={[0.84, 0.04, 0.45]} position={[0, 1.5, 0]} color="#ffd23f" />
    <Block size={[0.3, 0.46, 0.04]} position={[-0.18, 1.2, -0.2]} color="#e76f51" />
    <Block size={[0.3, 0.04, 0.05]} position={[-0.18, 1.2, -0.2]} color="#ffd23f" />
    {/* teapot in the left hand */}
    <group position={[-0.5, 0.86, -0.12]}>
      <Block size={[0.22, 0.18, 0.18]} position={[0, 0, 0]} color="#f4f1de" />
      <Block size={[0.1, 0.05, 0.1]} position={[0, 0.11, 0]} color="#e76f51" />
      <Block size={[0.12, 0.04, 0.05]} position={[-0.16, 0.03, 0]} color="#f4f1de" />
      <Block size={[0.04, 0.12, 0.05]} position={[0.13, 0.02, 0]} color="#f4f1de" />
    </group>
  </BlockPerson>
);

/** Zeca: the comic friend. Tall and thin, yellow, backwards cap, skateboard. */
export const Zeca: React.FC<{ frame?: number; mouth?: "smile" | "open" }> = ({ frame = 0, mouth = "open" }) => (
  <BlockPerson skin="#a9714b" hair="#e9c46a" hairStyle="backcap" top="#f4d03f" topTrim="#2a9d8f" bottom="#264653" bodyScale={[0.86, 1.14, 0.86]} mouth={mouth} frame={frame}>
    {/* skateboard held vertically */}
    <group position={[-0.62, 0.9, -0.1]}>
      <Block size={[0.16, 0.7, 0.04]} position={[0, 0, 0]} color="#e76f51" />
      <Block size={[0.2, 0.06, 0.08]} position={[0, -0.22, -0.04]} color="#222222" />
      <Block size={[0.2, 0.06, 0.08]} position={[0, 0.22, -0.04]} color="#222222" />
    </group>
  </BlockPerson>
);

/** Pixel: the speechless dog. Sitting, caramel, square ears, mint collar. */
export const Pixel: React.FC<{ frame?: number; mouth?: "smile" | "open" }> = ({ frame = 0, mouth = "open" }) => {
  const fur = "#c98a4b";
  const dark = "#8a5a2b";
  const blink = frame % 140 > 134 ? 0.15 : 1;
  return (
    <group>
      {/* body */}
      <Block size={[0.46, 0.56, 0.4]} position={[0, 0.34, 0.04]} color={fur} />
      <Block size={[0.46, 0.2, 0.42]} position={[0, 0.1, 0.0]} color={fur} />
      {/* front legs */}
      <Block size={[0.12, 0.5, 0.12]} position={[-0.12, 0.25, -0.2]} color={fur} />
      <Block size={[0.12, 0.5, 0.12]} position={[0.12, 0.25, -0.2]} color={fur} />
      <Block size={[0.15, 0.06, 0.2]} position={[-0.12, 0.03, -0.24]} color="#f2e6d0" />
      <Block size={[0.15, 0.06, 0.2]} position={[0.12, 0.03, -0.24]} color="#f2e6d0" />
      {/* chest patch */}
      <Block size={[0.22, 0.3, 0.02]} position={[0, 0.4, -0.17]} color="#f2e6d0" />
      {/* tail */}
      <Block size={[0.1, 0.1, 0.3]} position={[0.3, 0.1, 0.22]} color={dark} rotation={[0, 0.4, 0]} />
      {/* head */}
      <Block size={[0.46, 0.42, 0.42]} position={[0, 0.82, -0.02]} color={fur} />
      <Block size={[0.24, 0.18, 0.16]} position={[0, 0.74, -0.27]} color="#f2e6d0" />
      <Block size={[0.1, 0.07, 0.05]} position={[0, 0.82, -0.36]} color="#111111" />
      {mouth === "open" ? <Block size={[0.1, 0.08, 0.03]} position={[0, 0.68, -0.34]} color="#e87d8a" /> : null}
      {/* ears */}
      <Block size={[0.14, 0.34, 0.16]} position={[-0.3, 0.88, 0.0]} color={dark} />
      <Block size={[0.14, 0.34, 0.16]} position={[0.3, 0.88, 0.0]} color={dark} />
      {/* eyes */}
      {[-0.1, 0.1].map((x) => (
        <group key={x} position={[x, 0.9, -0.225]} scale={[1, blink, 1]}>
          <Block size={[0.09, 0.09, 0.012]} position={[0, 0, 0]} color="#ffffff" />
          <Block size={[0.05, 0.06, 0.012]} position={[0, 0, -0.006]} color="#111111" />
        </group>
      ))}
      {/* signature mint collar + tag */}
      <Block size={[0.5, 0.07, 0.44]} position={[0, 0.6, 0.0]} color={MINT} />
      <Block size={[0.07, 0.07, 0.03]} position={[0, 0.54, -0.23]} color="#ffd23f" />
    </group>
  );
};
