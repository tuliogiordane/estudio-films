// Mergulho da lupa do ep. 03 (stent), adaptado do mergulho aprovado do ep. 05 (mesma câmera, mesma Lupa, mesmo vidro). Três trechos:
//  T1 "lupa" (0–119): começa atrás, mostrando a sala; passa por cima do ombro da Lupa, que leva a lupa ao rosto.
//  T2 "nena-reage" (119–248): close do rosto, a borda da lupa já no quadro.
//  T3 "cristalino" (248–…): a lupa cresce sobre o olho e, dentro do vidro, o rosto vira o olho em corte.
// Mesma técnica do mergulho aprovado (A cena, B ampliação recortada no vidro, C o que está na frente do vidro),
// mas o vidro é medido a cada quadro: a lupa pode se mexer sem refazer medição.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useCallback, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE, type Pose } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, EXPRESSIONS, mouthAt, visemesFromWords, type Morphs, type VisemeCue } from "../../brand/expressions";
import falaCristalino from "../../../public/voice/stent/pt-v4/coronaria.words.json";
import falaLupa from "../../../public/voice/stent/pt-v4/lupa.words.json";
import falaNena from "../../../public/voice/stent/pt-v4/nena-reage.words.json";
import { Lights } from "../../cataract/BlockKit";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Etapa, Legenda, Rotulo } from "../catarata05/Legendas";
import { NenaPaciente } from "../catarata05/Paciente";
import { glassPoints, segurarLupa, type Pegada } from "../catarata05/vidro";
import { JanelaLupa } from "../catarata05/JanelaLupa";
import { FundoCoracao, JanelaNena } from "./PopupsCorte";

type V3 = [number, number, number];
type Cam3 = { position: V3; target: V3; fov: number };

export const T2 = 125; // 3,7 s da fala da Lupa + folga
export const T3 = 300; // + 5,8 s da fala da Nena
export const MERGULHO03_FRAMES = T3 + 150;

/** Olho direito da Vó Nena (mundo), medido pela sonda. */
const OLHO: V3 = [1.669, 1.82, -0.078];
const CLOSE: Cam3 = { position: [0.38, 3.55, -0.68], target: [1.6, 1.99, -0.14], fov: 33 };
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Centro do vidro em linha com o olho, a `d` metros dele, visto da câmera do close. */
const sobreOlho = (d: number): V3 => {
  const v = new THREE.Vector3(...CLOSE.position).sub(new THREE.Vector3(...OLHO)).setLength(d);
  return [OLHO[0] + v.x, OLHO[1] + v.y, OLHO[2] + v.z];
};
const NO_OLHO = sobreOlho(0.34);
/** Alvo do mergulho: o braço da Lupa só alcança do lado da cabeça (mesma mecânica aprovada do ep. 05), então a lente abre sobre a Vó Nena e o vidro mostra o coração. */
const PEITO: V3 = OLHO;
const NO_PEITO: V3 = NO_OLHO;
const BAIXA: V3 = [1.68, 2.0, -0.36];
const ACIMA: V3 = [1.56, 2.1, -0.27];
const BEIRA: V3 = [1.52, 2.0, -0.45];
const VIDRO_N = new THREE.Vector3(-0.45, 0.78, -0.43);
/** Cotovelo: baixo enquanto a câmera mostra a Lupa por trás (não tapa a lupa); aberto no close (a mão chega por cima). */
/** De que lado do vidro vem o punho (relativo ao centro). Um só valor por plano, para a mão não trocar de lado no meio. */
const LADO: V3 = [-0.01, -0.28, -0.18]; // punho abaixo do vidro, do lado direito da Lupa, em todos os planos
// Antebraço em posição neutra (torção zero, como quem segura um espelho de mão) e lupa presa sempre do mesmo jeito no punho.
const PEGADA: Pegada = { torcao: 0, rolo: (-87.5 * Math.PI) / 180 };
const polo = (f: number): V3 => (f < T2 ? [-0.9, 0.95, 0.0] : [-0.9, 1.25, 0.05]);

const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

