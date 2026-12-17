// Ep. 10 (miopia a laser): CÓRNEA EM CAMADAS, de lado com plongée leve (cenas 9 e 10). LASIK x PRK no MESMO plano.
// Um pedaço do centro da córnea (meio disco, cortado no plano z = 0, face de corte para a câmera) com as camadas de verdade, de
// fora para dentro (fontes C, D, E, H): epitélio, camada de Bowman, estroma (o grosso, com lamelas), Descemet e endotélio.
// Espessuras EXAGERADAS para leitura (a córnea tem ~0,5 mm; o retalho do LASIK, 0,1 a 0,2 mm = ~1/4 a 1/3 dela, fonte H).
//
// LASIK (fala 9): `marcaCorte` desenha o corte do retalho (laser de femtossegundo ou microcerátomo, fonte E); `abre` levanta a
//   TAMPINHA (epitélio + Bowman + estroma da frente) pela dobradiça da esquerda, como capa de livro; o laser age no estroma de
//   baixo (`ablacao`) e a tampinha volta (`abre` de volta a 0) e assenta na nova curva, mais plana.
// PRK (fala 10): nada se abre. `tiraEpitelio` tira a camada fininha de cima (o epitélio sai do centro), o laser age direto na
//   superfície (`ablacao` tira Bowman e estroma da frente) e o epitélio cresce de volta (`epitelioVolta`).
// Tudo por props 0..1. O laser não pisca (sem flash: o pulso do episódio é só o da fala 8).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Brilho, clamp01, cortaPolilinha, LASER, MENTA, suave, Tubo, type V3 } from "./comum";

/* ───────────────────────── medidas (unidades de desenho) ───────────────────────── */
export const CC = {
  Rp: 4.6, // raio do pedaço mostrado
  Rv: 9, // curvatura da frente (desenho)
  epi: 0.13,
  bow: 0.17, // fundo da Bowman
  FD: 0.42, // fundo do retalho do LASIK
  Rf: 3.85, // raio do retalho
  Rz: 3.1, // zona óptica (onde o laser age)
  A: 0.26, // profundidade máxima da ablação (centro)
  Re: 4.05, // raio do epitélio retirado no PRK
};
/** Altura da boca do aparelho do laser sobre o centro (ponha o <BicoLaser> em [0, BOCA_LASER, −0,45]). */
export const BOCA_LASER = 5.2;
const T = (r: number) => 1.15 + 0.3 * (r / CC.Rp) ** 2; // espessura total (mais grossa na periferia, como a real)
export const superficie = (r: number) => -(r * r) / (2 * CC.Rv);
/** Ablação (perfil para miopia: mais funda no centro, zero na borda da zona óptica, sem degrau). */
export const ablacao = (r: number, k: number) => {
  const u = r / CC.Rz;
  return u < 1 ? k * CC.A * (1 - u * u) ** 2 : 0;
};

/* ───────────────────────── sólido em meio disco ───────────────────────── */
type Prof = (r: number) => number; // profundidade a partir da superfície (para baixo)
/** Sólido entre as profundidades dTop e dBot, no anel rIn..rOut, metade de trás (z ≤ 0). Grupos: 0 = superfícies e bordas;
 * 1 = faces do corte (z = 0), com UV v = profundidade/espessura total (lamelas). */
