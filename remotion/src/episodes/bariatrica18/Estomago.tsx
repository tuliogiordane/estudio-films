// Ep. 18: o modelo do estômago sobre a mesa (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição).
// Modelo: public/modelos/bariatrica18/estomago.glb + estomago.json, gerados por scripts/blender/lote_18_19_11_bp3d.py (bariatrica18).
// Espaço do modelo (metros, escala 2,2 do real): x = esquerda do paciente, y = cima (cabeça), z = frente. Na mesa ele DEITA de
// costas: o grupo gira −90° em x, então a frente do estômago olha para o teto e a cabeça aponta para −z do mundo.
// Peças BodyParts3D: Estomago (inteiro), Esofago (cortado 75 mm acima da cárdia), Duodeno. Cortes booleanos fechados feitos por nós:
// Manga (tubo junto da pequena curvatura) + MangaSai (o resto, que sai de quadro); Bolsinha (junto da cárdia) + Resto.
// Feitos por nós: o jejuno, a alça em Y do bypass (alça que sobe até a bolsinha + ramo do duodeno que se junta mais abaixo), as
// bolinhas de comida e a linha menta do corte.
// Bypass em Y conferido em 2026-12-17: NIDDK (B5) "attaches the lower part directly to the small stomach pouch" e "reconnects the
// upper part of the small intestine ... farther down"; MedlinePlus (B4): jejuno ligado à bolsinha, a parte maior "foi desviada".
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/bariatrica18/estomago.json";
import { Brilho, cortaPolilinha, Tubo } from "../miopia10/comum";
import { TuboTecido } from "../rim14/Anatomia";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";
import { COR_TECIDO, tecido } from "../rim14/tecido";

export const P18 = dados as unknown as {
  cardia: V3; piloro: V3; duodenoFim: V3; esofagoTopo: V3; fundoBolsa: V3; centroResto: V3; mangaMeio: V3;
  linhaManga: V3[]; pequenaCurvatura: V3[];
};

/** Duodeno (curva em C, por dentro da peça do BodyParts3D) e jejuno (feito por nós), no espaço do modelo. */
export const CAMINHO_DUODENO: V3[] = [P18.piloro, [-0.2, -0.1, 0.0], [-0.215, -0.18, -0.01], [-0.15, -0.232, -0.02], [-0.07, -0.212, -0.01], P18.duodenoFim];
const JEJUNO: V3[] = [P18.duodenoFim, [0.04, -0.2, 0.0], [0.09, -0.27, 0.0], [0.06, -0.34, 0.0], [-0.03, -0.35, 0.0], [-0.07, -0.42, 0.0], [0.0, -0.48, 0.0], [0.1, -0.47, 0.0]];
/** Bypass: ramo do duodeno (desce até o Y), alça que sobe até a bolsinha (passa na frente do resto), canal comum. */
const Y: V3 = [0.075, -0.36, 0.0];
const RAMO_DUODENO: V3[] = [P18.duodenoFim, [0.04, -0.2, 0.0], [0.075, -0.28, 0.0], Y];
export const ALCA_BOLSA: V3[] = [P18.fundoBolsa, [0.0, -0.06, 0.06], [0.03, -0.12, 0.15], [0.07, -0.22, 0.15], [0.09, -0.3, 0.09], Y];
const CANAL_COMUM: V3[] = [Y, [0.03, -0.43, 0.0], [-0.04, -0.47, 0.0], [0.04, -0.53, 0.0], [0.13, -0.5, 0.0]];

export type EstadoEstomago = {
  /** 0 = inteiro; >0 = manga: `separa` 0..1 abre o vão e `sai` 0..1 leva a parte larga para fora (−z da mesa = longe). */
  manga?: number; separa?: number; sai?: number;
  /** linha menta do corte 0..1 (desenha de cima para baixo). */
  linha?: number;
  /** bypass 0..1 (bolsinha separada); `liga` 0..1 a alça sobe e acende; `apaga` 0..1 o resto fica apagado. */
  bypass?: number; liga?: number; apaga?: number;
  /** bolinhas de comida: posição 0..1 ao longo do caminho; `pulso` (único do vídeo). */
  comida?: number; pulso?: number;
  /** opacidade geral (rewind e cartões). */
  o?: number;
};

