// Analisa um GLB sem dependências: hierarquia, medidas em metros, materiais, skin, morphs e um palpite de primitiva por malha.
// Uso: node scripts/glb/analisar-glb.mjs <arquivo.glb> [--json saida.json] [--min-tris 1]
import fs from "node:fs";

const args = process.argv.slice(2);
const file = args[0];
if (!file) { console.error("uso: node scripts/glb/analisar-glb.mjs <arquivo.glb> [--json saida.json]"); process.exit(1); }
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

const buf = fs.readFileSync(file);
if (buf.toString("ascii", 0, 4) !== "glTF") throw new Error("não é GLB (magic bytes)");
let off = 12, gltf = null, bin = null;
while (off < buf.length) {
  const len = buf.readUInt32LE(off), type = buf.readUInt32LE(off + 4), data = buf.subarray(off + 8, off + 8 + len);
  if (type === 0x4e4f534a) gltf = JSON.parse(data.toString("utf8"));
  else if (type === 0x004e4942) bin = data;
  off += 8 + len;
}
const COMP = { 5120: [1, Int8Array], 5121: [1, Uint8Array], 5122: [2, Int16Array], 5123: [2, Uint16Array], 5125: [4, Uint32Array], 5126: [4, Float32Array] };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function readAccessor(i) {
  const a = gltf.accessors[i], bv = gltf.bufferViews[a.bufferView];
  const [sz, T] = COMP[a.componentType], n = NCOMP[a.type], stride = bv.byteStride || sz * n;
  const out = new Float64Array(a.count * n), base = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const get = { 5126: (o) => dv.getFloat32(o, true), 5125: (o) => dv.getUint32(o, true), 5123: (o) => dv.getUint16(o, true), 5121: (o) => dv.getUint8(o), 5122: (o) => dv.getInt16(o, true), 5120: (o) => dv.getInt8(o) }[a.componentType];
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = get(base + k * stride + c * sz);
  return out;
}
// ---- álgebra mínima (matrizes 4x4 coluna-maior) ----
const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
function trs(n) {
  if (n.matrix) return n.matrix.slice();
  const t = n.translation || [0, 0, 0], q = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1];
  const [x, y, z, w] = q;
  const m = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, 0, 0, 0, 1];
  for (let i = 0; i < 3; i++) { m[i] *= s[0]; m[4 + i] *= s[1]; m[8 + i] *= s[2]; }
  m[12] = t[0]; m[13] = t[1]; m[14] = t[2];
  return m;
}
const apply = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
// autovetores de matriz simétrica 3x3 (Jacobi)
function eig3(C) {
  const A = C.map((r) => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 40; it++) {
    let p = 0, q = 1, mx = Math.abs(A[0][1]);
    if (Math.abs(A[0][2]) > mx) { p = 0; q = 2; mx = Math.abs(A[0][2]); }
    if (Math.abs(A[1][2]) > mx) { p = 1; q = 2; mx = Math.abs(A[1][2]); }
    if (mx < 1e-14) break;
    const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < 3; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
    for (let k = 0; k < 3; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
    for (let k = 0; k < 3; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
  }
  const vals = [A[0][0], A[1][1], A[2][2]], idx = [0, 1, 2].sort((a, b) => vals[b] - vals[a]);
  return { vals: idx.map((i) => vals[i]), vecs: idx.map((i) => [V[0][i], V[1][i], V[2][i]]) };
}
const f = (v, d = 3) => +v.toFixed(d);
// ---- percorre a cena ----
const nodes = gltf.nodes, parent = new Array(nodes.length).fill(-1);
nodes.forEach((n, i) => (n.children || []).forEach((c) => (parent[c] = i)));
const world = new Array(nodes.length);
const roots = (gltf.scenes?.[gltf.scene || 0]?.nodes) || nodes.map((_, i) => i).filter((i) => parent[i] < 0);
(function walk(i, pm) { world[i] = mul(pm, trs(nodes[i])); (nodes[i].children || []).forEach((c) => walk(c, world[i])); })(0, I4());
roots.forEach((r) => { (function walk(i, pm) { world[i] = mul(pm, trs(nodes[i])); (nodes[i].children || []).forEach((c) => walk(c, world[i])); })(r, I4()); });

function analisarMalha(ni) {
  const n = nodes[ni], m = gltf.meshes[n.mesh], W = world[ni];
  let pts = [], tris = 0, tri3 = [];
  const mats = new Set();
  for (const pr of m.primitives) {
    const pos = readAccessor(pr.attributes.POSITION);
    const base = pts.length;
    for (let k = 0; k < pos.length; k += 3) pts.push(apply(W, pos[k], pos[k + 1], pos[k + 2]));
    const idx = pr.indices !== undefined ? readAccessor(pr.indices) : Array.from({ length: pos.length / 3 }, (_, k) => k);
    for (let k = 0; k < idx.length; k += 3) tri3.push([base + idx[k], base + idx[k + 1], base + idx[k + 2]]);
    tris += idx.length / 3;
    if (pr.material !== undefined) mats.add(pr.material);
  }
  const N = pts.length;
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], c = [0, 0, 0];
  for (const p of pts) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], p[a]); max[a] = Math.max(max[a], p[a]); c[a] += p[a] / N; }
  // área e volume (assinado) da malha, em mundo
  let area = 0, vol = 0;
  for (const [a, b, d] of tri3) {
    const A = pts[a], B = pts[b], D = pts[d];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
    const cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    area += 0.5 * Math.hypot(...cr);
    vol += (A[0] * (B[1] * D[2] - B[2] * D[1]) - A[1] * (B[0] * D[2] - B[2] * D[0]) + A[2] * (B[0] * D[1] - B[1] * D[0])) / 6;
  }
  vol = Math.abs(vol);
  // PCA -> caixa orientada
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of pts) { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += (d[i] * d[j]) / N; }
  const { vecs } = eig3(C);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of pts) { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; for (let a = 0; a < 3; a++) { const t = d[0] * vecs[a][0] + d[1] * vecs[a][1] + d[2] * vecs[a][2]; lo[a] = Math.min(lo[a], t); hi[a] = Math.max(hi[a], t); } }
  const ext = [0, 1, 2].map((a) => hi[a] - lo[a]); // extensões ao longo dos eixos principais (maior primeiro)
  const obbVol = ext[0] * ext[1] * ext[2] || 1e-12;
  const fill = vol / obbVol; // caixa≈1, cilindro≈.785, elipsoide≈.524, cone≈.26
  // perfil radial ao longo do eixo maior: raio por fatias
  const L = ext[0], S = 8, prof = [];
  for (let s = 0; s < S; s++) {
    let rmax = 0, any = false;
    for (const p of pts) {
      const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
      const t = d[0] * vecs[0][0] + d[1] * vecs[0][1] + d[2] * vecs[0][2] - lo[0];
      if (Math.min(S - 1, Math.floor((t / (L || 1)) * S)) !== s) continue;
      const u = d[0] * vecs[1][0] + d[1] * vecs[1][1] + d[2] * vecs[1][2], w = d[0] * vecs[2][0] + d[1] * vecs[2][1] + d[2] * vecs[2][2];
      rmax = Math.max(rmax, Math.hypot(u, w)); any = true;
    }
    prof.push(any ? rmax : 0);
  }
  const pm = Math.max(...prof) || 1, pn = prof.map((r) => r / pm);
  const meio = pn.slice(2, 6), cte = Math.max(...meio) - Math.min(...meio) < 0.12;
  let palpite;
  const ratio21 = ext[1] / ext[0], ratio32 = ext[2] / ext[1];
  if (tris < 20 && fill > 0.85) palpite = "caixa (BoxGeometry)";
  else if (fill > 0.88) palpite = "caixa / caixa arredondada";
  else if (ratio21 > 0.85 && ratio32 > 0.85 && fill > 0.45 && fill < 0.6) palpite = "esfera (SphereGeometry)";
  else if (cte && pn[0] > 0.8 && pn[S - 1] > 0.8 && fill > 0.65) palpite = "cilindro (CylinderGeometry)";
  else if (pn[0] < 0.75 && pn[S - 1] < 0.75 && pn[3] > 0.9 && ratio21 < 0.7) palpite = "cápsula/elipsoide alongado (CapsuleGeometry ou esfera escalada)";
  else if (fill > 0.4 && fill < 0.6 && ratio21 > 0.5) palpite = "elipsoide (esfera com scale)";
  else if (pn[0] < 0.3 || pn[S - 1] < 0.3) palpite = "cone / afunilado (CylinderGeometry com raios diferentes)";
  else palpite = "forma livre (LatheGeometry / ExtrudeGeometry / TubeGeometry / vértices)";
  const mat = [...mats].map((i) => { const m0 = gltf.materials?.[i] || {}; const pbr = m0.pbrMetallicRoughness || {}; const col = (pbr.baseColorFactor || [1, 1, 1, 1]).slice(0, 3).map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))); return { nome: m0.name, cor: "#" + col.map((v) => v.toString(16).padStart(2, "0")).join(""), metal: pbr.metallicFactor ?? 1, rugosidade: pbr.roughnessFactor ?? 1, textura: pbr.baseColorTexture !== undefined, alpha: m0.alphaMode || "OPAQUE" }; });
  return {
    nome: n.name, no: ni, pai: parent[ni] >= 0 ? nodes[parent[ni]].name : null,
    verts: N, tris, centro: c.map((v) => f(v)), min: min.map((v) => f(v)), max: max.map((v) => f(v)), dim: [0, 1, 2].map((a) => f(max[a] - min[a])),
    obb: { ext: ext.map((v) => f(v)), eixoMaior: vecs[0].map((v) => f(v, 2)), eixoMedio: vecs[1].map((v) => f(v, 2)) },
    area: f(area, 4), volume: f(vol, 5), enchimento: f(fill, 2), perfilRadial: pn.map((v) => f(v, 2)), palpite,
    fechada: Math.abs(vol) > 1e-9 && fill < 1.2, materiais: mat, skin: n.skin !== undefined, morphs: (m.extras?.targetNames || []).length || (m.primitives[0].targets?.length || 0),
  };
}
const relatorio = {
  arquivo: file, tamanhoMB: f(buf.length / 1048576, 2), gerador: gltf.asset?.generator,
  nos: nodes.length, malhas: gltf.meshes?.length || 0, materiais: gltf.materials?.length || 0, texturas: gltf.textures?.length || 0,
  skins: (gltf.skins || []).map((s) => ({ nome: s.name, juntas: s.joints.length, raiz: nodes[s.joints[0]]?.name })),
  animacoes: (gltf.animations || []).map((a) => ({ nome: a.name, canais: a.channels.length })),
  extensoes: gltf.extensionsUsed || [], partes: [], hierarquia: [],
};
function arvore(i, d) { relatorio.hierarquia.push("  ".repeat(d) + (nodes[i].name || `#${i}`) + (nodes[i].mesh !== undefined ? " ◼" : "") + (nodes[i].skin !== undefined ? " (skin)" : "")); (nodes[i].children || []).forEach((c) => arvore(c, d + 1)); }
roots.forEach((r) => arvore(r, 0));
let gmin = [1e9, 1e9, 1e9], gmax = [-1e9, -1e9, -1e9];
nodes.forEach((n, i) => { if (n.mesh === undefined) return; const p = analisarMalha(i); relatorio.partes.push(p); for (let a = 0; a < 3; a++) { gmin[a] = Math.min(gmin[a], p.min[a]); gmax[a] = Math.max(gmax[a], p.max[a]); } });
relatorio.caixaGeral = { min: gmin.map((v) => f(v)), max: gmax.map((v) => f(v)), dim: [0, 1, 2].map((a) => f(gmax[a] - gmin[a])) };
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(relatorio, null, 2));
// ---- saída legível ----
console.log(`ARQUIVO ${relatorio.arquivo}  ${relatorio.tamanhoMB} MB  gerador: ${relatorio.gerador}`);
console.log(`nós ${relatorio.nos} · malhas ${relatorio.malhas} · materiais ${relatorio.materiais} · texturas ${relatorio.texturas} · skins ${relatorio.skins.length} · animações ${relatorio.animacoes.length} · ext ${relatorio.extensoes.join(",") || "-"}`);
console.log(`CAIXA GERAL (m) dim ${relatorio.caixaGeral.dim.join(" × ")}  y ${relatorio.caixaGeral.min[1]}..${relatorio.caixaGeral.max[1]}`);
relatorio.skins.forEach((s) => console.log(`skin ${s.nome}: ${s.juntas} juntas, raiz ${s.raiz}`));
console.log("\nHIERARQUIA\n" + relatorio.hierarquia.slice(0, 120).join("\n") + (relatorio.hierarquia.length > 120 ? `\n… +${relatorio.hierarquia.length - 120}` : ""));
console.log("\nPARTES (dim x×y×z em m · tris · enchimento · palpite)");
relatorio.partes.sort((a, b) => b.dim[1] * b.dim[0] * b.dim[2] - a.dim[1] * a.dim[0] * a.dim[2]).slice(0, 60).forEach((p) => console.log(`${(p.nome || "?").padEnd(26)} ${p.dim.join("×").padEnd(18)} c=(${p.centro.join(",")}) ${String(p.tris).padStart(6)}t fill ${p.enchimento}  ${p.palpite}${p.materiais[0] ? "  " + p.materiais[0].cor : ""}`));
