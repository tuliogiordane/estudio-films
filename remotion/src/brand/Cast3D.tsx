import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { EXPRESSIONS, MORPH_FALLBACK, type ExpressionName, type Morphs } from "./expressions";

/** Elenco modelado no Blender (blender/*.py → public/cast3d/*.glb). Ver blender/README.md. */
export type CastId =
  | "nico" | "nico_v2" | "lupa_v2" | "pipo_v2" | "nena_v2" | "zeca_v2" | "lupa" | "pipo" | "nena" | "zeca" | "pixel" | "maos" | "organs"
  /** Elenco novo (2026-12-01): rosto v3, mãos com dedos, sapatos novos, conserto da axila. */
  | "nico_v4" | "lupa_v3" | "nena_v3" | "nena_v4" | "pipo_v3" | "zeca_v3" | "pixel_v2" | "bel_v11"
  /** Bel v12 (2026-12-10): rosto mais vivo (blender/tia_bel_v12.py). */
  | "bel_v12"
  /** Bel v13 (2026-12-10): rosto no estilo da Lupa, irmãs (blender/tia_bel_v13.py). */
  | "bel_v13"
  /** Bel v14 (2026-12-10): rubor pintado na pele (blender/tia_bel_v14.py). */
  | "bel_v14"
  /** Bel v15 (2026-12-17): depois do parto, sem barriga, vestido ajustado (blender/tia_bel_v15.py; Ep. 22). */
  | "bel_v15";

type V3 = [number, number, number];
/** Por osso: [rx,ry,rz] em graus (eixos locais do osso) ou { r: rotação, t: deslocamento em metros nos eixos do modelo
 * (x = esquerda do personagem, y = cima, z = frente), s: escala (número ou [x,y,z]) }. Nomes iguais aos do Blender. */
export type BonePose = V3 | { r?: V3; t?: V3; s?: number | V3 };
export type Pose = Record<string, BonePose>;

const norm = (n: string) => n.replace(/[.\s_]/g, "");
const D = Math.PI / 180;

/** Escala: o elenco antigo (BlockKit) tem ~1,5x a altura em metros do GLB. */
export const CAST_SCALE = 1.5;

/** Peças que ficam SEMPRE opacas com `bodyOpacity` (cabeça e rosto); o resto (corpo e roupa) fica translúcido. */
const HEAD_PARTS = ["head", "eye", "pupil", "glint", "brow", "ear", "nose", "mouth", "hair", "cap", "glasses", "tuft", "wave"];
const isHeadPart = (name: string) => HEAD_PARTS.some((p) => name.startsWith(p));

type BoneInfo = { bone: THREE.Object3D; rq: THREE.Quaternion; rp: THREE.Vector3; rs: THREE.Vector3 };

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
/** Rotate `bone` (in world space, shortest arc) so that the world point `from` (a descendant joint) points at `to`. */
const aimBone = (bone: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3) => {
  const o = bone.getWorldPosition(new THREE.Vector3());
  const q = new THREE.Quaternion().setFromUnitVectors(from.clone().sub(o).normalize(), to.clone().sub(o).normalize());
  const wq = bone.getWorldQuaternion(new THREE.Quaternion());
  const pq = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(pq.invert().multiply(q.multiply(wq)));
  bone.updateWorldMatrix(false, true);
};
/** Analytic two-bone IK (shoulder–elbow–wrist). Target and pole in the model's own space. */
export const solveTwoBone = (root: THREE.Object3D, top: THREE.Object3D, mid: THREE.Object3D, end: THREE.Object3D, target: V3, pole?: V3) => {
  root.updateMatrixWorld(true);
  const U = top.getWorldPosition(new THREE.Vector3());
  const M = mid.getWorldPosition(new THREE.Vector3());
  const E = end.getWorldPosition(new THREE.Vector3());
  const a = U.distanceTo(M);
  const b = M.distanceTo(E);
  const T = root.localToWorld(_a.set(...target).clone());
  const P = pole ? root.localToWorld(_b.set(...pole).clone()) : M.clone().add(M.clone().sub(U.clone().add(E).multiplyScalar(0.5)).multiplyScalar(2));
  const dv = T.clone().sub(U);
  const d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, dv.length()));
  const n = dv.normalize();
  const x = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - x * x));
  const m = P.clone().sub(U);
  m.sub(_c.copy(n).multiplyScalar(m.dot(n)));
  if (m.lengthSq() < 1e-10) m.set(0, -1, 0).cross(n);
  m.normalize();
  const elbow = U.clone().add(n.clone().multiplyScalar(x)).add(m.multiplyScalar(h));
  aimBone(top, M, elbow);
  const E2 = end.getWorldPosition(new THREE.Vector3());
  aimBone(mid, E2, U.clone().add(n.multiplyScalar(d)));
};

