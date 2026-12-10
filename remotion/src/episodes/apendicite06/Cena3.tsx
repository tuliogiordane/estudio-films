// Ep. 06 (Apendicite), CENA 3 = "dor" (plano 04c, "C1 · A dor", cena 3; decupagem beat "dor").
// Pipo deitado na maca do consultório (cenario_sala_v1, encosto regulado para ele por `NaMaca`), mão DIREITA sobre o umbigo
// (a cena 4, barriga de vidro, começa com a mão no mesmo lugar), cara de dor leve, voz fraquinha.
// PP em plongée leve, câmera ESTÁTICA, vinda do pé da maca: olhar de cima reforça que ele é pequeno. Lente ~35 mm.
// Só o Pipo no quadro (sem Lupa/Zeca: não cabia sem tirar o centro dele). Sem rótulo. `tick` no quadro 3.
//   npx remotion still src/index.ts Apendicite-Cena3 out/ep06/cena3-f0.png --frame=0
// TODO(voz): a fala do Pipo ainda não foi gerada. A legenda e a boca usam uma temporização estimada (1,9 s).
//   Quando houver public/voice/apendicite/pt-v4/dor.mp3 + .words.json, trocar FALA_ESTIMADA pelo JSON e ligar o <Audio>.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CAST_SCALE, solveTwoBone, type Pose } from "../../brand/Cast3D";
import { camRosto, Cenario3D, encostoPara, NaMaca } from "../../brand/CenarioTeste";
import { autoBlink, visemesFromWords, type Morphs, type WordTiming } from "../../brand/expressions";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";

const FPS = 30;
export const APENDICITE_CENA3_FRAMES = 57;
type V3 = [number, number, number];

const TEXTO = "Dói bem aqui.";
/** Temporização estimada (sem voz ainda): mesma regra das cenas 1 e 2, fala lenta e baixinha. */
const FALA_ESTIMADA: { text: string; words: WordTiming[] } = (() => {
  const ws = TEXTO.split(" ");
  const ini = 0.2;
  const fim = 1.55;
  const peso = ws.map((w) => w.replace(/[^\p{L}]/gu, "").length + 1.5 + (/[,.]$/.test(w) ? 3 : 0));
  const tot = peso.reduce((a, b) => a + b, 0);
  let t = ini;
  return {
    text: TEXTO,
    words: ws.map((w, i) => {
      const d = ((fim - ini) * peso[i]) / tot;
      const pausa = /[,.]$/.test(w) ? 0.22 : 0.04;
      const out = { t, d: d - pausa, text: w.replace(/[,.?]/g, "") };
      t += d;
      return out;
    }),
  };
})();

const Cam: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/** Umbigo do pipo_v3 no espaço do modelo (em pé): logo acima do cós do macacão (y 0,50), frente da barriga em z ≈ 0,085. */
export const UMBIGO_PIPO: V3 = [0, 0.545, 0.085];

