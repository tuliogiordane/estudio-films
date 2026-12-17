// Ep. 06 (Apendicite), BLOCO 2: cenas 8 e 9 ("surpresa2a" e "surpresa2b"), UM plano contínuo do órgão isolado.
// CENA 8 · Lupa (popup): "Um tubinho preso ao intestino grosso, bem onde a dor chega."
//   PD, nível do olhar (de frente para o órgão), dolly in suave do intestino grosso inteiro (moldura) até o apêndice.
//   Tele curta (fov 30). Intestino grosso + ceco + apêndice do BodyParts3D (orgaos-apendice.glb), o intestino delgado bem claro
//   e ATRÁS (de fundo). Eco da cena 5: o anel menta abraça o apêndice e encolhe até virar o CONTORNO do apêndice (fixo, sem piscar).
//   Título "APÊNDICE: TUBINHO PRESO AO INTESTINO" no alto; popup da Lupa (cabeça 3D ao vivo, falando) no canto superior
//   esquerdo; mini-silhueta (ponto no lado direito de baixo) no canto superior direito, para não perder a orientação.
// CENA 9 · Lupa (popup): "Ele não tem função essencial conhecida."
//   Continuidade: o dolly desacelera e PARA (câmera parada para ler). Selo menta com "?" sobre o apêndice.
//   Título "SEM FUNÇÃO ESSENCIAL CONHECIDA".
// Sem pulso de luz (o único é na cena 11). Sem sangue.
// Eixos: o GLB tem x = esquerda do paciente, y = posterior, z = cranial. Aqui o grupo gira −90° em X: tela x = esquerda do
// paciente (o lado DIREITO dele fica à esquerda da tela, como nas cenas 4 e 5), tela y = cranial, câmera na frente (+z).
import { ThreeCanvas } from "@remotion/three";
import { useLoader, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import falaA from "../../../public/voice/apendicite/en-v4/surpresa2a.words.json";
import falaB from "../../../public/voice/apendicite/en-v4/surpresa2b.words.json";
import { visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { Legenda } from "../catarata05/Legendas";
import { SeloInterrogacao } from "./AdesivosBloco2";
import { MENTA, MiniSilhueta } from "./BarrigaVidro";

const FPS = 30;
type V3 = [number, number, number];
const RESPIRO = 0.3;

export const B2_CENA8_FRAMES = Math.ceil((falaA.duration + RESPIRO) * FPS);
export const B2_CENA9_FRAMES = Math.ceil((falaB.duration + RESPIRO + 0.05) * FPS);
export const B2_INTERIOR_FRAMES = B2_CENA8_FRAMES + B2_CENA9_FRAMES;
export { falaA as falaSurpresa2a, falaB as falaSurpresa2b };

const q = (w: { t: number }[], i: number, base = 0) => base + Math.round(w[i].t * FPS);
/** Tempos (quadros do plano contínuo; a cena 9 começa em B2_CENA8_FRAMES). */
export const T8 = {
  titulo: 12,
  anel: [4, 30] as [number, number], // o anel encolhe e vira o contorno
  contorno: q(falaA.words, 3), // "preso": o contorno fecha (pop)
  dolly: [6, B2_CENA8_FRAMES + 62] as [number, number], // para na cena 9, quadro ~62 (antes do "conhecida")
};
export const T9 = {
  troca: [B2_CENA8_FRAMES, B2_CENA8_FRAMES + 8] as [number, number],
  titulo: B2_CENA8_FRAMES + 8,
  selo: q(falaB.words, 5, B2_CENA8_FRAMES), // "função"
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/* ── Medidas (unidades do GLB, já no espaço da vista: X = gx, Y = gz, Z = −gy) ── */
const AP: V3 = [0.208, -0.399, -0.357]; // centro do Apendice
const CECO: V3 = [-0.046, 0.005, -0.02];
const ANEL_C: V3 = [(AP[0] + CECO[0]) / 2 + 0.03, (AP[1] + CECO[1]) / 2 - 0.05, 0];
const COLON_C: [number, number] = [1.29, 1.08]; // centro da moldura do intestino grosso
const FOV = 30;
const dPara = (px: number) => 1920 / (2 * px * Math.tan(((FOV / 2) * Math.PI) / 180));
const D0 = dPara(150); // início: o intestino grosso inteiro (~700 px de largura)
const D1 = dPara(400); // fim: o apêndice com ~510 px
/** Alvo da câmera: no início a moldura no centro (y 960); no fim o apêndice em y≈1010. */
const ALVO0: [number, number] = [COLON_C[0], COLON_C[1] - 30 / 150];
const ALVO1: [number, number] = [AP[0] + 0.02, AP[1] + 50 / 400];

export const camInterior = (f: number) => {
  const k = lerp(f, T8.dolly[0], T8.dolly[1], 0, 1, Easing.bezier(0.42, 0, 0.18, 1));
  const d = D0 * Math.pow(D1 / D0, k);
  // o alvo acompanha a escala (o apêndice não "escorrega" na tela durante o dolly)
  const ka = (1 / d - 1 / D0) / (1 / D1 - 1 / D0);
  const x = ALVO0[0] + (ALVO1[0] - ALVO0[0]) * ka;
  const y = ALVO0[1] + (ALVO1[1] - ALVO0[1]) * ka;
  return { position: [x, y, d] as V3, target: [x, y, 0] as V3, fov: FOV, k };
};

/** Projeta um ponto da vista na tela (px). */
const projeta = (p: V3, cam: { position: V3; target: V3; fov: number }): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 200);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
};

const CamFrente: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(0, 1, 0);
    camera.position.set(...position); camera.fov = fov; camera.near = 0.1; camera.far = 200;
    camera.lookAt(...target); camera.updateProjectionMatrix();
  });
  return null;
};

