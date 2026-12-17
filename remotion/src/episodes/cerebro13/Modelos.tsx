// Ep. 13: folha de quadros de teste dos modelos novos (05-modelos.md). Um quadro por `q`.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { AnelToque, CerebroMapa, ContornoCabeca, MENTA, PONTOS, PontoMarcado, TumorBlocos, usePontoNoGiro } from "./Cerebro";
import { Antena, CabecaCamadas, Estimulador, Tablet, type DesenhoAntena, type EstadoCamadas, type TelaTablet } from "./Aderecos";
import { Mao } from "../cesarea07v2/Maos";
import { Balao, BalaoReticencias, Banana, BandeiraEscudo, CaixaComentario, Contador, Etapa, IconeFuncao, LinhaTempo, MiniCabeca, PopupZecaEspanto, Rotulo, TituloCapa } from "./Hud";
import { T, type Lang } from "./text";
import { Palco, type Cam } from "./Palco";
import { CAST_SCALE } from "../../brand/Cast3D";
import { Apoios, CABECA, NicoDeitado, SalaCenario, Tenda } from "./Sala";

const K = CAST_SCALE;
const sala = (p: [number, number, number]): [number, number, number] => [p[0] * K, p[1] * K, p[2] * K];
const camSala = (position: [number, number, number], target: [number, number, number], fov: number, up?: [number, number, number]): Cam => ({ position: sala(position), target: sala(target), fov, up });

const SalaTeste: React.FC<{ cam: Cam; tenda?: boolean; semLuminarias?: boolean; olhos?: number; manta?: boolean }> = ({ cam, tenda = true, semLuminarias, olhos = 0, manta = true }) => (
  <Palco cam={cam} luzes="sala" fundo="#0b4a50">
    <SalaCenario semLuminarias={semLuminarias} />
    <group scale={K}>
      <Apoios manta={manta} />
      <NicoDeitado morphs={{ smile: 0.3, blink: olhos }} />
      {tenda && <Tenda janela={0.6} />}
    </group>
  </Palco>
);

// Mapa "de cima" no formato vertical (como a câmera zenital sobre o Nico deitado de lado): o nariz aponta para o alto da
// tela (up = +z) e o comprimento do cérebro fica na vertical. Câmera olhando a face lateral ESQUERDA (de +x).
const ZEN: Cam = { position: [4.0, -0.1, 0.06], target: [0, -0.1, 0.06], fov: 30, up: [0, 0, 1] };
// mesmo mapa, perto da borda do tumor (4B) e do ponto do estímulo (5B), com plongée
const BORDA: Cam = { position: [1.6, 0.75, 0.75], target: [0.1, 0.08, 0.12], fov: 30, up: [0, 0, 1] };

const MapaTeste: React.FC<{ modo: "mapa" | "neutro" | "holo"; acesas?: Partial<Record<"fala" | "mover" | "sentir", number>>; tumor?: number; cam?: Cam; mao?: boolean; marca?: boolean; apaga?: number }> = ({ modo, acesas = {}, tumor = 0, cam = ZEN, mao = false, marca = false, apaga = 0 }) => {
  const fala = usePontoNoGiro(PONTOS.fala.giro, PONTOS.fala.u, PONTOS.fala.v);
  const pm = usePontoNoGiro(PONTOS.mao.giro, PONTOS.mao.u, PONTOS.mao.v);
  const tu = usePontoNoGiro(PONTOS.tumor.giro, PONTOS.tumor.u, PONTOS.tumor.v);
  return (
    <Palco cam={cam} fundo={modo === "mapa" ? "#08303a" : "#0b4a50"}>
      <CerebroMapa modo={modo} acesas={acesas} apaga={apaga} />
      <ContornoCabeca x={0.3} />
      {tumor > 0 && <TumorBlocos position={tu.p} normal={tu.n} cresce={tumor} contornoBranco={tumor < 1 ? 0.9 : 0} />}
      {marca && <PontoMarcado position={fala.p} normal={fala.n} />}
      {mao && (
        <>
          <AnelToque position={pm.p} normal={pm.n} t={0.35} />
          {/* estimulador em escala real (1 m da sala = 6,25 unidades do cérebro): ponta no ponto, cabo saindo inclinado para
              fora da superfície; a mão enluvada fica no cabo, quase fora do quadro */}
          <group position={pm.p} quaternion={inclina(pm.n)} scale={6.25}>
            <Estimulador ponta={0.6} />
            <Mao position={[0.0, 0.34, 0.035]} rotation={[Math.PI, 0, 0]} open={0.2} scale={0.8} cor="#8fd3e8" manga="#a8d5cf" sleeve={0.25} />
          </group>
        </>
      )}
    </Palco>
  );
};

