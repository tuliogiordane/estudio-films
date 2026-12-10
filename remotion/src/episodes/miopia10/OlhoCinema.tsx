// Ep. 10 (miopia a laser): o OLHO-CINEMA (plano 04c, seção 2). Olho humano em corte, visto de lado (cenas 3, 4, 5, 8 e 13).
// A córnea é a JANELA curva da frente; a retina é a TELA do fundo (a parede de dentro, clara); o feixe menta é a luz que entra.
// Modelado do zero em código (sem BodyParts3D). Unidades = milímetros de um olho adulto; proporções de atlas, conferidas com as
// fontes A, C, H e I de sources/miopia-laser.md (comprimento axial ~24 mm; córnea com raio de ~7,8 mm na frente; na miopia o foco
// cai ANTES da retina porque o olho é comprido demais ou a córnea é curva demais; o laser deixa o centro da córnea mais plano).
//
// Eixo óptico = +x (a luz anda da esquerda para a direita): ápice da córnea perto de x = 0, retina no fundo em x = comprimento.
// Corte: a metade de PERTO (z > 0) foi retirada; a câmera em +z vê as faces de corte e a parede de dentro do olho.
//
// Óptica esquemática, mas calculada (não desenhada a olho): a córnea tem poder 337,5/R (dioptrias, R em mm) e o cristalino um
// poder fixo calibrado para que o olho normal (24 mm, R 7,8) foque exatamente na retina. Raios paraxiais: dobram na córnea e no
// cristalino e se juntam no foco. Assim, "olho comprido" (comprimento > 24) e "córnea curva" (raio < 7,8) dão o foco antes da tela
// pela física do modelo, e `raioParaFocar(comprimento)` diz o raio que o laser precisa deixar para o foco cair na tela.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Brilho, clamp01, MENTA, mix, suave, Tubo, type V3 } from "./comum";

type P = [number, number]; // (raio, axial) — coordenadas do torno

/* ───────────────────────── medidas (mm) ───────────────────────── */
export const OLHO = {
  comprimentoNormal: 24, // ápice da córnea → retina (tela) no polo
  raioCorneaNormal: 7.8,
  raioLimbo: 5.8, // meia largura da córnea (11,6 mm)
  espCentro: 0.55, // espessura da córnea no centro
  espBorda: 0.7,
  centro: 13.25, // centro da esfera do globo (axial)
  rTela: 10.75, // superfície de dentro da retina (a tela)
  rRetinaFora: 11.0,
  rCoroide: 11.3,
  rEscleraDentro: 11.3,
  rEscleraFora: 12.2,
  lenteCentro: 5.4, // plano do cristalino (para o traçado dos raios)
  pupila: 1.9, // raio da pupila (o feixe cabe nela)
};
const sag = (R: number, r: number) => R - Math.sqrt(Math.max(0, R * R - r * r));
/** Limbo (junção córnea-esclera) fica fixo: uma córnea mais curva projeta o ápice para a frente. */
const XL = sag(OLHO.raioCorneaNormal, OLHO.raioLimbo);
const corneaFrente = (r: number, Rc: number) => XL - (sag(Rc, OLHO.raioLimbo) - sag(Rc, r));
const espessura = (r: number) => OLHO.espCentro + (OLHO.espBorda - OLHO.espCentro) * (r / OLHO.raioLimbo) ** 2;
export const apiceCornea = (Rc: number) => corneaFrente(0, Rc);

/** Alongamento do olho comprido: tudo atrás do limbo estica no eixo, a córnea não muda. */
const fatorEstica = (L: number) => (L - XL) / (OLHO.comprimentoNormal - XL);
const estica = (a: number, L: number) => (a <= XL ? a : XL + (a - XL) * fatorEstica(L));

