// Medição (só desenvolvimento): onde a lente da Lupa cai na tela no quadro WIPE[0] da cena "lupa" do ep. 04 v2.
// Reproduz a mesma câmera (LUPA_CAM), posição, giro, escala, pose e IK de story3d.ts. Imprime "LENS <id> x= y= size="
// e desenha uma cruz no ponto medido (amarelo) e no GLASS_SCREEN atual (menta) para comparar.
// npx remotion still src/index.ts Lupa-Lente-Medida out.png --props='{"id":"lupa_v3"}' --log=verbose
import { ThreeCanvas } from "@remotion/three";
import React, { useCallback, useState } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { TEAL_BG } from "../../cataract/BlockKit";
import { CameraRig } from "../../common/three-helpers";
import { Cast3D, type CastId, type Pose } from "../../brand/Cast3D";
import type { V3 } from "../../common/anim";
import { LUPA_CAM, LUPA_END, LENS_UP, LUPA_POLE, GLASS_SCREEN } from "./lupaStage";

const LENS_NAMES = ["lupa_glass", "mag_glass"];

export const LensProbe: React.FC<{ id?: CastId; handRot?: [number, number, number]; fk?: Pose; noIk?: boolean; target?: V3 }> = ({
  id = "lupa_v3",
  handRot = [90, 0, 0],
  fk,
  noIk = false,
  target = LENS_UP,
}) => {
  const { width, height } = useVideoConfig();
  const [hit, setHit] = useState<{ x: number; y: number; size: number } | null>(null);
  const onPosed = useCallback(
    (root: THREE.Object3D) => {
      root.updateMatrixWorld(true);
      const cam = new THREE.PerspectiveCamera(LUPA_CAM.fov, width / height, 0.02, 80);
      cam.position.set(...LUPA_CAM.position);
      cam.lookAt(...LUPA_CAM.target);
      cam.updateMatrixWorld();
      cam.updateProjectionMatrix();
      const pts: THREE.Vector2[] = [];
      root.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isMesh || !LENS_NAMES.some((n) => m.name.startsWith(n))) return;
        const pos = m.geometry.attributes.position;
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i);
          if (m.isSkinnedMesh) m.applyBoneTransform(i, v);
          v.applyMatrix4(m.matrixWorld).project(cam);
          pts.push(new THREE.Vector2(((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height));
        }
      });
      if (!pts.length) {
        console.log(`LENS ${id} missing`);
        return;
      }
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const r = {
        x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2),
        y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2),
        size: Math.round(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))),
      };
      console.log(`LENS ${id} x=${r.x} y=${r.y} size=${r.size} w=${Math.round(Math.max(...xs) - Math.min(...xs))} h=${Math.round(Math.max(...ys) - Math.min(...ys))}`);
      if (!hit || hit.x !== r.x || hit.y !== r.y) setHit(r);
    },
    [id, width, height, hit],
  );
  const cross = (x: number, y: number, c: string, s: number) => (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, border: `4px solid ${c}`, borderRadius: "50%" }} />
  );
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={LUPA_CAM.position} target={LUPA_CAM.target} fov={LUPA_CAM.fov} />
        <hemisphereLight args={["#f2fffb", "#0b3a3e", 1.0]} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[-2.5, 6, -7]} intensity={1.5} color="#fffaf0" />
        <Cast3D
          id={id}
          position={LUPA_END}
          rotY={1.2}
          scale={1.12}
          pose={fk ?? { "hand.R": handRot }}
          ik={noIk ? undefined : { "hand.R": { target, pole: LUPA_POLE } }}
          expression="happy"
          onPosed={onPosed}
        />
      </ThreeCanvas>
      {cross(GLASS_SCREEN.x, GLASS_SCREEN.y, "#5fe3b5", GLASS_SCREEN.size)}
      {hit ? cross(hit.x, hit.y, "#ffd23f", hit.size) : null}
      <div style={{ position: "absolute", left: 30, top: 30, color: "#fff", font: "700 40px sans-serif" }}>
        {id}: {hit ? `x ${hit.x} · y ${hit.y} · ${hit.size}px` : "…"}
      </div>
    </AbsoluteFill>
  );
};