export const centroVidro = (f: number): V3 => {
  if (f < T2) return mix(BAIXA, ACIMA, suave(f, 30, 112)); // só ombro e cotovelo: ~12 cm em 3 s
  if (f < T3) return mix(BEIRA, mix(BEIRA, NO_PEITO, 0.08), suave(f, T2, T3)); // braço quase parado enquanto a Vó Nena fala
  // a maior parte do deslocamento acontece "no corte"; em cena fica só o fim do gesto (poucos centímetros)
  return mix(mix(BEIRA, NO_PEITO, 0.72), NO_PEITO, suave(f, T3, T3 + 26));
};

export const camera05 = (f: number): Cam3 => {
  if (f < T2) {
    const a = suave(f, 0, 70);
    const b = suave(f, 55, 118);
    return {
      position: mix(mix([4.5, 3.7, -2.9], [3.5, 3.55, -2.25], a), [2.2, 3.7, -2.15], b),
      target: mix([1.35, 1.75, -0.05], [1.64, 2.03, -0.2], suave(f, 20, 110)),
      fov: 44 - 4 * b,
    };
  }
  if (f < T3) {
    const a = suave(f, T2, T3);
    return { position: mix(CLOSE.position, mix(CLOSE.position, OLHO, 0.06), a), target: CLOSE.target, fov: CLOSE.fov };
  }
  // corte para um enquadramento mais fechado; daqui em diante quem mergulha é a câmera
  const m = tween(f, T3, T3 + 58, 0, 1, Easing.inOut(Easing.sin));
  const ini: Cam3 = { position: mix(CLOSE.position, NO_PEITO, 0.24), target: mix(CLOSE.target, PEITO, 0.75), fov: CLOSE.fov };
  return {
    position: mix(ini.position, mix(NO_PEITO, CLOSE.position, 0.34), m),
    target: mix(ini.target, NO_PEITO, suave(f, T3, T3 + 40)),
    fov: CLOSE.fov,
  };
};

const ampliacao = (f: number) => (f < T3 ? 1.45 : 1.45 + 0.55 * suave(f, T3, T3 + 36));
/** Dentro do vidro: rosto ampliado → olho em corte. */
const revela = (f: number) => suave(f, T3 + 26, T3 + 48);
/** O recorte do vidro cresce até cobrir a tela. */
const abre = (f: number) => tween(f, T3 + 44, T3 + 62, 0, 1, Easing.in(Easing.quad));

const poseLupa = (f: number): Pose => {
  const perto = f < T2 ? suave(f, 30, 110) : 1;
  return { spine: [5 + 6 * perto, 0, 0], head: f < T2 ? [8 + 14 * perto, 0, 0] : [-9, 0, 0] };
};
const FPS = 30;
const BOCA_LUPA: VisemeCue[] = visemesFromWords(falaLupa.words, FPS, 0);
const BOCA_NENA: VisemeCue[] = visemesFromWords(falaNena.words, FPS, T2);
const BOCA_CRIST: VisemeCue[] = visemesFromWords(falaCristalino.words, FPS, T3);
/** Soma a boca falada ao rosto; enquanto a boca abre, o sorriso recua. */
export const falando = (base: Morphs, f: number, cues: VisemeCue[], forca = 1): Morphs => {
  const boca = mouthAt(f, cues, 2.5, forca);
  const abertura = Math.min(1, Object.values(boca).reduce((a, b) => a + b, 0));
  const m: Morphs = { ...base };
  if (m.smile) m.smile *= 1 - 0.7 * abertura;
  if (m.flat) m.flat *= 1 - abertura; // somados à boca redonda, deformam o lábio de baixo
  if (boca.oh) for (const k of ["open", "openSmall", "small"]) if (boca[k]) boca[k] *= 1 - boca.oh;
  if (boca.oh) boca.oh *= 0.75;
  for (const [k, v] of Object.entries(boca)) m[k] = Math.max(m[k] ?? 0, v);
  return m;
};

