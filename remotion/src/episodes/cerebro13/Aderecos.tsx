// Ep. 13: adereços 3D novos — estimulador de duas pontas rombas, "antena de dor" (2 desenhos), tablet em suporte e a
// maquete da cabeça em camadas (couro, osso fino, membrana, cérebro). Sem agulha, sem seringa, sem sangue, nada pontiagudo.
import React, { useMemo } from "react";
import * as THREE from "three";
import { CerebroMapa, MENTA, type V3 } from "./Cerebro";

/* ───────────── Estimulador ─────────────
 * Haste fina clara (caneta) com duas pontas paralelas terminando em bolinhas (rombas). Metros da sala.
 * Eixo: ponta para -y (a ponta toca em y = 0 do grupo), cabo para +y. Comprimento total ~0,2 m. */
export const Estimulador: React.FC<{ position?: V3; rotation?: V3; scale?: number; ponta?: number }> = ({ position, rotation, scale = 1, ponta = 0 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* cabo */}
    <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.009, 0.011, 0.15, 16]} /><meshStandardMaterial color="#eef3f4" roughness={0.4} /></mesh>
    <mesh position={[0, 0.185, 0]}><sphereGeometry args={[0.009, 14, 10]} /><meshStandardMaterial color="#eef3f4" roughness={0.4} /></mesh>
    {/* anel menta (identidade) e cabo do fio */}
    <mesh position={[0, 0.16, 0]}><torusGeometry args={[0.0105, 0.002, 8, 20]} /><meshStandardMaterial color={MENTA} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.003, 0.003, 0.04, 8]} /><meshStandardMaterial color="#9aa7ad" /></mesh>
    {/* forquilha */}
    <mesh position={[0, 0.043, 0]}><cylinderGeometry args={[0.005, 0.008, 0.016, 12]} /><meshStandardMaterial color="#cfd6d6" metalness={0.5} roughness={0.35} /></mesh>
    {[-0.0045, 0.0045].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        <mesh position={[0, 0.019, 0]}><cylinderGeometry args={[0.0013, 0.0013, 0.034, 8]} /><meshStandardMaterial color="#cfd6d6" metalness={0.6} roughness={0.3} /></mesh>
        <mesh position={[0, 0.0022, 0]}>
          <sphereGeometry args={[0.0024, 12, 10]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.9 * ponta} />
        </mesh>
      </group>
    ))}
  </group>
);

/* ───────────── Antena de dor (receptor estilizado) ─────────────
 * Dois desenhos para o Tulio escolher (risco "parecer inseto"):
 *  "pino"  = haste com bolinha na ponta (o desenho da decupagem).
 *  "ramo"  = terminação nervosa livre: haste curta que se abre em três raminhos com pontas redondas (mais "nervo", menos inseto).
 * `deitada` 0..1: anestesiada, a antena se deita sobre a superfície. `cor` muda para menta quando anestesiada (pelo pai).
 * Unidades: altura ~1 (o pai escala). Base em y = 0, cresce para +y. */
export type DesenhoAntena = "pino" | "ramo";
export const Antena: React.FC<{ desenho?: DesenhoAntena; cor?: string; deitada?: number; position?: V3; normal?: V3; scale?: number; giro?: number }> = ({ desenho = "ramo", cor = "#f4f1ea", deitada = 0, position, normal = [0, 1, 0], scale = 1, giro = 0 }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...normal).normalize()), [normal]);
  const mat = <meshStandardMaterial color={cor} roughness={0.45} emissive={cor} emissiveIntensity={0.25} />;
  return (
    <group position={position} quaternion={q} scale={scale}>
      <group rotation={[0, giro, 0]}>
        <group rotation={[0, 0, (deitada * 80 * Math.PI) / 180]}>
          {desenho === "pino" ? (
            <>
              <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.05, 0.07, 0.84, 10]} />{mat}</mesh>
              <mesh position={[0, 0.9, 0]}><sphereGeometry args={[0.15, 16, 12]} />{mat}</mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.05, 0.075, 0.6, 10]} />{mat}</mesh>
              {[-0.55, 0, 0.55].map((a, i) => (
                <group key={i} position={[0, 0.58, 0]} rotation={[i === 1 ? 0.25 : -0.1, 0, a]}>
                  <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.03, 0.045, 0.34, 8]} />{mat}</mesh>
                  <mesh position={[0, 0.36, 0]}><sphereGeometry args={[0.075, 12, 10]} />{mat}</mesh>
                </group>
              ))}
            </>
          )}
        </group>
      </group>
    </group>
  );
};

/** Campo de antenas sobre uma calota esférica (raio R, centro na origem do pai, ângulo até `abre` rad a partir do topo +y).
 * Distribuição fixa (espiral de Fibonacci), sem aleatório no render. */