/* ───────────────────────── Órgãos isolados ───────────────────────── */
const COLON = ["Ceco", "Colon_Ascendente", "Colon_Transverso", "Colon_Descendente", "Apendice"];
/** Pelve do delgado igual às cenas 4/5 (abaixo do ceco a altura vai a 75%). */
const PELVE = 0.75;

const OrgaosIsolados: React.FC<{ contorno: number; delgado: number }> = ({ contorno, delgado }) => {
  const apGltf = useLoader(GLTFLoader, staticFile("modelos/apendicite06/orgaos-apendice.glb"));
  const abGltf = useLoader(GLTFLoader, staticFile("modelos/apendicite06/orgaos-abdomen.glb"));
  const { grupo, matContorno, matDelgado, delgadoMeshes } = useMemo(() => {
    const g = new THREE.Group();
    let md: THREE.MeshStandardMaterial | null = null;
    const delgadoMeshes: THREE.Mesh[] = [];
    // 1) intestino delgado: bem claro, de fundo
    abGltf.scene.updateMatrixWorld(true);
    abGltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.name.replace(/_\d+$/, "") !== "Delgado") return;
      const geo = m.geometry.clone();
      geo.applyMatrix4(m.matrixWorld);
      const p = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setZ(i, p.getZ(i) * PELVE);
      p.needsUpdate = true;
      geo.computeVertexNormals();
      // FUNDO de verdade: o delgado vai 2,2 unidades para trás (+y do GLB = posterior) e cresce 8% em x/z para compensar a
      // perspectiva. Assim o intestino grosso fica sempre na frente dele. Vista só de frente: o recuo não aparece.
      geo.translate(-1.353, 0, -0.423);
      geo.scale(1.08, 1, 1.08);
      geo.translate(1.353, 2.2, 0.423);
      // só a superfície da frente (passe de profundidade antes da cor): sem as alças de trás aparecendo em manchas
      const pre = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true }));
      pre.renderOrder = 1;
      const cor = new THREE.MeshStandardMaterial({ color: "#f4e2dc", emissive: new THREE.Color("#f4e2dc"), emissiveIntensity: 0.5, roughness: 0.6, transparent: true, opacity: 0.75, depthWrite: false });
      md = cor;
      const mesh = new THREE.Mesh(geo, cor);
      mesh.renderOrder = 2;
      for (const x of [pre, mesh]) { x.frustumCulled = false; g.add(x); }
      delgadoMeshes.push(pre, mesh);
    });
    // 3) intestino grosso, ceco e apêndice (mesmo material das cenas 4/5)
    apGltf.scene.updateMatrixWorld(true);
    const mats = new Map<string, THREE.MeshStandardMaterial>();
    let apGeo: THREE.BufferGeometry | null = null;
    apGltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      const nome = m.name.replace(/_\d+$/, "");
      if (!m.isMesh || !COLON.includes(nome)) return;
      const geo = m.geometry.clone();
      geo.applyMatrix4(m.matrixWorld);
      const orig = m.material as THREE.MeshStandardMaterial;
      if (!mats.has(orig.uuid)) {
        const c = orig.clone();
        c.emissive.copy(c.color);
        c.emissiveIntensity = 0.42;
        c.roughness = 0.5;
        c.transparent = true; // mesma fila, ordem fixa
        c.opacity = 1;
        c.depthWrite = true;
        mats.set(orig.uuid, c);
      }
      const mesh = new THREE.Mesh(geo, mats.get(orig.uuid)!);
      mesh.renderOrder = 4;
      mesh.frustumCulled = false;
      g.add(mesh);
      if (nome === "Apendice") apGeo = geo;
    });
    // 4) contorno menta do apêndice: casca um pouco maior, só as faces de trás (aparece só na borda)
    const mc = new THREE.MeshBasicMaterial({ color: MENTA, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    if (apGeo) {
      const casca = (apGeo as THREE.BufferGeometry).clone();
      casca.deleteAttribute("normal");
      const merged = casca.index ? casca : casca;
      merged.computeVertexNormals();
      // normais suaves: média por posição (as costuras não abrem)
      const P = merged.attributes.position as THREE.BufferAttribute;
      const N = merged.attributes.normal as THREE.BufferAttribute;
      const soma = new Map<string, THREE.Vector3>();
      const chave = (i: number) => `${P.getX(i).toFixed(4)}|${P.getY(i).toFixed(4)}|${P.getZ(i).toFixed(4)}`;
      for (let i = 0; i < P.count; i++) {
        const k = chave(i);
        const v = soma.get(k) ?? new THREE.Vector3();
        v.add(new THREE.Vector3(N.getX(i), N.getY(i), N.getZ(i)));
        soma.set(k, v);
      }
      const E = 0.045;
      for (let i = 0; i < P.count; i++) {
        const n = soma.get(chave(i))!.clone().normalize();
        P.setXYZ(i, P.getX(i) + n.x * E, P.getY(i) + n.y * E, P.getZ(i) + n.z * E);
      }
      P.needsUpdate = true;
      const contornoMesh = new THREE.Mesh(merged, mc);
      contornoMesh.renderOrder = 5;
      contornoMesh.frustumCulled = false;
      g.add(contornoMesh);
    }
    return { grupo: g, matContorno: mc, matDelgado: md as THREE.MeshStandardMaterial | null, delgadoMeshes };
  }, [apGltf, abGltf]);
  matContorno.opacity = contorno;
  matContorno.visible = contorno > 0.01;
  if (matDelgado) {
    matDelgado.opacity = 0.75 * delgado;
    for (const m of delgadoMeshes) m.visible = delgado > 0.01;
  }
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <primitive object={grupo} />
    </group>
  );
};

