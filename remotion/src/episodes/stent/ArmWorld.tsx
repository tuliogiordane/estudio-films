// Ep. 03, scene catheter-wrist (beats wrist and travel): Nico's right arm and chest in
// blocks, see-through where it hides the route (atlas style). The forearm is bent across
// the belly, palm up, thumb towards the camera, so the wrist close-up reads left→right
// with the hand on the right; the upper arm hangs at the side and the route climbs it
// to the shoulder and across the chest to the block heart.
// Body faces +z (towards the camera). Patient's right = world -x (viewer's left).
// Scale: the cataract Patient ×6 (same head, via PatientHead).
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../common/anim";
import { CameraRig } from "../../common/three-helpers";
import type { Cam } from "../../cataract/ClinicWorld";
import { GLOVE, GOWN, MINT, PatientHead, SKIN } from "../../cataract/BlockKit";

export const ARM = {
  bg: "#0b4a50",
  vessel: "#cfe9e6",
  catheter: "#e8f0ef",
  needle: "#d9dfe0",
  heart: "#d86a6a",
  heart2: "#c95f61",
};

const S = 6; // Patient → this world
// Torso (Patient torso ×6), pushed back so the bent forearm passes in front of it.
const TORSO = { pos: [0, 6.48, -0.6] as V3, size: [3.72, 5.52, 2.04] as V3 };
const SHOULDER: V3 = [-2.4, 9.18, -0.3];
/** Forearm: horizontal along +x, from the elbow to the wrist. */
export const FORE = { y: 6.75, z: 1.05, x0: -2.55, x1: 0.0, h: 0.84, d: 0.96 };

// ---------- The route (radial → brachial → subclavian → aorta → coronary) ----------
const ROUTE: V3[] = [
  [-0.2, FORE.y + 0.22, FORE.z + 0.3], // radial, at the wrist (entry point)
  [-1.2, FORE.y + 0.2, FORE.z + 0.3],
  [-2.15, FORE.y + 0.16, FORE.z + 0.12], // elbow
  [-2.25, 7.75, 0.45], // brachial, inner side of the upper arm
  [-2.1, 8.5, 0.1], // armpit
  [-1.4, 8.82, 0.0], // subclavian, under the collarbone
  [-0.5, 8.92, 0.05],
  [0.1, 8.72, 0.1], // aortic arch
  [0.3, 8.35, 0.15], // down the aorta to the root
  [0.62, 8.02, 0.25], // left coronary, on the heart's surface
  [0.88, 7.6, 0.27],
];
export const ENTRY: V3 = ROUTE[0];
export const routeCurve = new THREE.CatmullRomCurve3(
  ROUTE.map((p) => new THREE.Vector3(...p)),
  false,
  "catmullrom",
  0.4,
);
/** Point of the catheter tip for a reveal progress 0..1 (arc length). */
export const tipAt = (p: number): V3 => {
  const v = routeCurve.getPointAt(Math.min(1, Math.max(0, p)));
  return [v.x, v.y, v.z];
};

const TUBE_SEGS = 400;
const RADIAL = 10;

// ---------- Small helpers ----------
type BoxProps = { size: V3; position: V3; color: string; rotation?: V3; opacity?: number; emissive?: number; order?: number };
const Box: React.FC<BoxProps> = ({ size, position, color, rotation, opacity = 1, emissive = 0, order = 3 }) => {
  if (opacity <= 0.005) return null;
  const see = opacity < 0.999;
  return (
    <mesh position={position} rotation={rotation} renderOrder={see ? order : 0}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={0.8}
        flatShading
        transparent={see}
        opacity={opacity}
        depthWrite={!see}
        emissive={color}
        emissiveIntensity={emissive}
      />
    </mesh>
  );
};