// ---------------------------------------------------------------------------------------------------------------
// MÃOS. O pipo_v3 não tem ossos de dedo nem morphs: cada mão é uma peça rígida presa ao osso hand.L/R, com os dedos
// esticados (pose de repouso, braço caído: dedos para -y, palma para o corpo, polegar para a frente +z).
// Para a mão parecer relaxada, os dedos são dobrados AQUI, só nesta cena, numa cópia da geometria (o GLB não muda):
// curvatura constante a partir dos nós dos dedos, mais no mindinho que no indicador, e o polegar chega um pouco para a palma.
// A mão direita é posta pela palma: o centro da palma vai para `palma` (espaço do modelo) com a palma virada para `normal`,
// os dedos seguem a linha do antebraço (punho reto), com um leve desvio para o lado do mindinho e um leve dobrar do punho.
// ---------------------------------------------------------------------------------------------------------------
const nomeOsso = (n: string) => n.replace(/[.\s_]/g, "");
const GRAU = Math.PI / 180;
/** Medidas da mão do pipo_v3 (espaço de repouso do GLB). */
const MAO = { noDedos: 0.403, ponta: 0.377, eixoDedos: 0.14, eixoPalma: 0.147, polegarZ: 0.012, polegarTopo: 0.44, separaPolegar: 0.021 };
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Dobra os dedos (graus na ponta do dedo médio) e chega o polegar para a palma. `s` = +1 mão direita (palma para +x), -1 esquerda. */
export const dobrarDedos = (mesh: THREE.Mesh, s: 1 | -1, curl: number, polegar: number) => {
  const chave = `${curl}|${polegar}`;
  if (mesh.userData.dedos === chave) return;
  const orig: THREE.BufferGeometry = mesh.userData.geoOriginal ?? mesh.geometry;
  mesh.userData.geoOriginal = orig;
  const g = orig.clone();
  const P = g.attributes.position as THREE.BufferAttribute;
  const Nn = g.attributes.normal as THREE.BufferAttribute;
  const L = MAO.noDedos - MAO.ponta;
  const x0 = -s * MAO.eixoDedos;
  const xp = -s * MAO.eixoPalma;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i);
    let y = P.getY(i);
    let z = P.getZ(i);
    let nx = Nn.getX(i);
    let ny = Nn.getY(i);
    let nz = Nn.getZ(i);
    // polegar (lado +z, acima dos nós dos dedos): gira em torno de um eixo vertical na base, para o lado da palma
    if (polegar && y > MAO.noDedos - 0.004 && y < MAO.polegarTopo && z > MAO.polegarZ) {
      const a = polegar * GRAU * sstep(MAO.polegarZ, MAO.polegarZ + 0.01, z) * sstep(MAO.polegarTopo, MAO.polegarTopo - 0.01, y);
      const u = s * (x - xp);
      const w = z - MAO.polegarZ;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      x = xp + s * (u * c + w * sn);
      z = MAO.polegarZ - u * sn + w * c;
      const nu = s * nx;
      nx = s * (nu * c + nz * sn);
      nz = -nu * sn + nz * c;
    }
    // dedos: dobra com curvatura constante a partir dos nós (y < noDedos), para o lado da palma
    if (y < MAO.noDedos && z < MAO.separaPolegar) {
      const cascata = 1 + 0.35 * Math.min(1, Math.max(-1, -z / 0.017)); // mindinho (−z) dobra mais que o indicador
      const R = L / (curl * GRAU * cascata);
      const d = MAO.noDedos - y;
      const phi = d / R;
      const u = s * (x - x0);
      const r = R - u;
      x = x0 + s * (R - r * Math.cos(phi));
      y = MAO.noDedos - r * Math.sin(phi);
      const nu = s * nx;
      const nd = -ny;
      const c = Math.cos(phi);
      const sn = Math.sin(phi);
      nx = s * (nu * c + nd * sn);
      ny = -(-nu * sn + nd * c);
    }
    P.setXYZ(i, x, y, z);
    Nn.setXYZ(i, nx, ny, nz);
  }
  P.needsUpdate = true;
  Nn.needsUpdate = true;
  g.computeBoundingSphere();
  mesh.geometry = g;
  mesh.userData.dedos = chave;
};

export type MaoNaBarriga = {
  /** Centro da palma (espaço do modelo). */
  palma: V3;
  /** Para onde a palma olha (espaço do modelo): para dentro da barriga. */
  normal: V3;
  /** Desvio do punho para o lado do mindinho (graus, natural 5–15). */
  desvio: number;
  /** Dobra do punho para o lado da palma (graus; negativo levanta os dedos). */
  flexao: number;
  cotovelo: V3;
};
/** Centro da palma da mão direita no espaço do osso hand.R (repouso: x = palma, y = dedos). */
const PALMA_LOCAL = new THREE.Vector3(0.012, 0.024, -0.003);