const solido = (rIn: number, rOut: number, dTop: Prof, dBot: Prof, nr = 48, na = 72) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const idxA: number[] = [];
  const idxB: number[] = [];
  const v = (x: number, y: number, z: number, u: number, w: number) => {
    pos.push(x, y, z);
    uv.push(u, w);
    return pos.length / 3 - 1;
  };
  const P = (r: number, a: number, d: number): [number, number, number] => [r * Math.cos(a), superficie(r) - d, r * Math.sin(a)];
  const rr = (i: number) => rIn + ((rOut - rIn) * i) / nr;
  const aa = (j: number) => Math.PI + (Math.PI * j) / na;
  // superfícies de cima e de baixo
  for (const lado of [0, 1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= nr; i++) {
      const r = rr(i);
      const d = lado === 0 ? dTop(r) : Math.max(dTop(r), dBot(r));
      for (let j = 0; j <= na; j++) {
        const [x, y, z] = P(r, aa(j), d);
        v(x, y, z, 0.5 + x / (2 * CC.Rp), d / T(r));
      }
    }
    const id = (i: number, j: number) => base + i * (na + 1) + j;
    for (let i = 0; i < nr; i++)
      for (let j = 0; j < na; j++) {
        if (lado === 0) idxA.push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
        else idxA.push(id(i, j), id(i + 1, j + 1), id(i + 1, j), id(i, j), id(i, j + 1), id(i + 1, j + 1));
      }
  }
  // faces do corte (θ = π e θ = 2π): faixas de cima até embaixo ao longo de r
  const ns = 6;
  for (const a of [Math.PI, 2 * Math.PI]) {
    const base = pos.length / 3;
    for (let i = 0; i <= nr; i++) {
      const r = rr(i);
      const d0 = dTop(r), d1 = Math.max(d0, dBot(r));
      for (let k = 0; k <= ns; k++) {
        const d = d0 + ((d1 - d0) * k) / ns;
        const [x, y] = P(r, a, d);
        v(x, y, 0, 0.5 + x / (2 * CC.Rp), d / T(r));
      }
    }
    const id = (i: number, k: number) => base + i * (ns + 1) + k;
    for (let i = 0; i < nr; i++) for (let k = 0; k < ns; k++) idxB.push(id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k), id(i + 1, k + 1), id(i, k + 1));
  }
  // bordas (rOut e, se houver, rIn)
  for (const r of rIn > 0.001 ? [rOut, rIn] : [rOut]) {
    const base = pos.length / 3;
    const d0 = dTop(r), d1 = Math.max(d0, dBot(r));
    for (let j = 0; j <= na; j++) {
      for (let k = 0; k <= 2; k++) {
        const [x, y, z] = P(r, aa(j), d0 + ((d1 - d0) * k) / 2);
        v(x, y, z, j / na, (d0 + ((d1 - d0) * k) / 2) / T(r));
      }
    }
    const id = (j: number, k: number) => base + j * 3 + k;
    for (let j = 0; j < na; j++) for (let k = 0; k < 2; k++) idxA.push(id(j, k), id(j + 1, k), id(j + 1, k + 1), id(j, k), id(j + 1, k + 1), id(j, k + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...idxA, ...idxB]);
  g.addGroup(0, idxA.length, 0);
  g.addGroup(idxA.length, idxB.length, 1);
  g.computeVertexNormals();
  return g;
};

/** Lamelas do estroma (linhas finas que acompanham a curva) para a face de corte. */
let _texLamelas: THREE.Texture | null = null;
const texLamelas = () => {
  if (_texLamelas) return _texLamelas;
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 8, 256);
  g.fillStyle = "rgba(40,120,132,0.5)";
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 8, 5);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 2.2);
  _texLamelas = t;
  return t;
};

type Cam = { cor: string; corte: string; lamelas?: boolean; opacidade?: number };
const CAMADA: Record<string, Cam> = {
  epitelio: { cor: "#f2c2a4", corte: "#f4b998" },
  bowman: { cor: "#e8b54e", corte: "#e3a93a" },
  estroma: { cor: "#d3eef1", corte: "#b9dfe4", lamelas: true },
  descemet: { cor: "#8fd4c6", corte: "#86ccbe" },
  endotelio: { cor: "#3fb59a", corte: "#36a88e" },
};
const Solido: React.FC<{ geo: THREE.BufferGeometry; c: Cam; opacidade?: number; brilho?: number }> = ({ geo, c, opacidade = 1, brilho = 0 }) => {
  const mats = useMemo(() => {
    const sup = new THREE.MeshStandardMaterial({ color: c.cor, emissive: c.cor, emissiveIntensity: 0.16, roughness: 0.45, side: THREE.DoubleSide });
    const corte = new THREE.MeshStandardMaterial({ color: c.corte, emissive: c.corte, emissiveIntensity: 0.22, roughness: 0.8, side: THREE.DoubleSide, map: c.lamelas ? texLamelas() : null });
    return [sup, corte];
  }, [c]);
  const transp = opacidade < 0.999;
  for (const m of mats) {
    m.transparent = transp;
    m.opacity = opacidade;
    m.depthWrite = !transp;
    m.emissiveIntensity = (m === mats[0] ? 0.16 : 0.22) + brilho;
  }
  if (opacidade <= 0.001) return null;
  return <mesh geometry={geo} material={mats} />;
};

