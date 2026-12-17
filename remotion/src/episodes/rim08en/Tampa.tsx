// Ep. 08: ESCOTILHA NAS COSTAS. A moldura quadrada da lupa (mesma cor/forma de `mag_frame` do lupa_v3) encostada no flanco do Nico
// vira uma tampa com dobradiça no ALTO que se abre para cima; dentro: coluna (à esquerda do quadro), as 3 últimas costelas
// (10, 11 e a 12 flutuante, contorno claro) por cima do polo de cima do rim, o rim direito e o começo do ureter.
// Espaço local: a face da pele é o plano XY, +Z sai das costas (para a câmera atrás do Nico), +Y = para a cabeça, -X = coluna.
// Tudo em unidades do lado da moldura (`lado`, em unidades do mundo). Desenhado POR CIMA do corpo (depthTest desligado, renderOrder
// 100+), como um recorte: não precisa furar a malha do Nico. Só use onde nada fica na frente da tampa (o braço da Lupa pode, se a
// lupa dela estiver escondida: a moldura daqui faz o papel da lupa).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CAMISA_NICO, clamp01, OSSO, RIM, suave, Tubo, URETER, Vidro, type V3 } from "./comum";
import { GEO_RIM } from "./Maquete";
import { PedraCristal, PedraPedacos } from "./Pedra";

const MOLDURA = "#8fdfc0"; // mag_frame do lupa_v3
const ABERTURA = 0.8; // lado interno da moldura (fração do lado externo)
const FUNDO_Z = -0.42;

const quadradoRedondo = (lado: number, r: number) => {
  const s = new THREE.Shape();
  const h = lado / 2;
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
};

let _texFundo: THREE.Texture | null = null;
const texFundo = () => {
  if (_texFundo) return _texFundo;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(150, 140, 10, 128, 128, 180);
  gr.addColorStop(0, "#2f6d6a");
  gr.addColorStop(0.6, "#173f43");
  gr.addColorStop(1, "#0a2428");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  _texFundo = new THREE.CanvasTexture(c);
  return _texFundo;
};

/** Pontos locais (unidade = lado da moldura) para rótulos e para os anéis das ondas de choque. */
export const TAMPA_PONTOS = {
  rim: [0.1, -0.04, -0.24] as V3,
  /** Pedra na pelve do rim (cenas 11-12). */
  pedraRim: [-0.05, -0.12, -0.2] as V3,
  /** Pedra no começo do ureter. */
  pedraUreter: [-0.12, -0.3, -0.2] as V3,
  coluna: [-0.33, 0, -0.3] as V3,
  costela12: [0.12, 0.17, -0.12] as V3,
};

export type TampaCostasProps = {
  /** Lado externo da moldura em unidades do mundo (lupa do lupa_v3 na escala do elenco: ~0,38). */
  lado?: number;
  /** Abertura da tampa: 0 fechada (rente às costas) → 1 aberta para cima (~125°). */
  abre: number;
  /** Mostra o interior (0..1) — some junto com a tampa fechada; use 1 durante a abertura. */
  interior?: number;
  /** Pedra: 0 sem pedra, 1 visível; `pedraEm` = "rim" ou "ureter"; raio relativo ao lado. */
  pedra?: number;
  pedraEm?: "rim" | "ureter";
  pedraRaio?: number;
  /** Quebra da pedra (ver PedraPedacos; inclui o único pulso de luz). */
  quebra?: number;
  pulso?: number;
  /** Cor de fora da tampa (camisa do Nico; use PELE se ele estiver sem camisa). */
  corFora?: string;
  /** Desenha a moldura (desligue se a lupa da Lupa estiver no mesmo lugar). */
  moldura?: boolean;
  /** Realce menta no contorno das costelas (para o rótulo). */
  realceCostelas?: number;
  /** Recorte por stencil (precisa de `gl={{ stencil: true }}` no ThreeCanvas): o fundo do poço não vaza para fora da abertura
   * em ângulos oblíquos e o braço da Lupa na frente tapa o interior. Sem stencil no canvas, vira um desenho por cima de tudo. */
  recorte?: boolean;
};

