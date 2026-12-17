// Ep. 10 (miopia a laser), BLOCO B: o MAPA DA CÓRNEA (cenas 6 e 7, um plano zenital contínuo).
// Cópia própria do MapaCornea (o compartilhado não é editado), com o ponto fraco resolvido: o "antes" e o "depois" agora se
// distinguem no celular de três jeitos ao mesmo tempo:
//   1. Zona óptica maior e ablação que deixa o centro PLANO de verdade (até a 4ª ordem): somem os 3 anéis do topo; o miolo
//      quente (laranja/amarelo) vira um platô largo de uma cor só (verde-claro), sem curvas dentro.
//   2. Cartão "PERFIL" (corte do mapa, como no perfil de trilha): a curva de antes tracejada, a de agora cheia, e a fatia que o
//      laser tirou em violeta. A linha do corte aparece tracejada sobre o mapa.
//   3. Chip ANTES → DEPOIS que vira no fim da ablação.
// Altura normalizada H(r) = 1 − (r/R)² − k·A·(1 − (r/Rz)²)², com A = Rz²/(2R²): no fim (k = 1) H = 1 − A − A·(r/Rz)⁴.
// Esquema (sem números); a altura é exagerada só para leitura (fontes C, E, H, I: "flattens the central cornea").
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala6 from "../../../public/voice/miopia/en-v4/surpresa2a.words.json";
import fala7 from "../../../public/voice/miopia/en-v4/piada.words.json";
import { visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { Titulo } from "../apendicite06/Bloco3Inflama";
import { AdesivoAlfinete, MiniPerfil } from "./Adesivos10";
import { ChipAntesDepois, CONTORNO, EtapaB, FPS, lerp, PopupNico, q, SOMBRA_BASE, SOMBRA_TOPO } from "./BlocoBComum";
import { Brilho, CamProps, clamp01, FundoAtlas, LASER, LuzesAtlas, MENTA, naTela, PETROLEO, type Cam, type V3 } from "./comum";

export const MAPA_B = { R: 5.8, Rz: 4.3, altura: 1.6, passo: 0.1 };
const A_B = (MAPA_B.Rz * MAPA_B.Rz) / (2 * MAPA_B.R * MAPA_B.R);

export const alturaB = (r: number, k: number) => {
  const h0 = 1 - (r / MAPA_B.R) ** 2;
  const u = r / MAPA_B.Rz;
  return h0 - (u < 1 ? k * A_B * (1 - u * u) ** 2 : 0);
};
export const pontoMapaB = (x: number, y: number, k: number): V3 => [x, y, alturaB(Math.hypot(x, y), k) * MAPA_B.altura + 0.05];

/** Varredura em espiral do ponto do laser (várias voltas, de dentro para fora e de novo). */
const pontoLaserB = (v: number): [number, number] => {
  const t = clamp01(v);
  const r = MAPA_B.Rz * 0.92 * Math.sqrt((t * 3) % 1);
  const a = t * 8 * Math.PI * 2;
  return [r * Math.cos(a), r * Math.sin(a)];
};

const VERT = /* glsl */ `
uniform float uK; uniform float uA; uniform float uR; uniform float uRz; uniform float uAlt;
varying float vH; varying vec3 vN; varying float vR;
void main(){
  vec2 p = position.xy;
  float r = length(p);
  float h0 = 1.0 - (r*r)/(uR*uR);
  float dh0 = -2.0*r/(uR*uR);
  float u = r/uRz;
  float d = 0.0; float dd = 0.0;
  if (u < 1.0) { float qq = 1.0 - u*u; d = uK*uA*qq*qq; dd = uK*uA*2.0*qq*(-2.0*r/(uRz*uRz)); }
  float h = h0 - d;
  float dh = (dh0 - dd)*uAlt;
  vec2 dir = r > 1e-4 ? p/r : vec2(0.0);
  vN = normalize(normalMatrix * normalize(vec3(-dh*dir, 1.0)));
  vH = h; vR = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, h*uAlt, 1.0);
}`;
const FRAG = /* glsl */ `
uniform float uPasso; uniform vec3 uCores[10]; uniform vec3 uLinha; uniform float uR; uniform float uRz; uniform float uK;
varying float vH; varying vec3 vN; varying float vR;
vec3 paleta(float t){
  // uma cor por faixa (10 faixas): o topo de ANTES (faixas 8 e 9) é quente; o platô de DEPOIS (faixa 7) é verde-claro
  int i = int(floor(clamp(t, 0.0, 0.999)*10.0));
  for (int k=0;k<10;k++){ if (k==i) return uCores[k]; }
  return uCores[9];
}
void main(){
  float hh = vH + 0.035;
  float faixa = (floor(hh/uPasso) + 0.5)*uPasso;
  vec3 cor = paleta(faixa);
  float dist = abs(fract(hh/uPasso + 0.5) - 0.5);
  float w = fwidth(hh/uPasso);
  float linha = 1.0 - smoothstep(w*0.7, w*2.0, dist);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.75));
  float luz = 0.66 + 0.42*max(dot(normalize(vN), L), 0.0);
  cor *= luz;
  cor = mix(cor, uLinha, linha*0.8);
  cor *= 1.0 - 0.18*smoothstep(uR*0.86, uR, vR);
  gl_FragColor = vec4(cor, 1.0);
}`;

/** Paleta de altura: frio embaixo, QUENTE no topo (o "pico" de antes é laranja; depois do laser o topo é verde-claro). */
const CORES = ["#0f4f50", "#135f5d", "#17716b", "#1d8679", "#279d88", "#3db898", MENTA, "#b9f19a", "#ffd84a", "#ff8a3d"];

const DomoB: React.FC<{ k: number }> = ({ k }) => {
  const grade = useMemo(() => {
    const nr = 170, na = 256;
    const pos: number[] = [0, 0, 0];
    const idx: number[] = [];
    for (let i = 1; i <= nr; i++) {
      const r = (MAPA_B.R * i) / nr;
      for (let j = 0; j < na; j++) {
        const a = (j / na) * Math.PI * 2;
        pos.push(r * Math.cos(a), r * Math.sin(a), 0);
      }
    }
    const id = (i: number, j: number) => 1 + (i - 1) * na + (j % na);
    for (let j = 0; j < na; j++) idx.push(0, id(1, j), id(1, j + 1));
    for (let i = 1; i < nr; i++) for (let j = 0; j < na; j++) idx.push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uK: { value: 0 },
          uA: { value: A_B },
          uR: { value: MAPA_B.R },
          uRz: { value: MAPA_B.Rz },
          uAlt: { value: MAPA_B.altura },
          uPasso: { value: MAPA_B.passo },
          uCores: { value: CORES.map((c) => new THREE.Color(c)) },
          uLinha: { value: new THREE.Color(PETROLEO) },
        },
      }),
    [],
  );
  mat.uniforms.uK.value = clamp01(k);
  return <mesh geometry={grade} material={mat} />;
};