/* ───────────────────────── instrumento: espátula ───────────────────────── */
/** Espátula fina de aço: ponta (lâmina chata) na origem, haste para +x e para cima. */
const Espatula: React.FC<{ pos: V3; rot: number; o: number }> = ({ pos, rot, o }) => {
  if (o <= 0.001) return null;
  return (
    <group position={pos} rotation={[0, 0, rot]}>
      <mesh position={[0.45, 0, -0.5]}>
        <boxGeometry args={[0.9, 0.05, 0.42]} />
        <meshStandardMaterial color="#d7dde2" metalness={0.7} roughness={0.25} emissive="#d7dde2" emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[3.4, 0, -0.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.09, 5.2, 14]} />
        <meshStandardMaterial color="#c3c9cf" metalness={0.65} roughness={0.3} emissive="#c3c9cf" emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[7.6, 0, -0.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 3.4, 18]} />
        <meshStandardMaterial color="#5a636c" metalness={0.5} roughness={0.4} emissive="#5a636c" emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[6.1, 0, -0.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.21, 0.21, 0.14, 18]} />
        <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
};

/* ───────────────────────── componente ───────────────────────── */
export type CorneaCamadasProps = {
  modo?: "lasik" | "prk";
  /** LASIK: 0..1 desenha a linha do corte do retalho (menta). */
  marcaCorte?: number;
  /** LASIK: 0..1 abre a tampinha (0 = no lugar; 1 = virada para a esquerda, como capa de livro). */
  abre?: number;
  /** LASIK: 0..1 espátula que levanta a borda da tampinha. */
  espatula?: number;
  /** PRK: 0..1 o epitélio do centro sai. */
  tiraEpitelio?: number;
  /** PRK: 0..1 o epitélio cresce de volta sobre a nova curva. */
  epitelioVolta?: number;
  /** 0..1 quanto tecido o laser já tirou (perfil mais fundo no centro). */
  ablacao?: number;
  /** 0..1 feixe do laser visível. */
  laser?: number;
  /** Posição da varredura do laser (0..1); padrão = acompanha `ablacao`. */
  varredura?: number;
  /** 0..1 rótulos-guia: deixa a face de corte um pouco mais clara (para os rótulos das camadas). */
  realce?: number;
};

/** Pontos para rótulos (no plano do corte). */
export const pontosCornea = () => ({
  epitelio: [-CC.Rp * 0.78, superficie(CC.Rp * 0.78) - CC.epi / 2, 0.05] as V3,
  bowman: [-CC.Rp * 0.55, superficie(CC.Rp * 0.55) - (CC.epi + CC.bow) / 2, 0.05] as V3,
  estroma: [CC.Rp * 0.5, superficie(CC.Rp * 0.5) - 0.75, 0.05] as V3,
  endotelio: [CC.Rp * 0.7, superficie(CC.Rp * 0.7) - T(CC.Rp * 0.7) + 0.02, 0.05] as V3,
  retalho: [CC.Rf * 0.4, superficie(CC.Rf * 0.4) - CC.FD / 2, 0.05] as V3,
  dobradica: [-CC.Rf, superficie(CC.Rf), 0.05] as V3,
  centro: [0, 0, 0] as V3,
});

