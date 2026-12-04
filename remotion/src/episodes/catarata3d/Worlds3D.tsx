// Ep. 02 v2 (elenco 3D): the clinic (eye chart) and the operating room, with the Blender Nico.
// World units = metres (the GLB is used at scale 1). Standing Nico: at the origin, facing world -z
// (his right side = world +x = the viewer's LEFT when the camera faces him).
// Lying Nico: face-up on the table, top of the head towards world -z, his right side = world -x.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Easing, useVideoConfig } from "remotion";
import * as THREE from "three";
import { tween, type V3 } from "../../common/anim";
import { CameraRig } from "../../common/three-helpers";
import { Lights, TEAL_BG, useChartTexture } from "../../cataract/BlockKit";
import type { Cam } from "../../cataract/ClinicWorld";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { EYE_R, NicoPatient, type NicoPatientProps } from "./NicoPatient";

// ---------- Shared set pieces (clean rounded shapes) ----------
const Mat: React.FC<{ c: string; r?: number; m?: number; e?: number }> = ({ c, r = 0.6, m = 0, e = 0.12 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={c} emissiveIntensity={e} />
);

/** Box with rounded edges (extruded rounded rectangle, depth along z). */
const RBox: React.FC<{ size: V3; r?: number; position?: V3; rotation?: V3; color: string; e?: number }> = ({ size, r = 0.03, position, rotation, color, e }) => {
  const geo = React.useMemo(() => {
    const [w, h, d] = size;
    const rr = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3);
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + rr, -h / 2);
    s.lineTo(w / 2 - rr, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr);
    s.lineTo(w / 2, h / 2 - rr);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2);
    s.lineTo(-w / 2 + rr, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr);
    s.lineTo(-w / 2, -h / 2 + rr);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
    const bev = Math.min(r * 0.6, d / 2 - 1e-3);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.9, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * bev) / 2);
    g.computeVertexNormals();
    return g;
  }, [size, r]);
  return (
    <mesh geometry={geo} position={position} rotation={rotation} castShadow receiveShadow>
      <Mat c={color} e={e} />
    </mesh>
  );
};

const Room: React.FC<{ floor?: string; wall?: string; wallZ?: number }> = ({ floor = "#0f5d62", wall = "#0d5459", wallZ = -6 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color={floor} roughness={0.9} />
    </mesh>
    <mesh position={[0, 4, wallZ]} receiveShadow>
      <planeGeometry args={[40, 8]} />
      <meshStandardMaterial color={wall} roughness={1} />
    </mesh>
  </group>
);

/** Soft studio light on top of the channel lights: keeps the 3D cast bright (never a dark mannequin). */
const CastLights: React.FC<{ face: V3 }> = ({ face }) => (
  <>
    <directionalLight position={[face[0] - 1.5, face[1] + 1.2, face[2] - 2.5]} intensity={0.55} color="#fff6ea" />
    <directionalLight position={[face[0] + 2.5, face[1] + 0.8, face[2] - 1]} intensity={0.3} color="#bdfbe8" />
  </>
);

// =====================================================================================
// CLINIC: Nico standing in his gown; the eye chart 4 m in front of him.
// =====================================================================================
export const CHART: V3 = [0, 1.62, -4.2];
/** His right eye in the world (standing). */
export const EYE_STAND: V3 = [-EYE_R[0], EYE_R[1], -EYE_R[2]];

const EyeChart: React.FC = () => {
  const tex = useChartTexture();
  return (
    <group position={CHART}>
      <RBox size={[1.3, 1.72, 0.06]} r={0.05} position={[0, 0, -0.04]} color="#dfe6e7" />
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[1.18, 1.6]} />
        <meshStandardMaterial map={tex} roughness={0.8} emissive="#ffffff" emissiveIntensity={0.15} emissiveMap={tex} />
      </mesh>
      <mesh position={[0, -1.2, -0.06]}>
        <cylinderGeometry args={[0.035, 0.035, 0.8, 16]} />
        <Mat c="#8fa3a6" m={0.3} r={0.4} />
      </mesh>
      <mesh position={[0, -1.6, -0.06]}>
        <cylinderGeometry args={[0.32, 0.36, 0.05, 32]} />
        <Mat c="#8fa3a6" m={0.3} r={0.4} />
      </mesh>
    </group>
  );
};

