import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import type { V3 } from "./anim";

/**
 * Sets the default camera every frame. Driven only by props,
 * which are computed from useCurrentFrame() by the parent.
 */
export const CameraRig: React.FC<{
  position: V3;
  target: V3;
  fov: number;
}> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.02;
    camera.far = 80;
    camera.updateProjectionMatrix();
    camera.lookAt(...target);
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

/** A thin cylinder between two points (used for light rays, zonules). */
export const Segment: React.FC<{
  a: V3;
  b: V3;
  radius: number;
  color: string;
  opacity?: number;
}> = ({ a, b, radius, color, opacity = 1 }) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  if (len < 1e-4 || opacity <= 0.001) return null;
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    B.clone().sub(A).normalize(),
  );
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[radius, radius, len, 8]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  );
};

/** A polyline drawn up to `progress` (0..1) of its total length. */
export const Polyline: React.FC<{
  points: V3[];
  progress: number;
  radius: number;
  color: string;
  opacity?: number;
}> = ({ points, progress, radius, color, opacity = 1 }) => {
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const l = new THREE.Vector3(...points[i]).distanceTo(
      new THREE.Vector3(...points[i + 1]),
    );
    lens.push(l);
    total += l;
  }
  let remaining = Math.max(0, Math.min(1, progress)) * total;
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < lens.length && remaining > 0; i++) {
    const t = Math.min(1, remaining / lens[i]);
    const a = points[i];
    const b = points[i + 1];
    const end: V3 = [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ];
    segs.push(
      <Segment
        key={i}
        a={a}
        b={end}
        radius={radius}
        color={color}
        opacity={opacity}
      />,
    );
    remaining -= lens[i];
  }
  return <>{segs}</>;
};

/** Projects a world point to pixel coordinates for HTML overlays. */
export const projectToScreen = (
  point: V3,
  cam: { position: V3; target: V3; fov: number },
  width: number,
  height: number,
) => {
  const c = new THREE.PerspectiveCamera(cam.fov, width / height, 0.02, 80);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...point).project(c);
  return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
};
