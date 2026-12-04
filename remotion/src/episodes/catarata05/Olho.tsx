// Olho em corte do ep. 05 (catarata). Modelado do zero em código.
// Unidades ≈ milímetros; proporções de atlas, só para o desenho (o vídeo não afirma medidas).
// Eixo óptico = +Y (córnea em cima). No corte, a metade da frente (z > 0) é retirada.
import React, { useMemo } from "react";
import * as THREE from "three";
import { texturaCristalino, texturaCristalinoFrente, texturaEsclera, texturaIris, texturaRetina } from "./texturas";

type P = [number, number]; // (raio, altura)

const R_GLOBO = 12;
export const CRIST = { R: 4.8, yEq: 7.7, ha: 1.8, hp: 2.4 };
const RAIZ_IRIS = 5.9;

const arco = (R: number, cy: number, r0: number, r1: number, n = 40): P[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const r = r0 + ((r1 - r0) * i) / n;
    return [r, cy + Math.sqrt(R * R - r * r)];
  });
const casca = (fora: number, dentro: number, a0: number, a1: number, n = 80): P[] => {
  const p = (R: number, a: number): P => [R * Math.sin((a * Math.PI) / 180), R * Math.cos((a * Math.PI) / 180)];
  const ida = Array.from({ length: n + 1 }, (_, i) => p(fora, a0 + ((a1 - a0) * i) / n));
  const volta = Array.from({ length: n + 1 }, (_, i) => p(dentro, a1 - ((a1 - a0) * i) / n));
  return [...ida, ...volta];
};
/** Altura da superfície do cristalino no raio r (frente ou trás). */
export const yCrist = (r: number, frente: boolean, k = 1) => {
  const q = Math.sqrt(Math.max(0, 1 - (r / (CRIST.R * k)) ** 2));
  return frente ? CRIST.yEq + CRIST.ha * k * q : CRIST.yEq - CRIST.hp * k * q;
};
/** Meio contorno do cristalino, do polo anterior ao posterior. `abertura` retira o centro da frente. */
export const perfilCristalino = (k = 1, abertura = 0, n = 60): P[] => {
  const out: P[] = [];
  const a0 = Math.asin(Math.min(0.999, abertura / (CRIST.R * k)));
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((Math.PI / 2 - a0) * i) / n;
    out.push([CRIST.R * k * Math.sin(a), CRIST.yEq + CRIST.ha * k * Math.cos(a)]);
  }
  for (let i = 1; i <= n; i++) {
    const a = Math.PI / 2 - ((Math.PI / 2) * i) / n;
    out.push([CRIST.R * k * Math.sin(a), CRIST.yEq - CRIST.hp * k * Math.cos(a)]);
  }
  return out;
};

const CORNEA: P[] = [...arco(7.8, 5.35, 0, RAIZ_IRIS), ...arco(7.21, 5.29, 5.5, 0)];
const ESCLERA = casca(R_GLOBO, 11.2, 29.4, 171);
const COROIDE = casca(11.2, 10.9, 52, 171);
const RETINA = casca(10.9, 10.66, 56, 171);
const ESCLERA_FECHADA = casca(R_GLOBO, 11.2, 29.4, 180);
const COROIDE_FECHADA = casca(11.2, 10.9, 52, 180);
const RETINA_FECHADA = casca(10.9, 10.66, 56, 180);
const CILIAR: P[] = [[5.52, 9.8], [6.4, 9.2], [7.25, 8.55], [8.45, 7.4], [9.17, 6.42], [8.3, 6.9], [7.2, 7.45], [6.2, 7.62], [5.35, 8.12], [5.45, 8.75], [5.78, 9.3], [5.55, 9.62]];
const iris = (pupila: number): P[] => [
  [pupila, 9.62], [pupila + 0.55, 9.86], [pupila + 1.05, 9.84], [4.9, 10.02], [RAIZ_IRIS, 10.12],
  [RAIZ_IRIS, 9.7], [4.9, 9.55], [pupila + 1.0, 9.44], [pupila + 0.05, 9.2],
];