/* ───────────────────────── óptica ───────────────────────── */
const N_OLHO = 1336; // índice 1,336 × 1000 (mm·D)
const PODER_CORNEA = (Rc: number) => 337.5 / Rc;
/** Traça um raio paraxial de altura h; devolve a altura no plano do cristalino, a inclinação final e o foco. */
const traca = (h: number, Rc: number, Pl: number) => {
  const x0 = corneaFrente(Math.abs(h), Rc);
  const u1 = -(h * PODER_CORNEA(Rc)) / N_OLHO; // inclinação depois da córnea
  const h1 = h + u1 * (OLHO.lenteCentro - x0);
  const u2 = u1 - (h1 * Pl) / N_OLHO;
  const xF = OLHO.lenteCentro + h1 / -u2;
  return { x0, h1, u2, xF };
};
/** Poder do cristalino calibrado: olho normal foca exatamente na tela. */
const PODER_LENTE = (() => {
  let a = 5, b = 40;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (traca(0.01, OLHO.raioCorneaNormal, m).xF > OLHO.comprimentoNormal) a = m;
    else b = m;
  }
  return (a + b) / 2;
})();
/** Onde o foco cai (x, mm) para um raio de córnea. */
export const focoDoOlho = (Rc: number) => traca(0.01, Rc, PODER_LENTE).xF;
/** Raio de córnea que faz o foco cair na tela de um olho de comprimento L (o que o laser precisa deixar). */
export const raioParaFocar = (L: number) => {
  let a = 6, b = 14;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (focoDoOlho(m) < L) a = m;
    else b = m;
  }
  return (a + b) / 2;
};

/** Combinações prontas (as duas causas da fala 5 e a correção da fala 8). */
export const PRESETS = {
  normal: { comprimento: 24, raioCornea: 7.8 },
  // EXAGERADOS para leitura no celular (esquema): o foco fica ~4 mm antes da tela. Na vida real a diferença é de 1 a 2 mm.
  comprido: { comprimento: 28, raioCornea: 7.8 },
  curva: { comprimento: 24, raioCornea: 6.15 },
  corrigido: { comprimento: 28, raioCornea: raioParaFocar(28) }, // olho comprido + centro da córnea aplanado
  /** Fala 13 (retoque): quase lá, o foco ainda ~1,5 mm antes da tela (use com `ajusteFoco`). */
  quaseLa: { comprimento: 28, raioCornea: raioParaFocar(28), ajusteFoco: -1.5 },
};

/* ───────────────────────── perfis (torno) ───────────────────────── */
const arcoGlobo = (R: number, a0: number, a1: number, n = 72): P[] => {
  // pontos da esfera do globo entre os axiais a0 e a1 (a0 > a1 ou o contrário), como (raio, axial)
  const al0 = Math.acos(Math.max(-1, Math.min(1, (a0 - OLHO.centro) / R)));
  const al1 = Math.acos(Math.max(-1, Math.min(1, (a1 - OLHO.centro) / R)));
  return Array.from({ length: n + 1 }, (_, i) => {
    const al = al0 + ((al1 - al0) * i) / n;
    return [R * Math.sin(al), OLHO.centro + R * Math.cos(al)] as P;
  });
};
const raioParede = (R: number, a: number) => Math.sqrt(Math.max(0, R * R - (a - OLHO.centro) ** 2));
const POLO = (R: number) => OLHO.centro + R;

