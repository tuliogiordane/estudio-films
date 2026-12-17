// Ep. 08: MAQUETE DE ENCANAMENTO (rim direito, ureter e bexiga em vidro) com a urina em bolinhas menta.
// Base anatômica: organs.glb (Org_Kidney_R, Org_Ureter_R, Org_Bladder, Hid_Org_KidneyStone; BodyParts3D CC BY 4.0): mesmas cores e
// mesma disposição (rim alto e para fora, ureter descendo para a linha do meio, bexiga embaixo). No GLB o rim é um elipsoide e o
// ureter tem 6 cm (comprimido); aqui a maquete é refeita em código com proporção de livro (rim ~11 cm, ureter ~2,5x o rim) e
// silhueta de feijão, porque o ureter precisa apertar em ondas, inchar em volta da pedra e receber o tubo fino.
// Vista: o espectador está ATRÁS do Nico (rim direito à direita do quadro); a linha do meio (coluna, bexiga) fica à ESQUERDA (-x).
// Unidades da maquete: o rim tem ~1,9 de altura. Topo do rim y≈3,35; fundo da bexiga y≈-3,5.
import React, { useMemo } from "react";
import * as THREE from "three";
import { BEXIGA, clamp01, MENTA, MENTA_CLARO, RIM, rnd, suave, Tubo, URETER, Vidro, type Cam, type V3 } from "./comum";
import { PedraCristal, PedraPedacos } from "./Pedra";
import { TuboFino } from "./TuboFino";

/* ───────────── caminho da urina (cálice → pelve → ureter → bexiga) ───────────── */
const PTS: V3[] = [
  [0.3, 2.95, 0.0], // cálice superior (onde a pedra nasce)
  [0.12, 2.55, 0.02],
  [-0.08, 2.22, 0.04], // pelve renal
  [-0.36, 1.86, 0.06], // junção pelve-ureter (sai do hilo)
  [-0.52, 1.1, 0.14],
  [-0.6, 0.2, 0.24], // cruza a borda da pelve (vai um pouco para a frente)
  [-0.74, -0.7, 0.18],
  [-0.96, -1.5, 0.06],
  [-1.16, -2.08, 0.0], // entra na bexiga (junção ureter-bexiga, ponto mais estreito)
  [-1.34, -2.6, 0.0], // dentro da bexiga
];
const CURVA = new THREE.CatmullRomCurve3(PTS.map((p) => new THREE.Vector3(...p)), false, "centripetal");
export const COMPRIMENTO_CAMINHO = CURVA.getLength();
/** Ponto do caminho em u (0 = cálice superior, 1 = dentro da bexiga), por comprimento de arco. */
export const pontoCaminho = (u: number): V3 => {
  const v = CURVA.getPointAt(Math.min(1, Math.max(0, u)));
  return [v.x, v.y, v.z];
};
const tangente = (u: number) => CURVA.getTangentAt(Math.min(1, Math.max(0, u)));
const uMaisPerto = (p: V3) => {
  let best = 0, bd = 1e9;
  for (let i = 0; i <= 800; i++) {
    const q = pontoCaminho(i / 800);
    const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    if (d < bd) (bd = d), (best = i / 800);
  }
  return best;
};

/* ───────────── bexiga ───────────── */
export const BEXIGA_C: V3 = [-1.45, -2.86, 0];
const BEXIGA_R: V3 = [0.82, 0.64, 0.62];
const dentroBexiga = (p: V3) => ((p[0] - BEXIGA_C[0]) / BEXIGA_R[0]) ** 2 + ((p[1] - BEXIGA_C[1]) / BEXIGA_R[1]) ** 2 + ((p[2] - BEXIGA_C[2]) / BEXIGA_R[2]) ** 2 < 1;

/** u onde o ureter sai do rim (junção pelve-ureter) e onde entra na bexiga. */
export const U_INI = uMaisPerto(PTS[3]);
export const U_FIM = (() => {
  for (let i = 0; i <= 800; i++) if (dentroBexiga(pontoCaminho(i / 800))) return i / 800 + 0.004;
  return 0.97;
})();
/** u recomendado para a pedra travar (junção ureter-bexiga, o ponto mais estreito: onde a pedra mais trava). */
export const U_TRAVA = U_INI + (U_FIM - U_INI) * 0.72;