const torno = (perfil: P[], corte: boolean, fechar: boolean) => {
  const pts = (fechar ? [...perfil, perfil[0]] : perfil).map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
  return new THREE.LatheGeometry(pts, corte ? 120 : 220, corte ? Math.PI / 2 : 0, corte ? Math.PI : Math.PI * 2);
};
/** Face plana do corte (plano z = 0) dos dois lados do eixo; UV na caixa [-R,R] x [y0,y1]. */
const faces = (perfil: P[], uv?: { R: number; y0: number; y1: number }) =>
  [1, -1].map((s) => {
    const shape = new THREE.Shape(perfil.map(([r, y]) => new THREE.Vector2(r * s, y)));
    const g = new THREE.ShapeGeometry(shape);
    if (uv) {
      const p = g.attributes.position;
      const t = g.attributes.uv;
      for (let i = 0; i < p.count; i++) t.setXY(i, (p.getX(i) + uv.R) / (2 * uv.R), (p.getY(i) - uv.y0) / (uv.y1 - uv.y0));
    }
    return g;
  });

const Contorno: React.FC<{ perfil: P[]; cor: string; raio?: number; opacidade?: number; fechado?: boolean }> = ({ perfil, cor, raio = 0.035, opacidade = 1, fechado = true }) => {
  const geos = useMemo(
    () =>
      [1, -1].map((s) => {
        const curva = new THREE.CurvePath<THREE.Vector3>();
        const pts = perfil.map(([r, y]) => new THREE.Vector3(r * s, y, 0.04));
        const n = fechado ? pts.length : pts.length - 1;
        for (let i = 0; i < n; i++) {
          const a = pts[i];
          const b = pts[(i + 1) % pts.length];
          if (a.distanceTo(b) > 1e-4 && !(Math.abs(a.x) < 0.01 && Math.abs(b.x) < 0.01)) curva.add(new THREE.LineCurve3(a, b));
        }
        return new THREE.TubeGeometry(curva, 500, raio, 6, false);
      }),
    [perfil, raio, fechado],
  );
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={cor} transparent={opacidade < 1} opacity={opacidade} depthWrite={opacidade >= 1} />
        </mesh>
      ))}
    </>
  );
};

type SolidoProps = { perfil: P[]; corte: boolean; cor: string; corFace?: string; borda?: string; aspereza?: number; z?: number };
const Solido: React.FC<SolidoProps> = ({ perfil, corte, cor, corFace, borda, aspereza = 0.7, z = 0 }) => {
  const g = useMemo(() => torno(perfil, corte, true), [perfil, corte]);
  const f = useMemo(() => faces(perfil), [perfil]);
  return (
    <group>
      <mesh geometry={g}>
        <meshStandardMaterial color={cor} roughness={aspereza} side={THREE.DoubleSide} />
      </mesh>
      {corte &&
        f.map((x, i) => (
          <mesh key={i} geometry={x} position={[0, 0, z]}>
            <meshStandardMaterial color={corFace ?? cor} emissive={corFace ?? cor} emissiveIntensity={0.18} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        ))}
      {corte && borda ? (
        <group position={[0, 0, z]}>
          <Contorno perfil={perfil} cor={borda} />
        </group>
      ) : null}
    </group>
  );
};

/** Córnea de vidro: quase invisível de frente, brilhante nas bordas. */
const vidro = (cor: string, base: number, borda: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { cor: { value: new THREE.Color(cor) }, base: { value: base }, borda: { value: borda } },
    vertexShader: `varying vec3 n; varying vec3 v;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); n = normalize(normalMatrix*normal); v = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 cor; uniform float base; uniform float borda; varying vec3 n; varying vec3 v;
      void main(){ vec3 N = normalize(n); vec3 V = normalize(v); if(!gl_FrontFacing) N = -N;
        float f = pow(1.0 - abs(dot(N,V)), 2.2);
        vec3 L = normalize(vec3(-0.45,0.62,0.64));
        float brilho = pow(max(dot(reflect(-L,N),V),0.0), 60.0);
        float a = clamp(base + borda*f + brilho*0.85, 0.0, 1.0);
        gl_FragColor = vec4(mix(cor, vec3(1.0), clamp(brilho+f*0.4,0.0,1.0)), a);
        #include <colorspace_fragment>
      }`,
  });