export const posarMaoDireita = (root: THREE.Object3D, m: MaoNaBarriga, log?: boolean) => {
  let hand: THREE.Object3D | undefined;
  root.traverse((o) => {
    if (!hand && (o as THREE.Bone).isBone && nomeOsso(o.name) === "handR") hand = o;
  });
  const fore = hand?.parent;
  const upper = fore?.parent;
  if (!hand || !fore || !upper) return;
  const rootQ = root.getWorldQuaternion(new THREE.Quaternion());
  const N = new THREE.Vector3(...m.normal).normalize();
  const Q = new THREE.Quaternion();
  const quadro = () => {
    root.updateMatrixWorld(true);
    const e = root.worldToLocal(fore.getWorldPosition(new THREE.Vector3()));
    const w = root.worldToLocal(hand!.getWorldPosition(new THREE.Vector3()));
    const ante = w.clone().sub(e).normalize();
    const F = ante.clone().sub(N.clone().multiplyScalar(ante.dot(N))).normalize().applyAxisAngle(N, m.desvio * GRAU);
    F.multiplyScalar(Math.cos(m.flexao * GRAU)).add(N.clone().multiplyScalar(Math.sin(m.flexao * GRAU))).normalize();
    const X = N.clone().sub(F.clone().multiplyScalar(N.dot(F))).normalize();
    const Z = X.clone().cross(F);
    Q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, F, Z));
    return { ante, X, F, Z, e, w };
  };
  for (let i = 0; i < 5; i++) {
    quadro();
    const alvo = new THREE.Vector3(...m.palma).sub(PALMA_LOCAL.clone().applyQuaternion(Q));
    solveTwoBone(root, upper, fore, hand, alvo.toArray() as V3, m.cotovelo);
  }
  const k = quadro();
  const pq = fore.getWorldQuaternion(new THREE.Quaternion());
  hand.quaternion.copy(pq.invert().multiply(rootQ.clone().multiply(Q)));
  hand.updateMatrixWorld(true);
  if (log) {
    // ângulos do punho: antebraço visto no quadro da mão
    const fl = Math.asin(Math.max(-1, Math.min(1, k.ante.dot(k.X)))) / GRAU;
    const dv = Math.asin(Math.max(-1, Math.min(1, k.ante.dot(k.Z)))) / GRAU;
    const ombro = root.worldToLocal(upper.getWorldPosition(new THREE.Vector3()));
    console.log(`[maoMundo] ${hand.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(3))}`);
    console.log(`[mao] ombro ${ombro.toArray().map((v) => v.toFixed(3))} cotovelo ${k.e.toArray().map((v) => v.toFixed(3))} pulso ${k.w.toArray().map((v) => v.toFixed(3))} flexao-punho ${fl.toFixed(1)} desvio ${dv.toFixed(1)} dedos ${k.F.toArray().map((v) => v.toFixed(2))}`);
  }
};

/** Mão direita sobre o umbigo: palma um pouco à direita do umbigo (lado dele), deitada no macacão. */
// Palma um pouco virada para o meio do corpo (abraça o lado direito da barriga); cotovelo encostado no flanco.
// O Pipo tem barriga alta e antebraço curto: com o cotovelo no colchão o antebraço ficaria em pé e o punho dobrado demais.
export const MAO_R: MaoNaBarriga = { palma: [-0.012, 0.548, 0.087], normal: [0.4, 0.05, -1], desvio: 6, flexao: 2, cotovelo: [-0.35, 0.6, -0.2] };
export const CURL_R = 42;
export const CURL_L = 55;
/** Braço esquerdo largado ao lado do corpo: o pulso desce até o colchão (o braço de repouso fica no ar) e o cotovelo dobra um pouco. */
export const PULSO_L: V3 = [0.165, 0.455, -0.04];
export const COTOVELO_L: V3 = [0.4, 0.62, -0.1];
/** Mão esquerda meio virada para baixo (pronação de 70°): dorso para cima, dedos dobrados encostando no colchão. */
export const MAO_L: V3 = [0, 70, 0];