const EmVoltaB: React.FC = () => {
  const sombra = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(0,20,24,0.7)");
    gr.addColorStop(0.7, "rgba(0,20,24,0.45)");
    gr.addColorStop(1, "rgba(0,20,24,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <group>
      <mesh position={[0.5, -0.7, -0.6]}>
        <planeGeometry args={[MAPA_B.R * 2.9, MAPA_B.R * 2.9]} />
        <meshBasicMaterial map={sombra} transparent depthWrite={false} />
      </mesh>
      <mesh>
        <torusGeometry args={[MAPA_B.R + 0.05, 0.12, 12, 180]} />
        <meshStandardMaterial color={PETROLEO} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[MAPA_B.R + 0.24, 0.045, 8, 180]} />
        <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
};

/** Mapa + ponto do laser (sem flash: não é o pulso do episódio). */
export const MapaCorneaB: React.FC<{ laser: number; laserVisivel: number; varredura: number }> = ({ laser, laserVisivel, varredura }) => {
  const [lx, ly] = pontoLaserB(varredura);
  const p = pontoMapaB(lx, ly, laser);
  return (
    <group>
      <DomoB k={laser} />
      <EmVoltaB />
      {laserVisivel > 0.001 ? (
        <group>
          <Brilho pos={[p[0], p[1], p[2] + 0.05]} tam={1.7} cor={LASER} opacidade={0.8 * laserVisivel} />
          <Brilho pos={[p[0], p[1], p[2] + 0.06]} tam={0.5} cor="#ffffff" opacidade={0.9 * laserVisivel} />
          <mesh position={[p[0], p[1], p[2] + 0.04]}>
            <ringGeometry args={[0.34, 0.43, 40]} />
            <meshBasicMaterial color={LASER} transparent opacity={0.85 * laserVisivel} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/* ───────────── cartão PERFIL (corte do mapa) ───────────── */
const PERFIL = { x: 120, y: 1082, w: 840, h: 150 };
/** `k` = laser atual; `fantasma` 0..1 mostra a curva de antes tracejada e a fatia tirada (violeta). */
export const CartaoPerfil: React.FC<{ k: number; o: number; fantasma: number }> = ({ k, o, fantasma }) => {
  if (o <= 0.01) return null;
  const { x, y, w, h } = PERFIL;
  const padX = 40, base = h - 14, alt = 100;
  const N = 90;
  const X = (r: number) => padX + ((r + MAPA_B.R) / (2 * MAPA_B.R)) * (w - 2 * padX);
  const Y = (hh: number) => Math.min(base, base - ((hh - 0.3) / 0.7) * alt); // só a parte de cima do domo (exagera a diferença)
  const pts = (kk: number) => Array.from({ length: N + 1 }, (_, i) => {
    const r = -MAPA_B.R + (2 * MAPA_B.R * i) / N;
    return [X(r), Y(alturaB(Math.abs(r), kk))] as [number, number];
  });
  const agora = pts(k);
  const antes = pts(0);
  const d = (p: [number, number][]) => p.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join(" ");
  const cheio = `${d(agora)} L${X(MAPA_B.R)} ${base} L${X(-MAPA_B.R)} ${base} Z`;
  const fatia = `${d(antes)} ${agora.slice().reverse().map(([a, b]) => `L${a.toFixed(1)} ${b.toFixed(1)}`).join(" ")} Z`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 30}px)`, borderRadius: 22, background: "rgba(4,36,40,.82)", border: `4px solid ${MENTA}`, boxShadow: "0 14px 30px rgba(0,0,0,.5)", overflow: "hidden" }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="ep10b-perfil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.0%" stopColor="#ff8a3d" />
            <stop offset="14.3%" stopColor="#ff8a3d" />
            <stop offset="14.3%" stopColor="#ffd84a" />
            <stop offset="28.6%" stopColor="#ffd84a" />
            <stop offset="28.6%" stopColor="#b9f19a" />
            <stop offset="42.9%" stopColor="#b9f19a" />
            <stop offset="42.9%" stopColor="#5fe3b5" />
            <stop offset="57.1%" stopColor="#5fe3b5" />
            <stop offset="57.1%" stopColor="#3db898" />
            <stop offset="71.4%" stopColor="#3db898" />
            <stop offset="71.4%" stopColor="#279d88" />
            <stop offset="85.7%" stopColor="#279d88" />
            <stop offset="85.7%" stopColor="#1d8679" />
            <stop offset="100.0%" stopColor="#1d8679" />
          </linearGradient>
          <clipPath id="ep10b-perfil-clip"><path d={cheio} /></clipPath>
        </defs>
        <line x1={padX - 10} y1={base} x2={w - padX + 10} y2={base} stroke="rgba(234,255,247,.35)" strokeWidth={3} />
        {/* corpo da córnea no corte: cor pela altura (mesma régua do mapa) */}
        <rect x={0} y={Y(1)} width={w} height={base - Y(1)} fill="url(#ep10b-perfil)" clipPath="url(#ep10b-perfil-clip)" opacity={0.95} />
        <path d={d(agora)} fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
        {fantasma > 0.01 ? (
          <g opacity={fantasma}>
            <path d={fatia} fill={LASER} opacity={0.55} />
            <path d={d(antes)} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={0.95} />
          </g>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: 22, top: 12, fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: MENTA }}>PROFILE</div>
      {fantasma > 0.01 ? (
        <div style={{ position: "absolute", right: 22, top: 12, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#eafff7", opacity: fantasma, display: "flex", gap: 18, alignItems: "center" }}>
          <span><span style={{ display: "inline-block", width: 34, borderTop: "4px dashed #fff", verticalAlign: "middle", marginRight: 8 }} />before</span>
          <span><span style={{ display: "inline-block", width: 22, height: 16, background: LASER, borderRadius: 4, verticalAlign: "middle", marginRight: 8, opacity: 0.8 }} />laser</span>
        </div>
      ) : null}
    </div>
  );
};

/* ───────────── cenas 6 + 7 (plano contínuo) ───────────── */
const RESPIRO = 0.3;
export const B_CENA6_FRAMES = Math.ceil((fala6.duration + RESPIRO) * FPS);
export const B_CENA7_FRAMES = Math.ceil((fala7.duration + 0.6) * FPS); // +0,6 s: tempo para o riso depois do alfinete
export const B_MAPA_FRAMES = B_CENA6_FRAMES + B_CENA7_FRAMES;
const C7 = B_CENA6_FRAMES;

export const T6 = {
  titulo: q(fala6, 1), // "laser"
  laserOn: q(fala6, 1) + 2,
  abla: [q(fala6, 2), q(fala6, 9) + 10] as [number, number], // "tira" → "plano"
  perfil: q(fala6, 4), // "camadas"
  vira: q(fala6, 9) + 8, // chip ANTES → DEPOIS
};
export const T7 = {
  popup: C7 + 2,
  limpa: C7, // tira título e cartão (dá tempo de ver o mapa novo)
  alfinete: q(fala7, 9, C7), // "aqui"
};

/** Câmera zenital; o mapa fica no alto do quadro (o cartão PERFIL embaixo). Roll lentíssimo (5° no plano inteiro). */
export const camMapa = (f: number): Cam => {
  const roll = 5 * lerp(f, 0, B_MAPA_FRAMES, 0, 1, Easing.linear);
  return { position: [0, -3.9, 70], target: [0, -3.9, 0], fov: 30, roll };
};

export const BMapa: React.FC<{ legenda?: boolean; etapa?: boolean }> = ({ legenda = true, etapa = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camMapa(f);
  const k = lerp(f, T6.abla[0], T6.abla[1], 0, 1, Easing.inOut(Easing.sin));
  const varre = lerp(f, T6.laserOn, T6.abla[1], 0, 1, Easing.linear);
  const lv = lerp(f, T6.laserOn, T6.laserOn + 6, 0, 1) * (1 - lerp(f, T6.abla[1] - 4, T6.abla[1] + 4, 0, 1));
  const limpa = 1 - lerp(f, T7.limpa, T7.limpa + 10, 0, 1);
  const titulo = lerp(f, T6.titulo, T6.titulo + 8, 0, 1, Easing.out(Easing.cubic)) * limpa;
  const perfil = lerp(f, T6.perfil, T6.perfil + 12, 0, 1, Easing.out(Easing.cubic)) * limpa;
  const fantasma = lerp(f, T6.abla[0] + 6, T6.abla[0] + 20, 0, 1);
  const chipO = lerp(f, 4, 14, 0, 1) * (1 - lerp(f, T7.alfinete - 20, T7.alfinete - 10, 0, 1));
  const depois = lerp(f, T6.vira, T6.vira + 8, 0, 1, Easing.linear);
  // linha do corte sobre o mapa (gira junto com o roll)
  const corteA = naTela([-MAPA_B.R - 0.35, 0, 0.3], cam, width, height);
  const corteB = naTela([MAPA_B.R + 0.35, 0, 0.3], cam, width, height);
  const centro = naTela(pontoMapaB(0, 0, k), cam, width, height);
  const cues = visemesFromWords(fala7.words, FPS);
  const somLaser = T6.laserOn;
  const durLaser = T6.abla[1] - T6.laserOn;
  return (
    <FundoAtlas cy="36%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
        <CamProps {...cam} />
        <LuzesAtlas />
        <MapaCorneaB laser={k} laserVisivel={lv} varredura={varre} />
      </ThreeCanvas>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: perfil * 0.85 }}>
        <line x1={corteA[0]} y1={corteA[1]} x2={corteB[0]} y2={corteB[1]} stroke="#fff" strokeWidth={4} strokeDasharray="14 12" strokeLinecap="round" />
        <circle cx={corteA[0]} cy={corteA[1]} r={9} fill="#fff" stroke={CONTORNO} strokeWidth={3} />
        <circle cx={corteB[0]} cy={corteB[1]} r={9} fill="#fff" stroke={CONTORNO} strokeWidth={3} />
      </svg>
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css={SOMBRA_TOPO} /></AbsoluteFill>
      <Sombra css={SOMBRA_BASE} />
      <Titulo o={titulo} topo={150} linhas={[["laser flattens", 92, false], ["the center", 108, true]]} />
      <CartaoPerfil k={k} o={perfil} fantasma={fantasma} />
      <ChipAntesDepois x={60} y={985} depois={depois} o={chipO} />
      <AdesivoAlfinete t={f - T7.alfinete} x={centro[0]} y={centro[1]} w={200} />
      <MiniPerfil o={lerp(f, 2, 12, 0, 1)} top={400} right={34} />
      <PopupNico t={f - T7.popup} cues={cues} esq={30} topo={370} D={214} />
      {etapa ? <EtapaB texto="2/4 · The laser" /> : null}
      {legenda ? (
        <>
          <Sequence durationInFrames={C7} layout="none"><Legenda texto={fala6.text} palavras={fala6.words} /></Sequence>
          <Sequence from={C7} layout="none"><Legenda texto={fala7.text} palavras={fala7.words} /></Sequence>
        </>
      ) : null}
      <Audio src={staticFile("voice/miopia/en-v4/surpresa2a.mp3")} />
      <Sequence from={C7} layout="none"><Audio src={staticFile("voice/miopia/en-v4/piada.mp3")} /></Sequence>
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.3} /></Sequence>
      <Sequence from={T6.titulo} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.35} /></Sequence>
      <Sequence from={somLaser} durationInFrames={durLaser} layout="none">
        <Audio src={staticFile("sfx/shimmer-dull.wav")} loop volume={(t) => 0.13 * Math.min(1, t / 8) * Math.min(1, (durLaser - t) / 8)} />
      </Sequence>
      <Sequence from={T6.perfil} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.25} /></Sequence>
      <Sequence from={T6.vira} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.3} /></Sequence>
      <Sequence from={T7.popup} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.25} /></Sequence>
      <Sequence from={T7.alfinete + 8} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.45} /></Sequence>
      <Sequence from={T7.alfinete + 16} layout="none"><Audio src={staticFile("sfx/chime.wav")} volume={0.18} /></Sequence>
    </FundoAtlas>
  );
};
