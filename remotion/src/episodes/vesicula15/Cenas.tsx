// Ep. 15: as 12 cenas faladas + cartão, seguindo 04c-plano-direcao.md (aprovado, com o realismo BodyParts3D).
// "Siga a gota": a câmera só desliza (desce com a bile, aproxima ou afasta). Tempos pelas palavras-marca (falas.ts).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { cortaPolilinha, naTela } from "../miopia10/comum";
import { AVENTAL } from "../rim14/Anatomia";
import { Chao, clamp01, mix, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { PopupLupa } from "../rim14/PopupLupa";
import { BarrigaInquieta, CartaoVida, FolhaDia, Interrogacao, MolduraLupa, Prato, SilhuetaVesicula } from "./Adesivos15";
import { CAMINHOS, ESTACOES, naPrancha, Prancha, VesiculaSolta, type EstadoPrancha } from "./Biliar";
import { framesDe, FPS, marca, voz, type Id } from "./falas";
import { MapaMetro, type PontosMapa } from "./Mapa";
import { T, type Lang } from "./text";

const eio = Easing.bezier(0.45, 0, 0.2, 1);
const anda = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eio });
const some = (f: number, a: number, d = 8) => clamp01((f - a) / d);
const fala = (lang: Lang, id: Id) => voz(lang).falas[id];
const rosto = (lang: Lang, id: Id, f: number, base: Morphs = {}) => falando({ smile: 0.5, browUp: 0.25, blink: autoBlink(f, FPS, 19), ...base }, f, visemesFromWords(fala(lang, id).words, FPS));
/** Popup da Lupa do Ep. 15: inferior esquerdo (x 40-300, y 940-1200). */
const Pop: React.FC<{ lang: Lang; id: Id; f: number; entra?: number }> = ({ lang, id, f, entra = 0 }) => <PopupLupa fala={fala(lang, id)} f={f} entra={entra} esq={40} topo={940} D={262} />;

/* câmeras da prancha (frontal) */
const cam = (x: number, y: number, d: number): Cam => ({ position: [x, y, d], target: [x, y, 0], fov: 30 });
const CAM_PRANCHA = cam(-0.1, -0.3, 4.1);
const CAM_MAPA = cam(-0.06, -0.076, 4.8);
const CAM_VESICULA = cam(-0.23, -0.13, 1.6);
const tela = (p: V3, c: Cam) => naTela(naPrancha(p), c);
const pontosMapa = (c: Cam = CAM_MAPA): PontosMapa => ({ figado: tela(ESTACOES.figado, c), juncao: tela(ESTACOES.juncao, c), vesicula: tela(ESTACOES.vesicula, c), intestino: tela(ESTACOES.intestino, c) });
const nomes = (lang: Lang) => ({ figado: T(lang).estacaoFigado, vesicula: T(lang).estacaoVesicula, intestino: T(lang).estacaoIntestino });

const PalcoPrancha: React.FC<{ c: Cam; estado: EstadoPrancha }> = ({ c, estado }) => (
  <Palco cam={c}><Prancha {...estado} /></Palco>
);