const perfilCornea = (Rc: number): P[] => {
  const n = 48;
  const frente: P[] = Array.from({ length: n + 1 }, (_, i) => {
    const r = (OLHO.raioLimbo * i) / n;
    return [r, corneaFrente(r, Rc)];
  });
  const tras: P[] = Array.from({ length: n + 1 }, (_, i) => {
    const r = OLHO.raioLimbo * (1 - i / n) * 0.985;
    return [r, corneaFrente(r, Rc) + espessura(r)];
  });
  return [...frente, ...tras];
};
const IRIS_RAIZ: P = [6.02, 3.62];
const perfilEsclera = (): P[] => {
  const fora = arcoGlobo(OLHO.rEscleraFora, XL + 0.25, POLO(OLHO.rEscleraFora));
  const dentro = arcoGlobo(OLHO.rEscleraDentro, POLO(OLHO.rEscleraDentro), 3.75);
  return [[OLHO.raioLimbo + 0.02, XL - 0.02], ...fora, ...dentro, [IRIS_RAIZ[0] + 0.05, 3.5], [OLHO.raioLimbo * 0.985, XL + OLHO.espBorda]];
};
const ORA = 7.4; // ora serrata: onde a retina (a tela) termina, na frente
const perfilCoroide = (): P[] => [...arcoGlobo(OLHO.rCoroide - 0.01, 6.6, POLO(OLHO.rCoroide)), ...arcoGlobo(OLHO.rRetinaFora, POLO(OLHO.rRetinaFora), 6.6)];
const perfilRetina = (): P[] => [...arcoGlobo(OLHO.rRetinaFora - 0.005, ORA, POLO(OLHO.rRetinaFora)), ...arcoGlobo(OLHO.rTela, POLO(OLHO.rTela), ORA)];
const perfilCiliar = (): P[] => {
  const w = (a: number) => raioParede(OLHO.rEscleraDentro, a) - 0.02;
  return [[w(3.75), 3.75], [w(4.6), 4.6], [w(5.8), 5.8], [w(7.2), 7.2], [w(7.2) - 0.25, 7.0], [w(6.0) - 0.55, 6.0], [5.3, 5.15], [5.05, 4.75], [5.25, 4.35], [w(3.9) - 0.35, 3.95]];
};
const perfilIris = (pupila: number): P[] => [
  IRIS_RAIZ, [5.4, 3.45], [4.3, 3.36], [3.3, 3.28], [2.7, 3.3], [pupila + 0.25, 3.42], [pupila, 3.6],
  [pupila + 0.15, 3.72], [3.0, 3.78], [4.6, 3.82], [5.7, 3.86],
];
const perfilCristalino = (): P[] => {
  const ant = 3.7, post = 7.65, Rf = 10, Rb = 6, eq = 4.55, aEq = 5.15;
  const out: P[] = [];
  for (let i = 0; i <= 30; i++) {
    const r = (4.25 * i) / 30;
    out.push([r, ant + sag(Rf, r)]);
  }
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const a = mix(ant + sag(Rf, 4.25), post - sag(Rb, 4.25), t);
    out.push([4.25 + (eq - 4.25) * Math.sin(Math.PI * t), a + (aEq - mix(ant + sag(Rf, 4.25), post - sag(Rb, 4.25), 0.5)) * Math.sin(Math.PI * t) * 0.0]);
  }
  for (let i = 30; i >= 0; i--) {
    const r = (4.25 * i) / 30;
    out.push([r, post - sag(Rb, r)]);
  }
  return out;
};

/* ───────────────────────── geometria de meio torno ───────────────────────── */
/** Torno em volta do eixo x, só a metade de trás (z ≤ 0). `L` estica o que fica atrás do limbo. */
const meioTorno = (perfil: P[], L: number, segs = 96) => {
  const pts = perfil.map(([r, a]) => new THREE.Vector2(Math.max(0.0005, r), estica(a, L)));
  const g = new THREE.LatheGeometry(pts, segs, Math.PI / 2, Math.PI);
  g.rotateZ(-Math.PI / 2); // eixo do torno (y) → eixo óptico (x)
  g.computeVertexNormals();
  return g;
};
/** Tampas do corte (plano z = 0): o perfil fechado, em cima (+y) e embaixo (−y). */
const tampas = (perfil: P[], L: number) => {
  const mk = (s: number) => {
    const sh = new THREE.Shape(perfil.map(([r, a]) => new THREE.Vector2(estica(a, L), s * Math.max(0.0005, r))));
    return new THREE.ShapeGeometry(sh, 2);
  };
  return [mk(1), mk(-1)];
};

