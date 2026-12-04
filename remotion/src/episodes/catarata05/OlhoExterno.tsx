// Olho da Vó Nena visto por fora, de perto: o globo realista (Olho, de frente) com pálpebras, cílios e sobrancelha
// modelados em código. Mundo: centro do globo na origem, olhando para +Z; canto interno em -X.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Olho } from "./Olho";

const A = 12.4; // meia largura da fenda
type Abertura = { alta: number; baixa: number };
export const ABERTO: Abertura = { alta: 7.1, baixa: 5.9 };
export const ESCANCARADO: Abertura = { alta: 8.1, baixa: 7.3 };

const margemXY = (t: number, ab: Abertura): [number, number] => {
  const s = Math.sin(t);
  const x = A * Math.cos(t);
  const y = s >= 0 ? ab.alta * Math.pow(s, 0.88) : -ab.baixa * Math.pow(-s, 0.95);
  return [x, y + 0.055 * x - 0.35 * Math.max(0, -Math.cos(t)) ** 4];
};
const sobreOGlobo = (x: number, y: number, R: number) => Math.sqrt(Math.max(R * R - x * x - y * y, 9));
const RM = 13.05;
export const margem = (t: number, ab: Abertura, folga = 0) => {
  const [x, y] = margemXY(t, ab);
  return new THREE.Vector3(x, y, sobreOGlobo(x, y, RM) + folga);
};
const suave = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const sino = (v: number, c: number, l: number) => Math.exp(-(((v - c) / l) ** 2));

/** Superfície da pele. `s` 0 = beira da pálpebra, 1 = borda de fora. */
export const pele = (t: number, s: number, ab: Abertura) => {
  const [mx, my] = margemXY(t, ab);
  const fx = 62 * Math.cos(t);
  const fy = 75 * Math.sin(t);
  const k = Math.pow(s, 1.9);
  const x = mx + (fx - mx) * k;
  const y = my + (fy - my) * k;
  const d = Math.hypot(x - mx, y - my);
  const cima = suave(0.05, 0.35, Math.sin(t));
  const baixo = suave(0.05, 0.35, -Math.sin(t));
  const noGlobo = Math.max(sobreOGlobo(x, y, RM + Math.min(1.1, d * 0.9)), 7.4 - d * 0.05);
  // rosto ao redor: osso da sobrancelha, bochecha, lado do nariz
  let rosto = 8.3 - 0.0026 * x * x - 0.0012 * y * y;
  rosto += 4.6 * sino(y, 17, 7.5) * sino(x, -2, 26);
  rosto += 2.4 * sino(y, -23, 10) * sino(x, 8, 18);
  rosto += 8.5 * sino(x, -27, 7.5) * sino(y, -12, 20);
  rosto -= 2.2 * sino(x, -15, 5) * sino(y, 3, 9);
  let z = THREE.MathUtils.lerp(noGlobo, Math.max(rosto, noGlobo - 4), suave(0.6, 13, d));
  // pálpebra de pessoa idosa: dobra de cima, pele sobrando, bolsa embaixo e rugas finas
  z += cima * (-1.5 * sino(d, 3.0, 0.5) + 1.2 * sino(d, 4.4, 1.15) - 0.22 * sino(d, 6.9 + 0.7 * Math.sin(x * 0.21), 0.7));
  z += baixo * (0.75 * sino(d, 4.6, 1.7) - 0.38 * sino(d, 7.6 + 0.8 * Math.sin(x * 0.23), 0.9) * sino(x, -3, 11) + 0.05 * Math.sin(d * 4.6 + x * 0.8 + 2 * Math.sin(x * 0.31)) * sino(d, 3, 1.8));
  z += baixo * 1.7 * sino(d, 8.5, 4.5); // preenche a descida da pálpebra de baixo (sem sombra em meia-lua)
  const canto = sino(x, A + 6, 5) * sino(y, 0, 8);
  z += 0.45 * canto * Math.sin(Math.atan2(y - 0.7, x - A + 1) * 22);
  return new THREE.Vector3(x, y, z);
};

