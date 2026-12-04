// Shared blocky "toy" building blocks: the recurring patient, rooms and props.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../common/anim";

export const TEAL_BG = "#0b4a50";
export const SKIN = "#e2ad83";
export const HAIR = "#3a2a1f";
export const GOWN = "#a9cfe3";
export const MINT = "#5fe3b5";
export const GLOVE = "#8e9be8";

export const Block: React.FC<{
  size: V3;
  position: V3;
  color: string;
  rotation?: V3;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
}> = ({ size, position, color, rotation, emissive, emissiveIntensity, opacity }) => (
  <mesh position={position} rotation={rotation} castShadow={opacity === undefined} receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial
      color={color}
      roughness={0.75}
      flatShading
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissiveIntensity ?? 0}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
      depthWrite={opacity === undefined}
    />
  </mesh>
);

/** Eye chart texture, drawn once. `sharp` charts use crisper, darker ink. */
export const useChartTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 700;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fbfaf4";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#1d1d1d";
    g.textAlign = "center";
    const rows: [string, number][] = [
      ["E", 170],
      ["F P", 105],
      ["T O Z", 76],
      ["L P E D", 56],
      ["P E C F D", 42],
      ["E D F C Z P", 32],
    ];
    let y = 175;
    for (const [txt, size] of rows) {
      g.font = `900 ${size}px Inter, Arial, sans-serif`;
      g.fillText(txt, c.width / 2, y);
      y += size * 0.95 + 26;
    }
    g.fillStyle = "#c94b4b";
    g.fillRect(70, 640, 170, 14);
    g.fillStyle = "#3e9a5f";
    g.fillRect(272, 640, 170, 14);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

/**
 * The channel's recurring patient: an original blocky character.
 * Faces -z; his right side is +x. The cataract is in his right eye.
 */
export const Patient: React.FC<{
  highlight?: number;
  frame: number;
  shield?: number;
  cloudy?: boolean;
  glasses?: boolean;
  mouth?: "smile" | "open";
}> = (props) => (
  <group>
    <Block size={[0.2, 0.62, 0.22]} position={[-0.13, 0.34, 0]} color={SKIN} />
    <Block size={[0.2, 0.62, 0.22]} position={[0.13, 0.34, 0]} color={SKIN} />
    <Block size={[0.22, 0.08, 0.3]} position={[-0.13, 0.04, -0.03]} color="#f2f2f2" />
    <Block size={[0.22, 0.08, 0.3]} position={[0.13, 0.04, -0.03]} color="#f2f2f2" />
    <Block size={[0.62, 0.92, 0.34]} position={[0, 1.08, 0]} color={GOWN} />
    <Block size={[0.66, 0.06, 0.36]} position={[0, 0.64, 0]} color="#93bcd3" />
    <Block size={[0.16, 0.34, 0.18]} position={[-0.4, 1.36, 0]} color={GOWN} />
    <Block size={[0.16, 0.34, 0.18]} position={[0.4, 1.36, 0]} color={GOWN} />
    <Block size={[0.14, 0.36, 0.16]} position={[-0.4, 1.02, 0]} color={SKIN} />
    <Block size={[0.14, 0.36, 0.16]} position={[0.4, 1.02, 0]} color={SKIN} />
    <Block size={[0.18, 0.1, 0.18]} position={[0, 1.58, 0]} color={SKIN} />
    <PatientHead {...props} />
  </group>
);

/**
 * The patient's head (same blocks and coordinates as inside Patient), so other worlds
 * can give Nico a different body (e.g. the translucent arm of ep. 03) with the same face.
 */