export const CampoAntenas: React.FC<{ R: number; abre: number; n: number; altura: number; desenho?: DesenhoAntena; cor?: string; deitada?: number; aparece?: number }> = ({ R, abre, n, altura, desenho, cor, deitada = 0, aparece = 1 }) => {
  const pts = useMemo(() => {
    const out: { p: V3; nrm: V3; g: number }[] = [];
    const ouro = Math.PI * (3 - Math.sqrt(5));
    const cmin = Math.cos(abre);
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * (1 - cmin);
      const r = Math.sqrt(1 - y * y);
      const th = i * ouro;
      const nrm: V3 = [Math.cos(th) * r, y, Math.sin(th) * r];
      out.push({ p: [nrm[0] * R, nrm[1] * R, nrm[2] * R], nrm, g: th });
    }
    return out;
  }, [R, abre, n]);
  const vis = Math.round(n * aparece);
  return (
    <group>
      {pts.slice(0, vis).map((a, i) => <Antena key={i} desenho={desenho} cor={cor} deitada={deitada} position={a.p} normal={a.nrm} scale={altura} giro={a.g} />)}
    </group>
  );
};

/* ───────────── Tablet em suporte ─────────────
 * Tela clara inclinada num braço articulado preso à mesa. Conteúdo 2D desenhado num canvas (sem fonte da rede:
 * usa a Inter já carregada pela página; se ainda não carregou, cai na sans-serif). Metros da sala.
 * `tela`: "numeros" | "palavra" | "banana" | "vazia". `palavra` vem do text.ts (balaoLe). */