/** Anel menta (eco do fim da cena 5) em volta do apêndice, de frente para a câmera, desenhado por cima. */
const Anel: React.FC<{ r: number; o: number }> = ({ r, o }) => {
  if (o <= 0.01) return null;
  return (
    <group position={[ANEL_C[0], ANEL_C[1], 1]}>
      <mesh renderOrder={10}>
        <ringGeometry args={[Math.max(0, r - 0.17), r + 0.17, 96]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.16 * o} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={11}>
        <ringGeometry args={[Math.max(0, r - 0.045), r + 0.045, 96]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.95 * o} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Título no alto (mesmo estilo das cenas 4 e 6): linhas [texto, tamanho, amarelo?]. */
const Titulo: React.FC<{ linhas: [string, number, boolean][]; o: number }> = ({ linhas, o }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", top: 110, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)", opacity: o, transform: `scale(${0.92 + 0.08 * o})` }}>
      {linhas.map(([t, s, am], i) => (
        <div key={i} style={{ fontSize: s, letterSpacing: s > 110 ? -2 : 0, color: am ? "#ffd84a" : "#fff" }}>{t}</div>
      ))}
    </div>
  );
};

/** Ponto e rastro da mini-silhueta no fim da cena 5 (mesma curva). */
const silPt = (t: number): [number, number] => {
  const a: [number, number] = [0.5, 0.5], c: [number, number] = [0.52, 0.6], b: [number, number] = [0.37, 0.61];
  const u = (1 - t) * (1 - t), v = 2 * (1 - t) * t, w = t * t;
  return [u * a[0] + v * c[0] + w * b[0], u * a[1] + v * c[1] + w * b[1]];
};
const SIL_RASTRO = Array.from({ length: 16 }, (_, i) => silPt(i / 15));