export const ApendiciteCena3: React.FC<{ debugCam?: { position: V3; target: V3; fov: number }; marca?: boolean; mao?: Partial<MaoNaBarriga>; curl?: number; curlL?: number; polegar?: number; maoL?: V3; pulsoL?: V3; log?: boolean }> = ({ debugCam, marca, mao, curl = CURL_R, curlL = CURL_L, polegar = 22, maoL = MAO_L, pulsoL = PULSO_L, log }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const g = encostoPara("pipo_v3");

  // respiração curta e leve (dor) — só no tronco, a mão acompanha porque o alvo está no espaço do modelo
  const resp = Math.sin((f / FPS) * 0.55 * 2 * Math.PI);
  const pose: Pose = {
    spine: [g + 0.8 * resp, 0, 0],
    head: [-g * 0.5 + 32, 0, -5], // queixo um pouco para baixo (olha a barriga) e cabeça inclinada para o lado dele
    "hand.L": maoL,
  };
  const m: MaoNaBarriga = { ...MAO_R, ...mao };
  const posar = (root: THREE.Object3D) => {
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (o.name === "hand_R") dobrarDedos(mesh, 1, curl, polegar);
      if (o.name === "hand_L") dobrarDedos(mesh, -1, curlL, polegar * 0.6);
    });
    posarMaoDireita(root, m, log);
  };

  // dor leve: ponta de dentro da sobrancelha levantada, olhos um pouco baixos e meio fechados, boca pequena
  const BOCA = visemesFromWords(FALA_ESTIMADA.words, FPS);
  const base: Morphs = { browSad: 1, small: 0.6, frown: 0.55, squint: 0.38, lookDown: 0.65, blink: autoBlink(f, FPS, 59) };
  const rosto = falando(base, f, BOCA, 0.45); // voz fraquinha: boca abre pouco

  const cab = camRosto("pipo_v3").target; // centro da cabeça (mundo)
  const CAM_ALVO: V3 = [cab[0], cab[1], cab[2] + 0.47];
  const CAM_POS: V3 = [CAM_ALVO[0] + 0.32, CAM_ALVO[1] + 1.7, CAM_ALVO[2] + 1.48];
  if (log) console.log(`[cam] alvo ${CAM_ALVO.map((v) => v.toFixed(3))} pos ${CAM_POS.map((v) => v.toFixed(3))}`);

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        {debugCam ? <Cam {...debugCam} /> : <Cam position={CAM_POS} target={CAM_ALVO} fov={36} />}
        <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
        <ambientLight intensity={0.32} />
        <directionalLight position={[2.5, 6, 4]} intensity={1.4} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={30} shadow-bias={-0.0004} />
        {/* luz quente e suave por cima do rosto (ternura), vinda do lado da câmera */}
        <pointLight position={[cab[0] + 0.5, cab[1] + 1.2, cab[2] + 0.9]} intensity={1.6} distance={4} color="#ffe9c4" />
        <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={g} />
        <group scale={CAST_SCALE}>
          <NaMaca
            id="pipo_v3"
            encostoGraus={g}
            morphs={rosto}
            pose={pose}
            ik={{ "hand.L": { target: pulsoL, pole: COTOVELO_L } }}
            onPosed={posar}
          >
            {marca ? (
              <mesh position={UMBIGO_PIPO}><sphereGeometry args={[0.012, 12, 8]} /><meshBasicMaterial color="#ff00ff" depthTest={false} /></mesh>
            ) : null}
          </NaMaca>
        </group>
      </ThreeCanvas>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,.35) 0%, rgba(3,40,44,0) 14%, rgba(3,40,44,0) 72%, rgba(3,40,44,.5) 100%)" />
      <Legenda texto={FALA_ESTIMADA.text} palavras={FALA_ESTIMADA.words} />
      <Sequence from={3} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.2} /></Sequence>
    </AbsoluteFill>
  );
};
