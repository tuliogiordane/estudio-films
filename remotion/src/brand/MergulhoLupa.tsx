// Mergulho de câmera pela lupa (v3, 2026-12-02, pedido do Tulio):
//  • Nico deitado na maca (kit da sala); a Lupa (personagem) de pé ao lado segura a lupa (objeto) deitada sobre a barriga dele.
//  • A câmera começa ALTA, atrás da cabeça da Lupa, e se aproxima por cima do ombro dela: vê a parte de trás da lupa.
//  • Pela lente aparece, ampliada, a parte do corpo que ela focou (a pele da barriga).
//  • A câmera então desce até a lente, que passa a preencher a tela (só o que a lente mostra).
//  • No zoom total a lente revela os órgãos (o corpo vira vidro e os órgãos aparecem), só dentro do vidro.
// Técnica: duas imagens 3D. A (a cena de verdade, com a Lupa e o corpo opaco) e B (a mesma cena com uma câmera de lente mais
// fechada, corpo/órgãos), recortada no contorno do vidro da lupa projetado na tela. Assim a lente ampliada é uma lupa de verdade.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useCallback, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { tween, type V3 } from "../common/anim";
import { FONT } from "../common/fonts";
import { Lights } from "../cataract/BlockKit";
import { CAST_SCALE, Cast3D, type Pose } from "./Cast3D";
import { Cenario3D, NaMaca } from "./CenarioTeste";
import { autoBlink, EXPRESSIONS, type Morphs } from "./expressions";
import { Organs } from "../episodes/vesicula3d/rig";

export const MERGULHO_FRAMES = 300; // 10 s
/** Sentido da inclinação do tronco/cabeça da Lupa (+1 = para a frente). */
const LEAN = 1;
const G = CAST_SCALE;
const MACA_ENCOSTO = 0; // encosto da maca deitado: o corpo fica reto e os órgãos (espaço do modelo) acompanham
const SEM_CAMISA = ["shirt_", "collar_", "placket", "button"]; // "visual de paciente": sem camisa (como no ep. 04)

/** Lupa (personagem): de pé ao lado da maca (lado aberto da sala), de frente para ela, braço direito sobre a barriga do Nico. Metros da sala. */
/** Deslocamento da Lupa (mundo, eixo z, em direção às pernas do paciente) em relação à posição em que o vidro foi medido. */
const LUPA_DZ = 0.1;
const LUPA_POS: V3 = [1.07, 0, -0.571 + LUPA_DZ / CAST_SCALE];
const LUPA_ROT = -Math.PI / 2;
/** Alvo da mão (espaço do modelo da Lupa) e giro da mão: lente deitada sobre a barriga. Ajustado com a sonda (ver log "LENSC"). */
const HAND_TARGET: V3 = [-0.06, 1.076, 0.417]; // punho à altura do vidro, o cabo segue o antebraço (punho reto)
const HAND_ROT: V3 = [90, 0, 180]; // achada por busca (grade de 64 rotações): cabo em linha com o antebraço (cos 0,98) e vidro quase horizontal
const POLE: V3 = [-0.5, 0.9, -0.15];
/** Grade de rotações da mão para a busca (só no modo probe). */
const CANDS: V3[] = [];
for (const x of [0, 90, 180, -90]) for (const y of [0, 90, 180, -90]) for (const z of [0, 90, 180, -90]) CANDS.push([x, y, z]);

/** Centro (mundo) e raio do vidro da lupa deitada: medidos com onPosed (probe). */
const LENS_W: V3 = [0.697, 1.682, -0.789 + LUPA_DZ]; // medido com a Lupa em LUPA_POS sem o deslocamento
/** Normal do plano do vidro (medida pela sonda). */
const LENS_N: V3 = (() => {
  const n: V3 = [-0.251, 0.961, -0.119];
  const k = Math.hypot(...n);
  return [n[0] / k, n[1] / k, n[2] / k];
})();
/** Contorno exato do vidro (quadrado arredondado), em pontos 3D do mundo, tirado da malha `mag_glass` pela sonda (log "HULL").
 * Refazer a medição se a mão, a pose ou o alvo da mão da Lupa mudarem. */