const LX = 64;
const LY = 78;
const texturaPele = () => {
  const W = 2048;
  const H = 2048;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const px = (x: number) => ((x + LX) / (2 * LX)) * W;
  const py = (y: number) => ((LY - y) / (2 * LY)) * H;
  g.fillStyle = "#dba882";
  g.fillRect(0, 0, W, H);
  const mancha = (x: number, y: number, rx: number, ry: number, cor: string, a: number) => {
    g.save();
    g.translate(px(x), py(y));
    g.scale(1, (ry * H) / (2 * LY) / ((rx * W) / (2 * LX)));
    const r = (rx * W) / (2 * LX);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(${cor},${a})`);
    gr.addColorStop(1, `rgba(${cor},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  mancha(0, 9, 18, 7, "168,96,80", 0.42);
  mancha(0, -9, 18, 7, "150,92,100", 0.34);
  mancha(10, -27, 20, 14, "225,120,105", 0.38);
  mancha(-13, 1, 7, 8, "205,110,95", 0.5);
  for (let i = 0; i < 2600; i++) mancha(random(`p-x-${i}`) * 2 * LX - LX, random(`p-y-${i}`) * 2 * LY - LY, 0.6 + random(`p-r-${i}`) * 2.4, 0.6 + random(`p-r-${i}`) * 2.4, i % 2 ? "240,195,160" : "165,100,75", 0.16);
  for (let i = 0; i < 26; i++) mancha(random(`s-x-${i}`) * 70 - 35, random(`s-y-${i}`) * 80 - 40, 0.4 + random(`s-r-${i}`) * 1.2, 0.4 + random(`s-r-${i}`) * 0.9, "125,78,48", 0.4);
  // poros
  for (let i = 0; i < 42000; i++) {
    g.fillStyle = i % 3 ? "rgba(120,70,50,0.13)" : "rgba(255,225,200,0.16)";
    g.fillRect(random(`q-x-${i}`) * W, random(`q-y-${i}`) * H, 2.5, 2.5);
  }
  // rugas
  const ruga = (pts: [number, number][], largura: number, a: number) => {
    for (const [dy, cor, w] of [[0, `rgba(126,72,56,${a})`, largura], [largura * 0.9, `rgba(250,212,184,${a * 0.7})`, largura * 0.8]] as const) {
      g.beginPath();
      g.moveTo(px(pts[0][0]), py(pts[0][1]) + dy);
      for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(px(pts[i][0]), py(pts[i][1]) + dy, px((pts[i][0] + pts[i + 1][0]) / 2), py((pts[i][1] + pts[i + 1][1]) / 2) + dy);
      g.lineTo(px(pts[pts.length - 1][0]), py(pts[pts.length - 1][1]) + dy);
      g.strokeStyle = cor;
      g.lineWidth = w;
      g.lineCap = "round";
      g.stroke();
    }
  };
  g.filter = "blur(2px)";
  for (let i = 0; i < 7; i++) {
    const a = -0.75 + i * 0.25;
    ruga([[A + 2, 0.7 + a * 1.5], [A + 6, 0.7 + a * 6 + random(`c-${i}`)], [A + 11 + random(`c2-${i}`) * 6, a * 12]], 4 + random(`cw-${i}`) * 4, 0.34);
  }
  for (let i = 0; i < 9; i++) {
    const y = -9 - i * 1.25;
    const ini = -11 + random(`u-${i}`) * 8;
    ruga([[ini, y + 1.5], [ini + 6, y - 0.6 - random(`u2-${i}`)], [ini + 13, y + random(`u3-${i}`)], [ini + 18, y + 2.4]], 2.5 + random(`uw-${i}`) * 3, 0.25);
  }
  for (let i = 0; i < 5; i++) {
    const y = 10.5 + i * 1.35;
    ruga([[-13 + i, y - 3.4], [-5, y - 0.4 + random(`t-${i}`)], [5, y], [13, y - 3.2]], 2.5 + random(`tw-${i}`) * 3, i === 1 ? 0.36 : 0.18);
  }
  for (let i = 0; i < 4; i++) ruga([[-30, 31 + i * 6], [-8, 33.5 + i * 6], [12, 32 + i * 6], [32, 29 + i * 6]], 5, 0.2);
  // sobrancelha grisalha
  g.filter = "none";
  for (let i = 0; i < 1500; i++) {
    const u = random(`sb-u-${i}`);
    const x = -19 + u * 39;
    const y = 15.4 + 5.2 * Math.sin(u * Math.PI * 0.86) + (random(`sb-y-${i}`) - 0.5) * (4.2 - 2.6 * u);
    ruga([[x, y], [x + 1.3 + random(`sb-l-${i}`) * 1.4, y + 1.1 - 1.9 * u], [x + 3 + random(`sb-m-${i}`) * 1.5, y + 1.5 - 3 * u]], 0.1, 0);
    g.beginPath();
    g.moveTo(px(x), py(y));
    g.quadraticCurveTo(px(x + 1.6), py(y + 1.2 - 1.8 * u), px(x + 3.4), py(y + 1.5 - 3.1 * u));
    g.strokeStyle = ["rgba(214,214,220,0.75)", "rgba(168,160,160,0.7)", "rgba(240,240,244,0.65)"][i % 3];
    g.lineWidth = 2.2;
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

type Ate = number | ((t: number) => number);
const Pele: React.FC<{ ab: Abertura; ate?: Ate }> = ({ ab, ate = 1 }) => {
  const mapa = useMemo(texturaPele, []);
  const geo = useMemo(() => {
    const NT = 360;
    const NS = 150;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= NS; i++)
      for (let j = 0; j <= NT; j++) {
        const t = (j / NT) * Math.PI * 2;
        const p = pele(t, (i / NS) * (typeof ate === "number" ? ate : ate(t)), ab);
        pos.push(p.x, p.y, p.z);
        uv.push((p.x + LX) / (2 * LX), (p.y + LY) / (2 * LY));
      }
    for (let i = 0; i < NS; i++)
      for (let j = 0; j < NT; j++) {
        const a = i * (NT + 1) + j;
        const b = a + NT + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [ab, ate]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial map={mapa} bumpMap={mapa} bumpScale={1.6} emissive="#ffffff" emissiveMap={mapa} emissiveIntensity={0.07} roughness={0.68} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Beira úmida da pálpebra, sombra sobre o globo, canto interno e cílios. */
const Bordas: React.FC<{ ab: Abertura; cilios: boolean }> = ({ ab, cilios }) => {
  const pecas = useMemo(() => {
    const volta = (de: number, ate: number, f: (t: number) => THREE.Vector3, raio: number, fechado = false) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 121 }, (_, i) => f(de + ((ate - de) * i) / (fechado ? 121 : 120))), fechado), 360, raio, 14, fechado);
    const beira = volta(0, Math.PI * 2, (t) => margem(t, ab, -0.12), 0.46, true);
    const umida = volta(Math.PI * 1.12, Math.PI * 1.94, (t) => margem(t, ab, 0.18).add(new THREE.Vector3(0, 0.42, 0)), 0.1);
    const sombra = [0.55, 1.15, 1.9].map((d) => volta(0.06, Math.PI - 0.06, (t) => {
      const [x, y] = margemXY(t, ab);
      const yy = y - d * Math.sin(t) ** 0.5;
      return new THREE.Vector3(x * 0.99, yy, sobreOGlobo(x * 0.99, yy, 12.35));
    }, 0.55));
    const fios: THREE.BufferGeometry[] = [];
    const cilio = (t: number, comp: number, para: number, seed: string) => {
      const raiz = margem(t, ab, 0.25);
      const lado = Math.cos(t) * 0.8 + (random(`${seed}-l`) - 0.5) * 0.5;
      const meio = raiz.clone().add(new THREE.Vector3(lado * comp * 0.3, para * comp * 0.02, comp * 0.7));
      const fim = raiz.clone().add(new THREE.Vector3(lado * comp * 0.75, para * comp * (0.65 + random(`${seed}-c`) * 0.35), comp * 0.95));
      const curva = new THREE.QuadraticBezierCurve3(raiz, meio, fim);
      const g = new THREE.TubeGeometry(curva, 10, 0.075, 5, false);
      // afina até a ponta
      const p = g.attributes.position;
      const n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const k = Math.floor(i / 6) / 10;
        p.setXYZ(i, p.getX(i) - n.getX(i) * 0.075 * k, p.getY(i) - n.getY(i) * 0.075 * k, p.getZ(i) - n.getZ(i) * 0.075 * k);
      }
      fios.push(g);
    };
    for (let i = 0; i < 92; i++) cilio(0.22 + ((i + random(`cj-${i}`) * 1.6) / 93) * (Math.PI - 0.6), 1.2 + random(`ca-${i}`) * 1.7, 1, `ca${i}`);
    for (let i = 0; i < 40; i++) cilio(Math.PI + 0.32 + ((i + random(`ck-${i}`) * 1.6) / 41) * (Math.PI - 0.66), 0.5 + random(`cb-${i}`) * 0.8, -1, `cb${i}`);
    return { beira, umida, sombra, fios };
  }, [ab]);
  return (
    <group>
      {pecas.sombra.map((g, i) => (
        <mesh key={i} geometry={g} renderOrder={14}>
          <meshBasicMaterial color="#3a1d18" transparent opacity={[0.2, 0.12, 0.06][i]} depthWrite={false} />
        </mesh>
      ))}
      <mesh geometry={pecas.beira}>
        <meshStandardMaterial color="#c98474" emissive="#c98474" emissiveIntensity={0.1} roughness={0.35} />
      </mesh>
      <mesh geometry={pecas.umida} renderOrder={15}>
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.35} roughness={0.05} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* canto interno */}
      <mesh position={[-11.75, -0.85, 6.9]} scale={[1.7, 0.95, 0.55]} rotation={[0, -0.75, 0.12]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#c4847a" emissive="#c4847a" emissiveIntensity={0.06} roughness={0.42} />
      </mesh>
      {cilios &&
        pecas.fios.map((g, i) => (
          <mesh key={i} geometry={g}>
            <meshStandardMaterial color={i % 3 ? "#5b4238" : "#9a8a83"} roughness={0.6} />
          </mesh>
        ))}
    </group>
  );
};

export const OlhoExterno: React.FC<{ abertura?: Abertura; turvo?: number; pupila?: number; cilios?: boolean; peleAte?: Ate; olhar?: number; children?: React.ReactNode }> = ({ olhar = 0, abertura = ABERTO, turvo = 1, pupila = 2.9, cilios = true, peleAte = 1, children }) => (
  <group>
    {/* olhar: giro do globo para o lado, em radianos */}
    <group rotation={[0, olhar, 0]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <Olho corte={false} turvo={turvo} pupila={pupila} />
      </group>
    </group>
    <Pele ab={abertura} ate={peleAte} />
    <Bordas ab={abertura} cilios={cilios} />
    {children}
  </group>
);