export const CorneaCamadas: React.FC<CorneaCamadasProps> = ({
  modo = "lasik",
  marcaCorte = 0,
  abre = 0,
  espatula = 0,
  tiraEpitelio = 0,
  epitelioVolta = 0,
  ablacao: abl = 0,
  laser = 0,
  varredura,
  realce = 0,
}) => {
  const k = Math.round(clamp01(abl) * 100) / 100;
  const a = (r: number) => ablacao(r, k);
  const lasik = modo === "lasik";
  const { Rp, Rf, Re, epi, bow, FD } = CC;

  const geos = useMemo(() => {
    const g: Record<string, THREE.BufferGeometry> = {};
    const fundoT = (r: number) => T(r);
    if (lasik) {
      // tampinha (segue a nova curva: assenta no leito aplanado)
      g.tEpi = solido(0, Rf, (r) => a(r), (r) => a(r) + epi);
      g.tBow = solido(0, Rf, (r) => a(r) + epi, (r) => a(r) + bow);
      g.tEst = solido(0, Rf, (r) => a(r) + bow, (r) => a(r) + FD);
      // anel em volta da tampinha
      g.aEpi = solido(Rf, Rp, () => 0, () => epi, 12);
      g.aBow = solido(Rf, Rp, () => epi, () => bow, 12);
      g.aEst = solido(Rf, Rp, () => bow, () => FD, 12);
      // leito: estroma de trás (o laser tira daqui)
      g.leito = solido(0, Rp, (r) => FD + a(r), (r) => fundoT(r) - 0.07);
    } else {
      // PRK: o laser tira Bowman e estroma da frente direto na superfície
      g.epiAnel = solido(Re, Rp, () => 0, () => epi, 12);
      g.epiCentro = solido(0, Re, (r) => a(r), (r) => a(r) + epi);
      g.bow = solido(0, Rp, (r) => epi + a(r), (r) => Math.max(bow, epi + a(r)));
      g.est = solido(0, Rp, (r) => Math.max(bow, epi + a(r)), (r) => fundoT(r) - 0.07);
    }
    g.desc = solido(0, Rp, (r) => fundoT(r) - 0.07, (r) => fundoT(r) - 0.035);
    g.endo = solido(0, Rp, (r) => fundoT(r) - 0.035, (r) => fundoT(r));
    return g;
  }, [lasik, k]);

  // tampinha: gira em volta da dobradiça (eixo z, na superfície em x = −Rf)
  const ab = clamp01(abre);
  const ang = Math.sin((ab * Math.PI) / 2) * ((168 * Math.PI) / 180);
  const piv: V3 = [-Rf, superficie(Rf) - 0.02, 0];
  // ponta da espátula: embaixo da borda livre da tampinha (x = +Rf), acompanhando a abertura
  const borda = new THREE.Vector3(Rf - 0.35, superficie(Rf) - FD - 0.02, 0).sub(new THREE.Vector3(...piv)).applyAxisAngle(new THREE.Vector3(0, 0, 1), ang).add(new THREE.Vector3(...piv));
  const chegaEsp = suave(0, 1, clamp01(espatula));
  const espPos: V3 = [borda.x + (1 - chegaEsp) * 6, borda.y + (1 - chegaEsp) * 3.5, 0.55];
  const espRot = 0.45 + ang * 0.5;

  // PRK: epitélio sai (sobe e some) e volta (aparece no lugar novo)
  const sai = clamp01(tiraEpitelio);
  const volta = clamp01(epitelioVolta);
  const opEpi = volta > 0 ? volta : 1 - sai;
  const subirEpi = volta > 0 ? 0 : sai * 1.2;

  // laser: varredura de um lado ao outro da zona óptica, um pouco atrás do plano do corte (dá para ver a coluna)
  const v = varredura ?? k;
  const xl = CC.Rz * 0.9 * Math.sin(v * Math.PI * 2 * 4.5);
  const zl = -0.45;
  const rl = Math.hypot(xl, zl);
  const yAlvo = superficie(rl) - (lasik ? FD + a(rl) : Math.max(epi + a(rl), 0));
  const lz = clamp01(laser);

  // linha do corte do retalho (no plano do corte, z um pouco à frente): borda livre (direita) → fundo → até a dobradiça
  const linhaCorte = useMemo(() => {
    const pts: V3[] = [];
    pts.push([Rf, superficie(Rf) + 0.01, 0.03]);
    for (let i = 0; i <= 40; i++) {
      const x = Rf - (2 * Rf * i) / 40;
      pts.push([x, superficie(Math.abs(x)) - FD, 0.03]);
    }
    return pts;
  }, []);

  return (
    <group>
      {lasik ? (
        <>
          <group position={piv} rotation={[0, 0, ang]}>
            <group position={[-piv[0], -piv[1], 0]}>
              <Solido geo={geos.tEpi} c={CAMADA.epitelio} brilho={0.1 * realce} />
              <Solido geo={geos.tBow} c={CAMADA.bowman} />
              <Solido geo={geos.tEst} c={CAMADA.estroma} brilho={0.08 * ab} />
            </group>
          </group>
          <Solido geo={geos.aEpi} c={CAMADA.epitelio} />
          <Solido geo={geos.aBow} c={CAMADA.bowman} />
          <Solido geo={geos.aEst} c={CAMADA.estroma} />
          <Solido geo={geos.leito} c={CAMADA.estroma} />
          {marcaCorte > 0.001 && ab < 0.05 ? <Tubo pts={cortaPolilinha(linhaCorte, marcaCorte)} r={0.028} cor={MENTA} opacidade={1 - ab * 20} ordem={30} /> : null}
          <Espatula pos={espPos} rot={espRot} o={espatula} />
        </>
      ) : (
        <>
          <Solido geo={geos.epiAnel} c={CAMADA.epitelio} />
          <group position={[0, subirEpi, 0]}>
            <Solido geo={geos.epiCentro} c={CAMADA.epitelio} opacidade={opEpi} />
          </group>
          <Solido geo={geos.bow} c={CAMADA.bowman} />
          <Solido geo={geos.est} c={CAMADA.estroma} />
        </>
      )}
      <Solido geo={geos.desc} c={CAMADA.descemet} />
      <Solido geo={geos.endo} c={CAMADA.endotelio} />

      {/* laser: coluna fina violeta-clara vinda do bico, ponto de impacto e um fiozinho de "vapor" (sem flash) */}
      {lz > 0.001 ? (
        <group>
          {/* sai da boca do aparelho (x = 0, y = BOCA_LASER) e é desviado pelos espelhos de varredura até o ponto */}
          <Tubo pts={[[0, BOCA_LASER, zl], [xl, yAlvo, zl]]} r={0.075} cor={LASER} opacidade={0.6 * lz} ordem={40} />
          <Tubo pts={[[0, BOCA_LASER, zl], [xl, yAlvo, zl]]} r={0.025} cor="#ffffff" opacidade={0.7 * lz} ordem={41} />
          <Brilho pos={[xl, yAlvo + 0.03, zl]} tam={0.9} cor={LASER} opacidade={0.85 * lz} />
          <Brilho pos={[xl, yAlvo + 0.03, zl]} tam={0.3} opacidade={lz} />
          {[0, 1, 2].map((i) => {
            const f = (v * 37 + i / 3) % 1;
            return <Brilho key={i} pos={[xl + 0.15 * Math.sin(i * 2.3 + v * 40), yAlvo + 0.2 + f * 0.9, zl]} tam={0.22 * (1 - f)} cor="#ffffff" opacidade={0.6 * lz * (1 - f)} />;
          })}
        </group>
      ) : null}
    </group>
  );
};