const GLASS_HULL: V3[] = ([[0.723, 1.668, -0.962], [0.709, 1.665, -0.951], [0.661, 1.657, -0.915], [0.592, 1.646, -0.861], [0.544, 1.638, -0.825], [0.531, 1.636, -0.814], [0.531, 1.636, -0.81], [0.54, 1.64, -0.797], [0.574, 1.655, -0.75], [0.624, 1.677, -0.68], [0.658, 1.692, -0.632], [0.668, 1.696, -0.619], [0.672, 1.697, -0.619], [0.685, 1.699, -0.629], [0.733, 1.707, -0.665], [0.802, 1.718, -0.719], [0.849, 1.726, -0.755], [0.863, 1.728, -0.766], [0.863, 1.728, -0.77], [0.854, 1.724, -0.783], [0.82, 1.709, -0.83], [0.77, 1.687, -0.9], [0.736, 1.673, -0.948], [0.726, 1.668, -0.961]] as V3[]).map((p): V3 => [p[0], p[1], p[2] + LUPA_DZ]);
const GLASS_INSET = 0.84; // recua um pouco do aro para a imagem recortada não passar por baixo dele

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const L = LENS_W;

/** Câmera A: alta, atrás da cabeça da Lupa → por cima do ombro → desce até a lente → fica sobre ela. Tempos em quadros (30 fps). */
const CAM = {
  // alta, atrás da cabeça da Lupa e um pouco do lado do braço da lupa (o lado direito dela = -z), para a cabeça não tapar a lente
  start: add(L, [2.0, 2.2, 0.9]),
  mid: add(L, [1.35, 1.75, 0.75]), // por cima do ombro (do lado esquerdo dela), já olhando a parte de trás da lupa
  top: add(L, [LENS_N[0] * 0.75, LENS_N[1] * 0.75, LENS_N[2] * 0.75 + 0.2]),
  end: add(L, [LENS_N[0] * 0.5, LENS_N[1] * 0.5, LENS_N[2] * 0.5]), // por cima da lente, olhando ao longo da normal do vidro
};
const TGT = { start: add(L, [-0.4, -0.4, 0.0]) as V3, lens: L };
export const camMergulho = (f: number): { position: V3; target: V3; fov: number } => {
  const a = tween(f, 0, 100, 0, 1, Easing.inOut(Easing.sin)); // alto atrás da cabeça → perto, por cima do ombro
  const b = tween(f, 100, 190, 0, 1, Easing.inOut(Easing.cubic)); // desce até a lente
  const c = tween(f, 190, 270, 0, 1, Easing.inOut(Easing.sin)); // acomoda sobre o vidro (zoom total)
  const p = mix(mix(mix(CAM.start, CAM.mid, a), CAM.top, b), CAM.end, c);
  const t = mix(mix(TGT.start, TGT.lens, Math.min(1, a * 1.4)), TGT.lens, 1);
  return { position: p, target: t, fov: 42 - 8 * a - 4 * b }; // abre no começo (formato vertical é estreito), fecha ao chegar na lente
};

/** Ampliação da lente (câmera B): sobe devagar. */
const zoomLente = (f: number) => 2.0 - 0.9 * tween(f, 190, 260, 0, 1, Easing.inOut(Easing.sin)); // pele ampliada → vista mais aberta dos órgãos
/** Revelação: pele → corpo de vidro com os órgãos (só dentro da lente). */
const revela = (f: number) => tween(f, 235, 275, 0, 1, Easing.inOut(Easing.sin));

