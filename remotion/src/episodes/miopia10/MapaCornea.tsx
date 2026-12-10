// Ep. 10 (miopia a laser): MAPA DE RELEVO DA CÓRNEA (cenas 6 e 7), vista ZENITAL (de frente para o olho, câmera em +z).
// A córnea vira um morrinho com faixas de altura (curvas de nível): menta por fora, amarelo no topo (o centro). O laser tira
// camadas microscópicas do centro (fontes C, E, H, I: "flattens the central cornea"): o topo baixa, as curvas do meio se AFASTAM
// e o amarelo diminui. Sem números (esquema). Altura exagerada e normalizada, só para leitura.
//
// Altura normalizada H(r) = 1 − (r/R)² (domo) − k·A·(1 − (r/Rz)²)² dentro da zona óptica Rz (perfil de ablação sem degrau na borda).
// Com A ≈ Rz²/(2R²)·0,9 o centro fica quase plano no fim (k = 1).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Brilho, clamp01, LASER, MENTA, PETROLEO, type V3 } from "./comum";

export const MAPA = { R: 5.8, Rz: 3.4, altura: 1.6, passo: 0.1 };
const A_ABLACAO = ((MAPA.Rz * MAPA.Rz) / (2 * MAPA.R * MAPA.R)) * 0.9;

/** Altura normalizada (0..1) no raio r, com o laser em k (0..1). */
export const alturaMapa = (r: number, k: number) => {
  const h0 = 1 - (r / MAPA.R) ** 2;
  const u = r / MAPA.Rz;
  const d = u < 1 ? k * A_ABLACAO * (1 - u * u) ** 2 : 0;
  return h0 - d;
};
/** Ponto do mapa no mundo (para alfinete e rótulos). */
export const pontoMapa = (x: number, y: number, k: number): V3 => [x, y, alturaMapa(Math.hypot(x, y), k) * MAPA.altura + 0.05];

/** Posição do ponto do laser (varredura em espiral de dentro para fora, várias voltas). */
export const pontoLaser = (laser: number): [number, number] => {
  const voltas = 7;
  const t = clamp01(laser);
  const r = MAPA.Rz * 0.92 * Math.sqrt((t * 3) % 1);
  const a = t * voltas * Math.PI * 2;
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
  if (u < 1.0) { float q = 1.0 - u*u; d = uK*uA*q*q; dd = uK*uA*2.0*q*(-2.0*r/(uRz*uRz)); }
  float h = h0 - d;
  float dh = (dh0 - dd)*uAlt;
  vec2 dir = r > 1e-4 ? p/r : vec2(0.0);
  vN = normalize(normalMatrix * normalize(vec3(-dh*dir, 1.0)));
  vH = h; vR = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, h*uAlt, 1.0);
}`;
const FRAG = /* glsl */ `
uniform float uPasso; uniform vec3 uCores[6]; uniform vec3 uLinha; uniform float uR;
varying float vH; varying vec3 vN; varying float vR;
vec3 paleta(float t){
  t = clamp(t, 0.0, 1.0);
  float s = t*5.0; int i = int(floor(s)); float f = fract(s);
  vec3 a = uCores[0]; vec3 b = uCores[1];
  for (int k=0;k<5;k++){ if (k==i){ a = uCores[k]; b = uCores[k+1]; } }
  if (i >= 5) return uCores[5];
  return mix(a, b, smoothstep(0.0,1.0,f));
}
void main(){
  // níveis deslocados meio passo e um pouco: nenhuma curva cai exatamente no topo (evita um pontinho no ápice)
  float hh = vH + 0.035;
  float faixa = (floor(hh/uPasso) + 0.5)*uPasso;
  vec3 cor = paleta(faixa);
  float dist = abs(fract(hh/uPasso + 0.5) - 0.5);
  float w = fwidth(hh/uPasso);
  float linha = 1.0 - smoothstep(w*0.6, w*1.8, dist);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.75));
  float luz = 0.62 + 0.45*max(dot(normalize(vN), L), 0.0);
  cor *= luz;
  cor = mix(cor, uLinha, linha*0.75);
  // borda do limbo um pouco mais escura (dá volume)
  cor *= 1.0 - 0.18*smoothstep(uR*0.86, uR, vR);
  gl_FragColor = vec4(cor, 1.0);
}`;

const CORES = ["#14605e", "#1f9c8a", MENTA, "#a6ea8f", "#e9ef6e", "#ffd84a"];

const Domo: React.FC<{ k: number }> = ({ k }) => {
  // grade polar densa (a altura é feita no shader; assim a curvatura fica lisa)
  const grade = useMemo(() => {
    const nr = 160, na = 256;
    const pos: number[] = [];
    const idx: number[] = [];
    pos.push(0, 0, 0);
    for (let i = 1; i <= nr; i++) {
      const r = (MAPA.R * i) / nr;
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
          uA: { value: A_ABLACAO },
          uR: { value: MAPA.R },
          uRz: { value: MAPA.Rz },
          uAlt: { value: MAPA.altura },
          uPasso: { value: MAPA.passo },
          uCores: { value: CORES.map((c) => new THREE.Color(c)) },
          uLinha: { value: new THREE.Color(PETROLEO) },
        },
      }),
    [],
  );
  mat.uniforms.uK.value = clamp01(k);
  return <mesh geometry={grade} material={mat} />;
};

/** O resto da frente do olho em volta (branco que some nas bordas) + anel do limbo. */
const EmVolta: React.FC = () => {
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
      {/* sombra macia embaixo do mapa (ele "flutua" sobre o fundo do atlas) */}
      <mesh position={[0.5, -0.7, -0.6]}>
        <planeGeometry args={[MAPA.R * 2.9, MAPA.R * 2.9]} />
        <meshBasicMaterial map={sombra} transparent depthWrite={false} />
      </mesh>
      {/* aro do limbo: petróleo com fio menta */}
      <mesh>
        <torusGeometry args={[MAPA.R + 0.05, 0.12, 12, 180]} />
        <meshStandardMaterial color={PETROLEO} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[MAPA.R + 0.24, 0.045, 8, 180]} />
        <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
};

export type MapaCorneaProps = {
  /** 0..1: quanto o laser já agiu (0 = córnea curva de antes; 1 = centro aplanado). */
  laser?: number;
  /** 0..1: mostra o ponto do laser varrendo (sem flash; não é o pulso do episódio). */
  laserVisivel?: number;
  /** Avanço da varredura do ponto (0..1); por padrão acompanha `laser`. */
  varredura?: number;
};

export const MapaCornea: React.FC<MapaCorneaProps> = ({ laser = 0, laserVisivel = 0, varredura }) => {
  const [lx, ly] = pontoLaser(varredura ?? laser);
  const p = pontoMapa(lx, ly, laser);
  return (
    <group>
      <Domo k={laser} />
      <EmVolta />
      {laserVisivel > 0.001 ? (
        <group>
          <Brilho pos={[p[0], p[1], p[2] + 0.05]} tam={1.5} cor={LASER} opacidade={0.75 * laserVisivel} />
          <Brilho pos={[p[0], p[1], p[2] + 0.06]} tam={0.45} cor="#ffffff" opacidade={0.9 * laserVisivel} />
          <mesh position={[p[0], p[1], p[2] + 0.04]}>
            <ringGeometry args={[0.32, 0.4, 40]} />
            <meshBasicMaterial color={LASER} transparent opacity={0.8 * laserVisivel} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};