/** A cart with a monitor and a small plant: gives the clinic depth in the medium shots. */
const ClinicProps: React.FC = () => (
  <group>
    <group position={[1.35, 0, 1.0]} rotation={[0, -0.5, 0]}>
      <RBox size={[0.6, 0.85, 0.45]} r={0.06} position={[0, 0.45, 0]} color="#d7dee0" />
      <RBox size={[0.55, 0.36, 0.05]} r={0.03} position={[0, 1.18, 0]} color="#233236" />
      <mesh position={[0, 1.18, -0.03]}>
        <planeGeometry args={[0.48, 0.29]} />
        <meshBasicMaterial color="#0f6b70" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.14, 10]} />
        <Mat c="#8fa3a6" />
      </mesh>
    </group>
    <group position={[-1.3, 0, 1.3]}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.17, 0.13, 0.44, 24]} />
        <Mat c="#ffd84a" e={0.1} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 1.3) * 0.08, 0.6 + (i % 2) * 0.12, Math.cos(i * 1.3) * 0.08]} scale={[0.6, 1.4, 0.6]}>
          <sphereGeometry args={[0.13, 16, 12]} />
          <Mat c="#2f9e78" e={0.1} />
        </mesh>
      ))}
    </group>
  </group>
);

export type ClinicProps = { cam: Cam; nico: NicoPatientProps | null; showNico?: boolean };

export const Clinic3D: React.FC<ClinicProps> = ({ cam, nico }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <fog attach="fog" args={[TEAL_BG, 7, 20]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <Lights lamp={[0.4, 2.8, -1.4]} />
      <CastLights face={EYE_STAND} />
      <Room wallZ={-4.6} />
      <EyeChart />
      <ClinicProps />
      {nico ? (
        <group rotation={[0, Math.PI, 0]}>
          <NicoPatient {...nico} />
        </group>
      ) : null}
    </ThreeCanvas>
  );
};

// =====================================================================================
// OPERATING ROOM: Nico lying face-up, awake; drape, microscope, gloved hand with the drops.
// =====================================================================================
const TABLE_TOP = 0.86;
/** Model → world for the lying Nico: (x, y, z) → (x, z + LIE[1], LIE[2] - y). */
export const LIE: V3 = [0, TABLE_TOP + 0.115, 0.95];
export const lieToWorld = (p: V3): V3 => [p[0] + LIE[0], p[2] + LIE[1], LIE[2] - p[1]];
export const EYE_LIE: V3 = lieToWorld(EYE_R);
export const FACE_LIE: V3 = lieToWorld([0, 1.6, 0.12]);

const Table: React.FC = () => (
  <group>
    <RBox size={[0.66, 2.1, 0.12]} r={0.06} position={[0, TABLE_TOP - 0.06, 0.05]} rotation={[-Math.PI / 2, 0, 0]} color="#d7e2e4" />
    {/* head rest */}
    <RBox size={[0.36, 0.34, 0.08]} r={0.05} position={[0, TABLE_TOP - 0.02, -0.82]} rotation={[-Math.PI / 2, 0, 0]} color="#c3d4d7" />
    <mesh position={[0, 0.42, 0.1]}>
      <cylinderGeometry args={[0.11, 0.13, 0.76, 24]} />
      <Mat c="#8fa3a6" m={0.3} r={0.4} />
    </mesh>
    <RBox size={[0.7, 0.9, 0.06]} r={0.08} position={[0, 0.03, 0.1]} rotation={[-Math.PI / 2, 0, 0]} color="#8fa3a6" />
  </group>
);

/** Surgical drape over the body, chest to feet (the face stays free): a soft, flat sheet. */
const Drape: React.FC = () => (
  <group>
    <RBox size={[0.7, 1.42, 0.26]} r={0.12} position={[0, TABLE_TOP + 0.1, 0.3]} rotation={[-Math.PI / 2, 0, 0]} color="#4f8fb5" e={0.18} />
    {/* folded top edge at the chest */}
    <RBox size={[0.72, 0.09, 0.28]} r={0.04} position={[0, TABLE_TOP + 0.11, -0.39]} rotation={[-Math.PI / 2, 0, 0]} color="#6aa6c8" e={0.2} />
  </group>
);

