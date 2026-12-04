// Mão direita enluvada segurando o frasco de colírio, para o plano fechado do ep. 05.
// Superfície única (formas somadas com união suave e convertidas em malha), sem dedos "em bolinhas".
// Referencial do frasco: bico na origem, corpo ao longo de +Y; polegar do lado +Z, palma e antebraço para +X. Unidade ≈ mm.
import React, { useMemo } from "react";
import * as THREE from "three";

type V = [number, number, number];
type Osso = { a: V; b: V; ra: number; rb: number };
const cadeia = (pts: V[], raios: number[]): Osso[] => pts.slice(1).map((b, i) => ({ a: pts[i], b, ra: raios[i], rb: raios[i + 1] }));

const PULSO: V = [66, 36, -3];
/** Cada dedo é um grupo: união suave dentro do grupo (nós dos dedos) e mais discreta entre grupos (para não colar). */
const GRUPOS: Osso[][] = [
  // polegar
  cadeia([[-1, 26, 15.5], [11, 29, 18.5], [28, 33, 17], [47, 34, 7]], [6.4, 7.6, 8.6, 11]),
  // indicador
  cadeia([[-3, 34, -14], [7, 35.5, -17.5], [21, 37.5, -18.5], [40, 42, -12]], [6, 6.8, 7.7, 9]),
  // médio
  cadeia([[1, 19.5, -13.5], [11, 19, -17.5], [25, 21, -19], [43, 28, -13]], [6.1, 7, 7.9, 9]),
  // anelar, recolhido
  cadeia([[21, 12, 0], [20, 9, -10], [29, 9, -16], [48, 19, -12]], [5.8, 6.6, 7.5, 8.6]),
  // mínimo, recolhido
  cadeia([[32, 4, 0], [31, 1, -8], [39, 2, -12.5], [53, 11, -10]], [5, 5.7, 6.6, 7.6]),
];
const PALMA: Osso[] = [
  ...cadeia([[40, 42, -12], PULSO], [9.5, 14]),
  ...cadeia([[43, 29, -13], PULSO], [9.5, 14]),
  ...cadeia([[48, 19, -12], PULSO], [9, 13.5]),
  ...cadeia([[53, 11, -10], PULSO], [8, 13]),
  ...cadeia([[47, 34, 7], PULSO], [12, 14]),
  ...cadeia([[40, 42, -12], [47, 34, 7]], [7, 8]), // membrana entre polegar e indicador
  ...cadeia([PULSO, [96, 45, -3], [150, 63, -3]], [14.5, 18, 23]),
];