const COR = { estomago: COR_TECIDO.estomago, duodeno: COR_TECIDO.duodeno, esofago: "#d9a596", jejuno: COR_TECIDO.delgado, apagado: "#9c8f8b" };

const Pecas: React.FC<{ e: EstadoEstomago }> = ({ e }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/bariatrica18/estomago.glb"));
  const pecas = useMemo(() => {
    const m: Record<string, THREE.Mesh> = {};
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) m[o.name] = o as THREE.Mesh; });
    return m;
  }, [gltf]);
  const sep = clamp01(e.separa ?? 0), sai = clamp01(e.sai ?? 0), apaga = clamp01(e.apaga ?? 0);
  // manga ainda fechada (só a linha) = estômago inteiro, sem a costura das duas peças
  const o = clamp01(e.o ?? 1), manga = (e.manga ?? 0) > 0 && sep + sai > 0.001, bypass = (e.bypass ?? 0) > 0;
  const P: React.FC<{ n: string; cor: string; pos?: V3; op?: number; ordem?: number }> = ({ n, cor, pos, op = 1, ordem = 20 }) => {
    const mesh = pecas[n];
    const mat = useMemo(() => tecido({ cor, opacidade: op * o, brilho: 0.2, umido: 0.45 }), [cor, op]);
    if (!mesh || op * o < 0.01) return null;
    const p = mesh.position;
    return <mesh geometry={mesh.geometry} material={mat} position={[p.x + (pos?.[0] ?? 0), p.y + (pos?.[1] ?? 0), p.z + (pos?.[2] ?? 0)]} renderOrder={ordem} />;
  };
  // a parte que sai: primeiro se afasta 2 cm (vão), depois desliza para a esquerda do paciente e para longe
  const saiPos: V3 = [0.03 * sep + 0.9 * sai, 0.02 * sep + 0.15 * sai, 0];
  return (
    <group>
      <P n="Esofago" cor={COR.esofago} />
      <P n="Duodeno" cor={bypass ? new THREE.Color(COR.duodeno).lerp(new THREE.Color(COR.apagado), apaga * 0.6).getStyle() : COR.duodeno} />
      {!manga && !bypass && <P n="Estomago" cor={COR.estomago} />}
      {manga && <P n="Manga" cor={COR.estomago} />}
      {manga && sai < 0.999 && <P n="MangaSai" cor={COR.estomago} pos={saiPos} op={1 - Math.max(0, sai - 0.7) / 0.3} />}
      {bypass && <P n="Bolsinha" cor={new THREE.Color(COR.estomago).lerp(new THREE.Color("#ffd6c8"), 0.35).getStyle()} />}
      {bypass && <P n="Resto" cor={new THREE.Color(COR.estomago).lerp(new THREE.Color(COR.apagado), apaga).getStyle()} pos={[0.025 * clamp01(e.bypass ?? 0), -0.03 * clamp01(e.bypass ?? 0), 0]} op={1 - 0.35 * apaga} />}
    </group>
  );
};

/** Ponto ao longo de uma polilinha (0..1). */
const naLinha = (pts: V3[], t: number): V3 => { const c = cortaPolilinha(pts, clamp01(t)); return c[c.length - 1]; };

/** Caminho da comida (esôfago → manga ou bolsinha → intestino). */
export const caminhoComida = (bypass: boolean): V3[] => bypass
  ? [P18.esofagoTopo, P18.cardia, P18.fundoBolsa, ...ALCA_BOLSA.slice(1), ...CANAL_COMUM.slice(1)]
  : [P18.esofagoTopo, P18.cardia, ...P18.linhaManga.slice(2), P18.piloro, ...CAMINHO_DUODENO.slice(1), ...JEJUNO.slice(1)];