type MatProps = { cor: string; corCorte?: string; opacidade?: number; brilho?: number; rough?: number; ordem?: number; lado?: THREE.Side };
const Peca: React.FC<{ perfil: P[]; L: number; m: MatProps; segs?: number }> = ({ perfil, L, m, segs }) => {
  const { casca, tp } = useMemo(() => ({ casca: meioTorno(perfil, L, segs), tp: tampas(perfil, L) }), [perfil, L, segs]);
  const op = m.opacidade ?? 1;
  const transp = op < 1;
  return (
    <group>
      <mesh geometry={casca} renderOrder={m.ordem ?? 0}>
        <meshStandardMaterial color={m.cor} emissive={m.cor} emissiveIntensity={m.brilho ?? 0.18} roughness={m.rough ?? 0.6} transparent={transp} opacity={op} depthWrite={!transp} side={m.lado ?? THREE.DoubleSide} />
      </mesh>
      {tp.map((g, i) => (
        <mesh key={i} geometry={g} renderOrder={(m.ordem ?? 0) + 1}>
          <meshStandardMaterial color={m.corCorte ?? m.cor} emissive={m.corCorte ?? m.cor} emissiveIntensity={(m.brilho ?? 0.18) + 0.12} roughness={0.75} transparent={transp} opacity={Math.min(1, op * 1.5)} depthWrite={!transp} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      ))}
    </group>
  );
};

/** A TELA: a superfície de dentro da retina, clara no fundo (perto do polo) e mais quente na periferia. `acesa` 0..1. */
const Tela: React.FC<{ L: number; acesa: number }> = ({ L, acesa }) => {
  const geo = useMemo(() => {
    const arco = arcoGlobo(OLHO.rTela - 0.09, POLO(OLHO.rTela), ORA + 0.05, 80);
    const g = meioTorno(arco, L, 120);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cores = new Float32Array(pos.count * 3);
    const polo = new THREE.Color("#fff8ea"), borda = new THREE.Color("#b9715e"), c = new THREE.Color();
    const xPolo = estica(POLO(OLHO.rTela), L), xOra = estica(ORA, L);
    for (let i = 0; i < pos.count; i++) {
      const t = suave(0, 1, (xPolo - pos.getX(i)) / (xPolo - xOra));
      c.copy(polo).lerp(borda, suave(0.25, 1, t));
      cores.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(cores, 3));
    return g;
  }, [L]);
  return (
    <mesh geometry={geo} renderOrder={2}>
      <meshStandardMaterial vertexColors emissive="#fff1dc" emissiveIntensity={0.05 + 0.3 * acesa} roughness={0.85} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
    </mesh>
  );
};

/** Nervo óptico: sai atrás, ~15° para o lado do nariz (o lado de longe, z < 0), com o disco óptico na tela. */
const NervoOptico: React.FC<{ L: number }> = ({ L }) => {
  const ang = (15 * Math.PI) / 180;
  const ponto = (R: number): V3 => [estica(OLHO.centro + R * Math.cos(ang), L), 0, -R * Math.sin(ang)];
  const { tubo, disco } = useMemo(() => {
    const a = ponto(OLHO.rEscleraFora - 0.6);
    const dir = new THREE.Vector3(Math.cos(ang), 0.05, -Math.sin(ang)).normalize();
    const pts = [0, 2, 4, 6.5].map((s, i) => new THREE.Vector3(a[0] + dir.x * s, a[1] + dir.y * s - 0.05 * i * i, a[2] + dir.z * s));
    const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1.55, 20, false);
    const disco = new THREE.CircleGeometry(0.85, 32);
    return { tubo, disco };
  }, [L]);
  const dp = ponto(OLHO.rTela - 0.06);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-Math.cos(ang), 0, Math.sin(ang)));
  return (
    <group>
      <mesh geometry={tubo}>
        <meshStandardMaterial color="#efe6da" emissive="#efe6da" emissiveIntensity={0.15} roughness={0.7} />
      </mesh>
      <mesh geometry={disco} position={dp} quaternion={q} renderOrder={3}>
        <meshStandardMaterial color="#fbe7b8" emissive="#fbe7b8" emissiveIntensity={0.35} roughness={0.8} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
};

