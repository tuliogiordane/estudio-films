// Ep. 04 v2: Nico's belly with the 3D cast (scenes belly-holes and belly-gas-tent).
// The 3D Nico (no shirt, no backpack) has a translucent body and an opaque head; organs.glb sits inside.
// On top of his abdomen lies the "wall": a skin patch shaped to his belly that rises as a TENT with the
// CO2 (dome + atlas contour lines), with the closed stylised big incision (never an open wound), the
// navel, the costal margins and the 4 ports, each with a steady ring of light.
// All coordinates here are MODEL space (rig.tsx): x = Nico's left, y up, z his front.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { CameraRig, Polyline } from "../../common/three-helpers";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, type ExpressionName } from "../../brand/expressions";
import type { Cam } from "../../cataract/ClinicWorld";
import { TEAL_BG } from "../../cataract/BlockKit";
import { discQuat, Glow, NicoSpace, NO_BACKPACK, Organs, SHIRTLESS, SKIN, toWorld } from "./rig";

export const BELLY3D = {
  skin: SKIN,
  muscle: "#d9a88a",
  margin: "#b97f5c",
  navel: "#9c6446",
  scar: "#e8f6f1",
  mist: "#ffffff",
  mint: "#5fe3b5",
  lilac: "#8e9be8",
  contour: "#fff4ea",
};

// ---------- The wall (abdominal skin + muscle) ----------
const CX = -0.005;
const CY = 1.035;
const RX = 0.165;
const RY = 0.155;
/** Tent height at the centre (model metres): more than the torso half-depth, so the dome's arc leaves the silhouette in 3/4. */
const TENT_H = 0.15;
const baseZ = (x: number) => 0.106 * Math.sqrt(Math.max(0, 1 - (x / 0.205) ** 2)) + 0.006;
const r01 = (x: number, y: number) => Math.min(1, Math.hypot((x - CX) / RX, (y - CY) / RY));
const bump = (x: number, y: number) => Math.pow(Math.max(0, 1 - r01(x, y) ** 2), 1.25);
export const wallZ = (x: number, y: number, tent: number) => baseZ(x) + TENT_H * tent * bump(x, y);
const wallNormal = (x: number, y: number, tent: number): V3 => {
  const e = 0.003;
  const dzx = (wallZ(x + e, y, tent) - wallZ(x - e, y, tent)) / (2 * e);
  const dzy = (wallZ(x, y + e, tent) - wallZ(x, y - e, tent)) / (2 * e);
  const n = new THREE.Vector3(-dzx, -dzy, 1).normalize();
  return [n.x, n.y, n.z];
};

// ---------- Ports (Nico's right = -x in model space) ----------
export type PortId = "umb" | "epi" | "mcl" | "aal";
export const PORTS3D: Record<PortId, [number, number]> = {
  umb: [0, 0.972], // umbilical (camera)
  epi: [-0.008, 1.152], // below the xiphoid
  mcl: [-0.085, 1.112], // right subcostal, midclavicular line
  aal: [-0.148, 1.035], // right flank, anterior axillary line
};
/** Port point in MODEL space, `dz` along the wall normal (negative = inside). */
export const portModel = (id: PortId, tent: number, dz = 0): V3 => {
  const [x, y] = PORTS3D[id];
  const n = wallNormal(x, y, tent);
  const z = wallZ(x, y, tent);
  return [x + n[0] * dz, y + n[1] * dz, z + n[2] * dz];
};
export const portWorld3D = (id: PortId, tent: number, dz = 0): V3 => toWorld(portModel(id, tent, dz));

/** Big (Kocher-like) incision: below and parallel to the right costal margin. */
const INCISION: [number, number][] = [
  [-0.018, 1.135],
  [-0.15, 1.062],
];

