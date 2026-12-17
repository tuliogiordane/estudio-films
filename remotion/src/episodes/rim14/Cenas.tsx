// Ep. 14: as 12 cenas faladas + cartão, seguindo 04c-plano-direcao.md (aprovado, com o realismo BodyParts3D).
// Cada cena recebe o idioma; os tempos vêm das palavras-marca (falas.ts). Textos só de text.ts.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { naTela } from "../miopia10/comum";
import { DADOS, NicoAnatomia, PONTOS, RimSolto, type EstadoAnatomia } from "./Anatomia";
import { Bancada, CAIXA, CaixaTermica } from "./Caixa";
import { Chao, clamp01, MENTA, mix, mix3, mixCam, Palco, type Cam, type V3 } from "./comum";
import { framesDe, FPS, marca, voz, type Id } from "./falas";
import { Aviso, CartaoFinal, Chamada, Etapa, Floco, MarcasLado, MiniSilhueta, Mostrador, PontoEncaixe, Rotulo, Termometro, TituloCapa, TrajetoTracejado } from "./Hud";
import { Luva, Pinca } from "./Instrumentos";
import { PopupLupa } from "./PopupLupa";
import { T, type Lang } from "./text";

const eio = Easing.bezier(0.45, 0, 0.2, 1);
/** 0→1 entre os quadros a e b, com aceleração suave. */
const anda = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eio });
const some = (f: number, a: number, d = 8) => clamp01((f - a) / d);

const PERFIL = -Math.PI / 2;
const mundo = (p: V3, giro = 0): V3 => [p[0] * Math.cos(giro) + p[2] * Math.sin(giro), p[1], -p[0] * Math.sin(giro) + p[2] * Math.cos(giro)];
const BANCADA: V3 = [0.56, 0, 0.08];
const CAIXA_POS: V3 = [BANCADA[0], 0.95, BANCADA[2]];
const TOPO_TAMPA = CAIXA_POS[1] + CAIXA.a + 0.04;
const Mesa: React.FC = () => <Bancada position={BANCADA} l={0.62} p={0.44} />;

const ANT: EstadoAnatomia = { rimNovo: 0 };
const fala = (lang: Lang, id: Id) => voz(lang).falas[id];
/** Rosto falando (boca pelas palavras, piscadas). */
const rosto = (lang: Lang, id: Id, f: number, base: Morphs = {}) => falando({ smile: 0.5, browUp: 0.25, blink: autoBlink(f, FPS, 19), ...base }, f, visemesFromWords(fala(lang, id).words, FPS));
const COTOVELO_FORA: V3 = [-0.5, 0, 0];
/** `polo` puxa o cotovelo; para fora e para baixo = [-0.5, 0, 0] (braço direito no lado -x). */
const segura = (alvo: THREE.Vector3, polo: V3 = [0.3, 0.4, 0.6], rolo = 2.3) => (root: THREE.Object3D) => {
  segurarLupa(root, alvo, new THREE.Vector3(0, 0, 1), polo, [0, 0, 0], { torcao: 0, rolo });
};

/* ───────── 1 · gancho e capa ───────── */
const Gancho: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "gancho"));
  const a = marca(lang, "gancho", "antigos");
  const d = anda(f, 30, n);
  const capa: Cam = { position: [0.26, 1.4, 4.05], target: [0.26, 1.4, 0], fov: 30 };
  const perto: Cam = { position: [0.22, 1.36, 3.75], target: [0.22, 1.36, 0], fov: 30 };
  const duvida = f < 30 ? 1 : 1 - 0.4 * anda(f, 30, 60);
  return (
    <AbsoluteFill>
      <Palco cam={mixCam(capa, perto, d)}>
        <Chao r={3} />
        <NicoAnatomia vidro={0.17} morphs={{ browUp: 0.65 * duvida, lookRight: 0.4, smile: 0.1, blink: f < 36 ? 0 : autoBlink(f, FPS, 50) }} pose={{ head: [0, -12, 6 * duvida] }} anatomia={{ ...ANT, tracejadoAntigos: some(f, a), visceras: 0.12 }} />
        <Mesa />
        <CaixaTermica position={CAIXA_POS} rotY={-0.3} tampa={0} />
      </Palco>
      <TituloCapa texto={tx.gancho} top={320} />
    </AbsoluteFill>
  );
};