/* ───────────────────────── luz (raios + cone) ───────────────────────── */
const X_LONGE = -16; // de onde a luz chega (a placa lá longe)
/** Pontos de um raio de altura h no plano do corte, até a tela (pode passar pelo foco ou não chegar a ele). */
const raio = (h: number, Rc: number, L: number, ajusteFoco: number): V3[] => {
  const { x0, h1, xF } = traca(h, Rc, PODER_LENTE);
  const xFoco = xF + ajusteFoco;
  const zr = 0.35;
  const out: V3[] = [[X_LONGE, h, zr], [x0, h, zr], [OLHO.lenteCentro, h1, zr]];
  // depois do cristalino: reta do plano da lente até o foco, seguindo até bater na tela (elipsoide esticado)
  const dx = xFoco - OLHO.lenteCentro, dy = -h1;
  const k = fatorEstica(L);
  const dentro = (x: number, y: number) => {
    const a = x <= XL ? x : XL + (x - XL) / k; // desfaz o esticão
    return (a - OLHO.centro) ** 2 + y * y < (OLHO.rTela - 0.05) ** 2;
  };
  let t = 0;
  const passo = 0.004;
  while (t < 4 && dentro(OLHO.lenteCentro + dx * (t + passo), h1 + dy * (t + passo))) t += passo;
  if (t > 1) out.push([xFoco, 0, zr]);
  out.push([OLHO.lenteCentro + dx * t, h1 + dy * t, zr]);
  return out;
};
const cortaEmX = (pts: V3[], xFrente: number): V3[] => {
  const out: V3[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (b[0] <= xFrente) out.push(b);
    else {
      if (a[0] < xFrente) {
        const t = (xFrente - a[0]) / (b[0] - a[0]);
        out.push([xFrente, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
      }
      break;
    }
  }
  return out;
};

/** Cone de luz suave (sólido de revolução do envelope dos raios), cortado na frente da luz. */
const ConeLuz: React.FC<{ envelope: P[]; xFrente: number; opacidade: number }> = ({ envelope, xFrente, opacidade }) => {
  const geo = useMemo(() => {
    const g = new THREE.LatheGeometry(envelope.map(([r, a]) => new THREE.Vector2(Math.max(0.01, r), a)), 64);
    g.rotateZ(-Math.PI / 2);
    return g;
  }, [envelope]);
  const plano = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  plano.constant = xFrente;
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: MENTA, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), []);
  useLayoutEffect(() => {
    mat.clippingPlanes = [plano];
    mat.needsUpdate = true;
  }, [mat, plano]);
  mat.opacity = opacidade;
  if (opacidade <= 0.001) return null;
  return <mesh geometry={geo} material={mat} renderOrder={40} />;
};

/** Mancha de luz na tela: meia calota na superfície de dentro, do polo até o raio `b` (mm). */
const ManchaTela: React.FC<{ L: number; b: number; opacidade: number }> = ({ L, b, opacidade }) => {
  const geo = useMemo(() => {
    const R = OLHO.rTela - 0.06;
    const al = Math.min(0.9, Math.max(0.02, b / R));
    const pts: P[] = Array.from({ length: 24 }, (_, i) => {
      const t = (al * i) / 23;
      return [R * Math.sin(t), OLHO.centro + R * Math.cos(t)];
    });
    return meioTorno(pts, L, 48);
  }, [L, b]);
  if (opacidade <= 0.001) return null;
  return (
    <mesh geometry={geo} renderOrder={45}>
      <meshBasicMaterial color={MENTA} transparent opacity={opacidade} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Contorno tracejado do olho normal (comparação na fala 5). */
const ContornoNormal: React.FC<{ opacidade: number }> = ({ opacidade }) => {
  const tracos = useMemo(() => {
    const perfil: P[] = [
      ...Array.from({ length: 25 }, (_, i) => [(OLHO.raioLimbo * (24 - i)) / 24, corneaFrente((OLHO.raioLimbo * (24 - i)) / 24, OLHO.raioCorneaNormal)] as P).reverse(),
      ...arcoGlobo(OLHO.rEscleraFora, XL + 0.25, POLO(OLHO.rEscleraFora), 90),
    ];
    // de cima (+y) e de baixo (−y), juntos no ápice e no polo
    const linha: V3[] = [...perfil.map(([r, a]) => [a, r, 0.5] as V3).reverse(), ...perfil.slice(1).map(([r, a]) => [a, -r, 0.5] as V3)];
    // tracejado: pedaços de ~0,9 mm com vão de ~0,6 mm
    const out: V3[][] = [];
    let acc = 0, liga = true, atual: V3[] = [linha[0]];
    for (let i = 1; i < linha.length; i++) {
      const d = Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]);
      acc += d;
      if (liga) atual.push(linha[i]);
      if (acc > (liga ? 0.9 : 0.6)) {
        if (liga && atual.length > 1) out.push(atual);
        liga = !liga;
        acc = 0;
        atual = [linha[i]];
      }
    }
    return out;
  }, []);
  if (opacidade <= 0.001) return null;
  return (
    <group>
      {tracos.map((t, i) => (
        <Tubo key={i} pts={t} r={0.09} cor="#ffffff" opacidade={0.85 * opacidade} ordem={60} />
      ))}
    </group>
  );
};