/* ───────── 1 · gancho e capa ───────── */
const VES_CAPA: V3 = [-0.33, 1.1, 0.24];
const Gancho: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "gancho"));
  const capa = cam(-0.04, 1.11, 3.75);
  const perto = cam(-0.1, 1.11, 3.35);
  const dentro = cam(VES_CAPA[0], VES_CAPA[1], 0.95);
  const d = anda(f, 30, n - 14);
  const z = Easing.in(Easing.cubic)(clamp01((f - (n - 14)) / 14));
  const c = mixCam(mixCam(capa, perto, d), dentro, z);
  const flutua = f < 30 ? 0 : Math.sin((f - 30) / 14) * 0.012;
  const ves: V3 = [VES_CAPA[0], VES_CAPA[1] + flutua, VES_CAPA[2]];
  const q = naTela([ves[0] - 0.01, ves[1] + 0.29, ves[2]], c);
  return (
    <AbsoluteFill>
      <Palco cam={c}>
        <Chao r={3} />
        <mesh position={[0.2, 0.48, -0.08]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.2, 0.05, 32]} /><meshStandardMaterial color="#d8e4e2" roughness={0.6} /></mesh>
        <mesh position={[0.2, 0.23, -0.08]}><cylinderGeometry args={[0.03, 0.05, 0.46, 12]} /><meshStandardMaterial color="#8aa3a3" metalness={0.3} roughness={0.5} /></mesh>
        <group position={[0.2, -0.39, 0]}>
          <Cast3D id="nico_v4" scale={1} rotY={-0.45} pose={{ "thigh.L": [-88, 0, 4], "thigh.R": [-88, 0, -4], "shin.L": [86, 0, 0], "shin.R": [86, 0, 0], "foot.L": [-2, 0, 0], "foot.R": [-2, 0, 0], head: [-4, -4, 5], spine: [-3, 0, 0] }} morphs={{ smile: 0.75, browUp: 0.35, lookRight: 0.5, blink: f < 36 ? 0 : autoBlink(f, FPS, 50) }} tint={AVENTAL.tint} liso={AVENTAL.liso} />
        </group>
        <VesiculaSolta position={ves} rotation={[0.2, 0.4, 0.5]} scale={9.5} menta={0.9} />
      </Palco>
      <Interrogacao x={q[0]} y={q[1]} s={1.15} o={1 - z} />
      <TituloCapa texto={tx.pergunta} top={330} o={1 - z} />
    </AbsoluteFill>
  );
};

/* ───────── 2 · a bolsinha ───────── */
const Bolsinha: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const c = mixCam(CAM_VESICULA, CAM_PRANCHA, anda(f, 0, 40));
  const nome = marca(lang, "bolsinha", "bolsinha");
  const w = 1 - clamp01(f / 8);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: w > 0 ? `blur(${w * 14}px)` : undefined }}>
        <PalcoPrancha c={c} estado={{ menta: some(f, 8, 12) }} />
      </AbsoluteFill>
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.bolsinha} top={210} o={some(f, nome)} />
      <SilhuetaVesicula o={some(f, marca(lang, "bolsinha", "abaixo") - 12)} top={340} />
      <Pop lang={lang} id="bolsinha" f={f} entra={6} />
    </AbsoluteFill>
  );
};

/* ───────── 3 · a bile ───────── */
const Bile: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "bile"));
  const ini = marca(lang, "bile", "produz");
  const fim = marca(lang, "bile", "digerir") + 6;
  const p = anda(f, ini, fim);
  // pedestal desce junto com o fio (começa no fígado)
  const c = mixCam(cam(-0.1, -0.04, 3.7), CAM_PRANCHA, anda(f, ini, n - 30));
  const parte = cortaPolilinha(CAMINHOS.paraVesicula, p);
  const ponta = tela(parte[parte.length - 1], c);
  return (
    <AbsoluteFill>
      <PalcoPrancha c={c} estado={{ fioParaVesicula: p, menta: 0.4 }} />
      <MolduraLupa x={ponta[0]} y={ponta[1]} lado={190} o={some(f, ini) * (1 - some(f, fim + 10, 10))} />
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.bile} top={210} o={some(f, marca(lang, "bile", "bile"))} />
      <Pop lang={lang} id="bile" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 4 · o reservatório ───────── */
const Guarda: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const g = marca(lang, "guarda", "guarda");
  const nivel = mix(0.12, 0.74, anda(f, g - 20, marca(lang, "guarda", "reservatorio") + 16));
  return (
    <AbsoluteFill>
      <PalcoPrancha c={CAM_VESICULA} estado={{ corte: 1, nivel, fioParaVesicula: 1 }} />
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.guarda} top={210} o={some(f, g)} />
      <Pop lang={lang} id="guarda" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 5 · a refeição ───────── */