const Cornea: React.FC<{ corte: boolean }> = ({ corte }) => {
  const g = useMemo(() => torno(corte ? CORNEA : arco(7.8, 5.35, 0, RAIZ_IRIS), corte, corte), [corte]);
  const f = useMemo(() => faces(CORNEA), []);
  const m = useMemo(() => vidro("#bfe4ee", corte ? 0.07 : 0.015, corte ? 0.5 : 0.16), [corte]);
  return (
    <group>
      <mesh geometry={g} material={m} renderOrder={10} />
      {corte &&
        f.map((x, i) => (
          <mesh key={i} geometry={x} renderOrder={11}>
            <meshBasicMaterial color="#a9d8e6" transparent opacity={0.55} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      {corte ? <Contorno perfil={CORNEA} cor="#e4f7fb" /> : null}
    </group>
  );
};

/** Superfície anterior da íris com a textura em mapa plano (para o relevo ler como íris, e não como faixa). */
const IrisFrente: React.FC<{ corte: boolean; pupila: number }> = ({ corte, pupila }) => {
  const map = useMemo(() => texturaIris(pupila / RAIZ_IRIS), [pupila]);
  const g = useMemo(() => {
    const frente = iris(pupila).slice(0, 5);
    const curva = new THREE.SplineCurve(frente.map(([r, y]) => new THREE.Vector2(r, y)));
    const NR = 90;
    const NA = corte ? 180 : 360;
    const a0 = corte ? Math.PI / 2 : 0;
    const da = corte ? Math.PI : Math.PI * 2;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= NR; i++) {
      const p = curva.getPoint(i / NR);
      for (let j = 0; j <= NA; j++) {
        const a = a0 + (da * j) / NA;
        const k = i / NR;
        const relevo = 0.07 * Math.exp(-(((k - 0.27) / 0.05) ** 2)) + 0.025 * Math.sin(a * 90 + k * 6) * Math.sin(Math.PI * k);
        const x = p.x * Math.sin(a);
        const z = p.x * Math.cos(a);
        pos.push(x, p.y + 0.1 + relevo, z);
        uv.push(0.5 + x / (2 * RAIZ_IRIS), 0.5 - z / (2 * RAIZ_IRIS));
      }
    }
    for (let i = 0; i < NR; i++)
      for (let j = 0; j < NA; j++) {
        const a = i * (NA + 1) + j;
        const b = a + NA + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }, [corte, pupila]);
  return (
    <mesh geometry={g}>
      <meshStandardMaterial map={map} bumpMap={map} bumpScale={2.2} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.22} roughness={0.75} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Pregas do corpo ciliar e zônulas em volta do cristalino. */
const Suspensao: React.FC<{ corte: boolean }> = ({ corte }) => {
  const { pregas, fios } = useMemo(() => {
    const total = corte ? 46 : 90;
    const angulos = Array.from({ length: total }, (_, i) => (corte ? Math.PI / 2 + 0.05 + ((Math.PI - 0.1) * i) / (total - 1) : (Math.PI * 2 * i) / total));
    const em = (r: number, y: number, a: number) => new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a));
    const pregas = angulos.map((a) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([em(5.5, 8.75, a), em(5.33, 8.15, a), em(6.15, 7.68, a), em(7.5, 7.3, a)]), 20, 0.11, 6, false));
    const v: number[] = [];
    for (const a of corte ? angulos.filter((x) => Math.abs(Math.sin(x)) > 0.8) : angulos)
      for (const [dy, da] of [[0.45, 0], [0, 0.012], [-0.5, -0.012]] as const) {
        const de = em(5.36, 8.15 + dy * 0.2, a);
        const r = CRIST.R * Math.sqrt(1 - (dy / (dy > 0 ? CRIST.ha : CRIST.hp)) ** 2);
        const ate = em(r, CRIST.yEq + dy, a + da);
        v.push(...de.toArray(), ...ate.toArray());
      }
    const fios = new THREE.BufferGeometry();
    fios.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    return { pregas, fios };
  }, [corte]);
  return (
    <group>
      {pregas.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#5d3022" roughness={0.8} />
        </mesh>
      ))}
      <lineSegments geometry={fios}>
        <lineBasicMaterial color="#e8ded0" transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
};