export const Cast3D: React.FC<{
  id: CastId;
  pose?: Pose;
  /** Expressão pronta (rosto) e/ou pesos de morph soltos; os soltos somam por cima. */
  expression?: ExpressionName;
  morphs?: Morphs;
  scale?: number;
  /** O GLB olha para +z; a câmera padrão do canal fica em -z, então o padrão gira 180°. */
  rotY?: number;
  position?: [number, number, number];
  /** Oculta objetos pelo prefixo do nome (ex.: ["BodyGhost"]). */
  hide?: string[];
  /** Se dado, só desenha as malhas cujo nome começa por um destes prefixos (ex.: órgãos por família). */
  only?: string[];
  /** Mostra objetos ocultos por padrão (prefixo "Hid_": pedras, lente opaca, apêndice inflamado). */
  show?: string[];
  /** Aumenta o brilho das cores escuras (0 = nada). Calibrado para as luzes do canal. */
  lift?: number;
  /** Opacidade do corpo e da roupa (1 = opaco). A cabeça (HEAD_PARTS) e os prefixos de `opaque` ficam opacos. */
  bodyOpacity?: number;
  /** Prefixos extras que não ficam translúcidos com `bodyOpacity` (ex.: ["hand.R"]). */
  opaque?: string[];
  /** Troca a cor de peças pelo prefixo do nome (ex.: { chest: "#e2ad83" } = sem camisa). */
  tint?: Record<string, string>;
  /** Remove a textura (ex.: tricô) das peças com estes prefixos; a peça fica da cor lisa (ex.: avental hospitalar). */
  liso?: string[];
  /** IK de 2 ossos por osso final (ex.: "hand.L", "foot.R"): leva a junta até `target` (metros, eixos do modelo:
   * x = esquerda do personagem, y = cima, z = frente) com o cotovelo/joelho virado para `pole`. Aplicado depois de `pose`;
   * `pose` do próprio osso final ainda vale para girar a mão. */
  ik?: Record<string, { target: V3; pole?: V3 }>;
  /** Chamado depois de posar (debug/medição: posição de mundo de uma peça). */
  onPosed?: (root: THREE.Object3D) => void;
}> = ({ id, pose, expression, morphs, scale = CAST_SCALE, rotY = Math.PI, position = [0, 0, 0], hide, only, show, lift = 0.45, bodyOpacity = 1, opaque, tint, liso, ik, onPosed }) => {
  const gltf = useLoader(GLTFLoader, staticFile(`cast3d/${id}.glb`));
  const tintKey = JSON.stringify(tint ?? {});
  const lisoKey = JSON.stringify(liso ?? []);
  const { root, bones, meshes, variants } = useMemo(() => {
    const tints = Object.entries(JSON.parse(tintKey) as Record<string, string>);
    const r = clone(gltf.scene);
    const b = new Map<string, BoneInfo>();
    const m: THREE.Mesh[] = [];
    const seen = new Map<string, THREE.Material>();
    const trans = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    const v = new Map<THREE.Mesh, { solid: THREE.Material; glass: THREE.MeshStandardMaterial | null }>();
    r.traverse((o) => {
      if ((o as THREE.Bone).isBone) b.set(norm(o.name), { bone: o, rq: o.quaternion.clone(), rp: o.position.clone(), rs: o.scale.clone() });
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        m.push(mesh);
        const mat = mesh.material as THREE.Material;
        const tc = tints.find(([p]) => mesh.name.startsWith(p))?.[1];
        const sem = (JSON.parse(lisoKey) as string[]).some((p) => mesh.name.startsWith(p));
        const key = `${mat.uuid}|${tc ?? ""}|${sem ? 1 : 0}`;
        if (!seen.has(key)) {
          const c = mat.clone() as THREE.MeshStandardMaterial;
          // tricô (knit.py): o GLB perde a cor da peça (só leva a textura clara); a cor está no nome do material (m_<hex>)
          const hex = /^m_([0-9a-f]{6})/i.exec(mat.name)?.[1];
          if (sem) c.map = null;
          if (c.map && hex && c.color) c.color.set(`#${hex}`);
          if (tc && c.color) c.color.set(tc);
          if (c.color && c.emissive) {
            c.emissive.copy(c.color);
            c.emissiveIntensity = lift;
            if (c.vertexColors) {
              // O rubor e a pele da Bel estão nas cores da malha. A emissão
              // deve seguir essas cores, como já faz com a textura do vestido.
              c.onBeforeCompile = (shader) => {
                shader.fragmentShader = shader.fragmentShader.replace(
                  "#include <emissivemap_fragment>",
                  "#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif",
                );
              };
              c.customProgramCacheKey = () => "cast-emission-vertex-color";
            }
            // peças com textura (tricô da Vó Nena): o brilho extra segue a textura; sem isso a cor-base branca lava tudo
            if (c.map) c.emissiveMap = c.map;
          }
          seen.set(key, c);
        }
        const solid = seen.get(key)!;
        mesh.material = solid;
        let glass: THREE.MeshStandardMaterial | null = null;
        if (!isHeadPart(mesh.name)) {
          if (!trans.has(solid)) {
            const g = solid.clone() as THREE.MeshStandardMaterial;
            g.transparent = true;
            g.depthWrite = false;
            trans.set(solid, g);
          }
          glass = trans.get(solid)!;
        }
        v.set(mesh, { solid, glass });
      }
    });
    return { root: r, bones: b, meshes: m, variants: v };
  }, [gltf, lift, tintKey, lisoKey]);

  useLayoutEffect(() => {
    const e = new THREE.Euler();
    const q = new THREE.Quaternion();
    bones.forEach(({ bone, rq, rp, rs }) => {
      bone.quaternion.copy(rq);
      bone.position.copy(rp);
      bone.scale.copy(rs);
    });
    const trans: { info: BoneInfo; t: V3 }[] = [];
    if (pose) {
      for (const [name, bp] of Object.entries(pose)) {
        const info = bones.get(norm(name));
        if (!info) continue;
        const p = Array.isArray(bp) ? { r: bp } : bp;
        if (p.r) {
          e.set(p.r[0] * D, p.r[1] * D, p.r[2] * D, "XYZ");
          q.setFromEuler(e);
          info.bone.quaternion.copy(info.rq).multiply(q);
        }
        if (p.s !== undefined) {
          const s = typeof p.s === "number" ? ([p.s, p.s, p.s] as V3) : p.s;
          info.bone.scale.set(info.rs.x * s[0], info.rs.y * s[1], info.rs.z * s[2]);
        }
        if (p.t) trans.push({ info, t: p.t });
      }
    }
    root.updateWorldMatrix(true, true);
    if (trans.length) {
      const rootQ = new THREE.Quaternion();
      root.getWorldQuaternion(rootQ);
      const pq = new THREE.Quaternion();
      const v = new THREE.Vector3();
      for (const { info, t } of trans) {
        info.bone.parent!.getWorldQuaternion(pq);
        pq.premultiply(rootQ.clone().invert()).invert(); // modelo → espaço local do pai
        v.set(t[0], t[1], t[2]).applyQuaternion(pq);
        info.bone.position.copy(info.rp).add(v);
      }
    }
    if (ik) {
      for (const [name, { target, pole }] of Object.entries(ik)) {
        const end = bones.get(norm(name))?.bone;
        const mid = end?.parent;
        const top = mid?.parent;
        if (!end || !mid || !top) continue;
        solveTwoBone(root, top, mid, end, target, pole);
      }
      // the end bone keeps its own pose rotation relative to the forearm (already in its local quaternion)
      root.updateMatrixWorld(true);
    }
    const w0: Morphs = { ...(expression ? EXPRESSIONS[expression] : {}) };
    for (const [k, val] of Object.entries(morphs ?? {})) w0[k] = (w0[k] ?? 0) + val;
    // formas que este modelo não tem viram as trocas de MORPH_FALLBACK (até 2 níveis: oo → oh → openSmall)
    const have = new Set(meshes.flatMap((mm) => Object.keys(mm.morphTargetDictionary ?? {})));
    const w: Morphs = {};
    const put = (k: string, val: number, depth: number) => {
      if (have.has(k) || depth > 2 || !MORPH_FALLBACK[k]) {
        w[k] = (w[k] ?? 0) + val;
        return;
      }
      for (const [k2, v2] of Object.entries(MORPH_FALLBACK[k])) put(k2, val * v2, depth + 1);
    };
    for (const [k, val] of Object.entries(w0)) put(k, val, 0);
    for (const mesh of meshes) {
      const dict = mesh.morphTargetDictionary;
      if (!dict || !mesh.morphTargetInfluences) continue;
      mesh.morphTargetInfluences.fill(0);
      for (const [k, val] of Object.entries(w)) if (k in dict) mesh.morphTargetInfluences[dict[k]] = Math.max(0, Math.min(1, val));
    }
    const see = bodyOpacity < 0.999;
    const keep = opaque ?? [];
    for (const mesh of meshes) {
      const vv = variants.get(mesh);
      if (!vv) continue;
      const glassy = see && vv.glass && !keep.some((p) => mesh.name.startsWith(p));
      if (glassy) {
        vv.glass!.opacity = Math.max(0, bodyOpacity);
        mesh.material = vv.glass!;
        mesh.renderOrder = 20;
        mesh.castShadow = false;
      } else {
        mesh.material = vv.solid;
        mesh.renderOrder = 0;
        mesh.castShadow = true;
      }
    }
    // inclui as bocas de fala (oh/ee/oo): senão o traço do sorriso fica atravessado sobre o lábio de cima ao falar
    const openW = (w.open ?? 0) + (w.openSmall ?? 0) + (w.openWide ?? 0) + (w.oh ?? 0) + (w.ee ?? 0) + (w.oo ?? 0);
    // peças com 2+ materiais viram um Group com o nome do objeto e filhos com o nome da malha: o prefixo vale também para o grupo-pai
    // (só sobe por grupos comuns, nunca por ossos nem pela raiz)
    const nameIs = (o: THREE.Object3D, ps: string[]) => {
      for (let n: THREE.Object3D | null = o; n && n !== root && !(n as THREE.Bone).isBone; n = n.parent) {
        if (ps.some((p) => n!.name.startsWith(p))) return true;
        if (n !== o && !(n as THREE.Group).isGroup) break;
      }
      return false;
    };
    root.traverse((o) => {
      const hidden = o.name.startsWith("Hid_") && !(show ?? []).some((p) => o.name.startsWith(p));
      const out = only && (o as THREE.Mesh).isMesh && !nameIs(o, only);
      // boca aberta: some o traço do sorriso (senão vira "mordaça" com a boca escura no meio)
      const lipLine = o.name === "mouth" && openW > 0.3;
      o.visible = !hidden && !out && !lipLine && !(hide ?? []).some((p) => o.name.startsWith(p));
    });
    root.updateMatrixWorld(true);
    onPosed?.(root);
  }, [pose, expression, morphs, bones, meshes, root, hide, only, show, bodyOpacity, opaque, variants, onPosed, ik]);

  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <primitive object={root} />
    </group>
  );
};