const Wall: React.FC<{ tent: number; skin: number; muscle: number }> = ({ tent, skin, muscle }) => {
  const geo = useMemo(() => {
    const NR = 22;
    const NT = 48;
    const g = new THREE.BufferGeometry();
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= NR; i++) {
      for (let j = 0; j < NT; j++) {
        const r = i / NR;
        const a = (j / NT) * Math.PI * 2;
        const x = CX + RX * r * Math.cos(a);
        const y = CY + RY * r * Math.sin(a);
        pos.push(x, y, wallZ(x, y, tent));
        // alpha fades to 0 at the rim, so the patch melts into the body when the tent is down
        col.push(1, 1, 1, Math.min(1, (1 - r * r) * 1.4));
      }
    }
    for (let i = 0; i < NR; i++)
      for (let j = 0; j < NT; j++) {
        const a = i * NT + j;
        const b = i * NT + ((j + 1) % NT);
        const c = (i + 1) * NT + j;
        const d = (i + 1) * NT + ((j + 1) % NT);
        idx.push(a, c, b, b, c, d);
      }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [tent]);
  return (
    <group>
      <mesh geometry={geo} position={[0, 0, -0.004]} renderOrder={30}>
        <meshStandardMaterial vertexColors color={BELLY3D.muscle} roughness={0.85} transparent opacity={muscle} depthWrite={false} side={THREE.DoubleSide} emissive={BELLY3D.muscle} emissiveIntensity={0.25} />
      </mesh>
      <mesh geometry={geo} renderOrder={31}>
        <meshStandardMaterial vertexColors color={BELLY3D.skin} roughness={0.7} transparent opacity={skin} depthWrite={false} side={THREE.DoubleSide} emissive={BELLY3D.skin} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
};

/** Atlas contour lines over the wall (only while the tent is up), plus a brighter crest. */
const Contours: React.FC<{ tent: number }> = ({ tent }) => {
  if (tent <= 0.01) return null;
  const o = 0.95 * Math.min(1, tent * 3);
  const lineY = (yk: number) => {
    const y = CY + RY * yk;
    const half = RX * Math.sqrt(Math.max(0, 1 - yk * yk)) * 0.98;
    return Array.from({ length: 21 }, (_, i) => {
      const x = CX - half + (2 * half * i) / 20;
      return [x, y, wallZ(x, y, tent) + 0.002] as V3;
    });
  };
  const lineX = (xk: number) => {
    const x = CX + RX * xk;
    const half = RY * Math.sqrt(Math.max(0, 1 - xk * xk)) * 0.98;
    return Array.from({ length: 21 }, (_, i) => {
      const y = CY - half + (2 * half * i) / 20;
      return [x, y, wallZ(x, y, tent) + 0.002] as V3;
    });
  };
  return (
    <group>
      {[-0.7, -0.35, 0, 0.35, 0.7].map((k) => (
        <Polyline key={`y${k}`} points={lineY(k)} progress={1} radius={0.0022} color={BELLY3D.contour} opacity={o * 0.85} />
      ))}
      {[-0.6, 0.6].map((k) => (
        <Polyline key={`x${k}`} points={lineX(k)} progress={1} radius={0.0022} color={BELLY3D.contour} opacity={o * 0.85} />
      ))}
      {/* crest: the profile line that reads as "the wall rose" from the side */}
      <Polyline points={lineX(-0.05)} progress={1} radius={0.0036} color="#ffffff" opacity={o} />
      {/* rim of the dome where it meets the body */}
      <Polyline
        points={Array.from({ length: 49 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          const x = CX + RX * 0.985 * Math.cos(a);
          const y = CY + RY * 0.985 * Math.sin(a);
          return [x, y, wallZ(x, y, tent) + 0.002] as V3;
        })}
        progress={1}
        radius={0.0024}
        color={BELLY3D.contour}
        opacity={o * 0.7}
      />
    </group>
  );
};

/** Thin bar lying on the wall between two (x, y) points. */
const SkinBar: React.FC<{ a: [number, number]; b: [number, number]; tent: number; t: number; color: string; o: number }> = ({ a, b, tent, t, color, o }) => {
  const A = new THREE.Vector3(a[0], a[1], wallZ(a[0], a[1], tent) + 0.002);
  const B = new THREE.Vector3(b[0], b[1], wallZ(b[0], b[1], tent) + 0.002);
  const len = A.distanceTo(B);
  if (len < 1e-5 || o <= 0.01) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.clone().sub(A).normalize());
  return (
    <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q} renderOrder={35}>
      <boxGeometry args={[len, t, t * 0.5]} />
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
  const o = 1 - 0.6 * ghost;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k0 = i / n;
    if (k0 >= draw) break;
    const k1 = Math.min(draw, (i + 1) / n);
    if (ghost > 0.5 && i % 2 === 1) continue;
    items.push(<SkinBar key={`l${i}`} a={pt(k0)} b={pt(k1)} tent={tent} t={0.0062} color={BELLY3D.scar} o={o} />);
    if (ghost < 0.5) {
      const m = pt((k0 + k1) / 2);
      items.push(<SkinBar key={`s${i}`} a={[m[0] - nx * 0.011, m[1] - ny * 0.011]} b={[m[0] + nx * 0.011, m[1] + ny * 0.011]} tent={tent} t={0.0035} color={BELLY3D.scar} o={o * 0.9} />);
    }
  }
  return <group>{items}</group>;
};