/* ───────────────────────── componente ───────────────────────── */
export type OlhoCinemaProps = {
  /** Comprimento do olho (mm, ápice da córnea → tela). 24 = normal; 26 = olho comprido. */
  comprimento?: number;
  /** Raio da frente da córnea (mm). 7,8 = normal; menor = mais curva; maior = mais plana (depois do laser). */
  raioCornea?: number;
  /** 0..1: até onde a luz já andou (0 = nada, 1 = chegou à tela). */
  feixe?: number;
  /** Desloca o foco (mm) sem mudar a forma (fala 13: "ficou um pouco antes"; a seta empurra até a tela). */
  ajusteFoco?: number;
  /** 0..1: brilho do ponto de foco (onde a imagem fica nítida). */
  brilhoFoco?: number;
  /** 0..1: o PULSO ÚNICO do episódio (fala 8), na tela. Use uma só vez. */
  pulso?: number;
  /** 0..1: opacidade de íris e cristalino (coadjuvantes; 0 some com eles). */
  cristalino?: number;
  /** 0..1: contorno tracejado do olho normal por cima (comparação). */
  contornoNormal?: number;
  /** 0..1: quanto a tela "acende" (cinema ligado). */
  telaAcesa?: number;
  /** Número de raios do feixe (ímpar fica simétrico). */
  raios?: number;
};

/** Pontos úteis para rótulos (mundo, mm). */
export const pontosOlho = (p: OlhoCinemaProps = {}) => {
  const L = p.comprimento ?? OLHO.comprimentoNormal;
  const Rc = p.raioCornea ?? OLHO.raioCorneaNormal;
  const xF = focoDoOlho(Rc) + (p.ajusteFoco ?? 0);
  const ap = apiceCornea(Rc);
  return {
    janela: [corneaFrente(3.6, Rc), 3.6, 0.3] as V3, // meio da córnea, em cima
    apice: [ap, 0, 0] as V3,
    tela: [L - 0.2, 0, 0] as V3,
    telaAlto: [estica(OLHO.centro + OLHO.rTela * Math.cos(0.75), L), OLHO.rTela * Math.sin(0.75), -0.5] as V3,
    foco: [xF, 0, 0.35] as V3,
    centroVista: [(ap + L) / 2, 0, 0] as V3,
    nitido: Math.abs(xF - L) < 0.12,
  };
};