const inclina = (n: [number, number, number]) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0] + 0.15, n[1] + 0.55, n[2] + 0.35).normalize());

const AntenasTeste: React.FC = () => (
  <Palco cam={{ position: [0, 1.7, 4.8], target: [0, 0.3, 0], fov: 30 }}>
    <mesh position={[0, -0.02, 0]} receiveShadow><cylinderGeometry args={[1.5, 1.5, 0.04, 48]} /><meshStandardMaterial color="#e7b48f" roughness={0.8} /></mesh>
    {(["pino", "ramo"] as DesenhoAntena[]).map((d, i) => (
      <group key={d} position={[i === 0 ? -0.38 : 0.38, 0, 0]}>
        <Antena desenho={d} position={[-0.12, 0, 0]} scale={0.5} />
        <Antena desenho={d} position={[0.12, 0, 0.25]} scale={0.5} cor={MENTA} deitada={1} />
      </group>
    ))}
  </Palco>
);

const TabletTeste: React.FC<{ palavra: string }> = ({ palavra }) => (
  <Palco cam={{ position: [0, 0, 1.6], target: [0, -0.02, 0], fov: 30 }}>
    {(["numeros", "palavra", "banana"] as TelaTablet[]).map((t, i) => (
      <Tablet key={t} tela={t} palavra={palavra} braco={i === 2} position={[0, 0.3 - i * 0.24, 0]} rotation={[-0.15, 0, 0]} />
    ))}
  </Palco>
);

const CamadasTeste: React.FC<{ cam: Cam; estado: EstadoCamadas }> = ({ cam, estado }) => (
  <Palco cam={cam}><CabecaCamadas {...estado} /></Palco>
);
// "perfil" com plongée leve (~15°): reto demais esconde o cérebro abaixo da borda do corte
const PERFIL_CAM: Cam = { position: [6.0, 2.3, 0.6], target: [0, 0.5, 0], fov: 32 };
const TOPO_CAM: Cam = { position: [0.3, 6.0, 0.3], target: [0, 0.6, 0], fov: 30, up: [0, 0, -1] };

/** Capa (quadro 0): Nico sob o toldo, mapa-holograma flutuando acima do pano, só a pergunta, grande e centralizada.
 * Tudo o que importa entre y 300 e y 1600 (grade 3:4 e safe zone). */
const CapaTeste: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={camSala([CABECA[0] + 0.2, CABECA[1] + 0.62, 2.15], [CABECA[0] + 0.12, CABECA[1] + 0.26, 0.1], 34)} luzes="sala">
        <SalaCenario semLuminarias />
        <group scale={K}>
          <Apoios />
          <NicoDeitado morphs={{ smile: 0.35, open: 0.25, browUp: 0.3 }} />
          <Tenda janela={0.8} />
          {/* holograma diagramático: hemisfério esquerdo de perfil PARA a câmera (frente à esquerda da tela), acima da janela do pano */}
          <CerebroMapa modo="holo" acesas={{ fala: 1, mover: 0.8, sentir: 0.6 }} scale={0.27} position={[CABECA[0] + 0.08, CABECA[1] + 0.47, 0.12]} rotation={[0, -Math.PI / 2, 0]} />
        </group>
      </Palco>
      <TituloCapa texto={tx.gancho} top={330} />
      <BalaoReticencias x={720} y={1240} f={10} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 2, background: "rgba(255,0,0,.5)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1600, height: 2, background: "rgba(255,0,0,.5)" }} />
    </AbsoluteFill>
  );
};