/** A port: tiny dark hole + a steady ring of light (mint, or lilac for As Mãos). */
const Port: React.FC<{ id: PortId; tent: number; light: number; color: string; hole: number; size: number }> = ({ id, tent, light, color, hole, size }) => {
  if (hole <= 0.01) return null;
  const [x, y] = PORTS3D[id];
  const n = wallNormal(x, y, tent);
  const p = portModel(id, tent, 0.0025);
  return (
    <group position={p} quaternion={discQuat(n)} scale={size}>
      <mesh renderOrder={36}>
        <circleGeometry args={[0.0075, 20]} />
        <meshBasicMaterial color="#26161a" transparent opacity={hole} depthWrite={false} />
      </mesh>
      {light > 0.01 ? (
        <>
          <mesh position={[0, 0, 0.0006]} renderOrder={37}>
            <ringGeometry args={[0.0075, 0.0125, 28]} />
            <meshBasicMaterial color={color} transparent opacity={light} toneMapped={false} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 0.0003]} renderOrder={36}>
            <circleGeometry args={[0.026, 28]} />
            <meshBasicMaterial color={color} transparent opacity={0.3 * light} toneMapped={false} depthWrite={false} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

// ---------- CO2 mist ----------
const MIST = Array.from({ length: 46 }, (_, i) => {
  const h = (k: number) => {
    const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  const a = h(1) * Math.PI * 2;
  const r = Math.sqrt(h(2)) * 0.85;
  return { x: CX + RX * r * Math.cos(a), y: CY + RY * r * Math.sin(a), dz: h(3), delay: 0.45 * h(4), r: 0.02 + 0.016 * h(5), a: h(6) };
});
const Mist: React.FC<{ gas: number; tent: number }> = ({ gas, tent }) => {
  if (gas <= 0.01) return null;
  const [ux, uy] = PORTS3D.umb;
  return (
    <group>
      {MIST.map((m, i) => {
        const p = Math.min(1, Math.max(0, (gas - m.delay) / 0.55));
        if (p <= 0) return null;
        const e = p * p * (3 - 2 * p);
        const zTop = wallZ(m.x, m.y, tent) - 0.012;
        const z0 = 0.06;
        const z = z0 + (zTop - z0) * m.dz;
        const pos: V3 = [ux + (m.x - ux) * e, uy + (m.y - uy) * e, baseZ(ux) + (z - baseZ(ux)) * e];
        return (
          <mesh key={i} position={pos} renderOrder={32}>
            <icosahedronGeometry args={[m.r * (0.5 + 0.5 * e), 3]} />
            <meshBasicMaterial color={BELLY3D.mist} transparent opacity={(0.06 + 0.09 * m.a) * Math.min(1, p * 3)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Trousers and shoes stay solid: they anchor the figure (only torso and arms turn to glass). */
const LEGS = ["pant", "knee", "shoe", "sole"];

// ---------- World ----------
export type LupaState = { position: V3; rotY: number; pose: Pose; ik?: Record<string, { target: V3; pole?: V3 }>; frame: number };
export type BellyProps = {
  cam: Cam;
  frame: number;
  /** Opacity of Nico's body shell (head always opaque). */
  body?: number;
  skin?: number;
  muscle?: number;
  liver?: number;
  others?: number;
  gb?: number;
  stones?: boolean;
  incision?: { draw: number; ghost: number };
  ports?: Partial<Record<PortId, { hole: number; light: number; color?: string }>>;
  /** Scale of the port rings (bigger in wide shots so they read on a phone). */
  portSize?: number;
  tent?: number;
  gas?: number;
  /** The camera (laparoscope) as a mint point of light, MODEL space. */
  scope?: V3 | null;
  expression?: ExpressionName;
  /** Nico's arms out a little, so they do not hide the flank in 3/4. */
  armsOut?: number;
  lupa?: LupaState | null;
};

export const BellyWorld3D: React.FC<BellyProps> = ({
  cam,
  frame,
  body = 0.32,
  skin = 0.5,
  muscle = 0.18,
  liver = 0.95,
  others = 0.9,
  gb = 0.95,
  stones = false,
  incision,
  ports = {},
  portSize = 1,
  tent = 0,
  gas = 0,
  scope = null,
  expression = "neutral",
  armsOut = 0,
  lupa = null,
}) => {
  const { width, height } = useVideoConfig();
  const pose: Pose = {
    "upperarm.R": [0, 0, 12 * armsOut],
    "upperarm.L": [0, 0, -12 * armsOut],
  };
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[-2.5, 6, -7]} intensity={1.5} color="#fffaf0" />
      <directionalLight position={[5, 1.5, -2]} intensity={0.45} color="#bdfbe8" />
      <directionalLight position={[-3, 3, 4]} intensity={0.35} color="#ffffff" />
      <NicoSpace>
        <Organs liver={liver} others={others} gb={gb} stones={stones} gbScale={1.25} />
        <Cast3D id="nico" rotY={0} scale={1} pose={pose} tint={SHIRTLESS} hide={NO_BACKPACK} bodyOpacity={body} opaque={LEGS} expression={expression} morphs={{ blink: autoBlink(frame) }} />
        <Mist gas={gas} tent={tent} />
        <Wall tent={tent} skin={skin} muscle={muscle} />
        <Contours tent={tent} />
        {/* costal margins (landmark) + navel */}
        <SkinBar a={[0, 1.19]} b={[-0.168, 1.075]} tent={tent} t={0.003} color={BELLY3D.margin} o={0.35} />
        <SkinBar a={[0, 1.19]} b={[0.158, 1.075]} tent={tent} t={0.003} color={BELLY3D.margin} o={0.35} />
        <mesh position={portModel("umb", tent, 0.0015)} quaternion={discQuat(wallNormal(PORTS3D.umb[0], PORTS3D.umb[1], tent))} renderOrder={35}>
          <circleGeometry args={[0.0105, 20]} />
          <meshBasicMaterial color={BELLY3D.navel} transparent opacity={0.85} depthWrite={false} />
        </mesh>
        {incision ? <Incision draw={incision.draw} ghost={incision.ghost} tent={tent} /> : null}
        {(Object.keys(PORTS3D) as PortId[]).map((id) => {
          const p = ports[id];
          return p ? <Port key={id} id={id} tent={tent} hole={p.hole} light={p.light} color={p.color ?? BELLY3D.mint} size={portSize} /> : null;
        })}
        {scope ? (
          <group position={scope}>
            <mesh renderOrder={41}>
              <sphereGeometry args={[0.0085, 16, 12]} />
              <meshBasicMaterial color={BELLY3D.mint} toneMapped={false} depthTest={false} />
            </mesh>
            <Glow position={[0, 0, 0]} normal={[0, 0, 1]} r={0.03} color={BELLY3D.mint} o={1} />
          </group>
        ) : null}
      </NicoSpace>
      {lupa ? (
        <Cast3D id="lupa" position={lupa.position} rotY={lupa.rotY} scale={1.12} pose={lupa.pose} ik={lupa.ik} expression="happy" morphs={{ blink: autoBlink(lupa.frame, 30, 40) }} />
      ) : null}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0f5d62" roughness={0.95} />
      </mesh>
    </ThreeCanvas>
  );
};

/** World point of a model-space point (for overlays / lens projection). */
export const bellyToWorld = toWorld;
export { Glow };
