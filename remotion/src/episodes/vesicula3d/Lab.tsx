// Bancada de pose (só desenvolvimento): `npx remotion still src/index.ts Vesicula3D-Lab out.png --props=lab.json`.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
const V = THREE.Vector3;
type V = THREE.Vector3;
import { Floor, Lights, TEAL_BG } from "../../cataract/BlockKit";
import { CameraRig } from "../../common/three-helpers";
import { Cast3D, type CastId, type Pose } from "../../brand/Cast3D";
import type { ExpressionName } from "../../brand/expressions";

type V3 = [number, number, number];
export type LabItem = {
  id: CastId;
  pose?: Pose;
  expression?: ExpressionName;
  position?: V3;
  rotY?: number;
  scale?: number;
  bodyOpacity?: number;
  tint?: Record<string, string>;
  hide?: string[];
  show?: string[];
  probe?: string[];
};
type LabCam = { position: V3; target: V3; fov: number };
export type LabProps = { items?: LabItem[]; cam?: LabCam; cells?: { items: LabItem[]; cam: LabCam; label?: string }[]; cols?: number };

/** Logs the world-space centre (skinned vertices averaged) of each named mesh, for measuring. */
export const probeMeshes = (names: string[], tag = "PROBE") => (root: THREE.Object3D) => {
  root.updateMatrixWorld(true);
  for (const n of names) {
    let o: THREE.Object3D | undefined;
    root.traverse((x) => {
      if (!o && x.name === n && (x as THREE.Mesh).isMesh) o = x;
    });
    if (!o) {
      const names: string[] = [];
      root.traverse((x) => {
        if (x.name.toLowerCase().includes(n.slice(0, 4).toLowerCase())) names.push(`${x.type}:${x.name}`);
      });
      console.log(`${tag} ${n} missing; similar: ${names.join(" ")}`);
      continue;
    }
    const m = o as THREE.SkinnedMesh;
    const pos = m.geometry.attributes.position;
    const v = new V();
    const acc = new V();
    const mn = new V(Infinity, Infinity, Infinity);
    const mx = new V(-Infinity, -Infinity, -Infinity);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (m.isSkinnedMesh) m.applyBoneTransform(i, v);
      v.applyMatrix4(m.matrixWorld);
      acc.add(v);
      mn.min(v);
      mx.max(v);
    }
    acc.multiplyScalar(1 / pos.count);
    const f = (x: V) => x.toArray().map((k) => k.toFixed(3)).join(",");
    console.log(`${tag} ${n} c=${f(acc)} min=${f(mn)} max=${f(mx)}`);
  }
};

const Scene: React.FC<{ items: LabItem[]; cam: LabCam; w: number; h: number }> = ({ items, cam, w, h }) => (
  <ThreeCanvas width={w} height={h} shadows>
    <color attach="background" args={[TEAL_BG]} />
    <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
    <Lights lamp={[0.4, 3.6, -3.4]} />
    <Floor />
    {items.map((it, i) => (
      <Cast3D key={i} {...it} onPosed={it.probe ? probeMeshes(it.probe) : undefined} />
    ))}
  </ThreeCanvas>
);

export const Lab: React.FC<LabProps> = ({ items, cam, cells, cols = 3 }) => {
  const { width, height } = useVideoConfig();
  if (!cells) return <AbsoluteFill style={{ background: TEAL_BG }}><Scene items={items ?? []} cam={cam!} w={width} h={height} /></AbsoluteFill>;
  const rows = Math.ceil(cells.length / cols);
  const w = Math.floor(width / cols);
  const h = Math.floor(height / rows);
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      {cells.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: (i % cols) * w, top: Math.floor(i / cols) * h, width: w, height: h, outline: "2px solid #5fe3b5" }}>
          <Scene items={c.items} cam={c.cam} w={w} h={h} />
          <div style={{ position: "absolute", left: 8, top: 6, color: "white", font: "700 22px sans-serif" }}>{c.label ?? i}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