// ---------- Nico (translucent where needed) ----------
/** `xray` 0..1: 0 = gown and skin solid, 1 = see-through (vessels and heart visible). */
const Nico: React.FC<{ xray: number; frame: number; head: boolean }> = ({ xray, frame, head }) => {
  const gownO = 1 - 0.68 * xray;
  const skinO = 0.85 - 0.4 * xray; // the forearm is always a bit see-through (radial artery)
  const armSkinO = 1 - 0.6 * xray;
  // upper arm tilted forward so the elbow comes in front of the belly
  const tilt = -0.42;
  const upperLen = 2.04;
  return (
    <group>
      {/* torso (gown) + hem band + neck */}
      <Box size={TORSO.size} position={TORSO.pos} color={GOWN} opacity={gownO} order={4} />
      <Box size={[3.96, 0.36, 2.16]} position={[0, 3.84, -0.6]} color="#93bcd3" opacity={gownO} order={4} />
      {head ? (
        <>
          <Box size={[1.08, 0.6, 1.08]} position={[0, 9.48, -0.6]} color={SKIN} />
          <group position={[0, 0, -0.6]} rotation={[0, Math.PI, 0]} scale={[S, S, S]}>
            <PatientHead frame={frame} cloudy={false} mouth="smile" />
          </group>
        </>
      ) : null}
      {/* patient's left arm, hanging (world +x) */}
      <Box size={[0.96, 2.04, 1.08]} position={[2.4, 8.16, -0.6]} color={GOWN} opacity={gownO} order={4} />
      <Box size={[0.84, 2.16, 0.96]} position={[2.4, 6.12, -0.6]} color={SKIN} opacity={armSkinO} order={4} />
      {/* patient's right arm: sleeve to the elbow, tilted forward */}
      <group position={SHOULDER} rotation={[tilt, 0, 0]}>
        <Box size={[0.96, upperLen, 1.08]} position={[0, -upperLen / 2, 0]} color={GOWN} opacity={gownO} order={4} />
        <Box size={[1.0, 0.16, 1.12]} position={[0, -upperLen + 0.08, 0]} color="#93bcd3" opacity={gownO} order={4} />
      </group>
      {/* elbow + forearm (skin, see-through), palm up, thumb towards the camera */}
      <Box size={[0.9, 0.9, 1.0]} position={[FORE.x0 + 0.1, FORE.y + 0.02, FORE.z - 0.25]} color={SKIN} opacity={skinO} order={3} />
      <Box size={[FORE.x1 - FORE.x0, FORE.h, FORE.d]} position={[(FORE.x0 + FORE.x1) / 2, FORE.y, FORE.z]} color={SKIN} opacity={skinO} order={3} />
      {/* wrist crease */}
      <Box size={[0.05, FORE.h * 0.92, FORE.d * 1.02]} position={[FORE.x1 - 0.02, FORE.y, FORE.z]} color="#d79e74" opacity={skinO} order={3} />
      <Hand o={Math.min(1, skinO + 0.25)} />
    </group>
  );
};

/**
 * Nico's right hand, palm up, in finger blocks (Direção 3, correções pós-teste: the old
 * slab of four touching bars read as a mitten). Palm plate + four separate fingers with a
 * clear gap between them, each in two phalanges with the tip curled up (relaxed hand),
 * different lengths, and a two-block thumb pointing out towards the camera (+z).
 */