const Solta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const n = framesDe(fala(lang, "solta"));
  const come = marca(lang, "solta", "come");
  const aperta = marca(lang, "solta", "aperta");
  const solta = marca(lang, "solta", "solta");
  const pulsa = (a: number) => (f < a || f > a + 14 ? 0 : Math.sin(((f - a) / 14) * Math.PI));
  const sai = anda(f, n - 14, n);
  const c = mixCam(mixCam(cam(-0.1, -0.18, 3.9), cam(-0.1, -0.4, 4.1), anda(f, solta - 10, n - 24)), CAM_MAPA, sai);
  const s = some(f, come, 7);
  return (
    <AbsoluteFill>
      <PalcoPrancha c={c} estado={{ aperta: Math.max(pulsa(aperta), pulsa(aperta + 16)), corte: 1, nivel: mix(0.74, 0.22, anda(f, aperta, n - 16)), fioDaVesicula: anda(f, solta, marca(lang, "solta", "intestino") + 14), achata: 0.55 * sai }} />
      {sai > 0 && <MapaMetro p={pontosMapa(c)} nomes={nomes(lang)} o={0.55 * sai} />}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - sai, transform: `scale(${0.7 + 0.3 * s})`, transformOrigin: "540px 300px" }}>
        {s > 0 && <Prato x={540} y={300} w={330} muito={0.4} />}
      </div>
      <Etapa texto={T(lang).etapa1} />
      <Pop lang={lang} id="solta" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 6 · a saída travada (6A mapa, 6B portão) ───────── */
const Pedra: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const travam = marca(lang, "pedra", "travam");
  const corte = travam - 8;
  const a = 0.55 + 0.45 * anda(f, 0, 18);
  const p = pontosMapa();
  const fecha = anda(f, travam, travam + 12);
  // bolinha do ramal: vai até o portão e para
  const bt = f < corte ? 0.05 : mix(0.05, 0.5, anda(f, corte, travam));
  const gx = (p.juncao[0] + p.vesicula[0]) / 2;
  const gy = p.vesicula[1];
  const zoom = f < corte ? 1 : mix(0.96, 1.0, anda(f, corte, corte + 40));
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <AbsoluteFill style={{ transform: f < corte ? undefined : `translate(${540 - gx}px, ${885 - gy}px) scale(${zoom})`, transformOrigin: `${gx}px ${gy}px` }}>
        <PalcoPrancha c={CAM_MAPA} estado={{ achata: a }} />
        <MapaMetro p={p} nomes={nomes(lang)} o={0.55 + 0.45 * anda(f, 0, 18)} portao={f >= corte ? fecha : 0} pedras={anda(f, travam - 2, travam + 22)} bola={f >= corte ? { onde: "ramal", t: Math.min(bt, 0.45) } : null} />
      </AbsoluteFill>
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.pedra} top={210} o={some(f, travam)} />
      <Pop lang={lang} id="pedra" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 7 · o caminho direto (7A sem o ramal, 7B a descida) ───────── */
const Caminho: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "caminho"));
  const sem = marca(lang, "caminho", "sem");
  const desce = marca(lang, "caminho", "desce");
  const chega = marca(lang, "caminho", "parada");
  const some_ramal = anda(f, sem + 10, sem + 34);
  const t = anda(f, desce, chega);
  const pulso = f < chega ? 0 : clamp01((f - chega) / 22);
  // 7B: a câmera (mapa) aproxima e desce junto com a bolinha; na saída a linha puxa para o lado
  const perto = anda(f, desce - 1, desce + 10);
  const p = pontosMapa();
  const zoom = mix(1, 1.1, perto);
  const dy = mix(0, mix(10, -28, t), perto);
  const sai = Easing.in(Easing.cubic)(clamp01((f - (n - 8)) / 8));
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 60% at 50% 48%, #1a6f73 0%, #0d5157 42%, #062d33 100%)" }} />
      <AbsoluteFill style={{ transform: `translate(${-sai * 520}px, ${dy}px) scale(${zoom})`, transformOrigin: "500px 800px", filter: sai > 0 ? `blur(${sai * 18}px)` : undefined }}>
        <MapaMetro p={p} nomes={nomes(lang)} ramal={1 - some_ramal} ramalDx={-360 * some_ramal} menta={some(f, sem + 30)} bola={f >= desce ? { onde: "tronco", t } : null} pulso={pulso >= 1 ? 0 : pulso} />
      </AbsoluteFill>
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.caminho} top={210} o={some(f, marca(lang, "caminho", "direto"))} />
      <Pop lang={lang} id="caminho" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 8 · a vida ───────── */