/* ───────── 2 · o nome: a Lupa bate de leve na tampa ───────── */
/** Altura do centro do vidro acima da tampa no toque (raio do aro + folga): o aro encosta, nunca atravessa. */
const RAIO_LUPA = 0.055;
const Nome: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const toque = marca(lang, "nome", "orgao") + 4;
  const folga = interpolate(f, [0, toque - 14, toque - 7, toque, toque + 8, toque + 20], [0.07, 0.07, 0.11, 0, 0.05, 0.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bate = f >= toque && f < toque + 12 ? Math.sin((f - toque) * 1.9) * (1 - (f - toque) / 12) : 0;
  const t = anda(f, toque - 30, toque - 4);
  const cam: Cam = mixCam({ position: [0.88, 1.14, 2.8], target: [0.88, 1.5, 0.1], fov: 32 }, { position: [0.84, 1.14, 2.8], target: [0.84, 1.34, 0.1], fov: 32 }, t);
  const alvo = new THREE.Vector3(CAIXA_POS[0] + 0.19, TOPO_TAMPA + RAIO_LUPA + folga, CAIXA_POS[2] + 0.31);
  const impacto = naTela([CAIXA_POS[0] + 0.17, TOPO_TAMPA, CAIXA_POS[2] + 0.22], cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Chao r={3} />
        <Mesa />
        <group position={[0, Math.abs(bate) * 0.003, 0]}><CaixaTermica position={CAIXA_POS} rotY={-0.3} tampa={0} /></group>
        <group position={[1.16, 0, 0.52]}>
          <Cast3D id="lupa_v3" scale={1} rotY={-1.05} hide={["mag_shine"]} morphs={rosto(lang, "nome", f)} pose={{ spine: [7, 0, 0], head: [8 + 6 * t, 8 * (1 - t), 0] }} onPosed={segura(alvo)} />
        </group>
      </Palco>
      {f >= toque && f < toque + 40 && <Floco x={impacto[0] - 30 - (f - toque) * 3} y={impacto[1] - 50 - 90 * Math.sin(Math.min(1, (f - toque) / 30) * Math.PI * 0.6)} s={0.8} rot={(f - toque) * 5} o={1 - some(f, toque + 28, 12)} />}
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.nome} o={some(f, marca(lang, "nome", "transplante"))} />
    </AbsoluteFill>
  );
};

/* ───────── 3 e 4A · perfil ───────── */
const camPerfil = (y: number): Cam => ({ position: [0.06, y, 1.78], target: [0.06, y, 0], fov: 30 });
/** Caminho de diagrama do rim novo (espaço do Nico): vem de fora, pela frente, e desce até o lugar. */
const arco = (t: number): V3 => {
  const a: V3 = [-0.12, 1.4, 0.48];
  const c: V3 = [-0.1, 1.02, 0.4];
  const b = PONTOS.rimNovo;
  const u = 1 - t;
  return [0, 1, 2].map((i) => u * u * a[i] + 2 * u * t * c[i] + t * t * b[i]) as V3;
};