export const CristalinoNatural: React.FC<{ corte: boolean; turvo: number }> = ({ corte, turvo }) => {
  const perfil = useMemo(() => perfilCristalino(1), []);
  const g = useMemo(() => torno(perfil, corte, false), [perfil, corte]);
  const f = useMemo(() => faces(perfil, { R: CRIST.R, y0: CRIST.yEq - CRIST.hp, y1: CRIST.yEq + CRIST.ha }), [perfil]);
  const mapa = useMemo(() => texturaCristalino(turvo), [turvo]);
  const corpo = new THREE.Color("#bfe6ee").lerp(new THREE.Color("#b08a3c"), turvo);
  const brilho = useMemo(() => vidro("#d8f3f8", 0.02, 0.42), []);
  // vista de frente: disco ligeiramente abaulado com a textura em mapa plano
  const disco = useMemo(() => {
    const d = new THREE.CircleGeometry(CRIST.R, 160);
    const p = d.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i));
      p.setZ(i, -(yCrist(Math.min(r, CRIST.R), true) - CRIST.yEq));
    }
    d.rotateX(Math.PI / 2);
    d.translate(0, CRIST.yEq, 0);
    d.computeVertexNormals();
    return d;
  }, []);
  const mapaFrente = useMemo(() => texturaCristalinoFrente(turvo), [turvo]);
  if (!corte)
    return (
      <mesh geometry={disco}>
        <meshStandardMaterial map={mapaFrente} emissive="#ffffff" emissiveMap={mapaFrente} emissiveIntensity={0.35} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
    );
  return (
    <group>
      <mesh geometry={g} renderOrder={2}>
        <meshStandardMaterial color={corpo} emissive={corpo} emissiveIntensity={0.15} roughness={0.25} transparent opacity={0.3 + 0.68 * turvo} depthWrite={turvo > 0.8} side={THREE.DoubleSide} />
      </mesh>
      {f.map((x, i) => (
        <mesh key={i} geometry={x} renderOrder={3}>
          <meshBasicMaterial map={mapa} transparent opacity={0.62 + 0.36 * turvo} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh geometry={g} material={brilho} renderOrder={4} />
      <Contorno perfil={perfil} cor={turvo > 0.5 ? "#ead9a8" : "#effcff"} fechado={false} />
    </group>
  );
};

/** Saco capsular depois da cirurgia: película fina com a janela redonda na frente. */
export const Capsula: React.FC<{ corte: boolean; janela: number }> = ({ corte, janela }) => {
  const perfil = useMemo(() => perfilCristalino(1.01, janela), [janela]);
  const g = useMemo(() => torno(perfil, corte, false), [perfil, corte]);
  const m = useMemo(() => vidro("#dff6fa", 0.05, 0.38), []);
  return (
    <group>
      <mesh geometry={g} material={m} renderOrder={5} />
      {corte ? <Contorno perfil={perfil} cor="#f2fdff" raio={0.045} fechado={false} /> : null}
    </group>
  );
};

/** Lente intraocular de uma peça: óptica redonda e duas hastes largas vazadas. */
export const LenteIntraocular: React.FC<{ hastes?: number }> = ({ hastes = 1 }) => {
  const { otica, haste } = useMemo(() => {
    const p: P[] = [];
    const R = 3;
    for (let i = 0; i <= 30; i++) p.push([(R * i) / 30, 0.45 * (1 - (i / 30) ** 2) + 0.07]);
    for (let i = 30; i >= 0; i--) p.push([(R * i) / 30, -0.45 * (1 - (i / 30) ** 2) - 0.07]);
    const s = new THREE.Shape();
    s.moveTo(2.55, -1.55);
    s.bezierCurveTo(3.6, -2.5, 5.0, -2.1, 4.85, -0.7);
    s.bezierCurveTo(4.75, -0.2, 4.75, 0.2, 4.85, 0.7);
    s.bezierCurveTo(5.0, 2.1, 3.6, 2.5, 2.55, 1.55);
    s.bezierCurveTo(3.1, 0.6, 3.1, -0.6, 2.55, -1.55);
    const furo = new THREE.Path();
    furo.moveTo(3.35, -0.95);
    furo.bezierCurveTo(3.6, -0.3, 3.6, 0.3, 3.35, 0.95);
    furo.bezierCurveTo(3.9, 1.65, 4.45, 1.3, 4.35, 0.55);
    furo.bezierCurveTo(4.28, 0.2, 4.28, -0.2, 4.35, -0.55);
    furo.bezierCurveTo(4.45, -1.3, 3.9, -1.65, 3.35, -0.95);
    s.holes.push(furo);
    const h = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 32 });
    h.rotateX(Math.PI / 2);
    h.translate(0, 0.07, 0);
    return { otica: torno(p, false, false), haste: h };
  }, []);
  const corpo = <meshStandardMaterial color="#9fd4f2" emissive="#4f9fce" emissiveIntensity={0.25} roughness={0.12} transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} />;
  const brilho = useMemo(() => vidro("#bfe9ff", 0.04, 0.6), []);
  const aro = useMemo(() => new THREE.TorusGeometry(3, 0.07, 8, 160).rotateX(Math.PI / 2), []);
  return (
    <group>
      <mesh geometry={otica} renderOrder={6}>{corpo}</mesh>
      <mesh geometry={otica} material={brilho} renderOrder={7} />
      <mesh geometry={aro}>
        <meshBasicMaterial color="#eaf8ff" />
      </mesh>
      {[0, Math.PI].map((a) => (
        <group key={a} rotation={[0, a, 0]}>
          {/* `hastes` 0 = dobradas por cima da óptica; 1 = abertas */}
          <group position={[2.55, 0, 0]} scale={[1, 0.4 + 0.6 * hastes ** 4, 1]}>
            <group rotation={[0, 0, (1 - hastes) * 2.75]}>
            <mesh geometry={haste} position={[-2.55, 0, 0]} scale={[0.94, 1, 0.94]} renderOrder={6}>
              <meshStandardMaterial color="#8fc9ee" emissive="#4f9fce" emissiveIntensity={0.35} roughness={0.2} transparent opacity={0.72} side={THREE.DoubleSide} />
            </mesh>
            </group>
          </group>
        </group>
      ))}
    </group>
  );
};