const rostoLupa = (f: number): Morphs => {
  const base: Morphs = { ...EXPRESSIONS.happy, blink: autoBlink(f, FPS, 40) };
  if (f < T2) return falando(base, f, BOCA_LUPA);
  if (f < T3) return { ...base, browUp: 0.35 }; // ouvindo
  return falando(base, f, BOCA_CRIST);
};
/** Vó Nena: calma → espantada e perguntando ("Acordada?") → curiosa, ouvindo a explicação. */
const rostoNena = (f: number): Morphs => {
  if (f < T2) return { smile: 0.15, blink: autoBlink(f, FPS, 11) };
  if (f < T3) {
    const s = suave(f, T2, T2 + 8);
    const pede = suave(f, T2 + 72, T2 + 88); // "Me explica isso direitinho": o espanto vira pedido
    const base: Morphs = { browUp: s * (1 - 0.5 * pede), browSad: 0.55 * s, wide: 0.75 * s * (1 - 0.6 * pede), flat: 0.55 * s * (1 - pede), smile: 0.25 * pede, blink: autoBlink(f, FPS, 23) };
    return falando(base, f, BOCA_NENA);
  }
  return { browUp: 0.25, smile: 0.2, blink: 0 }; // sem piscar enquanto o olho está sob a lupa
};

/** Nena na janelinha enquanto a Lupa explica: ouve com atenção, sobrancelha sobe na palavra "coronária". */
const nenaEscuta = (t: number): Morphs => ({ browUp: 0.25 + 0.3 * suave(t, 30, 44), smile: 0.2, wide: 0.1 });

const Cam: React.FC<Cam3 & { shift?: [number, number] }> = ({ position, target, fov, shift = [0, 0] }) => {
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

const camThree = (cam: Cam3, aspect: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, aspect, 0.02, 80);
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return c;
};

