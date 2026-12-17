// Texturas do olho desenhadas em código (nenhuma imagem de referência é copiada ou aplicada).
import { random } from "remotion";
import * as THREE from "three";

const tela = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
};
const textura = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const mistura = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

/**
 * Íris castanha vista de frente. Mapa plano: o centro da tela é o centro da pupila e a borda é a raiz da íris.
 * `pupila` = raio da pupila / raio da íris.
 */
export const texturaIris = (pupila: number) => {
  const S = 2048;
  const { c, g } = tela(S, S);
  const m = S / 2;
  const R = S / 2;
  const rp = pupila * R;
  const faixa = (k: number) => rp + (R - rp) * k; // k: 0 = borda da pupila, 1 = raiz
  const base = g.createRadialGradient(m, m, rp, m, m, R);
  base.addColorStop(0, "#8a4a1e");
  base.addColorStop(0.28, "#a45f27");
  base.addColorStop(0.4, "#7c451f");
  base.addColorStop(0.72, "#6a3c1f");
  base.addColorStop(1, "#2c1a12");
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);

  const colarete = (a: number) => faixa(0.3 + 0.035 * Math.sin(a * 13) + 0.025 * Math.sin(a * 29 + 1.7) + 0.015 * Math.sin(a * 53));
  const ponto = (a: number, r: number) => [m + Math.cos(a) * r, m + Math.sin(a) * r] as const;
  // fibras radiais onduladas
  const fibra = (i: number, de: number, ate: number, cor: string, largura: number, seed: string) => {
    const a = random(`${seed}-a-${i}`) * Math.PI * 2;
    g.beginPath();
    const passos = 14;
    for (let s = 0; s <= passos; s++) {
      const r = de + ((ate - de) * s) / passos;
      const onda = Math.sin((s / passos) * 9 + random(`${seed}-f-${i}`) * 6) * 0.006;
      const [x, y] = ponto(a + onda, r);
      if (s) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = cor;
    g.lineWidth = largura;
    g.stroke();
  };
  g.lineCap = "round";
  for (let i = 0; i < 1500; i++) {
    const de = faixa(0.28 + random(`e-d-${i}`) * 0.4);
    const ate = Math.min(R, de + (R - rp) * (0.15 + random(`e-c-${i}`) * 0.45));
    const claro = random(`e-t-${i}`) > 0.45;
    fibra(i, de, ate, claro ? "rgba(206,132,64,0.34)" : "rgba(38,18,8,0.34)", 2 + random(`e-w-${i}`) * 6, "ext");
  }
  for (let i = 0; i < 700; i++) {
    const claro = random(`i-t-${i}`) > 0.4;
    fibra(i, rp + 6, faixa(0.28 + random(`i-c-${i}`) * 0.08), claro ? "rgba(222,150,72,0.42)" : "rgba(52,24,10,0.45)", 2 + random(`i-w-${i}`) * 5, "int");
  }
  // criptas: lágrimas escuras logo fora do colarete, com borda clara
  for (let i = 0; i < 90; i++) {
    const a = random(`cr-a-${i}`) * Math.PI * 2;
    const longe = i < 55 ? 0.02 + random(`cr-r-${i}`) * 0.12 : 0.2 + random(`cr-r-${i}`) * 0.35;
    const r = colarete(a) + (R - rp) * (longe + 0.04);
    const len = (R - rp) * (0.03 + random(`cr-l-${i}`) * (i < 55 ? 0.08 : 0.04));
    const lar = len * (0.28 + random(`cr-w-${i}`) * 0.25);
    const [x, y] = ponto(a, r);
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.ellipse(0, 0, len, lar, 0, 0, Math.PI * 2);
    g.fillStyle = "rgba(34,15,6,0.72)";
    g.shadowColor = "rgba(34,15,6,0.8)";
    g.shadowBlur = 10;
    g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = "rgba(214,146,78,0.6)";
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(0, 0, len * 1.12, lar * 1.25, 0, 0.5, Math.PI * 2 - 0.9);
    g.stroke();
    g.restore();
  }
  // colarete em zigue-zague
  for (const [cor, w, d] of [["rgba(40,18,8,0.34)", 18, 11], ["rgba(214,144,76,0.42)", 10, 0]] as const) {
    g.beginPath();
    for (let s = 0; s <= 720; s++) {
      const a = (s / 720) * Math.PI * 2;
      const [x, y] = ponto(a, colarete(a) + d);
      if (s) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = cor;
    g.lineWidth = w;
    g.stroke();
  }
  // sulcos concêntricos fracos na zona externa
  for (const k of [0.62, 0.76, 0.87]) {
    g.beginPath();
    g.arc(m, m, faixa(k), 0, Math.PI * 2);
    g.strokeStyle = "rgba(35,18,10,0.22)";
    g.lineWidth = 10;
    g.stroke();
  }
  // grão
  for (let i = 0; i < 26000; i++) {
    const a = random(`g-a-${i}`) * Math.PI * 2;
    const [x, y] = ponto(a, faixa(random(`g-r-${i}`)));
    g.fillStyle = random(`g-t-${i}`) > 0.5 ? "rgba(235,170,100,0.25)" : "rgba(25,10,4,0.28)";
    g.fillRect(x, y, 3, 3);
  }
  // borda pigmentada da pupila
  for (let i = 0; i < 190; i++) {
    const [x, y] = ponto((i / 190) * Math.PI * 2, rp + 7 + random(`b-${i}`) * 7);
    g.beginPath();
    g.arc(x, y, 8 + random(`bw-${i}`) * 7, 0, Math.PI * 2);
    g.fillStyle = "#1c0d06";
    g.fill();
  }
  // anel limbar escuro
  const limbo = g.createRadialGradient(m, m, faixa(0.82), m, m, R);
  limbo.addColorStop(0, "rgba(20,12,10,0)");
  limbo.addColorStop(1, "rgba(20,12,10,0.85)");
  g.fillStyle = limbo;
  g.beginPath();
  g.arc(m, m, R, 0, Math.PI * 2);
  g.fill();
  return textura(c);
};

/**
 * Face cortada do cristalino: camadas concêntricas ("cebola").
 * `turvo` 0 = claro; 1 = catarata nuclear amarelo-acastanhada.
 */
export const texturaCristalino = (turvo: number) => {
  const W = 1024;
  const H = 512;
  const { c, g } = tela(W, H);
  g.fillStyle = mistura("#cfe9ee", "#d9c58c", turvo);
  g.fillRect(0, 0, W, H);
  const camada = (k: number, cor: string) => {
    g.beginPath();
    g.ellipse(W / 2, H * 0.53, (W / 2) * k, (H / 2) * k, 0, 0, Math.PI * 2);
    g.fillStyle = cor;
    g.fill();
  };
  g.filter = "blur(10px)";
  camada(0.86, mistura("#bfe0e8", "#c9a95e", turvo));
  camada(0.66, mistura("#c9e7ee", "#a9792c", turvo));
  camada(0.46, mistura("#bbdde6", "#8a5718", turvo));
  camada(0.26, mistura("#d3edf2", "#6d3f10", turvo));
  g.filter = "none";
  for (let i = 1; i <= 13; i++) {
    const k = 0.07 * i + 0.02;
    g.beginPath();
    g.ellipse(W / 2, H * 0.53, (W / 2) * k, (H / 2) * k, 0, 0, Math.PI * 2);
    g.strokeStyle = i % 2 ? `rgba(255,255,255,${0.34 - 0.16 * turvo})` : `rgba(${turvo > 0.5 ? "90,52,10" : "70,120,135"},0.2)`;
    g.lineWidth = 3;
    g.stroke();
  }
  // manchas e raios da opacidade
  g.filter = "blur(5px)";
  const n = Math.round(700 * turvo);
  for (let i = 0; i < n; i++) {
    const a = random(`m-a-${i}`) * Math.PI * 2;
    const k = Math.sqrt(random(`m-r-${i}`)) * 0.9;
    const x = W / 2 + Math.cos(a) * (W / 2) * k;
    const y = H * 0.53 + Math.sin(a) * (H / 2) * k;
    g.beginPath();
    g.arc(x, y, 3 + random(`m-s-${i}`) * 9, 0, Math.PI * 2);
    g.fillStyle = ["rgba(236,214,150,0.2)", "rgba(120,74,20,0.2)", "rgba(168,160,92,0.18)"][i % 3];
    g.fill();
  }
  g.filter = "blur(4px)";
  for (let i = 0; i < Math.round(34 * turvo); i++) {
    const a = random(`ra-${i}`) * Math.PI * 2;
    g.beginPath();
    g.moveTo(W / 2 + Math.cos(a) * W * 0.49, H * 0.53 + Math.sin(a) * H * 0.46);
    g.lineTo(W / 2 + Math.cos(a + 0.04) * W * 0.36, H * 0.53 + Math.sin(a + 0.04) * H * 0.34);
    g.strokeStyle = "rgba(245,232,190,0.28)";
    g.lineWidth = 4 + random(`rw-${i}`) * 9;
    g.stroke();
  }
  if (turvo > 0) {
    // núcleo denso
    const nu = g.createRadialGradient(W / 2, H * 0.53, 0, W / 2, H * 0.53, W * 0.24);
    nu.addColorStop(0, `rgba(104,54,8,${0.75 * turvo})`);
    nu.addColorStop(1, "rgba(104,54,8,0)");
    g.filter = "none";
    g.save();
    g.translate(W / 2, H * 0.53);
    g.scale(1, 0.55);
    g.translate(-W / 2, -H * 0.53);
    g.fillStyle = nu;
    g.beginPath();
    g.arc(W / 2, H * 0.53, W * 0.24, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  return textura(c);
};

/** Disco do cristalino visto de frente, pela pupila. */
export const texturaCristalinoFrente = (turvo: number) => {
  const S = 1024;
  const { c, g } = tela(S, S);
  const m = S / 2;
  const gr = g.createRadialGradient(m, m, 0, m, m, m);
  gr.addColorStop(0, mistura("#071a20", "#93691f", turvo));
  gr.addColorStop(0.45, mistura("#0a222a", "#b49a52", turvo));
  gr.addColorStop(0.75, mistura("#0c2830", "#bfb182", turvo));
  gr.addColorStop(1, mistura("#12333c", "#8d8668", turvo));
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);
  g.filter = "blur(11px)";
  for (let i = 0; i < Math.round(1100 * turvo); i++) {
    const a = random(`fm-a-${i}`) * Math.PI * 2;
    const k = Math.sqrt(random(`fm-r-${i}`)) * m;
    g.beginPath();
    g.arc(m + Math.cos(a) * k, m + Math.sin(a) * k, 4 + random(`fm-s-${i}`) * 18, 0, Math.PI * 2);
    g.fillStyle = ["rgba(240,225,170,0.17)", "rgba(130,90,30,0.17)", "rgba(200,196,150,0.14)"][i % 3];
    g.fill();
  }
  g.filter = "blur(5px)";
  for (let i = 0; i < Math.round(40 * turvo); i++) {
    const a = random(`fr-${i}`) * Math.PI * 2;
    g.beginPath();
    g.moveTo(m + Math.cos(a - 0.05) * m, m + Math.sin(a - 0.05) * m);
    g.lineTo(m + Math.cos(a) * m * (0.35 + random(`fr2-${i}`) * 0.35), m + Math.sin(a) * m * (0.35 + random(`fr2-${i}`) * 0.35));
    g.lineTo(m + Math.cos(a + 0.05) * m, m + Math.sin(a + 0.05) * m);
    g.fillStyle = "rgba(238,232,208,0.3)";
    g.fill();
  }
  return textura(c);
};

/** Fundo do olho (retina vista por dentro). Mapa de torno: topo da tela = polo posterior, base = borda da frente. */
export const texturaRetina = () => {
  const W = 2048;
  const H = 1024;
  const { c, g } = tela(W, H);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#a8502a");
  gr.addColorStop(0.45, "#833619");
  gr.addColorStop(1, "#3d170e");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.filter = "blur(14px)";
  for (let i = 0; i < 420; i++) {
    g.beginPath();
    g.arc(random(`rx-${i}`) * W, random(`ry-${i}`) * H, 14 + random(`rr-${i}`) * 40, 0, Math.PI * 2);
    g.fillStyle = random(`rt-${i}`) > 0.5 ? "rgba(214,112,56,0.10)" : "rgba(52,16,8,0.12)";
    g.fill();
  }
  g.filter = "blur(1.5px)";
  g.lineCap = "round";
  // vasos nascem no polo posterior e descem em curvas, afinando e ramificando
  const ramo = (x: number, y: number, ang: number, w: number, passos: number, seed: string, prof: number) => {
    let px = x;
    let py = y;
    let a = ang;
    for (let s = 0; s < passos; s++) {
      const curva = (random(`${seed}-c-${s}`) - 0.5) * 0.75;
      const L = 62;
      const mx = px + Math.sin(a + curva * 0.5) * L * 0.5;
      const my = py + Math.cos(a + curva * 0.5) * L * 0.5;
      a = (a + curva) * 0.88;
      const nx = px + Math.sin(a) * L;
      const ny = py + Math.cos(a) * L;
      g.beginPath();
      g.moveTo(px, py);
      g.quadraticCurveTo(mx, my, nx, ny);
      g.lineWidth = Math.max(1, w * (1 - s / (passos + 1)));
      g.strokeStyle = "rgba(96,16,14,0.55)";
      g.stroke();
      if (prof < 2 && s % 3 === 2) ramo(nx, ny, a + (s % 2 ? 0.8 : -0.8), g.lineWidth * 0.6, passos - s, `${seed}-${s}`, prof + 1);
      px = nx;
      py = ny;
    }
  };
  for (let i = 0; i < 9; i++) ramo((i + 0.2 + random(`vx-${i}`) * 0.6) * (W / 9), 0, (random(`va-${i}`) - 0.5) * 0.7, 9, 11 + Math.floor(random(`vn-${i}`) * 4), `v${i}`, 0);
  return textura(c);
};

/** Branco do olho com vasinhos finos (vista de frente). Mapa de torno: topo da tela = junto da íris, base = parte de trás. */
export const texturaEsclera = () => {
  const W = 2048;
  const H = 1024;
  const { c, g } = tela(W, H);
  g.fillStyle = "#efe7dc";
  g.fillRect(0, 0, W, H);
  g.filter = "blur(22px)";
  for (let i = 0; i < 160; i++) {
    g.beginPath();
    g.arc(random(`ex-${i}`) * W, random(`ey-${i}`) * H, 18 + random(`er-${i}`) * 44, 0, Math.PI * 2);
    g.fillStyle = random(`et-${i}`) > 0.5 ? "rgba(226,150,130,0.10)" : "rgba(255,250,235,0.35)";
    g.fill();
  }
  g.filter = "blur(0.8px)";
  g.lineCap = "round";
  const vaso = (x: number, y: number, w: number, passos: number, seed: string, prof: number) => {
    let px = x;
    let py = y;
    for (let s = 0; s < passos; s++) {
      const nx = px + (random(`${seed}-x-${s}`) - 0.5) * 30;
      const ny = py - 26 - random(`${seed}-y-${s}`) * 30;
      g.beginPath();
      g.moveTo(px, py);
      g.quadraticCurveTo(px + (random(`${seed}-q-${s}`) - 0.5) * 20, (py + ny) / 2, nx, ny);
      g.lineWidth = Math.max(0.8, w * (1 - s / (passos + 1)));
      g.strokeStyle = "rgba(180,66,58,0.28)";
      g.stroke();
      if (prof < 1 && s % 3 === 1) vaso(nx, ny, g.lineWidth * 0.7, passos - s, `${seed}-${s}`, prof + 1);
      px = nx;
      py = ny;
    }
  };
  for (let i = 0; i < 34; i++) vaso(((i + random(`ev-${i}`)) * W) / 34, H * (0.72 + random(`eh-${i}`) * 0.25), 4.5, 7 + Math.floor(random(`en-${i}`) * 8), `e${i}`, 0);
  return textura(c);
};