/** Small instrument trolley at his right side, with a green towel and a few slim instruments. */
const InstrumentTray: React.FC = () => (
  <group position={[-0.78, 0, 0.05]}>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.9, 12]} />
      <Mat c="#b9c3c9" m={0.4} r={0.35} />
    </mesh>
    <RBox size={[0.42, 0.6, 0.04]} r={0.03} position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]} color="#c9d4d6" />
    <RBox size={[0.38, 0.54, 0.012]} r={0.02} position={[0, 0.945, 0]} rotation={[-Math.PI / 2, 0, 0]} color="#3f9b7f" e={0.15} />
    {[-0.12, -0.05, 0.02, 0.09].map((x, i) => (
      <mesh key={x} position={[x, 0.958, -0.02 + (i % 2) * 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.26 - i * 0.03, 10]} />
        <Mat c="#dfe6ea" m={0.6} r={0.25} />
      </mesh>
    ))}
    <mesh position={[0.15, 0.965, 0.18]}>
      <cylinderGeometry args={[0.02, 0.02, 0.05, 16]} />
      <Mat c="#f4f6f6" />
    </mesh>
  </group>
);

/**
 * Ophthalmic operating microscope on a floor stand (at his left side). `over` 0..1 swings the optics head
 * from parked (beside the table) to right above his eye; `light` 0..1 is its bright ring + light cone.
 */
const Microscope: React.FC<{ over: number; light: number }> = ({ over, light }) => {
  const parked: V3 = [0.55, 1.62, EYE_LIE[2] - 0.1];
  const above: V3 = [EYE_LIE[0], 1.56, EYE_LIE[2]];
  const head: V3 = [parked[0] + (above[0] - parked[0]) * over, parked[1] + (above[1] - parked[1]) * over, parked[2] + (above[2] - parked[2]) * over];
  const col: V3 = [0.9, 0, EYE_LIE[2] - 0.4];
  const armY = 2.0;
  const arm = new THREE.Vector3(head[0] - col[0], 0, head[2] - col[2]);
  const armLen = arm.length();
  const armAng = Math.atan2(arm.x, arm.z);
  return (
    <group>
      {/* base + column */}
      <RBox size={[0.7, 0.7, 0.1]} r={0.1} position={[col[0], 0.05, col[2]]} rotation={[-Math.PI / 2, 0, 0]} color="#d9e1e3" />
      <mesh position={[col[0], armY / 2, col[2]]}>
        <cylinderGeometry args={[0.055, 0.065, armY, 20]} />
        <Mat c="#e6ecee" r={0.35} />
      </mesh>
      {/* horizontal arm to the optics */}
      <group position={[(col[0] + head[0]) / 2, armY, (col[2] + head[2]) / 2]} rotation={[0, armAng, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, armLen, 16]} />
          <Mat c="#e6ecee" r={0.35} />
        </mesh>
      </group>
      <mesh position={[head[0], (armY + head[1]) / 2 + 0.06, head[2]]}>
        <cylinderGeometry args={[0.03, 0.03, armY - head[1] - 0.05, 12]} />
        <Mat c="#e6ecee" r={0.35} />
      </mesh>
      {/* optics head */}
      <group position={head}>
        <RBox size={[0.2, 0.16, 0.26]} r={0.05} position={[0, 0.06, 0]} color="#f1f5f6" />
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.075, 0.08, 0.07, 32]} />
          <Mat c="#2c3a3e" r={0.4} />
        </mesh>
        {/* eyepieces (towards the top of his head, where the surgeon sits) */}
        {[-0.04, 0.04].map((x) => (
          <mesh key={x} position={[x, 0.15, -0.12]} rotation={[-0.9, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.14, 14]} />
            <Mat c="#2c3a3e" r={0.4} />
          </mesh>
        ))}
        {/* light ring */}
        <mesh position={[0, -0.077, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.035, 0.068, 40]} />
          <meshBasicMaterial color={light > 0.05 ? "#fffbe6" : "#9aa7aa"} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {light > 0.01 ? (
          <>
            <mesh position={[0, -0.08 - (head[1] - EYE_LIE[1]) / 2, 0]} renderOrder={50}>
              <cylinderGeometry args={[0.065, 0.13, head[1] - EYE_LIE[1] - 0.08, 32, 1, true]} />
              <meshBasicMaterial color="#fff6d6" transparent opacity={0.13 * light} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
            <pointLight position={[0, -0.12, 0]} intensity={0.55 * light} distance={1.0} color="#fff4dc" />
          </>
        ) : null}
      </group>
    </group>
  );
};

