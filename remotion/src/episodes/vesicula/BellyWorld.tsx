// Ep. 04: Nico's torso in block style, front view, chest to hips (scenes belly-holes and belly-gas-tent).
// Layers: translucent skin + muscle front wall (a grid that rises as a tent with the CO2), the cavity
// with liver, gallbladder (olive), stomach and bowel loops. On the skin: the closed, stylised big
// incision (never an open wound) and the 4 ports, each with a steady light (no pulsing).
// x = viewer's right (= Nico's LEFT; his right side, liver and gallbladder are at -x), y up, z towards the camera.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { CameraRig, Polyline } from "../../common/three-helpers";
import { Guide } from "../../brand/Guide";
import type { Cam } from "../../cataract/ClinicWorld";
import { GallbladderPear, GBC } from "./GallbladderWorld";

export const BELLY = {
  skin: "#e2ad83",
  skinBack: "#d39a72",
  muscle: "#d9a88a",
  pants: "#3d4a63",
  margin: "#b97f5c",
  navel: "#9c6446",
  scar: "#cfe3dd",
  bowel: "#e9b9ae",
  bowel2: "#dba79a",
  stomach: "#e6b3a3",
  mist: "#ffffff",
  mint: "#5fe3b5",
  lilac: "#8e9be8",
};

// ---------- Torso dimensions ----------
const W = 2.4;
const H = 3.0;
const FRONT = 0.6;
const BACK = -0.6;
const TENT_H = 0.72;
/** Resting belly curvature (so the front wall shades as a belly, not a flat board). */
const BASE_BULGE = 0.14;
/** Tent bump: 0 at the edges of the front wall, 1 in the middle (slightly lower than centre). */
const bump = (x: number, y: number) => {
  const bx = Math.cos((Math.PI * x) / W);
  const by = Math.sin((Math.PI * Math.min(H - 0.05, Math.max(0.05, y))) / H);
  return Math.max(0, bx) * Math.max(0, by);
};
/** Skin surface (front wall) z at (x, y) for a given tent. */
export const skinZ = (x: number, y: number, tent: number) => FRONT + (BASE_BULGE + TENT_H * tent) * bump(x, y);

// ---------- Ports (Nico's right = -x) ----------
export type PortId = "umb" | "epi" | "mcl" | "aal";
export const PORTS: Record<PortId, [number, number]> = {
  umb: [0, 1.15], // umbilical (camera)
  epi: [-0.1, 2.45], // below the xiphoid
  mcl: [-0.55, 2.2], // right subcostal, midclavicular
  aal: [-1.0, 1.42], // right flank
};
export const portWorld = (id: PortId, tent: number, dz = 0): V3 => {
  const [x, y] = PORTS[id];
  return [x, y, skinZ(x, y, tent) + dz];
};
/** Big (Kocher-like) incision: below and parallel to the right costal margin. */
const INCISION: [number, number][] = [
  [-0.12, 2.22],
  [-1.0, 1.74],
];

// ---------- Front wall (grid displaced by the tent) ----------
const Wall: React.FC<{ tent: number; skin: number; muscle: number }> = ({ tent, skin, muscle }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(W - 0.02, H - 0.04, 28, 32);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i) + H / 2;
      pos.setZ(i, (BASE_BULGE + TENT_H * tent) * bump(x, y));
    }
    g.computeVertexNormals();
    return g;
  }, [tent]);
  return (
    <group position={[0, H / 2, FRONT]}>
      <mesh geometry={geo} position={[0, 0, -0.05]} renderOrder={7}>
        <meshStandardMaterial color={BELLY.muscle} roughness={0.9} transparent opacity={muscle} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo} renderOrder={8}>
        <meshStandardMaterial color={BELLY.skin} roughness={0.85} transparent opacity={skin} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const Slab: React.FC<{ size: V3; position: V3; color: string; o: number; ro?: number }> = ({ size, position, color, o, ro }) => (
  <mesh position={position} renderOrder={ro}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.85} flatShading transparent={o < 0.999} opacity={o} depthWrite={o >= 0.999} />
  </mesh>
);