const dist = (o: Osso, x: number, y: number, z: number) => {
  const bx = o.b[0] - o.a[0], by = o.b[1] - o.a[1], bz = o.b[2] - o.a[2];
  const px = x - o.a[0], py = y - o.a[1], pz = z - o.a[2];
  const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (o.ra + (o.rb - o.ra) * h);
};
const une = (a: number, b: number, k: number) => {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const campo = (x: number, y: number, z: number) => {
  let palma = 1e9;
  for (const o of PALMA) palma = une(palma, dist(o, x, y, z), 9);
  let total = palma;
  let dedos = 1e9;
  for (const g of GRUPOS) {
    let d = 1e9;
    for (const o of g) d = une(d, dist(o, x, y, z), 2.2);
    // o dedo se funde com a palma perto da base e fica separado dos vizinhos
    total = Math.min(total, une(palma, d, 7));
    dedos = une(dedos, d, 3.4);
  }
  return Math.min(total, dedos);
};

/** Tira o serrilhado das dobras sem encolher o volume (passadas alternadas, método de Taubin). */
const alisar = (pos: number[], idx: number[], passadas: number) => {
  const viz = Array.from({ length: pos.length / 3 }, () => new Set<number>());
  for (let i = 0; i < idx.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const a = idx[i + k], b = idx[i + ((k + 1) % 3)];
      viz[a].add(b);
      viz[b].add(a);
    }
  for (let p = 0; p < passadas * 2; p++) {
    const f = p % 2 ? -0.64 : 0.62;
    const antes = pos.slice();
    viz.forEach((v, i) => {
      if (!v.size) return;
      for (let e = 0; e < 3; e++) {
        let m = 0;
        for (const j of v) m += antes[j * 3 + e];
        pos[i * 3 + e] = antes[i * 3 + e] + f * (m / v.size - antes[i * 3 + e]);
      }
    });
  }
};

/** Malha da superfície campo = 0 ("surface nets": um vértice por célula cortada). */
const malha = (min: V, max: V, passo: number) => {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / passo) + 1);
  const [nx, ny, nz] = n;
  const val = new Float32Array(nx * ny * nz);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, k)] = campo(min[0] + i * passo, min[1] + j * passo, min[2] + k * passo);
  const vert = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let sx = 0, sy = 0, sz = 0, c = 0;
        for (let e = 0; e < 3; e++)
          for (let u = 0; u < 2; u++)
            for (let v = 0; v < 2; v++) {
              const p = [i, j, k];
              p[(e + 1) % 3] += u;
              p[(e + 2) % 3] += v;
              const q = [...p];
              q[e] += 1;
              const a = val[id(p[0], p[1], p[2])];
              const b = val[id(q[0], q[1], q[2])];
              if (a < 0 !== b < 0) {
                const t = a / (a - b);
                sx += p[0] + (e === 0 ? t : 0);
                sy += p[1] + (e === 1 ? t : 0);
                sz += p[2] + (e === 2 ? t : 0);
                c++;
              }
            }
        if (!c) continue;
        const x = min[0] + (sx / c) * passo, y = min[1] + (sy / c) * passo, z = min[2] + (sz / c) * passo;
        vert[id(i, j, k)] = pos.length / 3;
        pos.push(x, y, z);
      }
  const idx: number[] = [];
  const dim = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const a = id(i, j, k);
        for (let e = 0; e < 3; e++) {
          const ina = val[a] < 0;
          if (ina === val[a + dim[e]] < 0) continue;
          const u = dim[(e + 1) % 3], v = dim[(e + 2) % 3];
          const q = [vert[a - u - v], vert[a - v], vert[a], vert[a - u]];
          if (q.some((x) => x < 0)) continue;
          if (ina) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
          else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        }
      }
  alisar(pos, idx, 14);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
};

let guardada: THREE.BufferGeometry | null = null;

/** Manga do avental, cobrindo o antebraço a partir do punho. */
const Manga: React.FC = () => {
  const { g, aro, q, meio } = useMemo(() => {
    const a = new THREE.Vector3(98, 45.7, -3);
    const b = new THREE.Vector3(190, 76, -3);
    const d = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { g: new THREE.CylinderGeometry(29, 20.5, d.length(), 64, 1, true), aro: new THREE.TorusGeometry(20, 2.4, 14, 64).rotateX(Math.PI / 2), q, meio: a.clone().add(b).multiplyScalar(0.5) };
  }, []);
  const inicio = new THREE.Vector3(98, 45.7, -3);
  return (
    <>
      <mesh geometry={g} position={meio} quaternion={q}>
        <meshStandardMaterial color="#2f7f86" emissive="#2f7f86" emissiveIntensity={0.14} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={aro} position={inicio} quaternion={q}>
        <meshStandardMaterial color="#3d949a" roughness={0.9} />
      </mesh>
    </>
  );
};

export const MaoLuva: React.FC = () => {
  const g = useMemo(() => (guardada ??= malha([-14, -10, -34], [165, 90, 32], 0.95)), []);
  return (
    <group>
      <mesh geometry={g}>
        <meshStandardMaterial color="#aebdf2" emissive="#6f7fc4" emissiveIntensity={0.12} roughness={0.36} />
      </mesh>
      <Manga />
    </group>
  );
};