/** Gloved hand (Cast3D "maos", right hand only) holding a small eye-drop bottle; group origin = the bottle tip. */
const MAOS_R = ["palmR", "forearmR", "cuffR", "wristR", "f0aR", "f0bR", "f1aR", "f1bR", "f2aR", "f2bR", "f3aR", "f3bR", "k0R", "k1R", "k2R", "k3R", "thumb_aR", "thumb_bR"];
const HAND_POSE: Pose = {
  "f0a.R": [55, 0, 0],
  "f1a.R": [55, 0, 0],
  "f2a.R": [58, 0, 0],
  "f3a.R": [62, 0, 0],
  "f0b.R": [50, 0, 0],
  "f1b.R": [50, 0, 0],
  "f2b.R": [50, 0, 0],
  "f3b.R": [50, 0, 0],
};
export const DropperHand: React.FC = () => (
  <group>
    {/* bottle: tip at the origin, body along +y */}
    <mesh position={[0, 0.012, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.009, 0.026, 16]} />
      <Mat c="#f4f6f6" r={0.3} />
    </mesh>
    <mesh position={[0, 0.072, 0]}>
      <cylinderGeometry args={[0.019, 0.02, 0.1, 24]} />
      <Mat c="#f4f6f6" r={0.3} e={0.18} />
    </mesh>
    <mesh position={[0, 0.072, 0.0195]}>
      <planeGeometry args={[0.026, 0.05]} />
      <meshBasicMaterial color="#5fb7d9" toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.13, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.02, 24]} />
      <Mat c="#5fb7d9" r={0.4} />
    </mesh>
    {/* the glove: R palm centre in the GLB is at (0.16, 0.30, 0), palm facing +z, fingers +y. Turned 90° so the
        fingers wrap across the bottle and the forearm leaves towards +x. */}
    <group position={[0, 0.078, -0.041]} rotation={[0, 0, Math.PI / 2]}>
      <group position={[-0.16, -0.3, 0]}>
        <Cast3D id="maos" rotY={0} scale={1} only={MAOS_R} pose={HAND_POSE} lift={0.5} />
      </group>
    </group>
  </group>
);

export type ORProps = {
  cam: Cam;
  nico: NicoPatientProps;
  /** Microscope head over the eye (0 = parked aside). */
  scopeOver?: number;
  scopeLight?: number;
  /** Dropper hand: 0 = away, 1 = tip right above his eye. */
  dropper?: number;
  /** Drop falling (0..1) and ripple (0..1) on the eye. */
  drop?: number;
  ripple?: number;
};

export const OR3D: React.FC<ORProps> = ({ cam, nico, scopeOver = 0, scopeLight = 0, dropper = 0, drop = -1, ripple = -1 }) => {
  const { width, height } = useVideoConfig();
  const tip: V3 = [EYE_LIE[0] + 0.05 * (1 - dropper), EYE_LIE[1] + 0.1 + 0.45 * (1 - dropper), EYE_LIE[2] - 0.02 - 0.35 * (1 - dropper)];
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <color attach="background" args={[TEAL_BG]} />
      <fog attach="fog" args={[TEAL_BG, 7, 20]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <Lights lamp={[0.3, 2.5, -0.4]} />
      <directionalLight position={[-1.2, 2.6, 1.6]} intensity={0.5} color="#fff6ea" />
      <directionalLight position={[1.5, 1.6, -1.8]} intensity={0.3} color="#bdfbe8" />
      <Room wallZ={-3.2} />
      <Table />
      <group position={LIE} rotation={[-Math.PI / 2, 0, 0]}>
        <NicoPatient skirt={false} hideExtra={["shoe", "sole"]} {...nico} />
      </group>
      <Drape />
      <InstrumentTray />
      <Microscope over={scopeOver} light={scopeLight} />
      {dropper > 0.001 ? (
        <group position={tip} rotation={new THREE.Euler(-0.35, 0, 0.45, "YXZ")}>
          <DropperHand />
        </group>
      ) : null}
      {drop >= 0 && drop < 1 ? (
        <mesh position={[EYE_LIE[0], EYE_LIE[1] + 0.1 * (1 - tween(drop, 0, 1, 0, 1, Easing.in(Easing.quad))) + 0.012, EYE_LIE[2] - 0.02 * (1 - drop)]} scale={[1, 1.25, 1]}>
          <sphereGeometry args={[0.011, 16, 12]} />
          <meshStandardMaterial color="#bfe9ff" transparent opacity={0.9} emissive="#bfe9ff" emissiveIntensity={0.4} />
        </mesh>
      ) : null}
      {ripple > 0 && ripple < 1 ? (
        <mesh position={[EYE_LIE[0], EYE_LIE[1] + 0.014, EYE_LIE[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={60}>
          <ringGeometry args={[0.008 + ripple * 0.04, 0.013 + ripple * 0.043, 32]} />
          <meshBasicMaterial color="#e8f9ff" transparent opacity={1 - ripple} toneMapped={false} depthTest={false} />
        </mesh>
      ) : null}
    </ThreeCanvas>
  );
};