export type OlhoProps = {
  corte?: boolean;
  /** 0 = cristalino claro; 1 = catarata. */
  turvo?: number;
  /** Raio da pupila (dilatada na cirurgia). */
  pupila?: number;
  conteudo?: "cristalino" | "lente" | "nenhum";
  /** O que vai dentro do olho (pedaços, instrumentos), desenhado antes da córnea. */
  children?: React.ReactNode;
  /** Fundo do olho fechado no eixo, com o nervo óptico saindo de lado (para quando o fundo aparece em quadro). */
  nervoDeLado?: boolean;
};

export const Olho: React.FC<OlhoProps> = ({ corte = true, turvo = 0, pupila = 2.7, conteudo = "cristalino", children, nervoDeLado = false }) => {
  const fim = nervoDeLado ? 180 : 171;
  const perfilIris = useMemo(() => iris(pupila), [pupila]);
  const retina = useMemo(texturaRetina, []);
  const branco = useMemo(texturaEsclera, []);
  const geoBranco = useMemo(() => torno(casca(R_GLOBO + 0.02, R_GLOBO, 29.4, 110).slice(0, 81).reverse(), false, false), []);
  const geoRetina = useMemo(() => torno(casca(10.66, 10.66, 56, fim).slice(0, 81), corte, false), [corte, fim]);
  const nervo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.6, -11.2, -2.6), new THREE.Vector3(1.4, -13.6, -3.1), new THREE.Vector3(2.9, -15.6, -3.4)]);
    return new THREE.TubeGeometry(c, 40, 1.5, 24, false);
  }, []);
  return (
    <group>
      <Solido perfil={nervoDeLado ? ESCLERA_FECHADA : ESCLERA} corte={corte} cor="#e9e1d4" corFace="#e4d8c6" borda="#fff8ec" aspereza={0.55} />
      {corte ? null : (
        <mesh geometry={geoBranco}>
          <meshStandardMaterial map={branco} emissive="#ffffff" emissiveMap={branco} emissiveIntensity={0.1} roughness={0.38} side={THREE.DoubleSide} />
        </mesh>
      )}
      <Solido perfil={nervoDeLado ? COROIDE_FECHADA : COROIDE} corte={corte} cor="#4a1d18" corFace="#6e2b24" />
      <Solido perfil={nervoDeLado ? RETINA_FECHADA : RETINA} corte={corte} cor="#a34a28" corFace="#d98a5c" />
      <mesh geometry={geoRetina} scale={0.998}>
        <meshStandardMaterial map={retina} emissive="#ffffff" emissiveMap={retina} emissiveIntensity={0.12} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <group rotation={[0, 0, nervoDeLado ? 0.31 : 0]}>
        <mesh geometry={nervo}>
          <meshStandardMaterial color="#d9bd8f" roughness={0.7} />
        </mesh>
      </group>
      <Solido perfil={CILIAR} corte={corte} cor="#7a3b2a" corFace="#c4685a" borda="#e79c8c" z={0.03} />
      <Suspensao corte={corte} />
      <Solido perfil={perfilIris} corte={corte} cor="#2a140b" corFace="#a8644a" borda="#d59270" z={0.06} />
      <IrisFrente corte={corte} pupila={pupila} />
      {conteudo === "cristalino" ? (
        <CristalinoNatural corte={corte} turvo={turvo} />
      ) : conteudo === "lente" ? (
        <>
          <Capsula corte={corte} janela={2.6} />
          <group position={[0, CRIST.yEq - 0.1, 0]}>
            <LenteIntraocular />
          </group>
        </>
      ) : null}
      {children}
      <Cornea corte={corte} />
    </group>
  );
};