export type TelaTablet = "numeros" | "palavra" | "banana" | "vazia";
const desenhaTela = (tela: TelaTablet, palavra: string) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f7fbfb"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#0b4a50"; g.textAlign = "center"; g.textBaseline = "middle";
  if (tela === "numeros") { g.font = "900 150px Inter, Arial, sans-serif"; g.fillText("1 2 3", 256, 200); }
  if (tela === "palavra") { g.font = "900 140px Inter, Arial, sans-serif"; g.fillText(palavra, 256, 200); }
  if (tela === "banana") {
    // banana desenhada (curva grossa amarela com pontas marrons)
    g.lineCap = "round"; g.strokeStyle = "#e9b80c"; g.lineWidth = 92;
    g.beginPath(); g.arc(256, 40, 250, Math.PI * 0.28, Math.PI * 0.72); g.stroke();
    g.strokeStyle = "#ffd84a"; g.lineWidth = 64;
    g.beginPath(); g.arc(256, 30, 250, Math.PI * 0.3, Math.PI * 0.7); g.stroke();
    g.fillStyle = "#6b4a1e";
    const pt = (a: number, r: number) => [256 + Math.cos(a) * r, 40 + Math.sin(a) * r];
    for (const a of [Math.PI * 0.27, Math.PI * 0.73]) { const [x, y] = pt(a, 250); g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
export const Tablet: React.FC<{ tela?: TelaTablet; palavra?: string; position?: V3; rotation?: V3; braco?: boolean }> = ({ tela = "numeros", palavra = "CASA", position, rotation, braco = true }) => {
  const tex = useMemo(() => desenhaTela(tela, palavra), [tela, palavra]);
  return (
    <group position={position} rotation={rotation}>
      {/* corpo (0,26 × 0,19) e tela; a tela olha para +z do grupo */}
      <mesh castShadow><boxGeometry args={[0.27, 0.2, 0.014]} /><meshStandardMaterial color="#26343a" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.0075]}><planeGeometry args={[0.245, 0.18]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {braco && (
        <group>
          <mesh position={[0, 0, -0.02]}><cylinderGeometry args={[0.02, 0.02, 0.02, 14]} /><meshStandardMaterial color="#aeb8bf" metalness={0.5} roughness={0.4} /></mesh>
          <mesh position={[0, -0.15, -0.045]} rotation={[-0.25, 0, 0]}><cylinderGeometry args={[0.009, 0.009, 0.3, 10]} /><meshStandardMaterial color="#cfd6d6" metalness={0.6} roughness={0.35} /></mesh>
          <mesh position={[0, -0.3, -0.07]}><sphereGeometry args={[0.016, 12, 10]} /><meshStandardMaterial color="#aeb8bf" metalness={0.5} roughness={0.4} /></mesh>
          <mesh position={[0, -0.45, -0.07]}><cylinderGeometry args={[0.009, 0.009, 0.3, 10]} /><meshStandardMaterial color="#cfd6d6" metalness={0.6} roughness={0.35} /></mesh>
        </group>
      )}
    </group>
  );
};

/* ───────────── Maquete da cabeça em camadas ─────────────
 * Cabeça estilizada (pele) com uma "tampa" redonda no alto que se separa em camadas, como a maquete de um terreno:
 * couro cabeludo (com cabelo curto por cima), osso fino (sem rótulo), membrana (lilás translúcida) e, embaixo, o cérebro.
 * Unidades: raio da cabeça = 1. Eixo y = vertical da maquete. Frente (nariz) para +z.
 * `tampa` 0..1 sobe couro+osso juntos; `membrana` 0..1 sobe a membrana; antenas por camada (o pai controla cor/deitada). */
const PELE = "#e7b48f";
const CABELO = "#4a3324";
const OSSO = "#efe6d2";
const MEMBRANA = "#c7a6d8";
const ABRE = 0.62; // meia-abertura da tampa (rad)

/** Casca de espessura `e` entre os raios R-e e R, do topo até o ângulo `abre` (sólido fechado por LatheGeometry). */
const casca = (R: number, e: number, abre: number) => {
  const pts: THREE.Vector2[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) { const a = (abre * i) / n; pts.push(new THREE.Vector2(Math.sin(a) * R, Math.cos(a) * R)); }
  for (let i = n; i >= 0; i--) { const a = (abre * i) / n; pts.push(new THREE.Vector2(Math.sin(a) * (R - e), Math.cos(a) * (R - e))); }
  pts.push(pts[0].clone());
  const g = new THREE.LatheGeometry(pts, 64); g.computeVertexNormals();
  return g;
};

export type EstadoCamadas = {
  tampa?: number; membrana?: number;
  antenasCouro?: { cor?: string; deitada?: number; aparece?: number; n?: number; altura?: number };
  antenasMembrana?: { cor?: string; deitada?: number; aparece?: number; n?: number; altura?: number };
  pontosLinha?: number; // 0..1 pontos menta surgindo um a um na linha curva (anestesia local), sem agulha
  desenho?: DesenhoAntena;
};
export const CabecaCamadas: React.FC<EstadoCamadas & { position?: V3; rotation?: V3; scale?: number }> = ({ tampa = 0, membrana = 0, antenasCouro, antenasMembrana, pontosLinha = 0, desenho = "ramo", position, rotation, scale = 1 }) => {
  const gCouro = useMemo(() => casca(1, 0.07, ABRE), []);
  const gCabelo = useMemo(() => casca(1.018, 0.02, ABRE), []);
  const gOsso = useMemo(() => casca(0.93, 0.045, ABRE), []);
  const gMemb = useMemo(() => casca(0.885, 0.012, ABRE + 0.02), []);
  const subida = 0.75 * tampa;
  const subidaM = 0.45 * membrana;
  const linha = useMemo(() => {
    const out: V3[] = []; const N = 9;
    for (let i = 0; i < N; i++) { const t = (i / (N - 1)) * 2 - 1; const a = ABRE * 0.85; out.push([Math.sin(a) * Math.sin(t * 1.3) * 1.02, Math.cos(a) * 1.02, Math.sin(a) * Math.cos(t * 1.3) * 1.02]); }
    return out;
  }, []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* cabeça (pele) sem a tampa: esfera aberta em cima + parte de dentro escura */}
      <mesh castShadow receiveShadow><sphereGeometry args={[1, 64, 40, 0, Math.PI * 2, ABRE, Math.PI - ABRE]} /><meshStandardMaterial color={PELE} roughness={0.7} /></mesh>
      <mesh><sphereGeometry args={[0.99, 48, 30, 0, Math.PI * 2, ABRE, Math.PI - ABRE]} /><meshStandardMaterial color="#5a3d36" roughness={0.9} side={THREE.BackSide} /></mesh>
      {/* borda do corte: anel claro (osso) para não parecer oco */}
      <mesh position={[0, Math.cos(ABRE) * 0.965, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[Math.sin(ABRE) * 0.965, 0.035, 10, 64]} /><meshStandardMaterial color={OSSO} roughness={0.6} /></mesh>
      {/* nariz e orelhas (estilizados) */}
      <mesh position={[0, -0.12, 0.98]} scale={[0.16, 0.24, 0.16]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color={PELE} roughness={0.7} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.99, -0.12, 0]} scale={[0.08, 0.24, 0.15]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color={PELE} roughness={0.7} /></mesh>)}
      {/* cérebro dentro (os dois lados: o direito é o espelho do esquerdo, só como maquete) */}
      <CerebroMapa modo="neutro" espelho contorno={false} scale={1.5} position={[0, 0.32, -0.03]} />
      {/* membrana */}
      <group position={[0, subidaM + subida * 0, 0]}>
        <mesh geometry={gMemb} position={[0, membrana > 0 ? 0.0 : 0, 0]}><meshStandardMaterial color={MEMBRANA} roughness={0.5} transparent opacity={0.85} side={THREE.DoubleSide} /></mesh>
        {antenasMembrana && <CampoAntenas R={0.885} abre={ABRE * 0.9} n={26} altura={0.075} desenho={desenho} {...antenasMembrana} />}
      </group>
      {/* tampa: osso + couro + cabelo, sobem juntos */}
      <group position={[0, subida, 0]}>
        <mesh geometry={gOsso} castShadow><meshStandardMaterial color={OSSO} roughness={0.6} /></mesh>
        <mesh geometry={gCouro} castShadow><meshStandardMaterial color={PELE} roughness={0.7} /></mesh>
        <mesh geometry={gCabelo}><meshStandardMaterial color={CABELO} roughness={0.9} /></mesh>
        {antenasCouro && <CampoAntenas R={1.035} abre={ABRE * 0.92} n={34} altura={0.09} desenho={desenho} {...antenasCouro} />}
        {linha.slice(0, Math.round(linha.length * pontosLinha)).map((p, i) => (
          <mesh key={i} position={p}><sphereGeometry args={[0.035, 14, 10]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.6} /></mesh>
        ))}
      </group>
    </group>
  );
};