export const EstomagoModelo: React.FC<{ e: EstadoEstomago }> = ({ e }) => {
  const bypass = (e.bypass ?? 0) > 0, liga = clamp01(e.liga ?? 0), o = clamp01(e.o ?? 1), apaga = clamp01(e.apaga ?? 0);
  // linha menta do corte da manga: do lado da grande curvatura do tubo, desenhada por cima (gráfico)
  const linhaCorte = useMemo(() => {
    const L = P18.linhaManga, Q = P18.pequenaCurvatura;
    return L.slice(1, L.length - 1).map((c, i) => {
      const q = Q[Math.min(i, Q.length - 1)];
      const d = new THREE.Vector3(c[0] - q[0], c[1] - q[1], 0).normalize();
      const r = 0.0275 + 0.011 * (i / (L.length - 3)) ** 1.5;
      return [c[0] + d.x * r, c[1] + d.y * r, 0.135] as V3;
    });
  }, []);
  const comida = e.comida;
  const cam = caminhoComida(bypass);
  return (
    <group>
      <Pecas e={e} />
      {/* jejuno: sem bypass segue do duodeno; com bypass, ramo do duodeno + alça + canal comum */}
      {!bypass && <TuboTecido pts={JEJUNO} r={0.02} cor={COR.jejuno} opacidade={o} />}
      {bypass && <TuboTecido pts={RAMO_DUODENO} r={0.02} cor={new THREE.Color(COR.jejuno).lerp(new THREE.Color(COR.apagado), apaga * 0.6).getStyle()} opacidade={o} />}
      {bypass && <TuboTecido pts={cortaPolilinha(ALCA_BOLSA, mix(0.25, 1, liga)).reverse()} r={0.02} cor={new THREE.Color(COR.jejuno).lerp(new THREE.Color(MENTA), 0.45 * liga).getStyle()} opacidade={o} />}
      {bypass && <TuboTecido pts={CANAL_COMUM} r={0.02} cor={COR.jejuno} opacidade={o} />}
      {bypass && liga > 0.6 && <Tubo pts={ALCA_BOLSA} r={0.004} cor={MENTA} opacidade={(liga - 0.6) / 0.4 * o} ordem={60} />}
      {(e.linha ?? 0) > 0 && <Tubo pts={cortaPolilinha(linhaCorte, e.linha ?? 0)} r={0.0035} cor={MENTA} ordem={60} />}
      {comida !== undefined && [0, 0.07, 0.14].map((d) => {
        const t = comida - d;
        if (t < 0 || t > 1) return null;
        const p = naLinha(cam, t);
        return (
          <mesh key={d} position={[p[0], p[1], p[2] + 0.02]} renderOrder={70}>
            <sphereGeometry args={[0.011, 16, 12]} />
            <meshBasicMaterial color={MENTA} depthTest={false} transparent toneMapped={false} />
          </mesh>
        );
      })}
      {(e.pulso ?? 0) > 0 && <Brilho pos={[P18.mangaMeio[0], P18.mangaMeio[1], 0.1]} tam={0.35} cor={MENTA} opacidade={e.pulso} />}
    </group>
  );
};

/** O modelo deitado sobre a mesa: `pos` = ponto do tampo; a cabeça do modelo aponta para `rumo` (rad em torno de y; 0 = −z). */
export const EstomagoNaMesa: React.FC<{ e: EstadoEstomago; pos: V3; rumo?: number; escala?: number }> = ({ e, pos, rumo = 0, escala = 0.7 }) => (
  <group position={pos} rotation={[0, rumo, 0]} scale={escala}>
    {/* a frente mais funda do modelo é z = −0,136: sobe isso para encostar no tampo; o meio (y −0,165) fica no ponto */}
    <group position={[0, 0.14, -0.165]} rotation={[-Math.PI / 2, 0, 0]}>
      <EstomagoModelo e={e} />
    </group>
  </group>
);