/* ───────────────────────── aparelho do laser (bico) ───────────────────────── */
/** Cabeça do aparelho do laser vista de perto (só o bico de baixo), sem marca. Boca do feixe na origem, corpo para +y.
 * Forma guiada pela referência 10-1 (braço branco e cinza sobre o rosto do paciente), desenhada do zero. `luz` 0..1 acende a boca. */
export const BicoLaser: React.FC<{ luz?: number; escala?: number }> = ({ luz = 0, escala = 1 }) => (
  <group scale={escala}>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.9, 1.1, 0.7, 40]} />
      <meshStandardMaterial color="#5a636c" metalness={0.4} roughness={0.35} emissive="#5a636c" emissiveIntensity={0.15} />
    </mesh>
    <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.07, 10, 40]} />
      <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.4 + 0.8 * luz} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.45, 32]} />
      <meshStandardMaterial color="#1b2a33" emissive={LASER} emissiveIntensity={0.6 * luz} roughness={0.2} />
    </mesh>
    <mesh position={[0, 1.6, 0]}>
      <cylinderGeometry args={[2.1, 1.5, 1.8, 48]} />
      <meshStandardMaterial color="#eef1f2" roughness={0.4} emissive="#eef1f2" emissiveIntensity={0.12} />
    </mesh>
    <mesh position={[0, 2.62, 0]}>
      <cylinderGeometry args={[2.15, 2.15, 0.25, 48]} />
      <meshStandardMaterial color="#b9c3c7" roughness={0.4} />
    </mesh>
  </group>
);