const Vida: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const x = mix(-0.2, -0.1, anda(f, 0, 60));
  const s = some(f, 24, 10);
  return (
    <AbsoluteFill>
      <Palco cam={cam(x, 1.15, 3.6)}>
        <Chao r={3} />
        <Cast3D id="nico_v4" scale={1} rotY={0.15} morphs={{ smile: 0.9, browUp: 0.3, blink: autoBlink(f, FPS, 40) }} pose={{ head: [0, 4 * Math.sin(f / 25), 2] }} />
      </Palco>
      <CartaoVida texto={tx.cartaoVida} x={260} y={560} s={Easing.out(Easing.back(1.8))(s)} o={s} />
      <Etapa texto={tx.etapa3} />
      <Pop lang={lang} id="vida" f={f} />
    </AbsoluteFill>
  );
};

/* ───────── 9 · a gordura ───────── */
const Gordura: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const pouco = marca(lang, "gordura", "comeco");
  const muito = marca(lang, "gordura", "muita");
  const olha = anda(f, muito + 4, muito + 22);
  const murcha = anda(f, marca(lang, "gordura", "mal") - 20, marca(lang, "gordura", "mal") + 6);
  const prato = (a: number) => Easing.out(Easing.back(2))(some(f, a, 10));
  return (
    <AbsoluteFill>
      <Palco cam={cam(-0.045, 1.66, 2.15)}>
        <Cast3D id="nico_v4" scale={1} rotY={0} pose={{ head: [4, mix(-13, 13, olha), 0] }} morphs={{ smile: mix(0.55, 0.05, murcha), flat: 0.5 * murcha, browUp: 0.25 + 0.3 * murcha, lookRight: 0.7 * (1 - olha), lookLeft: 0.7 * olha, blink: autoBlink(f, FPS, 33) }} />
      </Palco>
      <Prato x={270} y={470} w={300 * prato(pouco)} muito={0} o={some(f, pouco)} />
      <Prato x={810} y={470} w={300 * prato(muito)} muito={1} o={some(f, muito)} />
      <Chamada texto={tx.gordura} top={210} o={some(f, muito)} />
      <Etapa texto={tx.etapa3} />
      <Pop lang={lang} id="gordura" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 10 · os dias ───────── */
const Diarreia: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "diarreia"));
  const passa = marca(lang, "diarreia", "passa");
  const x = interpolate(f, [0, n], [0, -760]);
  const s = mix(1, 0, anda(f, passa, marca(lang, "diarreia", "tempo") + 14));
  const w = Easing.in(Easing.cubic)(clamp01((f - (n - 8)) / 8));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73 0%, #062d33 100%)" }}>
      <AbsoluteFill style={{ transform: `translateX(${-w * 600}px)`, filter: w > 0 ? `blur(${w * 18}px)` : undefined }}>
        {Array.from({ length: 7 }, (_, i) => <FolhaDia key={i} x={200 + i * 300 + x} y={480} w={250} rot={i % 2 ? 3 : -3} />)}
        <BarrigaInquieta x={640} y={900} s={s} fase={f / 4} />
      </AbsoluteFill>
      <Etapa texto={tx.etapa3} />
      <Pop lang={lang} id="diarreia" f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/* ───────── 11 · CTA ───────── */