export const OlhoCinema: React.FC<OlhoCinemaProps> = ({
  comprimento = OLHO.comprimentoNormal,
  raioCornea = OLHO.raioCorneaNormal,
  feixe = 1,
  ajusteFoco = 0,
  brilhoFoco = 1,
  pulso = 0,
  cristalino = 1,
  contornoNormal = 0,
  telaAcesa = 0.5,
  raios = 7,
}) => {
  const L = Math.round(comprimento * 200) / 200;
  const Rc = Math.round(raioCornea * 500) / 500;
  const cornea = useMemo(() => perfilCornea(Rc), [Rc]);
  const esclera = useMemo(perfilEsclera, []);
  const coroide = useMemo(perfilCoroide, []);
  const retina = useMemo(perfilRetina, []);
  const ciliar = useMemo(perfilCiliar, []);
  const iris = useMemo(() => perfilIris(OLHO.pupila + 0.1), []);
  const lente = useMemo(perfilCristalino, []);

  // luz
  const xTela = L;
  const xFrente = mix(X_LONGE, xTela + 0.5, clamp01(feixe));
  const hs = Array.from({ length: raios }, (_, i) => (raios === 1 ? 0 : -OLHO.pupila + (2 * OLHO.pupila * i) / (raios - 1)));
  const caminhos = hs.map((h) => raio(h, Rc, L, ajusteFoco));
  const borda = caminhos[caminhos.length - 1];
  const fim = borda[borda.length - 1];
  const manchaRaio = Math.abs(fim[1]);
  const xF = focoDoOlho(Rc) + ajusteFoco;
  const focoAntes = xF < xTela - 0.12;
  const chegou = suave(0.88, 1, feixe);
  const envelope: P[] = useMemo(() => {
    const c = borda;
    const pts: P[] = c.map((p) => [Math.abs(p[1]), p[0]]);
    return pts;
  }, [borda]);
  // pulso: clarão curto na tela + anel que abre
  const pz = clamp01(pulso);
  const flash = pz > 0 && pz < 1 ? Math.sin(Math.PI * Math.min(1, pz * 1.6)) : 0;

  return (
    <group>
      {/* paredes do olho */}
      <Peca perfil={esclera} L={L} m={{ cor: "#f3eee6", corCorte: "#e9d2c2", brilho: 0.22, rough: 0.55 }} />
      <Peca perfil={coroide} L={L} m={{ cor: "#9d4f48", corCorte: "#a9564d", brilho: 0.2 }} />
      <Peca perfil={retina} L={L} m={{ cor: "#f0ad8c", corCorte: "#f4b898", brilho: 0.2 }} />
      <Tela L={L} acesa={telaAcesa + flash * 0.8} />
      <NervoOptico L={L} />
      {/* coadjuvantes: corpo ciliar, íris (a cortina da janela) e cristalino */}
      {cristalino > 0.01 ? (
        <>
          <Peca perfil={ciliar} L={L} m={{ cor: "#a8705f", corCorte: "#b47a68", opacidade: cristalino, brilho: 0.2 }} />
          <Peca perfil={iris} L={L} m={{ cor: "#7b5236", corCorte: "#8d6243", opacidade: cristalino, brilho: 0.22, rough: 0.7 }} segs={140} />
          <Peca perfil={lente} L={L} m={{ cor: "#f5efd6", corCorte: "#f7f1dc", opacidade: 0.38 * cristalino, brilho: 0.35, rough: 0.2, ordem: 20 }} />
        </>
      ) : null}
      {/* a JANELA: córnea transparente, com borda clara */}
      <Peca perfil={cornea} L={L} m={{ cor: "#c8f2f0", corCorte: "#d8f7f4", opacidade: 0.42, brilho: 0.4, rough: 0.12, ordem: 22 }} segs={120} />

      {/* luz */}
      <ConeLuz envelope={envelope} xFrente={xFrente} opacidade={0.1 * clamp01(feixe * 4)} />
      {caminhos.map((c, i) => {
        const central = i === (raios - 1) / 2;
        return <Tubo key={i} pts={cortaEmX(c, xFrente)} r={central ? 0.07 : 0.055} cor={i === 0 || i === raios - 1 ? "#d6fff0" : MENTA} opacidade={central ? 0.55 : 0.92} ordem={50} />;
      })}
      {/* foco: ponto onde os raios se juntam */}
      {xFrente > xF ? <Brilho pos={[xF, 0, 0.4]} tam={focoAntes ? 2.6 : 3.4} cor={focoAntes ? "#eafff6" : "#ffffff"} opacidade={brilhoFoco * suave(xF, xF + 1, xFrente)} /> : null}
      {/* na tela: mancha borrada (foco antes) ou ponto nítido */}
      <ManchaTela L={L} b={Math.max(0.15, manchaRaio)} opacidade={chegou * (focoAntes ? 0.55 : 0.85)} />
      {!focoAntes ? <Brilho pos={[xTela - 0.3, 0, 0.2]} tam={2.6 + 4.5 * flash} opacidade={chegou * (0.75 + 0.25 * flash)} /> : null}
      {flash > 0 ? <ManchaTela L={L} b={0.6 + 5.5 * pz} opacidade={0.5 * (1 - pz)} /> : null}

      <ContornoNormal opacidade={contornoNormal} />
    </group>
  );
};

