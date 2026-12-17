// Geometria do vidro da lupa (objeto) já posado: pontos no mundo, centro e normal.
import * as THREE from "three";
import { solveTwoBone } from "../../brand/Cast3D";

export const glassPoints = (root: THREE.Object3D) => {
  const pts: THREE.Vector3[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh || !m.name.startsWith("mag_glass")) return;
    m.skeleton?.update();
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      if (m.isSkinnedMesh) m.applyBoneTransform(i, v);
      pts.push(v.applyMatrix4(m.matrixWorld));
    }
  });
  return pts;
};

/** Centro e normal do plano (eixo de menor variação). */
export const planeOf = (pts: THREE.Vector3[]) => {
  const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, pts.length));
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of pts) {
    const d = p.clone().sub(c).toArray();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i][j] += (d[i] * d[j]) / pts.length;
  }
  const power = (A: number[][]) => {
    let v = new THREE.Vector3(0.3, 0.5, 0.8).normalize();
    for (let k = 0; k < 80; k++) {
      const a = v.toArray();
      const w = new THREE.Vector3(...([0, 1, 2].map((i) => A[i][0] * a[0] + A[i][1] * a[1] + A[i][2] * a[2]) as [number, number, number]));
      if (w.lengthSq() > 0) v = w.normalize();
    }
    const a = v.toArray();
    const lam = [0, 1, 2].reduce((s, i) => s + a[i] * (A[i][0] * a[0] + A[i][1] * a[1] + A[i][2] * a[2]), 0);
    return { v, lam };
  };
  const r1 = power(M);
  const a1 = r1.v.toArray();
  const r2 = power(M.map((row, i) => row.map((x, j) => x - r1.lam * a1[i] * a1[j])));
  return { c, n: r1.v.clone().cross(r2.v).normalize() };
};

const mundoQ = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
const girarNoMundo = (o: THREE.Object3D, q: THREE.Quaternion) => {
  const local = mundoQ(o.parent!).invert().multiply(q.clone().multiply(mundoQ(o)));
  o.quaternion.copy(local);
  o.updateWorldMatrix(false, true);
};

/** O punho do jaleco desce até a base da mão: o encontro do antebraço com a mão (que no modelo faz um estreitamento, com cara
 * de calombo no close) fica coberto, como numa manga comprida. */
const alongarPunho = (root: THREE.Object3D, punho: THREE.Vector3) => {
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh || !m.isSkinnedMesh || m.name.replace(/[._]/g, "") !== "coatcuffR" || m.userData.alongado) return;
    const geo = m.geometry.clone();
    const antes = geo.attributes.position;
    const pos = new THREE.BufferAttribute(new Float32Array(antes.count * 3), 3);
    const p = new THREE.Vector3();
    const lista: THREE.Vector3[] = [];
    const caixa = new THREE.Box3();
    for (let j = 0; j < antes.count; j++) {
      p.fromBufferAttribute(antes, j).applyMatrix4(m.bindMatrix);
      lista.push(p.clone());
      caixa.expandByPoint(p);
    }
    const centro = caixa.getCenter(new THREE.Vector3());
    const volta = m.bindMatrix.clone().invert();
    const base = punho.y - 0.026;
    const topo = caixa.max.y + 0.012;
    lista.forEach((v, j) => {
      const t = (v.y - caixa.min.y) / (caixa.max.y - caixa.min.y); // 0 = boca do punho
      const r = 0.6 + 0.18 * t; // justo na boca, abre em direção ao cotovelo
      v.set(centro.x + (v.x - centro.x) * r, base + (topo - base) * t, centro.z + (v.z - centro.z) * r).applyMatrix4(volta);
      pos.setXYZ(j, v.x, v.y, v.z);
    });
    geo.setAttribute("position", pos);
    geo.computeVertexNormals();
    m.geometry = geo;
    m.userData.alongado = true;
  });
};