/** Lupa (personagem): olha de perto para a parte de trás da lupa (inclina o tronco e a cabeça), com expressão pensativa → surpresa. */
const poseLupa = (f: number): Pose => {
  const perto = tween(f, 10, 90, 0, 1, Easing.inOut(Easing.sin));
  const sopro = 0.8 * Math.sin(f * 0.1) * perto;
  return { "hand.R": HAND_ROT, spine: [LEAN * (6 + 6 * perto) + sopro, 0, 0], head: [LEAN * (8 + 16 * perto), 0, 0] };
};
const rostoLupa = (f: number): Morphs => {
  const pens = tween(f, 20, 80, 0, 1);
  const sup = tween(f, 215, 245, 0, 1);
  const m: Morphs = {};
  for (const [k, v] of Object.entries(EXPRESSIONS.happy)) m[k] = v * (1 - pens);
  for (const [k, v] of Object.entries(EXPRESSIONS.thinking)) m[k] = (m[k] ?? 0) + v * pens * (1 - sup);
  for (const [k, v] of Object.entries({ browUp: 0.8, wide: 0.6, openSmall: 0.45 })) m[k] = (m[k] ?? 0) + v * sup;
  m.blink = Math.max(m.blink ?? 0, autoBlink(f, 30, 40));
  return m;
};

/** Câmera de uma imagem 3D; `shift` desloca o centro da projeção (NDC) para a lente ampliada cair no mesmo ponto da tela. */
const Cam: React.FC<{ position: V3; target: V3; fov: number; shift?: [number, number] }> = ({ position, target, fov, shift = [0, 0] }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.02;
    camera.far = 80;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] -= shift[0];
    camera.projectionMatrix.elements[9] -= shift[1];
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.lookAt(...target);
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

/** Só deixa aparecer o que está do lado da câmera em relação ao plano do vidro (cabeça, mão, cabo e aro); o que está atrás do vidro
 * (sapatos, pernas) não pode cobrir a imagem da lente. `folga` mantém a espessura do aro (que atravessa o plano). */
const CortaAtrasDoVidro: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const nrm = new THREE.Vector3(...LENS_N);
  const plane = new THREE.Plane(nrm, -nrm.dot(new THREE.Vector3(...LENS_W)) + 0.035);
  gl.clippingPlanes = [plane];
  useLayoutEffect(() => {
    gl.clippingPlanes = [plane];
    return () => {
      gl.clippingPlanes = [];
    };
  });
  return null;
};

/** Quanto de cada grupo de órgãos aparece na revelação (0 a 1; padrão 1). `others` = demais órgãos. */
export type OrgaosMostrados = { liver?: number; others?: number; gb?: number };

/** Cena do Nico na maca; `dentro` mostra o corpo em vidro com os órgãos (imagem B). */
const CenaNico: React.FC<{ corpo: number; orgaos: number; mostrar: OrgaosMostrados; children?: React.ReactNode }> = ({ corpo, orgaos, mostrar, children }) => (
  <>
    <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={MACA_ENCOSTO} />
    <group scale={G}>
      <NaMaca id="nico_v4" encostoGraus={MACA_ENCOSTO} expression="neutral" morphs={{ blink: 0 }} bodyOpacity={corpo} hideExtra={SEM_CAMISA}>
        {orgaos > 0.01 ? <Organs liver={orgaos * (mostrar.liver ?? 1)} others={orgaos * (mostrar.others ?? 1)} gb={orgaos * (mostrar.gb ?? 1)} gbScale={1.25} /> : null}
      </NaMaca>
      {children}
    </group>
  </>
);

const proj = (p: V3, cam: { position: V3; target: V3; fov: number }, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.02, 80);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, ndcX: v.x, ndcY: v.y };
};

/** `orgaos`: o que a lente revela. `som`: liga a trilha sintetizada (public/sfx/mergulho-trilha.wav, 10 s, mesma duração do mergulho).
 * `rotulo`: mostra "quadro N" no canto (só para depuração). A região do corpo (barriga) é fixa: o vidro foi medido nessa posição. */