/** Thin bar lying on the skin between two (x, y) points. */
const SkinBar: React.FC<{ a: [number, number]; b: [number, number]; tent: number; t: number; color: string; o: number }> = ({ a, b, tent, t, color, o }) => {
  const za = skinZ(a[0], a[1], tent) + 0.012;
  const zb = skinZ(b[0], b[1], tent) + 0.012;
  const A = new THREE.Vector3(a[0], a[1], za);
  const B = new THREE.Vector3(b[0], b[1], zb);
  const len = A.distanceTo(B);
  if (len < 1e-4 || o <= 0.01) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.clone().sub(A).normalize());
  return (
    <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q} renderOrder={9}>
      <boxGeometry args={[len, t, t * 0.6]} />
      <meshBasicMaterial color={color} transparent opacity={o} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/** Closed, stylised incision line with stitch marks; `ghost` turns it into a faint dashed outline. */
const Incision: React.FC<{ draw: number; ghost: number; tent: number }> = ({ draw, ghost, tent }) => {
  if (draw <= 0.01) return null;
  const n = 12;
  const [a, b] = INCISION;
  const pt = (k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  const o = 1 - 0.62 * ghost;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k0 = i / n;
    if (k0 >= draw) break;
    const k1 = Math.min(draw, (i + 1) / n);
    if (ghost > 0.5 && i % 2 === 1) continue; // dashed when ghosted
    items.push(<SkinBar key={`l${i}`} a={pt(k0)} b={pt(k1)} tent={tent} t={0.048} color={BELLY.scar} o={o} />);
    if (ghost < 0.5) {
      const m = pt((k0 + k1) / 2);
      items.push(<SkinBar key={`s${i}`} a={[m[0] - nx * 0.09, m[1] - ny * 0.09]} b={[m[0] + nx * 0.09, m[1] + ny * 0.09]} tent={tent} t={0.028} color={BELLY.scar} o={o * 0.9} />);
    }
  }
  return <group>{items}</group>;
};