const MAPA_FUNDO: PontosMapa = { figado: [735, 340], juncao: [735, 520], vesicula: [600, 700], intestino: [735, 760] };
const Cta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "cta"));
  const org = marca(lang, "cta", "orgao");
  const d = mix(3.2, 3.07, anda(f, 0, n));
  return (
    <AbsoluteFill style={{ background: "#0d5157" }}>
      <Palco cam={{ position: [0, 1.06, d], target: [0, 1.28, 0], fov: 34 }}>
        <Chao r={3} />
        <group position={[-0.2, 0, 0.2]}>
          <Cast3D id="zeca_v3" scale={1} rotY={0.35} hide={["Skate", "Base", "Eixo", "Roda", "Rolamento"]} morphs={rosto(lang, "cta", f, { smile: 0.65, browUp: 0.55 })} pose={{ head: [2 * Math.sin(f / 9), 0, 0] }} ik={{ "hand.L": { target: [0.33, 1.02 + 0.015 * Math.sin(f / 6), 0.36], pole: [0.5, 1.3, -0.3] } }} />
        </group>
      </Palco>
      <MapaMetro p={MAPA_FUNDO} nomes={nomes(lang)} ramal={0} menta={1} o={0.85 * some(f, 2)} />
      <CaixaComentario t={f - 6} x={320} y={1070} w={680} digitado={clamp01((f - org) / 18)} texto={tx.comentario} />
      <Chamada texto={tx.cta} top={180} o={some(f, 2)} />
    </AbsoluteFill>
  );
};

/* ───────── 12 · fecho ───────── */
const Fecho: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  const n = framesDe(fala(lang, "fecho"));
  const sutura = Math.round(fala(lang, "fecho").words[fala(lang, "fecho").words.length - 3].t * FPS);
  const d = mix(2.55, 2.95, anda(f, 0, n));
  // aponta o mapa (lupa para o lado dele) e depois acena
  const acena = anda(f, sutura - 12, sutura + 4);
  const onda = Math.sin(f / 6) * acena * (1 - anda(f, n - 14, n));
  const alvo = new THREE.Vector3(-0.09 + 0.03 * onda, mix(1.28, 1.4, acena) + 0.012 * onda, 0.34);
  return (
    <AbsoluteFill>
      <Palco cam={cam(-0.02, 1.36, d)}>
        <Chao r={3} />
        <group position={[0.2, 0, 0]}>
          <Cast3D id="lupa_v3" scale={1} rotY={-0.12} hide={["mag_shine"]} morphs={rosto(lang, "fecho", f, { smile: 0.65 })} pose={{ head: [3, 0, 3 * Math.sin(f / 21)] }}
            onPosed={(root) => { segurarLupa(root, alvo, new THREE.Vector3(0, 0, 1), [-0.5, 0.0, 0.0], [0, 0, 0], { torcao: 0, rolo: 3.0 }); }} />
        </group>
      </Palco>
      <MapaMetro p={{ figado: [100, 340], juncao: [100, 520], vesicula: [-200, 700], intestino: [100, 720] }} nomes={nomes(lang)} ramal={0} menta={1} o={0.9 * some(f, 4)} />
      <Aviso texto={tx.aviso} o={some(f, 4)} />
    </AbsoluteFill>
  );
};

export const Cartao: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const tx = T(lang);
  return (
    <AbsoluteFill style={{ opacity: some(f, 0, 6), fontFamily: FONT }}>
      <CartaoFinal palavra={tx.palavraFinal} arroba={tx.arroba} avisoIA={tx.avisoIA} letras={clamp01((f - 3) / 14)} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC<{ lang: Lang }>> = {
  gancho: Gancho, bolsinha: Bolsinha, bile: Bile, guarda: Guarda, solta: Solta, pedra: Pedra, caminho: Caminho, vida: Vida, gordura: Gordura, diarreia: Diarreia, cta: Cta, fecho: Fecho,
};