const FINGERS: { z: number; len: number; fan: number }[] = [
  { z: 0.35, len: 0.5, fan: -0.16 }, // index (thumb side)
  { z: 0.117, len: 0.58, fan: -0.05 }, // middle
  { z: -0.117, len: 0.54, fan: 0.05 }, // ring
  { z: -0.35, len: 0.42, fan: 0.16 }, // little
];
const Hand: React.FC<{ o: number }> = ({ o }) => {
  const PALM_X1 = 0.92; // knuckle line
  const y = FORE.y - 0.12;
  return (
    <group>
      {/* palm, slightly thinner towards the fingers */}
      <Box size={[0.9, 0.42, 0.92]} position={[0.47, FORE.y - 0.08, FORE.z]} color={SKIN} opacity={o} order={3} />
      {FINGERS.map(({ z, len, fan }) => {
        const a = len * 0.58;
        const b = len - a + 0.04;
        return (
          <group key={z} position={[PALM_X1, y, FORE.z + z]} rotation={[0, fan, 0]}>
            {/* knuckle block */}
            <Box size={[0.1, 0.24, 0.17]} position={[0.03, 0, 0]} color="#dba57b" opacity={o} order={3} />
            {/* proximal phalanx, straight */}
            <Box size={[a, 0.2, 0.15]} position={[a / 2 + 0.06, 0, 0]} color={SKIN} opacity={o} order={3} />
            {/* distal phalanx, curled up towards the palm side */}
            <group position={[a + 0.06, 0, 0]} rotation={[0, 0, 0.35]}>
              <Box size={[b, 0.18, 0.14]} position={[b / 2 - 0.02, 0, 0]} color={SKIN} opacity={o} order={3} />
            </group>
          </group>
        );
      })}
      {/* thumb: base out of the palm edge, then a tip pointing forward-out */}
      <group position={[0.3, FORE.y - 0.12, FORE.z + 0.5]} rotation={[0, -0.45, 0]}>
        <Box size={[0.32, 0.17, 0.16]} position={[0.16, 0, 0]} color="#dba57b" opacity={o} order={3} />
        <group position={[0.32, 0, 0]} rotation={[0, 0.5, 0.3]}>
          <Box size={[0.24, 0.15, 0.14]} position={[0.11, 0, 0]} color={SKIN} opacity={o} order={3} />
        </group>
      </group>
    </group>
  );
};

// ---------- Vessels, heart, catheter ----------
const useTube = (radius: number) =>
  useMemo(() => new THREE.TubeGeometry(routeCurve, TUBE_SEGS, radius, RADIAL, false), [radius]);

/** Light vessel of the whole route (seen through the skin and gown), plus the radial's short run into the palm. */
const Vessel: React.FC<{ o: number }> = ({ o }) => {
  const geo = useTube(0.07);
  const palm = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(...ENTRY), new THREE.Vector3(0.25, FORE.y + 0.12, FORE.z + 0.42), new THREE.Vector3(0.6, FORE.y + 0.02, FORE.z + 0.5)]),
        30,
        0.06,
        RADIAL,
        false,
      ),
    [],
  );
  const mat = <meshStandardMaterial color={ARM.vessel} emissive={MINT} emissiveIntensity={0.45} transparent opacity={o} depthWrite={false} roughness={0.6} />;
  return (
    <group>
      <mesh geometry={geo} renderOrder={5}>
        {mat}
      </mesh>
      <mesh geometry={palm} renderOrder={5}>
        {mat}
      </mesh>
    </group>
  );
};