export const PatientHead: React.FC<{
  highlight?: number;
  frame: number;
  shield?: number;
  cloudy?: boolean;
  glasses?: boolean;
  mouth?: "smile" | "open";
}> = ({ highlight = 0, frame, shield = 0, cloudy = true, glasses = false, mouth = "smile" }) => {
  const blink = frame % 120 > 114 ? 0.15 : 1;
  const eye = (x: number, isCloudy: boolean) => (
    <group position={[x, 1.8, -0.255]} scale={[1, blink, 1]}>
      <Block size={[0.12, 0.085, 0.012]} position={[0, 0, 0]} color="#f7f4ee" />
      <Block size={[0.062, 0.07, 0.012]} position={[0, 0, -0.006]} color="#5b3a22" />
      <Block
        size={[0.032, 0.036, 0.01]}
        position={[0, 0, -0.012]}
        color={isCloudy ? "#dcd6c4" : "#111111"}
        emissive={isCloudy ? "#bfb9a5" : undefined}
        emissiveIntensity={isCloudy ? 0.35 : 0}
      />
    </group>
  );
  return (
    <group>
      <Block size={[0.5, 0.52, 0.5]} position={[0, 1.88, 0]} color={SKIN} />
      <Block size={[0.54, 0.14, 0.54]} position={[0, 2.18, 0.01]} color={HAIR} />
      <Block size={[0.54, 0.34, 0.12]} position={[0, 2.0, 0.22]} color={HAIR} />
      <Block size={[0.08, 0.2, 0.5]} position={[-0.26, 2.04, 0.02]} color={HAIR} />
      <Block size={[0.08, 0.2, 0.5]} position={[0.26, 2.04, 0.02]} color={HAIR} />
      <Block size={[0.06, 0.12, 0.08]} position={[-0.27, 1.86, 0.02]} color="#d79e74" />
      <Block size={[0.06, 0.12, 0.08]} position={[0.27, 1.86, 0.02]} color="#d79e74" />
      {eye(-0.12, false)}
      {eye(0.12, cloudy)}
      <Block size={[0.13, 0.025, 0.012]} position={[-0.12, 1.885, -0.256]} color={HAIR} />
      <Block size={[0.13, 0.025, 0.012]} position={[0.12, 1.885, -0.256]} color={HAIR} />
      <Block size={[0.07, 0.09, 0.05]} position={[0, 1.74, -0.27]} color="#d69a6f" />
      {mouth === "open" ? (
        <Block size={[0.11, 0.08, 0.012]} position={[0, 1.65, -0.256]} color="#5a2723" />
      ) : (
        <Block size={[0.14, 0.022, 0.012]} position={[0, 1.66, -0.256]} color="#9b4f45" />
      )}
      {glasses ? (
        <group position={[0, 1.8, -0.285]}>
          <Block size={[0.17, 0.13, 0.015]} position={[-0.12, 0, 0]} color="#1f2a2e" opacity={0.35} />
          <Block size={[0.17, 0.13, 0.015]} position={[0.12, 0, 0]} color="#1f2a2e" opacity={0.35} />
          <Block size={[0.07, 0.02, 0.015]} position={[0, 0.03, 0]} color="#1f2a2e" />
          <Block size={[0.19, 0.02, 0.02]} position={[-0.12, 0.065, 0]} color="#1f2a2e" />
          <Block size={[0.19, 0.02, 0.02]} position={[0.12, 0.065, 0]} color="#1f2a2e" />
        </group>
      ) : null}
      {highlight > 0.001 ? (
        <mesh position={[0.12, 1.8, -0.27]}>
          <torusGeometry args={[0.1 + 0.02 * (1 - highlight), 0.008, 8, 40]} />
          <meshBasicMaterial color={MINT} transparent opacity={highlight} toneMapped={false} />
        </mesh>
      ) : null}
      {shield > 0.001 ? (
        <group position={[0.12, 1.8, -0.3]} scale={[shield, shield, shield]}>
          <Block size={[0.2, 0.17, 0.05]} position={[0, 0, 0]} color="#e3eef3" opacity={0.75} />
          <Block size={[0.26, 0.035, 0.012]} position={[0.02, 0.07, -0.03]} rotation={[0, 0, 0.5]} color="#fafafa" />
          <Block size={[0.26, 0.035, 0.012]} position={[0.02, -0.07, -0.03]} rotation={[0, 0, -0.5]} color="#fafafa" />
        </group>
      ) : null}
    </group>
  );
};

/** Gloved hand of the surgical team. */
export const Glove: React.FC<{ position?: V3; rotation?: V3 }> = ({ position = [0, 0, 0], rotation }) => (
  <group position={position} rotation={rotation}>
    <Block size={[0.42, 0.3, 0.3]} position={[0, 0, 0]} color={GLOVE} />
    {[-0.13, -0.04, 0.05].map((x) => (
      <Block key={x} size={[0.08, 0.2, 0.09]} position={[x, -0.2, 0.08]} color={GLOVE} />
    ))}
    <Block size={[0.08, 0.2, 0.09]} position={[0.2, -0.12, -0.04]} rotation={[0, 0, 0.5]} color={GLOVE} />
  </group>
);

export const Floor: React.FC<{ color?: string; wall?: string }> = ({ color = "#0f5d62", wall = "#0c4f55" }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
    <mesh position={[0, 4, -7]} receiveShadow>
      <planeGeometry args={[40, 8]} />
      <meshStandardMaterial color={wall} roughness={1} />
    </mesh>
  </group>
);

export const SurgicalLamp: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Block size={[0.07, 1.4, 0.07]} position={[1.2, 0.75, 0]} color="#c9d4d6" />
    <Block size={[1.3, 0.07, 0.07]} position={[0.6, 0.1, 0]} color="#c9d4d6" />
    <mesh rotation={[0.25, 0, 0.15]}>
      <cylinderGeometry args={[0.42, 0.5, 0.16, 12]} />
      <meshStandardMaterial color="#e8eef0" flatShading roughness={0.5} />
    </mesh>
    <mesh position={[0, -0.09, 0]} rotation={[0.25, 0, 0.15]}>
      <cylinderGeometry args={[0.38, 0.38, 0.02, 12]} />
      <meshBasicMaterial color="#fffdf2" toneMapped={false} />
    </mesh>
  </group>
);

export const Lights: React.FC<{ lamp: V3 }> = ({ lamp }) => (
  <>
    <hemisphereLight args={["#e9fffb", "#0b3a3e", 0.9]} />
    <ambientLight intensity={0.35} />
    <directionalLight
      position={[1.5, 6, 1.5]}
      intensity={1.6}
      color="#fffaf0"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-5}
      shadow-camera-right={5}
      shadow-camera-top={5}
      shadow-camera-bottom={-5}
    />
    <pointLight position={lamp} intensity={2.2} distance={6} color="#fffdf2" />
  </>
);