/** Dedos da mão direita fechados em volta do cabo (o GLB os traz quase retos). Dobra, uma vez por modelo, os vértices dos
 * quatro dedos num arco em torno do eixo do cabo; o polegar fica como está. Medidas de blender/hands_fingers.py e lupa_props.py. */
export const fecharMao = (root: THREE.Object3D) => {
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh || m.name !== "hand_R" || !m.isSkinnedMesh || m.userData.fechada) return;
    const i = m.skeleton.bones.findIndex((b) => b.name.replace(/[._]/g, "") === "handR");
    const punho = new THREE.Vector3().setFromMatrixPosition(m.skeleton.boneInverses[i].clone().invert());
    const s = 0.95; // hand_scale da Lupa
    const G = punho.clone().add(new THREE.Vector3(0.014 * s, -0.083 * s, 0.004)); // eixo do cabo (aponta para +z)
    const volta = m.bindMatrix.clone().invert(); // bindMatrixInverse muda com a cena; não serve aqui
    const geo = m.geometry.clone();
    // o GLB pode guardar posições em inteiros: converte para float antes de mexer
    const antes = geo.attributes.position;
    const pos = new THREE.BufferAttribute(new Float32Array(antes.count * 3), 3);
    for (let j = 0; j < antes.count; j++) pos.setXYZ(j, antes.getX(j), antes.getY(j), antes.getZ(j));
    geo.setAttribute("position", pos);
    const U = [-0.023, 0.004, 0.025, 0.04, 0.06];
    const V = [0.012, 0.0035, -0.0165, -0.0435, -0.075];
    const vc = (u: number) => {
      let k = 0;
      while (k < U.length - 2 && u > U[k + 1]) k++;
      return V[k] + ((V[k + 1] - V[k]) * (Math.max(U[0], u) - U[k])) / (U[k + 1] - U[k]);
    };
    const R = 0.0215;
    const u0 = -0.012;
    const uk = -0.034;
    for (let j = 0; j < pos.count; j++) {
      const p = new THREE.Vector3().fromBufferAttribute(pos, j).applyMatrix4(m.bindMatrix);
      const u = (G.y - p.y) / s;
      const v = (G.x - p.x) / s;
      const lado = (p.z - punho.z) / s; // o polegar fica do lado +z e acaba perto de u = 0; o indicador vai além
      if (u <= uk || lado > 0.037 || (lado > 0.0305 && u < 0.004)) continue;
      let nu = u;
      let nv = v;
      if (u < u0) {
        const t = (u - uk) / (u0 - uk);
        nv = v + (R - vc(u0)) * t * t * (3 - 2 * t);
      } else {
        const rho = R + (v - vc(u)) * 0.9;
        const th = Math.min(3.5, (u - u0) / R);
        nu = u0 + rho * Math.sin(th);
        nv = rho * Math.cos(th);
      }
      p.set(G.x - nv * s, G.y - nu * s, p.z).applyMatrix4(volta);
      pos.setXYZ(j, p.x, p.y, p.z);
    }
    alongarPunho(root, punho);
    geo.computeVertexNormals();
    m.geometry = geo;
    m.userData.fechada = true;
  });
};

/** Punho da mão direita e ponto de pegada do cabo, no espaço de montagem do modelo. */
const ESCALA_MAO = 0.95;
const pegada = (m: THREE.SkinnedMesh) => {
  const i = m.skeleton.bones.findIndex((b) => b.name.replace(/[._]/g, "") === "handR");
  const punho = new THREE.Vector3().setFromMatrixPosition(m.skeleton.boneInverses[i].clone().invert());
  return punho.add(new THREE.Vector3(0.014 * ESCALA_MAO, -0.083 * ESCALA_MAO, 0.004));
};

const pecasDaLupa = (root: THREE.Object3D) => {
  const l: THREE.SkinnedMesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isMesh && m.isSkinnedMesh && m.name.startsWith("mag_")) l.push(m);
  });
  return l;
};