/** CateterViagem: the same curve, revealed up to `p`, with a mint tip. */
const Catheter: React.FC<{ p: number }> = ({ p }) => {
  const geo = useTube(0.045);
  const count = Math.floor(Math.min(1, Math.max(0, p)) * TUBE_SEGS) * RADIAL * 6;
  if (p <= 0.001) return null;
  geo.setDrawRange(0, count);
  const tip = tipAt(p);
  return (
    <group>
      <mesh geometry={geo} renderOrder={6}>
        <meshStandardMaterial color={ARM.catheter} roughness={0.45} emissive="#ffffff" emissiveIntensity={0.3} transparent opacity={1} />
      </mesh>
      <mesh position={tip} renderOrder={7}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshBasicMaterial color={MINT} toneMapped={false} transparent opacity={1} />
      </mesh>
      <mesh position={tip} renderOrder={8}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshBasicMaterial color={MINT} transparent opacity={0.28} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** CoracaoBloco: the heart icon shape, extruded and low-poly, apex down to the patient's left. */
const Heart: React.FC<{ glow: number }> = ({ glow }) => {
  const geo = useMemo(() => {
    const h = new THREE.Shape();
    h.moveTo(5, 5);
    h.bezierCurveTo(5, 5, 4, 0, 0, 0);
    h.bezierCurveTo(-6, 0, -6, 7, -6, 7);
    h.bezierCurveTo(-6, 11, -3, 15.4, 5, 19);
    h.bezierCurveTo(12, 15.4, 16, 11, 16, 7);
    h.bezierCurveTo(16, 7, 16, 0, 10, 0);
    h.bezierCurveTo(7, 0, 5, 5, 5, 5);
    const g = new THREE.ExtrudeGeometry(h, { depth: 9, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.4, bevelSegments: 2, curveSegments: 5 });
    g.translate(-5, -9.5, -4.5);
    g.scale(0.078, -0.078, 0.078);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} position={[0.55, 7.7, -0.45]} rotation={[0, 0, 0.38]}>
        <meshStandardMaterial color={ARM.heart} roughness={0.85} flatShading emissive={ARM.heart} emissiveIntensity={0.18 + 0.25 * glow} />
      </mesh>
      {/* arrival light where the catheter reaches the coronary */}
      {glow > 0.01 ? (
        <group position={ROUTE[ROUTE.length - 1]}>
          <mesh renderOrder={9}>
            <torusGeometry args={[0.16 + 0.42 * glow, 0.035, 8, 40]} />
            <meshBasicMaterial color={MINT} transparent opacity={1 - glow * 0.7} toneMapped={false} depthWrite={false} depthTest={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// ---------- As Mãos (gloves) + needle ----------
/** Glove of BlockKit, scaled to this world; fingers point along local -y. */
const BigGlove: React.FC<{ position: V3; rotation: V3; scale?: number }> = ({ position, rotation, scale = 2.3 }) => (
  <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.25, 0]}>
      <boxGeometry args={[0.4, 0.3, 0.28]} />
      <meshStandardMaterial color="#7d8ad6" roughness={0.8} flatShading />
    </mesh>
    <Box size={[0.42, 0.3, 0.3]} position={[0, 0, 0]} color={GLOVE} />
    {/* fingers with a visible gap between them (Direção 3: the touching bars read as a mitten) */}
    {[-0.15, -0.05, 0.05].map((x, i) => (
      <Box key={x} size={[0.075, i === 1 ? 0.23 : 0.2, 0.09]} position={[x, i === 1 ? -0.215 : -0.2, 0.08]} color={GLOVE} />
    ))}
    <Box size={[0.08, 0.2, 0.09]} position={[0.2, -0.12, -0.04]} rotation={[0, 0, 0.5]} color={GLOVE} />
  </group>
);

export type NeedleState = { tip: V3; dir: V3; o: number };
const Needle: React.FC<{ n: NeedleState }> = ({ n }) => {
  if (n.o <= 0.01) return null;
  const L = 1.5;
  const d = new THREE.Vector3(...n.dir).normalize();
  const tip = new THREE.Vector3(...n.tip);
  const mid = tip.clone().addScaledVector(d, -L / 2);
  const hub = tip.clone().addScaledVector(d, -L - 0.18);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return (
    <group>
      <mesh position={mid} quaternion={q}>
        <cylinderGeometry args={[0.026, 0.026, L, 8]} />
        <meshStandardMaterial color={ARM.needle} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={tip.clone().addScaledVector(d, -0.08)} quaternion={q}>
        <cylinderGeometry args={[0.0, 0.03, 0.16, 8]} />
        <meshBasicMaterial color={MINT} toneMapped={false} />
      </mesh>
      {/* hub, the part the glove holds */}
      <mesh position={hub} quaternion={q}>
        <boxGeometry args={[0.16, 0.42, 0.16]} />
        <meshStandardMaterial color={MINT} roughness={0.6} emissive={MINT} emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
};

/** Mint light marking the entry point (no hole, no blood). */
const EntryLight: React.FC<{ p: number; frame: number }> = ({ p, frame }) => {
  if (p <= 0.01) return null;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);
  return (
    <group position={[ENTRY[0], ENTRY[1] + 0.21, ENTRY[2] + 0.05]}>
      <mesh scale={[p, p, p]} renderOrder={8}>
        <sphereGeometry args={[0.09, 14, 10]} />
        <meshBasicMaterial color={MINT} toneMapped={false} depthTest={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={8}>
        <torusGeometry args={[0.18 + 0.1 * pulse, 0.022, 8, 32]} />
        <meshBasicMaterial color={MINT} transparent opacity={p * (0.4 + 0.6 * (1 - pulse))} toneMapped={false} depthTest={false} />
      </mesh>
    </group>
  );
};

// ---------- Scene ----------
export type ArmProps = {
  cam: Cam;
  frame: number;
  xray: number;
  catheter: number;
  needle: NeedleState;
  entry: number;
  gloves: { a: V3; b: V3; o: number };
  heartGlow: number;
  /** Nico's head (off-frame in the wrist close-ups, where only its underside would show). */
  head: boolean;
  /** 0..1: sterile drape + arm board of the access (wrist beat); fades out as the x-ray comes in. */
  drape: number;
  /** 0..1: surgical-lamp key on the wrist with the fill lowered (depth in the wrist beat). */
  lamp: number;
};

// ---------- Access set: sterile drape and arm board (wrist beat) ----------
// Direção 3, correções pós-teste: in the close the light-blue gown filled the whole
// background and the shot read flat. A teal drape over the torso (darker than the skin,
// same family as the brand background) and an arm board under the forearm give the skin
// a contrasting ground and two planes at different depths; the lamp pool falls off on them.
const DRAPE = "#0f5f66";
const DRAPE_DARK = "#0c5359";
const BOARD = "#167078";
const AccessSet: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0.005) return null;
  return (
    <group>
      {/* drape over the torso, just in front of the gown (below the neck) */}
      <Box size={[6.4, 5.9, 0.06]} position={[0, 6.15, 0.47]} color={DRAPE} opacity={o} order={2} />
      {/* folds: two slightly darker vertical bands */}
      <Box size={[0.5, 5.9, 0.02]} position={[-1.1, 6.15, 0.51]} color={DRAPE_DARK} opacity={o} order={2} />
      <Box size={[0.4, 5.9, 0.02]} position={[1.6, 6.15, 0.51]} color={DRAPE_DARK} opacity={o} order={2} />
      {/* arm board under the forearm and hand (no accent line: its front edge falls on the captions) */}
      <Box size={[5.2, 0.16, 1.5]} position={[-0.3, FORE.y - FORE.h / 2 - 0.1, FORE.z + 0.15]} color={BOARD} opacity={o} order={2} />
    </group>
  );
};

/** Surgical-lamp key aimed at the entry point. */
const Lamp: React.FC<{ k: number }> = ({ k }) => {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(ENTRY[0] + 0.2, ENTRY[1], ENTRY[2]);
    return o;
  }, []);
  if (k <= 0.005) return null;
  return (
    <>
      <primitive object={target} />
      <spotLight position={[1.8, 13.5, 7.5]} target={target} angle={0.33} penumbra={0.85} decay={0} intensity={2.4 * k} color="#fffdf2" />
    </>
  );
};

export const ArmWorld: React.FC<ArmProps> = ({ cam, frame, xray, catheter, needle, entry, gloves, heartGlow, head, drape, lamp }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height}>
      <color attach="background" args={[ARM.bg]} />
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
      <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0 - 0.5 * lamp]} />
      <ambientLight intensity={0.45 - 0.25 * lamp} />
      <directionalLight position={[3, 8, 9]} intensity={1.4 - 0.7 * lamp} color="#fffaf0" />
      <directionalLight position={[-5, 2, 4]} intensity={0.35 + 0.2 * lamp} color="#bdfbe8" />
      <Lamp k={lamp} />
      <AccessSet o={drape} />

      <Heart glow={heartGlow} />
      <Vessel o={0.6 + 0.25 * xray} />
      <Catheter p={catheter} />
      <Nico xray={xray} frame={frame} head={head} />
      <EntryLight p={entry} frame={frame} />
      <Needle n={needle} />
      {gloves.o > 0.01 ? (
        <>
          <BigGlove position={gloves.a} rotation={[0.25, 0, -0.15]} />
          <BigGlove position={gloves.b} rotation={[0.2, 0, -1.05]} />
        </>
      ) : null}
    </ThreeCanvas>
  );
};