const Velho: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const giro = PERFIL * anda(f, 2, 26);
  const cam = camPerfil(1.09);
  const rimA = naTela(mundo(PONTOS.rimAntigoD, giro), cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Chao r={3} />
        <NicoAnatomia giro={giro} morphs={{ browUp: 0.3, blink: autoBlink(f, FPS, 40) }} anatomia={{ ...ANT, costelasBaixas: 0.75, visceras: 0.12, tracejadoAntigos: some(f, marca(lang, "velho", "doentes")) }} />
      </Palco>
      <Rotulo texto={tx.rinsAntigos} x={rimA[0] + 220} y={rimA[1] - 230} ax={rimA[0]} ay={rimA[1]} o={some(f, Math.max(28, marca(lang, "velho", "rins")))} />
      <MarcasLado costas={tx.costas} frente={tx.frente} xCostas={850} xFrente={115} y={rimA[1] + 30} o={some(f, 28)} />
      <Etapa texto={tx.etapa1} />
      <PopupLupa fala={fala(lang, "velho")} f={f} />
    </AbsoluteFill>
  );
};

/* ───────── 4 · lugar (4A arco, 4B bacia) ───────── */
const Lugar: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "lugar"));
  const corte = marca(lang, "lugar", "frente");
  const chamada = some(f, marca(lang, "lugar", "parte"));
  if (f < corte) {
    const cam = camPerfil(mix(1.09, 1.045, anda(f, 40, corte - 6)));
    const p = anda(f, 14, corte - 12);
    return (
      <AbsoluteFill>
        <Palco cam={cam}>
          <Chao r={3} />
          <NicoAnatomia giro={PERFIL} morphs={{ browUp: 0.3, blink: autoBlink(f, FPS, 41) }} anatomia={{ ...ANT, costelasBaixas: 0.75, visceras: 0.12, tracejadoAntigos: 1 }} />
        </Palco>
        {p > 0.02 && <TrajetoTracejado pts={Array.from({ length: 30 }, (_, i) => naTela(mundo(arco((i / 29) * p), PERFIL), cam))} />}
        <Etapa texto={tx.etapa2} />
        <Chamada texto={tx.lugar} o={chamada} />
        <PopupLupa fala={fala(lang, "lugar")} f={f} entra={-20} />
      </AbsoluteFill>
    );
  }
  const g = f - corte;
  const c = mundo(PONTOS.rimNovo, PERFIL);
  const z = mix(0.72, 0.66, anda(f, corte, n - 14));
  const cam: Cam = { position: [c[0] + 0.02, c[1] + 0.01, z], target: [c[0] + 0.035, c[1], 0], fov: 30 };
  // saída: whip pan de volta pelo arco até a caixa
  const w = Easing.in(Easing.cubic)(clamp01((f - (n - 7)) / 7));
  const alvo = naTela(c, cam);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${w * 620}px, ${w * 260}px)`, filter: w > 0 ? `blur(${w * 26}px)` : undefined }}>
        <Palco cam={cam}>
          <NicoAnatomia giro={PERFIL} anatomia={{ ...ANT, ossos: 0.7, visceras: 0.1, lugarVazio: some(g, 4, 10) }} />
        </Palco>
      </AbsoluteFill>
      <TrajetoTracejado o={1 - some(g, 12, 16)} pts={Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [alvo[0] - 60 - 400 * (1 - u), alvo[1] - 20 - 320 * (1 - u) * (1 - u)] as [number, number]; })} />
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.lugar} o={chamada} />
      <MiniSilhueta top={680} />
      <PopupLupa fala={fala(lang, "lugar")} f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 5 · caixa (5A nadir, 5B zenital) ───────── */
const Caixa5: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "caixa"));
  const corte = marca(lang, "caixa", "gelo");
  if (f < corte) {
    const base: V3 = [CAIXA_POS[0], CAIXA_POS[1] + 0.12, CAIXA_POS[2]];
    const abre = anda(f, 2, 24);
    const w = 1 - clamp01(f / 7);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ filter: w > 0 ? `blur(${w * 20}px)` : undefined, transform: `scale(${1 + 0.06 * w})` }}>
          <Palco cam={{ position: base, target: [base[0], base[1] + 2, base[2] + 2.15], fov: 96, up: [0, 0, -1] }} forca={1.1}>
            <CaixaTermica position={CAIXA_POS} rotY={0} tampa={abre} cheia={false} semParedeFrente />
            <group position={[CAIXA_POS[0] + 0.05, 0, CAIXA_POS[2] + 0.64]}>
              <Cast3D id="lupa_v3" scale={1} rotY={Math.PI} hide={["mag"]} morphs={rosto(lang, "caixa", f, { smile: 0.6, browUp: 0.5 })} pose={{ spine: [25, 0, 0], neck: [12, 0, 0], head: [26, 0, 0] }} />
            </group>
            {/* lâmpada cirúrgica vista de baixo */}
            <group position={[CAIXA_POS[0] - 0.55, 2.75, CAIXA_POS[2] + 0.2]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh><circleGeometry args={[0.2, 40]} /><meshBasicMaterial color="#aebfc0" side={THREE.DoubleSide} toneMapped={false} /></mesh>
              {[0, 1, 2, 3, 4].map((i) => (
                <mesh key={i} position={[i ? 0.11 * Math.cos((i * Math.PI) / 2) : 0, i ? 0.11 * Math.sin((i * Math.PI) / 2) : 0, -0.01]}><circleGeometry args={[0.045, 24]} /><meshBasicMaterial color="#fffbe8" side={THREE.DoubleSide} toneMapped={false} /></mesh>
              ))}
            </group>
            <pointLight position={[CAIXA_POS[0], 2.6, CAIXA_POS[2]]} intensity={3} distance={4} color="#fffaf0" />
          </Palco>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "#031d21", opacity: 0.85 * (1 - anda(f, 4, 26)) }} />
                  {/* borda da caixa vista por dentro e gelo nos cantos (2D, nunca sobre o rosto) */}
          <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920} viewBox="0 0 1080 1920">
            <path fillRule="evenodd" fill="#e6eeed" d="M0 0 H1080 V1920 H0 Z M104 96 Q58 96 58 142 V1778 Q58 1824 104 1824 H976 Q1022 1824 1022 1778 V142 Q1022 96 976 96 Z" />
            <rect x={58} y={96} width={964} height={1728} rx={46} fill="none" stroke="#9fc9d6" strokeWidth={14} />
            {[[96, 190, -14], [210, 120, 12], [950, 1480, 18], [120, 1640, 10], [260, 1740, -12], [890, 1700, -8]].map(([x, y, r], i) => (
              <rect key={i} x={x - 70} y={y - 70} width={140} height={140} rx={24} fill="#d9f1fa" opacity={0.72} stroke="#fff" strokeWidth={5} transform={`rotate(${r} ${x} ${y})`} />
            ))}
          </svg>
<Floco x={260} y={1500} s={1.1} rot={10 + f} o={abre} />
        <Floco x={860} y={1430} s={0.8} rot={-14 - f} o={abre} />
      </AbsoluteFill>
    );
  }
  const g = f - corte;
  const c: V3 = [CAIXA_POS[0], CAIXA_POS[1] + 0.12, CAIXA_POS[2]];
  const h = mix(0.9, 0.83, anda(f, corte, n));
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [c[0], c[1] + h, c[2] + 0.02], target: c, fov: 34, up: [0, 0, -1] }}>
        <Mesa />
        <CaixaTermica position={CAIXA_POS} tampa={1} />
      </Palco>
      <Chamada texto={tx.caixa} o={some(g, 2)} />
      <Termometro x={880} y={420} o={some(g, 6)} nivel={mix(0.6, 0.18, anda(g, 6, 45))} />
      <Floco x={170} y={460} s={0.9} rot={g} o={some(g, 6)} />
      <Floco x={880} y={1130} s={0.6} rot={-g} o={some(g, 14)} />
      <Etapa texto={tx.etapa2} />
    </AbsoluteFill>
  );
};

/* ───────── 6 · vasos (6A PM, 6B PD) ───────── */
const Vasos: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const corte = marca(lang, "vasos", "arteria") - 3;
  const pop = <PopupLupa fala={fala(lang, "vasos")} f={f} />;
  if (f < corte) {
    const y = mix(1.02, 0.9, anda(f, 30, corte));
    const cam: Cam = { position: [0, y, 1.55], target: [0, y, 0], fov: 30 };
    const v = some(f, marca(lang, "vasos", "sangue"), 14);
    const solto = some(f, marca(lang, "vasos", "perna"), 12);
    const pos: V3 = [DADOS.rimNovoCentro[0] - 0.05, DADOS.rimNovoCentro[1] + 0.012, DADOS.rimNovoCentro[2] + 0.05];
    return (
      <AbsoluteFill>
        <Palco cam={cam}>
          <NicoAnatomia vidro={0.18} anatomia={{ ...ANT, rimNovo: solto, rimNovoPos: pos, rimNovoMenta: 0.8 * solto, vasos: mix(0.85, 0.28, v), vasosRim: 1, urinario: 0.3, visceras: 0.06, ossos: 0.55, antigos: 0.45 }} />
        </Palco>
        <Chamada texto={tx.vasos} o={some(f, marca(lang, "vasos", "perna") - 14)} />
        <Etapa texto={tx.etapa3} />
        {pop}
      </AbsoluteFill>
    );
  }
  const g = f - corte;
  const dist = mix(0.72, 0.66, anda(g, 0, 16));
  const cam: Cam = { position: [-0.046, 0.958, dist], target: [-0.052, 0.958, 0], fov: 30 };
  const chega = anda(g, 0, 14);
  const origem: V3 = [DADOS.rimNovoCentro[0] - 0.035, DADOS.rimNovoCentro[1] + 0.01, DADOS.rimNovoCentro[2] + 0.035];
  const pos = mix3(origem, DADOS.rimNovoCentro, chega);
  const dx = pos[0] - DADOS.rimNovoCentro[0];
  const dy = pos[1] - DADOS.rimNovoCentro[1];
  const dz = pos[2] - DADOS.rimNovoCentro[2];
  const fa = marca(lang, "vasos", "arteria") - corte;
  const fv = marca(lang, "vasos", "veia") - corte;
  const la = anda(g, Math.max(15, fa + 4), fa + 22);
  const lv = anda(g, fv, fv + 18);
  const a = naTela(PONTOS.encaixeA, cam);
  const v = naTela(PONTOS.encaixeV, cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <NicoAnatomia vidro={0.1} anatomia={{ ...ANT, rimNovo: 1, rimNovoPos: pos, rimNovoMenta: 0.45, vasos: 0.26, vasosRim: 1, urinario: 0.3, visceras: 0.04, ossos: 0.3, antigos: 0.4, ligacoes: { arteria: la, veia: lv } }} />
        {/* mãos da equipe seguram o rim pela borda de fora e por baixo (longe dos vasos) */}
        <Luva position={[-0.146 + dx, 1.022 + dy, 0.04 + dz]} rotation={[0, 0.2, -2.2]} open={0.7} escala={0.38} />
        <Luva position={[-0.108 + dx, 0.886 + dy, 0.046 + dz]} rotation={[0, 0, -0.38]} open={0.8} escala={0.36} esq />
      </Palco>
      <PontoEncaixe x={a[0]} y={a[1]} a={la >= 1 ? 1 : 0} />
      <PontoEncaixe x={v[0]} y={v[1]} a={lv >= 1 ? 1 : 0} />
      <Rotulo texto={tx.arteria} x={a[0] + 190} y={a[1] - 150} ax={a[0]} ay={a[1]} o={some(g, fa + 6)} />
      <Rotulo texto={tx.veia} x={v[0] + 210} y={v[1] + 100} ax={v[0]} ay={v[1]} o={some(g, fv + 4)} />
      <Etapa texto={tx.etapa3} />
      {pop}
    </AbsoluteFill>
  );
};

/* ───────── 7 · ureter ───────── */
/** Haste da pinça saindo para a frente (câmera) e para a direita: nunca passa pela veia nem pela bexiga. */
const ROT_PINCA = (() => {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.5, -0.18, 0.85).normalize()));
  return [e.x, e.y, e.z] as V3;
})();
const Ureter: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const fim = marca(lang, "ureter", "bexiga");
  const p = anda(f, 22, fim);
  const g = -0.5;
  const U = DADOS.caminhos.ureter.map((q) => mundo(q, g));
  const curva = new THREE.CatmullRomCurve3(U.map((q) => new THREE.Vector3(...q)), false, "centripetal");
  const ponta = curva.getPointAt(Math.min(1, 0.12 + 0.88 * p));
  const rim = mundo(DADOS.rimNovoCentro, g);
  const alvo = mundo(PONTOS.encaixeU, g);
  const t = anda(f, 16, fim - 4);
  const centro = mix3([rim[0] + 0.022, rim[1] - 0.018, rim[2]], [alvo[0] - 0.012, alvo[1] + 0.012, alvo[2]], t);
  const cam: Cam = { position: [centro[0] + 0.02, centro[1] + 0.2, centro[2] + 0.56], target: centro, fov: 30 };
  const b = naTela(mundo(PONTOS.bexiga, g), cam);
  const e = naTela(alvo, cam);
  const solta = anda(f, fim + 10, fim + 24);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <NicoAnatomia giro={g} vidro={0.1} anatomia={{ ...ANT, rimNovo: 1, vasos: 0.25, vasosRim: 0.6, urinario: 1, visceras: 0.03, ossos: 0.3, antigos: 0.4, ligacoes: { arteria: 1, veia: 1, ureter: p } }} />
        <Pinca position={[ponta.x + 0.001 + 0.022 * solta, ponta.y + 0.001 + 0.012 * solta, ponta.z + 0.0035 + 0.03 * solta]} rotation={ROT_PINCA} comp={0.06} abre={mix(0.04, 0.5, solta)} />
      </Palco>
      <PontoEncaixe x={e[0]} y={e[1]} a={p >= 1 ? some(f, fim, 6) : 0} />
      {p >= 1 && [0, 1, 2].map((i) => {
        const u = ((f - fim) / 36 + i / 3) % 1;
        const q = curva.getPointAt(u);
        const r = curva.getPointAt(Math.min(1, u + 0.05));
        const s = naTela([q.x, q.y, q.z], cam);
        const s2 = naTela([r.x, r.y, r.z], cam);
        const ang = (Math.atan2(s2[1] - s[1], s2[0] - s[0]) * 180) / Math.PI;
        return (
          <svg key={i} style={{ position: "absolute", left: s[0] - 26, top: s[1] - 26, opacity: some(f, fim + 2) }} width={52} height={52} viewBox="-26 -26 52 52">
            <g transform={`rotate(${ang})`}>
              <path d="M-8 -14 L10 0 L-8 14" fill="none" stroke="#0b3a40" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M-8 -14 L10 0 L-8 14" fill="none" stroke="#ffd84a" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        );
      })}
      <Rotulo texto={tx.bexiga} x={b[0] + 60} y={Math.min(1150, b[1] + 220)} ax={b[0]} ay={b[1]} o={some(f, fim - 8)} />
      <Chamada texto={tx.ureter} o={some(f, marca(lang, "ureter", "ureter"))} />
      <Etapa texto={tx.etapa3} />
      <PopupLupa fala={fala(lang, "ureter")} f={f} />
    </AbsoluteFill>
  );
};

/* ───────── 8 · duração ───────── */
const Tempo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const duas = marca(lang, "tempo", "duas");
  const p = anda(f, duas, marca(lang, "tempo", "quatro") + 14);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 60% at 50% 46%, #1a6f73 0%, #0d5157 42%, #062d33 100%)" }}>
      <Mostrador cy={900} r={275} p={p} h2={tx.horas2} h4={tx.horas4} />
      <Chamada texto={tx.tempo} o={some(f, duas)} />
      <Etapa texto={tx.etapa4} />
      <PopupLupa fala={fala(lang, "tempo")} f={f} />
    </AbsoluteFill>
  );
};

/* ───────── 9 · três rins (o único pulso de luz) ───────── */
export const quadrosTres = (lang: Lang) => {
  const t3 = marca(lang, "tres-rins", "tres");
  return [t3 - 24, t3 - 12, t3] as const;
};
const CAM_TRES: Cam = { position: [0, 1.14, 3.7], target: [0, 1.14, 0], fov: 30 };
const TresRins: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const q = quadrosTres(lang);
  const d = anda(f, 6, q[0] - 6);
  const c = PONTOS.rimNovo;
  const cam = mixCam({ position: [c[0], c[1] + 0.02, 0.8], target: [c[0], c[1] + 0.02, 0], fov: 30 }, CAM_TRES, d);
  const ac = q.map((k) => some(f, k, 6)) as [number, number, number];
  const pulso = f < q[2] ? 0 : Math.sin(clamp01((f - q[2]) / 24) * Math.PI);
  // marcadores 2D numerados: o rim é pequeno no plano inteiro, o número e o anel garantem a leitura no celular
  const rins = [PONTOS.rimAntigoD, PONTOS.rimAntigoE, PONTOS.rimNovo];
  const lugar = [[-205, -130], [205, -130], [-240, 40]];
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Chao r={3} />
        <NicoAnatomia vidro={mix(0.1, 0.17, d)} morphs={{ smile: 0.5, browUp: 0.3, blink: autoBlink(f, FPS, 33) }} anatomia={{ ...ANT, rimNovo: 1, ligacoes: { arteria: 1, veia: 1, ureter: 1 }, acende: ac, tracejadoAntigos: 1 - ac[0], pulso, vasos: 0.6, visceras: 0.08, ossos: 0.3 }} />
      </Palco>
      {rins.map((p, i) => {
        const s = naTela(p, cam);
        const o = ac[i];
        if (o <= 0) return null;
        const x = s[0] + lugar[i][0];
        const y = s[1] + lugar[i][1];
        return (
          <React.Fragment key={i}>
            <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={1080} height={1920}>
              <line x1={x} y1={y} x2={s[0]} y2={s[1]} stroke="#fff" strokeWidth={4} />
              <circle cx={s[0]} cy={s[1]} r={34} fill="none" stroke="#fff" strokeWidth={9} />
              <circle cx={s[0]} cy={s[1]} r={34} fill="none" stroke={MENTA} strokeWidth={5} />
            </svg>
            <div style={{ position: "absolute", left: x - 48, top: y - 48, width: 96, height: 96, borderRadius: 48, background: MENTA, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#0b3a40", opacity: o, transform: `scale(${0.7 + 0.3 * o})`, boxSizing: "border-box" }}>{i + 1}</div>
          </React.Fragment>
        );
      })}
      <Chamada texto={tx.tresRins} o={some(f, q[0] - 8)} />
      <Etapa texto={tx.etapa4} />
      <PopupLupa fala={fala(lang, "tres-rins")} f={f} />
    </AbsoluteFill>
  );
};

/* ───────── 10 · ressalva ───────── */
const Mas: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const baixa = anda(f, 8, 40);
  const olha = anda(f, 24, 44);
  const cam: Cam = { position: [0.11, 1.3, 4.35], target: [0.11, 1.3, 0], fov: 30 };
  const alvo = new THREE.Vector3(0.14, mix(1.34, 1.19, baixa), 0.44);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Chao r={3} />
        <group position={[-0.2, 0, 0]}>
          <NicoAnatomia vidro={0.17} morphs={{ smile: 0.35, browUp: 0.25, lookLeft: 0.8 * olha, blink: autoBlink(f, FPS, 61) }} pose={{ head: [0, 16 * olha, 0] }} anatomia={{ ...ANT, rimNovo: 1, ligacoes: { arteria: 1, veia: 1, ureter: 1 }, acende: [1, 1, 1], vasos: 0.6, visceras: 0.08, ossos: 0.3 }} />
        </group>
        <group position={[0.47, 0, 0.1]}>
          <Cast3D id="lupa_v3" scale={1} rotY={-0.3} hide={["mag_shine"]} morphs={rosto(lang, "mas", f, { smile: 0.4 })} pose={{ head: [3 + 2 * Math.sin(f / 15), 3, 0] }} onPosed={segura(alvo, COTOVELO_FORA)} />
        </group>
      </Palco>
      <Chamada texto={tx.mas} o={some(f, marca(lang, "mas", "caso"))} />
    </AbsoluteFill>
  );
};

/* ───────── 11 · CTA ───────── */
const Cta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const t3 = marca(lang, "cta", "ctaTres");
  const z = mix(3.2, 3.1, anda(f, t3, t3 + 14));
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 1.06, z], target: [0, 1.28, 0], fov: 34 }}>
        <Chao r={3} />
        <group position={[-0.21, 0, 0.2]}>
          <Cast3D id="zeca_v3" scale={1} rotY={0.35} hide={["Skate", "Base", "Eixo", "Roda", "Rolamento"]} morphs={rosto(lang, "cta", f, { smile: 0.65, browUp: 0.55 })} pose={{ head: [2 * Math.sin(f / 9), 0, 0] }} ik={{ "hand.L": { target: [0.33, 1.02 + 0.015 * Math.sin(f / 6), 0.36], pole: [0.5, 1.3, -0.3] } }} />
        </group>
        {[1.78, 1.53, 1.28].map((y, i) => <RimSolto key={i} position={[0.31 + 0.04 * (i - 1), y + 0.008 * Math.sin(f / 11 + i * 2), 0]} rotation={[0.2, 0.35 * (i - 1), 0.15]} scale={1.9 * Easing.out(Easing.back(1.6))(some(f, 4 + i * 5, 10))} menta={1} />)}
      </Palco>
      <CaixaComentario t={f - 6} x={320} y={1070} w={680} digitado={clamp01((f - t3) / 18)} texto={tx.digitado} />
      <Chamada texto={tx.cta} o={some(f, 2)} />
    </AbsoluteFill>
  );
};

/* ───────── 12 · aviso ───────── */
const Fecho: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "fecho"));
  const z = mix(2.5, 2.85, anda(f, 0, n));
  const aceno = Math.sin(f / 7) * anda(f, 6, 24) * (1 - anda(f, n - 40, n - 16));
  const alvo = new THREE.Vector3(-0.22 + 0.035 * aceno, 1.30 + 0.012 * aceno, 0.34);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [-0.02, 1.36, z], target: [-0.02, 1.36, 0], fov: 32 }}>
        <Chao r={3} />
        <Cast3D id="lupa_v3" scale={1} rotY={0.1} hide={["mag_shine"]} morphs={rosto(lang, "fecho", f, { smile: 0.65 })} pose={{ head: [3, 0, 3 * Math.sin(f / 21)] }} onPosed={segura(alvo, COTOVELO_FORA, 3.0)} />
      </Palco>
      <Aviso texto={tx.aviso} o={some(f, 4)} />
    </AbsoluteFill>
  );
};

export const Cartao: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  return (
    <AbsoluteFill style={{ opacity: some(f, 0, 6) }}>
      <CartaoFinal palavra={tx.cartaoPalavra} arroba={tx.arroba} avisoIA={tx.avisoIA} letras={clamp01((f - 4) / 20)} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC<{ lang: Lang }>> = {
  gancho: Gancho, nome: Nome, velho: Velho, lugar: Lugar, caixa: Caixa5, vasos: Vasos, ureter: Ureter, tempo: Tempo, "tres-rins": TresRins, mas: Mas, cta: Cta, fecho: Fecho,
};