/** A port: tiny dark hole + a steady disc of light (mint, or lilac for As Mãos). */
const Port: React.FC<{ id: PortId; tent: number; light: number; color: string; hole: number }> = ({ id, tent, light, color, hole }) => {
  const p = portWorld(id, tent, 0.014);
  if (hole <= 0.01) return null;
  return (
    <group position={p} renderOrder={10}>
      <mesh>
        <circleGeometry args={[0.05, 16]} />
        <meshBasicMaterial color={GBC.portDark} transparent opacity={hole} depthWrite={false} />
      </mesh>
      {light > 0.01 ? (
        <>
          <mesh position={[0, 0, 0.004]}>
            <ringGeometry args={[0.05, 0.085, 20]} />
            <meshBasicMaterial color={color} transparent opacity={light} toneMapped={false} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[0.17, 24]} />
            <meshBasicMaterial color={color} transparent opacity={0.28 * light} toneMapped={false} depthWrite={false} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

// ---------- Organs ----------
const Organs: React.FC<{ others: number; liver: number; gb: number; stones: boolean }> = ({ others, liver, gb, stones }) => (
  <group>
    {/* liver: big right lobe (-x) + left lobe */}
    <Slab size={[1.5, 0.62, 0.8]} position={[-0.42, 2.46, -0.05]} color={GBC.liver} o={liver} ro={2} />
    <Slab size={[0.72, 0.4, 0.62]} position={[0.5, 2.58, -0.08]} color={GBC.liver} o={liver} ro={2} />
    {/* stomach */}
    <Slab size={[0.58, 0.5, 0.56]} position={[0.72, 2.08, -0.1]} color={BELLY.stomach} o={others} ro={2} />
    {/* bowel loops */}
    {(
      [
        [-0.55, 1.55, 0.6],
        [0.05, 1.6, 0.66],
        [0.62, 1.5, 0.55],
        [-0.6, 0.95, 0.62],
        [0.0, 0.92, 0.6],
        [0.6, 0.95, 0.6],
        [-0.3, 0.42, 0.7],
        [0.38, 0.42, 0.7],
      ] as [number, number, number][]
    ).map(([x, y, w], i) => (
      <Slab key={i} size={[w, 0.44, 0.62]} position={[x, y, -0.1]} color={i % 2 ? BELLY.bowel2 : BELLY.bowel} o={others} ro={2} />
    ))}
    {/* gallbladder under the liver edge, fundus down and forward */}
    <group position={[-0.62, 1.74, 0.3]} rotation={[-0.35, 0, -0.5]} scale={[0.24, 0.24, 0.24]}>
      <GallbladderPear opacity={gb} stones={stones} />
    </group>
  </group>
);

// ---------- CO2 mist ----------
const MIST = Array.from({ length: 40 }, (_, i) => {
  const h = (k: number) => {
    const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  return { x: -1.0 + 2.0 * h(1), y: 0.45 + 2.1 * h(2), dz: h(3), delay: 0.45 * h(4), r: 0.11 + 0.1 * h(5), a: h(6) };
});
const Mist: React.FC<{ gas: number; tent: number; o: number }> = ({ gas, tent, o }) => {
  if (gas <= 0.01 || o <= 0.01) return null;
  const [ux, uy] = PORTS.umb;
  return (
    <group>
      {MIST.map((m, i) => {
        const p = Math.min(1, Math.max(0, (gas - m.delay) / 0.55));
        if (p <= 0) return null;
        const e = p * p * (3 - 2 * p);
        const zTop = skinZ(m.x, m.y, tent) - 0.08;
        const z = 0.38 + (zTop - 0.38) * m.dz;
        const pos: V3 = [ux + (m.x - ux) * e, uy + (m.y - uy) * e, FRONT + (z - FRONT) * e];
        return (
          <mesh key={i} position={pos} renderOrder={6}>
            <icosahedronGeometry args={[m.r * (0.5 + 0.5 * e), 1]} />
            <meshBasicMaterial color={BELLY.mist} transparent opacity={(0.14 + 0.22 * m.a) * Math.min(1, p * 3) * o} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- World ----------
export type BellyProps = {
  cam: Cam;
  frame: number;
  skin?: number;
  muscle?: number;
  /** Opacity of liver / other organs and gallbladder. */
  liver?: number;
  others?: number;
  gb?: number;
  stones?: boolean;
  incision?: { draw: number; ghost: number };
  /** Hole visibility and light per port, light colour per port. */
  ports?: Partial<Record<PortId, { hole: number; light: number; color?: string }>>;
  tent?: number;
  gas?: number;
  mist?: number;
  /** The camera (laparoscope) as a mint point of light. */
  scope?: V3 | null;
  lupa?: { position: V3; rotationY: number; scale: number; frame: number } | null;
};

export const BellyWorld: React.FC<BellyProps> = ({
  cam,
  skin = 0.5,
  muscle = 0.18,
  liver = 0.95,
  others = 0.9,
  gb = 0.95,
  stones = false,
  incision,
  ports = {},
  tent = 0,
  gas = 0,
  mist = 1,
  scope = null,
  lupa = null,
}) => {
  const { width, height } = useVideoConfig();
  const side = skin * 0.9;
  return (
    <ThreeCanvas width={width} height={height}>
      <color attach="background" args={[GBC.bg]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[2.5, 6, 7]} intensity={1.4} color="#fffaf0" />
      <directionalLight position={[-5, 1, 4]} intensity={0.35} color="#bdfbe8" />

      <Organs others={others} liver={liver} gb={gb} stones={stones} />

      {/* torso shell: back, sides and caps (translucent skin), pants below */}
      <Slab size={[W, H, 0.1]} position={[0, H / 2, BACK + 0.05]} color={BELLY.skinBack} o={Math.min(1, side + 0.25)} ro={1} />
      <Slab size={[0.1, H, FRONT - BACK]} position={[-W / 2 + 0.05, H / 2, 0]} color={BELLY.skin} o={side} ro={7} />
      <Slab size={[0.1, H, FRONT - BACK]} position={[W / 2 - 0.05, H / 2, 0]} color={BELLY.skin} o={side} ro={7} />
      <Slab size={[W, 0.1, FRONT - BACK]} position={[0, H - 0.05, 0]} color={BELLY.skin} o={side} ro={7} />
      <Slab size={[W + 0.08, 0.5, FRONT - BACK + 0.08]} position={[0, -0.2, 0]} color={BELLY.pants} o={1} />
      <Slab size={[W + 0.1, 0.07, FRONT - BACK + 0.1]} position={[0, 0.06, 0]} color="#2f3a50" o={1} />
      {/* arms hanging at the sides, shoulders and neck: so the block reads as Nico's body */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Slab size={[0.42, 1.95, 0.62]} position={[s * (W / 2 + 0.26), 1.95, -0.02]} color="#d8a27b" o={1} />
          <Slab size={[0.5, 0.42, 0.7]} position={[s * (W / 2 + 0.12), 2.98, -0.02]} color={BELLY.skin} o={1} />
        </group>
      ))}
      <Slab size={[W, 0.22, FRONT - BACK]} position={[0, H + 0.08, 0]} color={BELLY.skin} o={1} />
      <Slab size={[0.62, 0.3, 0.6]} position={[0, H + 0.3, -0.05]} color="#d8a27b" o={1} />

      <Mist gas={gas} tent={tent} o={mist} />
      <Wall tent={tent} skin={skin} muscle={muscle} />
      {/* atlas contour lines on the wall, so the tent's curvature reads from the side */}
      {tent > 0.01
        ? [0.55, 1.0, 1.45, 1.9, 2.35].map((y) => (
            <Polyline key={y} points={Array.from({ length: 17 }, (_, i) => {
              const x = -W / 2 + 0.06 + ((W - 0.12) * i) / 16;
              return [x, y, skinZ(x, y, tent) + 0.01] as V3;
            })} progress={1} radius={0.024} color="#fff4ea" opacity={0.95 * Math.min(1, tent * 3)} />
          ))
        : null}
      {tent > 0.01
        ? [-0.6, 0, 0.6].map((x) => (
            <Polyline key={x} points={Array.from({ length: 17 }, (_, i) => {
              const y = 0.12 + (2.76 * i) / 16;
              return [x, y, skinZ(x, y, tent) + 0.01] as V3;
            })} progress={1} radius={0.024} color="#fff4ea" opacity={0.95 * Math.min(1, tent * 3)} />
          ))
        : null}

      {/* costal margins (landmark) + navel */}
      <SkinBar a={[0, 2.62]} b={[-1.08, 2.04]} tent={tent} t={0.03} color={BELLY.margin} o={0.55} />
      <SkinBar a={[0, 2.62]} b={[1.08, 2.04]} tent={tent} t={0.03} color={BELLY.margin} o={0.55} />
      <group position={[0, 1.15, skinZ(0, 1.15, tent) + 0.006]}>
        <mesh renderOrder={9}>
          <circleGeometry args={[0.1, 16]} />
          <meshBasicMaterial color={BELLY.navel} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      </group>

      {incision ? <Incision draw={incision.draw} ghost={incision.ghost} tent={tent} /> : null}
      {(Object.keys(PORTS) as PortId[]).map((id) => {
        const p = ports[id];
        return p ? <Port key={id} id={id} tent={tent} hole={p.hole} light={p.light} color={p.color ?? BELLY.mint} /> : null;
      })}

      {scope ? (
        <group position={scope} renderOrder={11}>
          <mesh>
            <sphereGeometry args={[0.07, 16, 12]} />
            <meshBasicMaterial color={BELLY.mint} toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.16, 16, 12]} />
            <meshBasicMaterial color={BELLY.mint} transparent opacity={0.3} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ) : null}

      {lupa ? (
        <group position={lupa.position} rotation={[0, lupa.rotationY, 0]} scale={[lupa.scale, lupa.scale, lupa.scale]}>
          <Guide outfit="jaleco" frame={lupa.frame} />
        </group>
      ) : null}
      <mesh position={[0, -0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0f5d62" roughness={0.95} />
      </mesh>
    </ThreeCanvas>
  );
};

/** World position of the Lupa's magnifier glass (Guide: glass at local [0.72, 2.26, -0.11], scale 1.55). */
export const lupaGlassWorld = (l: { position: V3; rotationY: number; scale: number }): V3 => {
  const v = new THREE.Vector3(0.72, 2.2 + 0.04 * 1.55, -0.12 + 0.015)
    .multiplyScalar(l.scale)
    .applyEuler(new THREE.Euler(0, l.rotationY, 0))
    .add(new THREE.Vector3(...l.position));
  return [v.x, v.y, v.z];
};