/** Gira a lupa (objeto) dentro da mão fechada, em torno do próprio cabo (0 = como veio no modelo). O cabo é redondo, então a
 * pegada não muda; só o lado para onde o vidro olha. Assim o punho fica reto. */
const rolarLupa = (root: THREE.Object3D, ang: number) => {
  const pecas = pecasDaLupa(root);
  for (const m of pecas) {
    if (m.userData.base) continue;
    m.geometry = m.geometry.clone();
    const a = m.geometry.attributes.position;
    const base = new Float32Array(a.count * 3);
    const v = new THREE.Vector3();
    for (let j = 0; j < a.count; j++) v.fromBufferAttribute(a, j).applyMatrix4(m.bindMatrix).toArray(base, j * 3);
    m.userData.base = base;
    m.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(a.count * 3), 3));
  }
  const vidro = pecas.find((m) => m.name.startsWith("mag_glass"))!;
  const G = pegada(vidro);
  const bv = vidro.userData.base as Float32Array;
  const centro = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let j = 0; j < bv.length / 3; j++) centro.add(v.fromArray(bv, j * 3));
  const eixo = centro.multiplyScalar(3 / bv.length).sub(G).normalize();
  const q = new THREE.Quaternion().setFromAxisAngle(eixo, ang);
  for (const m of pecas) {
    const base = m.userData.base as Float32Array;
    const pos = m.geometry.attributes.position;
    const volta = m.bindMatrix.clone().invert();
    for (let j = 0; j < pos.count; j++) {
      v.fromArray(base, j * 3).sub(G).applyQuaternion(q).add(G).applyMatrix4(volta);
      pos.setXYZ(j, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    m.geometry.computeVertexNormals();
  }
};

/** Pegada travada: torção do antebraço e posição da lupa dentro do punho, em radianos. São CONSTANTES no vídeo inteiro:
 * a mão nunca gira durante uma cena (pedido do Tulio: só movimento que um braço humano faz; o resto é jogo de câmera). */
export type Pegada = { torcao: number; rolo: number };

/** Leva o centro do vidro até `centro` (mundo) mexendo só ombro e cotovelo, com a mão e a pegada travadas. */
export const segurarLupa = (root: THREE.Object3D, centro: THREE.Vector3, normal: THREE.Vector3, polo: [number, number, number], lado: [number, number, number], { torcao, rolo }: Pegada) => {
  fecharMao(root);
  rolarLupa(root, rolo);
  root.updateWorldMatrix(true, true);
  const osso = (n: string) => root.getObjectByName(n) ?? root.getObjectByName(n.replace(/R$/, ".R"))!;
  const braco = osso("upperarmR");
  const ante = osso("forearmR");
  const mao = osso("handR");
  const repouso = [braco.quaternion.clone(), ante.quaternion.clone(), mao.quaternion.clone()];
  const w = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
  let alvo = centro.clone().add(new THREE.Vector3(...lado));
  let res = planeOf(glassPoints(root));
  for (let i = 0; i < 80; i++) {
    [braco, ante, mao].forEach((o, k) => o.quaternion.copy(repouso[k]));
    root.updateWorldMatrix(true, true);
    const t = root.worldToLocal(alvo.clone());
    solveTwoBone(root, braco, ante, mao, [t.x, t.y, t.z], polo);
    root.updateWorldMatrix(true, true);
    girarNoMundo(ante, new THREE.Quaternion().setFromAxisAngle(w(mao).sub(w(ante)).normalize(), torcao));
    res = planeOf(glassPoints(root));
    const erro = centro.clone().sub(res.c);
    if (erro.length() < 0.001) break;
    alvo = alvo.add(erro.multiplyScalar(i < 30 ? 0.5 : 0.2));
  }
  const N = normal.clone().normalize();
  if (res.n.dot(N) < 0) res.n.negate();
  if (centro.distanceTo(res.c) > 0.02) console.warn(`lupa fora do alcance do braço: ${centro.distanceTo(res.c).toFixed(3)} m`);
  return res;
};