/* ───────────── rim (feijão) ───────────── */
export const RIM_C: V3 = [0.22, 2.38, 0];
const RIM_GIRO = 0.2; // polo de cima um pouco mais perto da coluna
const geoRim = (() => {
  const g = new THREE.SphereGeometry(1, 56, 40);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 0.6;
    const y = p.getY(i) * 0.98;
    const z = p.getZ(i) * 0.38;
    // hilo: o lado de dentro (-x) afunda no meio (forma de feijão)
    if (x < 0) x *= 1 - 0.55 * Math.exp(-((y / 0.42) ** 2)) * Math.min(1, -x / 0.25);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  g.rotateZ(RIM_GIRO);
  return g;
})();
export const GEO_RIM = geoRim;
const geoBexiga = (() => {
  const g = new THREE.SphereGeometry(1, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const ach = y > 0 ? 0.82 : 1; // topo um pouco achatado
    p.setXYZ(i, p.getX(i) * BEXIGA_R[0], y * BEXIGA_R[1] * ach, p.getZ(i) * BEXIGA_R[2]);
  }
  g.computeVertexNormals();
  return g;
})();

/** Tubo de raio variável ao longo do caminho. */
const geoTuboVariavel = (u0: number, u1: number, raio: (u: number) => number, n = 150, m = 22) => {
  const pos: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const bin = new THREE.Vector3();
  let prevN = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    const c = pontoCaminho(u);
    const t = tangente(u);
    // quadro que não gira: projeta o normal anterior no plano da seção
    nrm.copy(prevN).sub(up.copy(t).multiplyScalar(prevN.dot(t))).normalize();
    if (nrm.lengthSq() < 0.5) nrm.set(0, 0, 1);
    bin.crossVectors(t, nrm).normalize();
    prevN = nrm.clone();
    const r = raio(u);
    for (let j = 0; j < m; j++) {
      const a = (j / m) * Math.PI * 2;
      pos.push(c[0] + r * (Math.cos(a) * nrm.x + Math.sin(a) * bin.x), c[1] + r * (Math.cos(a) * nrm.y + Math.sin(a) * bin.y), c[2] + r * (Math.cos(a) * nrm.z + Math.sin(a) * bin.z));
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * m + j, b = i * m + ((j + 1) % m), c = (i + 1) * m + j, d = (i + 1) * m + ((j + 1) % m);
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/* ───────────── medidas ───────────── */
/** Raio externo do ureter relaxado. */
export const R_URETER = 0.12;
/** Raio da pedra que trava (maior que a luz do ureter) e da pedrinha que passa. */
export const R_PEDRA = 0.19;
export const R_PEDRINHA = 0.085;
const R_BOLINHA = 0.048;
const N_BOLINHAS = 46;
const ESPACO_FILA = (R_BOLINHA * 0.62) / COMPRIMENTO_CAMINHO;

/** Raio da pelve/cálices (funil dentro do rim) em u < U_INI. */
const raioPelve = (u: number) => {
  const k = clamp01(u / U_INI);
  return 0.09 + 0.12 * Math.sin(Math.PI * Math.min(1, k * 1.15)) + (k > 0.85 ? (R_URETER - 0.09) * (k - 0.85) / 0.15 : 0);
};

export type MaqueteProps = {
  /** Opacidade geral (entrada da maquete). */
  vidro?: number;
  /** Distância acumulada da urina, em "caminhos inteiros" (ex.: 0,22 por segundo). Para a urina parar, pare de somar. */
  avanco?: number;
  /** Valor de `avanco` no instante em que a pedra travou. `null` = sem trava (urina livre, atravessa a pedra se ela passar). */
  travaEm?: number | null;
  /** Visibilidade das bolinhas de urina (0..1). */
  fluxo?: number;
  /** Posição da pedra no caminho (0 = cálice superior; U_INI = sai do rim; U_TRAVA = onde trava; U_FIM = bexiga). */
  pedraU?: number;
  /** Raio da pedra (R_PEDRA trava; R_PEDRINHA passa). */
  pedraRaio?: number;
  /** Nascimento da pedra (0..1: cresce do nada no cálice). 0 = sem pedra. */
  pedraNasce?: number;
  /** Aperto do ureter em ondas (intensidade 0..1) e fase acumulada (cada número inteiro = uma onda, de cima até a pedra). */
  ondas?: number;
  fase?: number;
  /** Inchaço acima da pedra (urina represada), 0..1. */
  dilata?: number;
  /** Quebra (0..1, ver PedraPedacos) e quanto os pedacinhos já desceram (0..1). */
  quebra?: number;
  pulso?: number;
  pedacosDescem?: number;
  /** Tubo fino subindo pela bexiga e pelo ureter até a pedra (0..1). */
  tubo?: number;
  /** Luz na ponta do tubo ao tocar (0..1). */
  toque?: number;
  /** Pedrinhas paradas no rim que não doem (cena 7), 0..1. */
  pedrinhasRim?: number;
  /** Realce de um órgão (para o rótulo da vez). */
  destaque?: "rim" | "ureter" | "bexiga" | null;
};

/** Posições (u) das bolinhas, com fila atrás da pedra quando travada. Determinístico. */
const posicoesBolinhas = (avanco: number, travaEm: number | null, pedraU: number): { u: number; i: number }[] => {
  const base = Array.from({ length: N_BOLINHAS }, (_, i) => (i + 0.35 * rnd(i)) / N_BOLINHAS);
  if (travaEm === null) return base.map((b, i) => ({ u: (((b + avanco) % 1) + 1) % 1, i }));
  const delta = Math.max(0, avanco - travaEm);
  const limite = pedraU - ESPACO_FILA * 1.6 - (R_PEDRA / COMPRIMENTO_CAMINHO) * 0.9;
  const rio: { u: number; i: number }[] = [];
  const fila: { v: number; i: number }[] = [];
  base.forEach((b0, i) => {
    const b = (((b0 + travaEm) % 1) + 1) % 1;
    const w = b + delta;
    if (b > pedraU) {
      // já tinha passado: escoa para a bexiga; depois volta lá em cima (urina nova) e entra na fila
      if (w < 1) rio.push({ u: w, i });
      else fila.push({ v: w - 1 - Math.floor(w - 1), i });
    } else fila.push({ v: w, i });
  });
  fila.sort((a, b) => b.v - a.v);
  let teto = limite;
  for (const f of fila) {
    const u = Math.min(f.v, teto);
    rio.push({ u, i: f.i });
    teto = u - ESPACO_FILA;
  }
  return rio;
};

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();

export const Maquete: React.FC<MaqueteProps> = ({
  vidro = 1,
  avanco = 0,
  travaEm = null,
  fluxo = 1,
  pedraU = 0.02,
  pedraRaio = R_PEDRA,
  pedraNasce = 0,
  ondas = 0,
  fase = 0,
  dilata = 0,
  quebra = 0,
  pulso = 1,
  pedacosDescem = 0,
  tubo = 0,
  toque = 0,
  pedrinhasRim = 0,
  destaque = null,
}) => {
  const temPedra = pedraNasce > 0.001;
  const pr = pedraRaio * (0.15 + 0.85 * clamp01(pedraNasce));
  const uPedra = pedraU;
  const fr = clamp01(fase - Math.floor(fase));
  const centroOnda = U_INI + 0.02 + fr * Math.max(0.02, uPedra - U_INI - 0.06);
  const forcaOnda = ondas * Math.sin(Math.PI * fr);
  const larg = (pr * 1.7) / COMPRIMENTO_CAMINHO;

  const raio = (u: number) => {
    let r = R_URETER;
    if (temPedra && quebra < 0.25 && u < uPedra) r *= 1 + 0.38 * dilata * suave(U_INI, U_INI + 0.08, u) * (1 - suave(uPedra - 0.02, uPedra, u));
    r *= 1 - 0.5 * forcaOnda * Math.exp(-(((u - centroOnda) / 0.03) ** 2));
    if (temPedra && quebra < 0.25 && uPedra > U_INI) r = Math.max(r, (pr + 0.035) * Math.exp(-(((u - uPedra) / larg) ** 4)));
    // depois da quebra: o inchaço vai murchando enquanto os pedacinhos descem
    if (temPedra && quebra >= 0.25 && uPedra > U_INI) r = Math.max(r, (pr + 0.02) * (1 - pedacosDescem) * Math.exp(-(((u - uPedra) / (larg * 1.4)) ** 4)));
    // a junção com a bexiga é mais estreita
    r *= 1 - 0.12 * suave(U_FIM - 0.07, U_FIM - 0.01, u);
    return r;
  };
  const chave = `${uPedra.toFixed(4)}|${pr.toFixed(4)}|${dilata.toFixed(3)}|${forcaOnda.toFixed(3)}|${centroOnda.toFixed(4)}|${temPedra}|${quebra >= 0.25}|${pedacosDescem.toFixed(3)}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geoUreter = useMemo(() => geoTuboVariavel(U_INI - 0.03, U_FIM, raio), [chave]);
  const geoPelve = useMemo(() => geoTuboVariavel(0.0, U_INI, raioPelve, 50, 22), []);
  const calices = useMemo<V3[][]>(
    () => [
      [pontoCaminho(U_INI * 0.55), [0.18, 2.05, 0.03], [0.34, 1.72, 0.0]],
      [pontoCaminho(U_INI * 0.55), [0.28, 2.38, 0.02], [0.5, 2.35, 0.0]],
    ],
    [],
  );

  // bolinhas de urina
  const bolinhas = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 14, 10);
    const mat = new THREE.MeshStandardMaterial({ color: MENTA, emissive: MENTA, emissiveIntensity: 0.55, roughness: 0.3, transparent: true, depthWrite: false });
    const mesh = new THREE.InstancedMesh(geo, mat, N_BOLINHAS);
    mesh.renderOrder = 30;
    mesh.frustumCulled = false;
    return mesh;
  }, []);
  const lista = posicoesBolinhas(avanco, temPedra && quebra < 0.25 ? travaEm : null, uPedra);
  for (let k = 0; k < N_BOLINHAS; k++) {
    const b = lista[k];
    if (!b) {
      bolinhas.setMatrixAt(k, _m.makeScale(0, 0, 0));
      continue;
    }
    const c = pontoCaminho(b.u);
    const dentroRim = b.u < U_INI;
    const naFila = travaEm !== null && quebra < 0.25 && b.u > uPedra - 0.12 && b.u < uPedra;
    const off = dentroRim ? 0.08 : naFila ? 0.03 + 0.06 * rnd(b.i + 13) * (0.5 + 0.5 * dilata) : 0.035;
    const a = rnd(b.i + 7) * Math.PI * 2;
    // some ao entrar na bexiga (vira "nível" lá dentro) e nasce devagar no cálice
    const esc = R_BOLINHA * suave(0, 0.04, b.u) * (1 - suave(U_FIM + 0.005, 1, b.u)) * (0.85 + 0.3 * rnd(b.i + 3));
    _p.set(c[0] + Math.cos(a) * off, c[1] + Math.sin(a) * off * 0.6, c[2] + Math.sin(a) * off);
    _s.setScalar(Math.max(0, esc));
    bolinhas.setMatrixAt(k, _m.compose(_p, _q, _s));
  }
  bolinhas.instanceMatrix.needsUpdate = true;
  (bolinhas.material as THREE.MeshStandardMaterial).opacity = clamp01(fluxo) * vidro;

  const pPedra = pontoCaminho(uPedra);
  const giroPedra = uPedra * 14;

  const tuboPts = useMemo(() => caminhoTubo(uPedra), [uPedra]);

  const real = (o: "rim" | "ureter" | "bexiga") => (destaque === o ? 1.6 : destaque ? 0.7 : 1);
  const desvio = (i: number): V3 => {
    const u = uPedra + pedacosDescem * (0.05 + 0.5 * rnd(i + 21)) * (U_FIM - uPedra);
    const p = pontoCaminho(Math.min(U_FIM + 0.03, u));
    return [p[0] - pPedra[0], p[1] - pPedra[1], p[2] - pPedra[2]];
  };

  if (vidro <= 0.001) return null;
  return (
    <group>
      {/* rim */}
      <group position={RIM_C}>
        <Vidro geo={geoRim} cor={RIM} opacidade={0.3 * vidro * real("rim")} brilhoInterno={0.35 * real("rim")} ordem={10} corContorno={destaque === "rim" ? MENTA_CLARO : "#ffe1da"} />
      </group>
      {/* pelve e cálices (onde a urina se junta dentro do rim) */}
      <Vidro geo={geoPelve} cor={URETER} opacidade={0.4 * vidro} contorno={1} ordem={14} brilhoInterno={0.3} />
      {calices.map((c, i) => (
        <Tubo key={i} pts={c} r={0.07} cor={URETER} opacidade={0.45 * vidro} brilho={false} suaviza ordem={13} />
      ))}
      {/* ureter */}
      <Vidro geo={geoUreter} cor={URETER} opacidade={0.36 * vidro * real("ureter")} contorno={1.05} brilhoInterno={0.35 * real("ureter")} ordem={16} corContorno={destaque === "ureter" ? MENTA_CLARO : "#fff3d6"} />
      {/* bexiga */}
      <group position={BEXIGA_C}>
        <Vidro geo={geoBexiga} cor={BEXIGA} opacidade={0.3 * vidro * real("bexiga")} brilhoInterno={0.35 * real("bexiga")} ordem={18} corContorno={destaque === "bexiga" ? MENTA_CLARO : "#ffe6dc"} />
        {/* urina já na bexiga: um nível menta calmo */}
        <mesh position={[0, -0.28, 0]} scale={[0.7, 0.3, 0.52]} renderOrder={19}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.4} transparent opacity={0.45 * clamp01(fluxo) * vidro} depthWrite={false} />
        </mesh>
      </group>
      <primitive object={bolinhas} />
      {/* pedrinhas silenciosas no rim (cena 7) */}
      {pedrinhasRim > 0.001
        ? ([[0.42, 2.0, 0.05], [0.36, 2.78, 0.0]] as V3[]).map((p, i) => <PedraCristal key={i} semente={i + 30} pos={p} raio={0.07 * suave(0, 1, pedrinhasRim)} />)
        : null}
      {/* a pedra (inteira ou em pedaços) */}
      {temPedra ? (
        quebra > 0.001 ? (
          <PedraPedacos pos={pPedra} raio={pr} quebra={quebra} pulso={pulso} espalha={1.05 - 0.55 * pedacosDescem} desvio={pedacosDescem > 0 ? desvio : undefined} />
        ) : (
          <PedraCristal pos={pPedra} raio={pr} giro={giroPedra} />
        )
      ) : null}
      {/* tubo fino (ureteroscópio estilizado) */}
      <TuboFino pts={tuboPts} progresso={tubo} toque={toque} />
    </group>
  );
};

/** Caminho do tubo fino: entra por baixo da bexiga (a uretra fica fora do quadro), cruza a bexiga e sobe pelo ureter até
 * logo abaixo da pedra em `uPedra`. */
export const caminhoTubo = (uPedra: number): V3[] => {
  const alvo = Math.min(U_FIM - 0.01, Math.max(U_INI, uPedra + (R_PEDRA * 1.25) / COMPRIMENTO_CAMINHO));
  const pts: V3[] = [
    [BEXIGA_C[0] - 0.05, BEXIGA_C[1] - 1.35, 0.0],
    [BEXIGA_C[0] - 0.02, BEXIGA_C[1] - 0.55, 0.0],
    [BEXIGA_C[0] + 0.05, BEXIGA_C[1] + 0.05, 0.0],
  ];
  for (let i = 0; i <= 40; i++) pts.push(pontoCaminho(U_FIM + 0.02 - ((U_FIM + 0.02 - alvo) * i) / 40));
  return pts;
};

/** Âncoras para rótulos (espaço da maquete). */
export const ANCORAS = {
  rim: [RIM_C[0] + 0.62, RIM_C[1] + 0.2, 0] as V3,
  ureter: () => pontoCaminho(U_INI + (U_FIM - U_INI) * 0.4),
  bexiga: [BEXIGA_C[0] - 0.7, BEXIGA_C[1], 0] as V3,
  pedra: (u: number) => pontoCaminho(u),
};

/** Câmeras recomendadas (perfil 3/4, nível do olhar). */
export const CAM_MAQUETE = {
  /** Maquete inteira (cenas 3, 7, 9 abertas). */
  geral: { position: [5.9, 0.2, 15.2], target: [-0.45, -1.1, 0], fov: 38 } as Cam,
  /** Segue um ponto do caminho (travelling lateral / tilt): `dist` ~5 = PD (~50-60 mm). */
  segue: (u: number, dist = 7.5, fov = 32): Cam => {
    const p = pontoCaminho(u);
    return { position: [p[0] + dist * 0.38, p[1] + 0.25, p[2] + dist * 0.92], target: [p[0] - 0.05, p[1] - 0.25, p[2]], fov };
  },
};