export const TampaCostas: React.FC<TampaCostasProps> = ({
  lado = 0.38,
  abre,
  interior = 1,
  pedra = 0,
  pedraEm = "rim",
  pedraRaio = 0.07,
  quebra = 0,
  pulso = 1,
  corFora = CAMISA_NICO,
  moldura = true,
  realceCostelas = 0,
  recorte = true,
}) => {
  const dentro = useRef<THREE.Group>(null);
  // recorte por stencil: o interior só aparece dentro da abertura (e atrás de nada que esteja na frente dela)
  useLayoutEffect(() => {
    dentro.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (!m || (o as THREE.Sprite).isSprite) return;
      m.stencilWrite = recorte;
      m.stencilRef = 1;
      m.stencilFunc = THREE.EqualStencilFunc;
      m.stencilFail = THREE.KeepStencilOp;
      m.stencilZFail = THREE.KeepStencilOp;
      m.stencilZPass = THREE.KeepStencilOp;
    });
  });
  const geoMoldura = useMemo(() => {
    const s = quadradoRedondo(1, 0.14);
    s.holes.push(quadradoRedondo(ABERTURA, 0.08) as unknown as THREE.Path);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -0.02);
    return g;
  }, []);
  const geoTampa = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(quadradoRedondo(ABERTURA - 0.01, 0.08), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, -(ABERTURA - 0.01) / 2, -0.03);
    return g;
  }, []);
  const costelas = useMemo<V3[][]>(
    () => [
      // costela 10 (passa alto, sai pela direita)
      [[-0.4, 0.4, -0.16], [-0.2, 0.36, -0.12], [0.05, 0.3, -0.1], [0.3, 0.2, -0.1], [0.46, 0.1, -0.12]],
      // costela 11
      [[-0.4, 0.24, -0.16], [-0.2, 0.2, -0.12], [0.05, 0.12, -0.1], [0.28, 0.02, -0.11], [0.44, -0.08, -0.13]],
      // costela 12 (flutuante, curta: cruza o polo de cima do rim)
      [[-0.4, 0.08, -0.16], [-0.22, 0.04, -0.12], [0.0, -0.03, -0.11], [0.2, -0.1, -0.12]],
    ],
    [],
  );
  const ureter = useMemo<V3[]>(() => [[-0.06, -0.06, -0.26], [-0.12, -0.2, -0.24], [-0.15, -0.36, -0.22], [-0.17, -0.5, -0.22]], []);
  const vertebras = [0.34, 0.12, -0.1, -0.32];

  const ang = (-125 * Math.PI) / 180 * suave(0, 1, clamp01(abre));
  const ve = interior * suave(0.02, 0.25, abre);
  const pPedra = pedraEm === "rim" ? TAMPA_PONTOS.pedraRim : TAMPA_PONTOS.pedraUreter;
  const h = ABERTURA / 2;
  const sem = { depthTest: false, depthWrite: false, transparent: true } as const;
  const corCostela = new THREE.Color(OSSO).lerp(new THREE.Color("#5fe3b5"), 0.6 * realceCostelas).getStyle();

  return (
    <group scale={lado}>
      {ve > 0.001 && recorte ? (
        <mesh position={[0, 0, 0.06]} renderOrder={99}>
          <shapeGeometry args={[quadradoRedondo(ABERTURA, 0.08)]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} transparent stencilWrite stencilRef={1} stencilFunc={THREE.AlwaysStencilFunc} stencilZPass={THREE.ReplaceStencilOp} />
        </mesh>
      ) : null}
      {ve > 0.001 ? (
        <group ref={dentro}>
          {/* poço: fundo e paredes (corte da pele: borda pele, depois tecido) */}
          <mesh position={[0, 0, FUNDO_Z]} renderOrder={100}>
            <planeGeometry args={[ABERTURA, ABERTURA]} />
            <meshBasicMaterial map={texFundo()} {...sem} opacity={ve} toneMapped={false} />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2;
            const cx = Math.cos(a) * h, cy = Math.sin(a) * h;
            return (
              <mesh key={i} position={[cx, cy, FUNDO_Z / 2]} rotation={[0, 0, a]} renderOrder={101}>
                <boxGeometry args={[0.004, ABERTURA, -FUNDO_Z]} />
                <meshStandardMaterial color={i === 1 ? "#8a5446" : "#b57560"} emissive="#7a4436" emissiveIntensity={0.3} {...sem} opacity={ve} />
              </mesh>
            );
          })}
          {/* coluna (vértebras) à esquerda do quadro */}
          {vertebras.map((y, i) => (
            <mesh key={i} position={[-0.34, y, -0.3]} renderOrder={102}>
              <boxGeometry args={[0.13, 0.15, 0.1]} />
              <meshStandardMaterial color={OSSO} emissive={OSSO} emissiveIntensity={0.15} {...sem} opacity={0.85 * ve} />
            </mesh>
          ))}
          {/* rim direito (vidro, para a pedra aparecer dentro) */}
          <group position={TAMPA_PONTOS.rim} scale={0.27}>
            <Vidro geo={GEO_RIM} cor={RIM} opacidade={0.62 * ve} brilhoInterno={0.35} contorno={1.04} corContorno="#ffe1da" ordem={103} sobrepor />
          </group>
          <Tubo pts={ureter} r={0.035} cor={URETER} brilho={false} suaviza sobrepor opacidade={0.9 * ve} ordem={106} />
          {/* pedra */}
          {pedra > 0.001 ? (
            quebra > 0.001 ? (
              <PedraPedacos pos={pPedra} raio={pedraRaio} quebra={quebra} pulso={pulso} espalha={1.4} sobrepor ordem={110} />
            ) : (
              <PedraCristal pos={pPedra} raio={pedraRaio * suave(0, 1, pedra)} sobrepor ordem={110} />
            )
          ) : null}
          {/* costelas: contorno claro por cima do polo de cima do rim */}
          {costelas.map((c, i) => (
            <group key={i}>
              <Tubo pts={c} r={0.034} cor="#0b3a40" brilho suaviza sobrepor opacidade={0.55 * ve} ordem={114} />
              <Tubo pts={c} r={0.024} cor={corCostela} brilho={false} suaviza sobrepor opacidade={0.95 * ve} ordem={115} />
            </group>
          ))}
        </group>
      ) : null}
      {/* moldura da lupa */}
      {moldura ? (
        <mesh geometry={geoMoldura} renderOrder={120}>
          <meshStandardMaterial color={MOLDURA} emissive={MOLDURA} emissiveIntensity={0.3} roughness={0.35} {...sem} />
        </mesh>
      ) : null}
      {/* tampa: dobradiça no alto; abre para cima e para fora */}
      <group position={[0, h - 0.005, 0.01]} rotation={[ang, 0, 0]}>
        <mesh geometry={geoTampa} renderOrder={125}>
          <meshStandardMaterial color={corFora} emissive={corFora} emissiveIntensity={0.2} roughness={0.8} side={THREE.FrontSide} {...sem} />
        </mesh>
        {/* lado de baixo da tampa: pele */}
        <mesh position={[0, -(ABERTURA - 0.01) / 2, -0.045]} rotation={[0, Math.PI, 0]} renderOrder={126}>
          <planeGeometry args={[ABERTURA - 0.03, ABERTURA - 0.03]} />
          <meshStandardMaterial color="#f2c7a4" emissive="#f2c7a4" emissiveIntensity={0.5} {...sem} opacity={suave(0.25, 0.5, abre)} />
        </mesh>
        {/* dobradiça */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.02]} renderOrder={127}>
          <cylinderGeometry args={[0.028, 0.028, 0.5, 14]} />
          <meshStandardMaterial color={MOLDURA} emissive={MOLDURA} emissiveIntensity={0.3} {...sem} />
        </mesh>
      </group>
    </group>
  );
};