/** Folha com todos os adesivos/HUD num idioma (para conferir tamanhos e o idioma mais longo). */
const HudTeste: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Etapa texto={tx.etapa2} />
      <MiniCabeca />
      <div style={{ position: "absolute", top: 250, left: 60, display: "flex", gap: 40 }}>
        <IconeFuncao tipo="fala" /><IconeFuncao tipo="mao" /><IconeFuncao tipo="sentir" />
      </div>
      <Rotulo texto={tx.falar} x={760} y={300} ax={640} ay={380} />
      <Balao texto={tx.balaoNumeros} x={300} y={560} />
      <Balao texto={tx.balaoNomeia} x={760} y={560} rabo="dir" />
      <Balao texto={tx.balaoTrava} x={300} y={760} travado />
      <div style={{ position: "absolute", top: 640, left: 640 }}><Banana /></div>
      <div style={{ position: "absolute", top: 800, left: 820 }}><BandeiraEscudo /></div>
      <Contador texto={tx.contadorZero} top={860} />
      <div style={{ position: "absolute", top: 980, left: 60 }}><LinhaTempo txt={tx} pontas={0} /></div>
      <div style={{ position: "absolute", top: 1290, left: 230 }}><CaixaComentario texto={tx.comentario} /></div>
      <PopupZecaEspanto esq={60} topo={1450} D={260} />
      <div style={{ position: "absolute", top: 1500, left: 380, right: 40, fontFamily: "Inter", fontWeight: 800, fontSize: 30, color: "#fff" }}>{tx.aviso}<br />{tx.avisoIA}<br />{tx.arroba}</div>
    </AbsoluteFill>
  );
};

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <CapaTeste lang="pt" />,
  "capa-en": () => <CapaTeste lang="en" />,
  "hud-pt": () => <HudTeste lang="pt" />,
  "hud-en": () => <HudTeste lang="en" />,
  "sala-geral": () => <SalaTeste cam={camSala([0.2, 2.6, 5.6], [0.15, 1.0, 0], 30)} />,
  "sala-sem-tenda": () => <SalaTeste tenda={false} manta={false} cam={camSala([0.2, 2.4, 4.2], [0.15, 1.0, 0], 30)} />,
  "sala-capa": () => <SalaTeste cam={camSala([CABECA[0] + 0.25, CABECA[1] + 0.62, 1.75], [CABECA[0] + 0.15, CABECA[1] + 0.12, 0.1], 34)} />,
  "sala-tablet": () => (
    <Palco cam={camSala([CABECA[0] + 0.3, CABECA[1] + 0.1, 0.16], [CABECA[0] + 0.02, CABECA[1] + 0.02, 0.55], 44)} luzes="sala">
      <SalaCenario />
      <group scale={K}>
        <Apoios />
        <NicoDeitado morphs={{ smile: 0.4, open: 0.4 }} />
        <Tenda />
        {/* tablet no braço articulado, na frente do rosto (~45 cm), tela virada para o rosto (-z) e inclinada como o rosto (deitado) */}
        <Tablet tela="banana" position={[CABECA[0] + 0.02, CABECA[1] + 0.02, 0.55]} rotation={[0, Math.PI, Math.PI / 2]} braco={false} />
      </group>
    </Palco>
  ),
  "sala-cima": () => <SalaTeste semLuminarias cam={camSala([CABECA[0] + 0.05, CABECA[1] + 2.4, 0.12], [CABECA[0] + 0.05, CABECA[1], 0.12], 34, [0, 0, 1])} />,
  mapa: () => <MapaTeste modo="mapa" />,
  "mapa-aceso": () => <MapaTeste modo="mapa" acesas={{ fala: 1, mover: 1, sentir: 1 }} tumor={1} />,
  "mapa-fala": () => <MapaTeste modo="mapa" acesas={{ fala: 1 }} />,
  "mapa-borda": () => <MapaTeste modo="mapa" acesas={{ fala: 1, mover: 1, sentir: 1 }} tumor={0.85} cam={BORDA} />,
  "mapa-estimulo": () => <MapaTeste modo="mapa" apaga={0.6} mao cam={BORDA} />,
  "mapa-marca": () => <MapaTeste modo="mapa" acesas={{}} marca apaga={0.3} />,
  neutro: () => <MapaTeste modo="neutro" />,
  holo: () => <MapaTeste modo="holo" acesas={{ fala: 1, mover: 1, sentir: 1 }} />,
  antenas: () => <AntenasTeste />,
  tablet: () => <TabletTeste palavra="CASA" />,
  "camadas-topo": () => <CamadasTeste cam={TOPO_CAM} estado={{ antenasCouro: { cor: "#f4f1ea", aparece: 1 }, pontosLinha: 0.6 }} />,
  "camadas-tampa": () => <CamadasTeste cam={PERFIL_CAM} estado={{ tampa: 1, antenasMembrana: { cor: "#f4f1ea" }, antenasCouro: { cor: MENTA, deitada: 1 } }} />,
  "camadas-aberta": () => <CamadasTeste cam={PERFIL_CAM} estado={{ tampa: 1, membrana: 1, antenasMembrana: { cor: MENTA, deitada: 1 }, antenasCouro: { cor: MENTA, deitada: 1 } }} />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS.mapa;
  return <AbsoluteFill><Q /></AbsoluteFill>;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