export const MergulhoLupa: React.FC<{ probe?: boolean; hand?: V3; camOv?: { position: V3; target: V3; fov: number }; orgaos?: OrgaosMostrados; som?: boolean; rotulo?: boolean }> = ({ probe = false, hand, camOv, orgaos: mostrar = {}, som = true, rotulo = false }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camOv ?? camMergulho(frame);
  // busca (probe sem `hand`): cada quadro testa uma rotação da mão da grade CANDS e escreve "CAND <rot>" no log
  const cand = probe && !hand ? CANDS[frame % CANDS.length] : hand;
  const pose = useMemo(() => ({ ...poseLupa(frame), ...(cand ? { "hand.R": cand } : {}) }), [frame, cand]);
  const morphs = rostoLupa(frame);
  const rev = revela(frame);
  const k = zoomLente(frame);

  // Câmera B = a mesma câmera (posição e direção), só com a lente mais fechada (ampliação k), com o centro deslocado para o ponto da
  // lente cair onde está o vidro. Assim a lupa mostra, ampliado, exatamente o que a câmera enxerga POR TRÁS do vidro naquele ângulo:
  // de lado aparece parte do corpo e do entorno; só quando a câmera chega por cima, ao longo da normal, a imagem fica 100% no corpo.
  const c = proj(L, cam, width, height);
  const camB = { position: cam.position, target: cam.target, fov: (2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) / k) * 180) / Math.PI };
  const shift: [number, number] = [c.ndcX * (1 - k), c.ndcY * (1 - k)];

  // contorno do vidro (quadrado arredondado, medido na malha), projetado na tela, para recortar a imagem B
  const poly = useMemo(() => {
    const pts = GLASS_HULL.map((h) => {
      const q: V3 = [L[0] + (h[0] - L[0]) * GLASS_INSET, L[1] + (h[1] - L[1]) * GLASS_INSET, L[2] + (h[2] - L[2]) * GLASS_INSET];
      const p = proj(q, cam, width, height);
      return `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
    });
    return `polygon(${pts.join(",")})`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, width, height]);

  const onPosed = useCallback(
    (root: THREE.Object3D) => {
      if (!probe) return;
      root.updateMatrixWorld(true);
      // pontos do vidro (com o esqueleto) → centro, normal do plano (menor eixo de variação) e raio
      const pts: THREE.Vector3[] = [];
      root.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isMesh || !(m.name.startsWith("lupa_glass") || m.name.startsWith("mag_glass"))) return;
        const pos = m.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const v = new THREE.Vector3().fromBufferAttribute(pos, i);
          if (m.isSkinnedMesh) m.applyBoneTransform(i, v);
          pts.push(v.applyMatrix4(m.matrixWorld));
        }
      });
      const ctr = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, pts.length));
      const cov = new THREE.Matrix3().set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      const e = cov.elements;
      for (const p of pts) {
        const d = p.clone().sub(ctr);
        const a = [d.x, d.y, d.z];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) e[i * 3 + j] += (a[i] * a[j]) / pts.length;
      }
      const power = (ex: number[][]) => {
        let v = new THREE.Vector3(0.3, 0.5, 0.8).normalize();
        for (let k = 0; k < 60; k++) {
          const w = new THREE.Vector3(...[0, 1, 2].map((i) => ex[i][0] * v.x + ex[i][1] * v.y + ex[i][2] * v.z));
          v = w.lengthSq() > 0 ? w.normalize() : v;
        }
        const lam = [0, 1, 2].reduce((s, i) => s + [v.x, v.y, v.z][i] * (ex[i][0] * v.x + ex[i][1] * v.y + ex[i][2] * v.z), 0);
        return { v, lam };
      };
      const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => e[i * 3 + j]));
      const r1 = power(M);
      const M2 = M.map((row, i) => row.map((x, j) => x - r1.lam * [r1.v.x, r1.v.y, r1.v.z][i] * [r1.v.x, r1.v.y, r1.v.z][j]));
      const r2 = power(M2);
      const nrm = r1.v.clone().cross(r2.v).normalize();
      let elbowW: THREE.Vector3 | null = null;
      let wristW: THREE.Vector3 | null = null;
      root.traverse((o) => {
        if (o.name === "handR") wristW = o.getWorldPosition(new THREE.Vector3());
        if (o.name === "forearmR") elbowW = o.getWorldPosition(new THREE.Vector3());
      });
      // contorno convexo do vidro (projetado no plano): pontos 3D do mundo, para recortar a janela com o formato exato
      const ux = r1.v.clone();
      const vx = nrm.clone().cross(ux).normalize();
      const p2 = pts.map((p) => ({ a: p.clone().sub(ctr).dot(ux), b: p.clone().sub(ctr).dot(vx) }));
      p2.sort((p, q) => p.a - q.a || p.b - q.b);
      const cross2 = (o: { a: number; b: number }, p: { a: number; b: number }, q: { a: number; b: number }) => (p.a - o.a) * (q.b - o.b) - (p.b - o.b) * (q.a - o.a);
      const lower: typeof p2 = [];
      for (const p of p2) {
        while (lower.length >= 2 && cross2(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
        lower.push(p);
      }
      const upper: typeof p2 = [];
      for (const p of [...p2].reverse()) {
        while (upper.length >= 2 && cross2(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
        upper.push(p);
      }
      const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
      const step = Math.max(1, Math.floor(hull.length / 40));
      const out = hull.filter((_, i) => i % step === 0).map((h) => {
        const w = ctr.clone().add(ux.clone().multiplyScalar(h.a)).add(vx.clone().multiplyScalar(h.b));
        return `[${w.x.toFixed(3)},${w.y.toFixed(3)},${w.z.toFixed(3)}]`;
      });
      // quanto o cabo segue o antebraço: cos entre (cotovelo→punho) e (punho→centro da lente); 1 = em linha (punho reto)
      let align = NaN;
      if (elbowW && wristW) {
        const fa = (wristW as THREE.Vector3).clone().sub(elbowW as THREE.Vector3).normalize();
        const hd = ctr.clone().sub(wristW as THREE.Vector3).normalize();
        align = fa.dot(hd);
      }
      // eslint-disable-next-line no-console
      console.log(`LENSC rot ${(cand ?? HAND_ROT).join(",")} ${ctr.x.toFixed(3)} ${ctr.y.toFixed(3)} ${ctr.z.toFixed(3)} normal ${nrm.x.toFixed(3)} ${nrm.y.toFixed(3)} ${nrm.z.toFixed(3)} align ${align.toFixed(2)} hullN ${hull.length}`);
      // eslint-disable-next-line no-console
      console.log(`HULL [${out.join(",")}]`);
    },
    [probe, cand],
  );

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {!probe && som ? <Audio src={staticFile("sfx/mergulho-trilha.wav")} volume={0.8} /> : null}
      {/* A: cena de verdade (corpo opaco, Lupa segurando a lupa) */}
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <Cam position={cam.position} target={cam.target} fov={cam.fov} />
        <Lights lamp={[2, 5, 2]} />
        <CenaNico corpo={1} orgaos={0} mostrar={mostrar}>
          <Cast3D
            id="lupa_v3"
            position={LUPA_POS}
            rotY={LUPA_ROT}
            scale={1}
            pose={pose}
            ik={{ "hand.R": { target: HAND_TARGET, pole: POLE } }}
            morphs={morphs}
            expression="happy"
            onPosed={onPosed}
          />
        </CenaNico>
      </ThreeCanvas>
      {/* B: o que a lente mostra (ampliado; pele → órgãos), recortado no vidro */}
      {!probe ? (
        <AbsoluteFill style={{ clipPath: poly }}>
          <ThreeCanvas width={width} height={height} shadows>
            <color attach="background" args={["#0b4a50"]} />
            <Cam position={camB.position} target={camB.target} fov={camB.fov} shift={shift} />
            <Lights lamp={[2, 5, 2]} />
            <CenaNico corpo={1 - 0.88 * rev} orgaos={rev} mostrar={mostrar} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      {/* C: só a Lupa (sem o vidro da lupa), por cima da lente: o que estiver NA FRENTE do vidro (cabeça, mão, cabo, aro) cobre a imagem B */}
      {!probe ? (
        <AbsoluteFill>
          <ThreeCanvas width={width} height={height} shadows>
            <Cam position={cam.position} target={cam.target} fov={cam.fov} />
            <CortaAtrasDoVidro />
            <Lights lamp={[2, 5, 2]} />
            <group scale={G}>
              <Cast3D
                id="lupa_v3"
                position={LUPA_POS}
                rotY={LUPA_ROT}
                scale={1}
                pose={pose}
                ik={{ "hand.R": { target: HAND_TARGET, pole: POLE } }}
                morphs={morphs}
                expression="happy"
                hide={["mag_glass", "mag_shine"]}
              />
            </group>
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      {rotulo ? (
        <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>
          Mergulho da lupa · quadro {frame}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