/** Contorno convexo na tela. */
const contorno = (p: [number, number][]) => {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const x = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meio = (l: [number, number][]) => {
    const h: [number, number][] = [];
    for (const q of l) {
      while (h.length >= 2 && x(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return meio(s).concat(meio([...s].reverse()));
};

/** Só aparece o que está do lado de cá do vidro (plano atualizado quando a Lupa é posada). */
const Corte: React.FC<{ plano: THREE.Plane }> = ({ plano }) => {
  const gl = useThree((s) => s.gl);
  gl.clippingPlanes = [plano];
  useLayoutEffect(() => {
    gl.clippingPlanes = [plano];
  });
  return null;
};

/** Camada da frente: sem o vidro e sem pernas e pés, que nunca passam na frente da lupa. */
const FRENTE = ["mag_glass", "mag_shine", "pants", "shoe", "sole", "trouser"];

const Equipe: React.FC<{ f: number; onPosed: (r: THREE.Object3D) => void; semVidro?: boolean }> = ({ f, onPosed, semVidro }) => (
  <group scale={CAST_SCALE}>
    <Cast3D
      id="lupa_v3"
      scale={1}
      position={[1.47, 0, -0.06]}
      rotY={-Math.PI / 2}
      pose={poseLupa(f)}
      morphs={rostoLupa(f)}
      hide={semVidro ? FRENTE : undefined}
      onPosed={onPosed}
    />
  </group>
);

const Sala: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <>
    <Lights lamp={[0.6, 4.2, 1.4]} />
    <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
    <NenaPaciente morphs={rostoNena(f)} />
    <group scale={CAST_SCALE}>
      <Cast3D id="nico_v4" scale={1} position={[0.55, 0, 0.66]} rotY={Math.PI - 0.35} expression="happy" morphs={{ blink: autoBlink(f, 30, 5) }} pose={{ head: [12, 0, 0] }} />
    </group>
    {children}
  </>
);

export const Mergulho03: React.FC<{ rotulo?: boolean }> = ({ rotulo = false }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camera05(f);
  const centro = centroVidro(f);
  const k = ampliacao(f);
  const rev = revela(f);
  const aberto = abre(f);
  const lente = useRef<HTMLDivElement>(null);
  const plano = useRef(new THREE.Plane(VIDRO_N.clone().normalize(), -100)).current;

  const pc = new THREE.Vector3(...centro).project(camThree(cam, width / height));
  const camB = { ...cam, fov: (2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) / k) * 180) / Math.PI };
  const shift: [number, number] = [pc.x * (1 - k), pc.y * (1 - k)];

  // A: posa o braço e recorta a imagem B no contorno do vidro, na tela
  const posarA = useCallback(
    (root: THREE.Object3D) => {
      segurarLupa(root, new THREE.Vector3(...centroVidro(f)), VIDRO_N, polo(f), LADO, PEGADA);
      const c = camThree(camera05(f), width / height);
      const tela = glassPoints(root).map((p): [number, number] => {
        const v = p.project(c);
        return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height];
      });
      const h = contorno(tela);
      const mx = h.reduce((s, p) => s + p[0], 0) / h.length;
      const my = h.reduce((s, p) => s + p[1], 0) / h.length;
      const e = 0.9 + 7 * abre(f);
      if (lente.current) lente.current.style.clipPath = `polygon(${h.map((p) => `${(mx + (p[0] - mx) * e).toFixed(1)}px ${(my + (p[1] - my) * e).toFixed(1)}px`).join(",")})`;
    },
    [f, width, height],
  );
  // C: mesma pose; o plano do vidro corta o que está atrás dele
  const posarC = useCallback(
    (root: THREE.Object3D) => {
      const g = segurarLupa(root, new THREE.Vector3(...centroVidro(f)), VIDRO_N, polo(f), LADO, PEGADA);
      const olho = new THREE.Vector3(...camera05(f).position);
      if (g.n.dot(olho.sub(g.c)) < 0) g.n.negate();
      plano.set(g.n, -g.n.dot(g.c) + 0.035);
    },
    [f, plano],
  );

  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <Cam {...cam} />
        <Sala f={f}>
          <Equipe f={f} onPosed={posarA} />
        </Sala>
      </ThreeCanvas>
      <AbsoluteFill ref={lente}>
        {rev < 1 ? (
          <ThreeCanvas width={width} height={height} shadows>
            <color attach="background" args={["#0b4a50"]} />
            <Cam {...camB} shift={shift} />
            <Sala f={f} />
          </ThreeCanvas>
        ) : null}
        {rev > 0 ? (
          <AbsoluteFill style={{ opacity: rev }}>
            <FundoCoracao f={f - T3} />
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      {aberto < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - aberto }}>
          <ThreeCanvas width={width} height={height} shadows gl={{ localClippingEnabled: false }}>
            <Cam {...cam} />
            <Corte plano={plano} />
            <Lights lamp={[0.6, 4.2, 1.4]} />
            <Equipe f={f} onPosed={posarC} semVidro />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      {[0, T2 - 8, T3 - 8].map((de) => (
        <Sequence key={de} from={de} layout="none">
          <Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.05} />
        </Sequence>
      ))}
      <Sequence durationInFrames={T2} layout="none">
        <Audio src={staticFile("voice/stent/pt-v4/lupa.mp3")} />
        <Legenda texto={falaLupa.text} palavras={falaLupa.words} />
      </Sequence>
      <Sequence from={T2} durationInFrames={T3 - T2} layout="none">
        <Audio src={staticFile("voice/stent/pt-v4/nena-reage.mp3")} />
        <Legenda texto={falaNena.text} palavras={falaNena.words} />
      </Sequence>
      <Sequence from={T3} layout="none">
        <Audio src={staticFile("voice/stent/pt-v4/coronaria.mp3")} />
        <Legenda texto={falaCristalino.text} palavras={falaCristalino.words} />
        <Etapa texto="1/4 · Placa" entra={58} />
        <Rotulo texto={"ARTÉRIA\nCORONÁRIA"} entra={80} ponto={[585, 832]} topo={250} />
      </Sequence>
      <JanelaNena de={T3 + 56} ate={MERGULHO03_FRAMES + 400} reacao={nenaEscuta} />
      <JanelaLupa cues={BOCA_CRIST} de={T3 + 58} ate={MERGULHO03_FRAMES + 400} />
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Mergulho 03 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