export const B2Interior: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camInterior(f);

  // anel → contorno
  const a = lerp(f, T8.anel[0], T8.anel[1], 0, 1, Easing.inOut(Easing.cubic));
  const anelR = 0.85 - 0.25 * a;
  const anelO = 1 - a;
  const contorno = lerp(f, T8.anel[0] + 10, T8.contorno, 0, 1, Easing.out(Easing.cubic));

  // o delgado (fundo) apaga durante a aproximação: no fim só o intestino grosso e o apêndice chamam atenção
  const delgado = lerp(f, 50, 150, 1, 0, Easing.inOut(Easing.quad));

  // títulos
  const t8 = lerp(f, T8.titulo, T8.titulo + 7, 0, 1, Easing.out(Easing.cubic)) * lerp(f, T9.troca[0], T9.troca[1], 1, 0, Easing.in(Easing.quad));
  const t9 = lerp(f, T9.titulo, T9.titulo + 7, 0, 1, Easing.out(Easing.cubic));

  // selo "?" acima do apêndice (posição pela projeção do apêndice)
  const apTela = projeta(AP, cam);
  const selo = { cx: apTela[0] + 40, cy: Math.min(apTela[1] - 230, 820) };

  const cuesA = visemesFromWords(falaA.words, FPS);
  const cuesB = visemesFromWords(falaB.words, FPS, B2_CENA8_FRAMES);
  const sombraTopo = Math.max(t8, t9);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 52%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }}>
        <CamFrente position={cam.position} target={cam.target} fov={cam.fov} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.1]} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.7} color="#5fe3b5" />
        <OrgaosIsolados contorno={contorno} delgado={delgado} />
        <Anel r={anelR} o={anelO} />
      </ThreeCanvas>
      <AbsoluteFill style={{ opacity: sombraTopo }}><Sombra css="linear-gradient(180deg, rgba(3,40,44,.7) 0%, rgba(3,40,44,.42) 17%, rgba(3,40,44,0) 26%, rgba(3,40,44,0) 100%)" /></AbsoluteFill>
      <Sombra css="linear-gradient(180deg, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" />
      <Titulo o={t8} linhas={[["appendix:", 120, true], ["tube attached", 88, false], ["to the intestine", 88, false]]} />
      <Titulo o={t9} linhas={[["no known", 100, false], ["essential", 100, false], ["function", 100, true]]} />
      <SeloInterrogacao t={f - T9.selo} cx={selo.cx} cy={selo.cy} d={200} />
      <JanelaLupa cues={[...cuesA, ...cuesB]} de={6} ate={B2_INTERIOR_FRAMES + 30} topo={470} />
      <AbsoluteFill style={{ transform: "translateY(70px) scale(0.8)", transformOrigin: "1046px 400px" }}>
        <MiniSilhueta entra={-100} ponto={silPt(1)} rastro={SIL_RASTRO} />
      </AbsoluteFill>
      {legenda ? (
        <>
          <Legenda texto={falaA.text} palavras={falaA.words} />
          <Sequence from={B2_CENA8_FRAMES} layout="none"><Legenda texto={falaB.text} palavras={falaB.words} /></Sequence>
        </>
      ) : null}
      <Audio src={staticFile("voice/apendicite/en-v4/surpresa2a.mp3")} />
      <Sequence from={B2_CENA8_FRAMES} layout="none"><Audio src={staticFile("voice/apendicite/en-v4/surpresa2b.mp3")} /></Sequence>
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.3} /></Sequence>
      <Sequence from={T8.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.32} /></Sequence>
      <Sequence from={T8.contorno} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.3} /></Sequence>
      <Sequence from={T9.titulo} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.45} /></Sequence>
      <Sequence from={T9.selo} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.32} /></Sequence>
    </AbsoluteFill>
  );
};
