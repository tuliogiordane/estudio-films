// Ep. 06 (Apendicite): mecanismo de revelação "BARRIGA DE VIDRO" (plano 04c, seção 2), usado nas cenas 4 e 5 (e depois 15/16).
// Peças reutilizáveis:
//  - <PipoVidro>: o Pipo deitado na maca, vista por cima. Dentro de um QUADRADO (centro + meio-lado, em metros do mundo) o corpo
//    vira vidro menta translúcido e mostra os órgãos; fora do quadrado ele continua opaco. O quadrado cresce do aro da lupa até o
//    corpo todo (corte por planos de recorte verticais: a câmera zenital olha reto para baixo, então o recorte vira um quadrado na tela).
//    Só a cabeça fica opaca (as mãos viram vidro junto com o corpo: opacas, pareciam soltas ao lado do tronco).
//  - <OrgaosApendice>: intestino grosso e apêndice do BodyParts3D (public/modelos/apendicite06/orgaos-apendice.glb, CC BY 4.0,
//    © DBCLS; crédito na descrição), os PROTAGONISTAS, em escala de criança de 6 anos, no espaço do modelo do Pipo.
//  - <OrgaosTronco>: os demais órgãos do tronco (orgaos-abdomen.glb, mesmo sistema), coadjuvantes discretos que enchem o tronco.
//  - <LupaDeitada>: a lupa quadrada da Lupa (malhas mag_* do lupa_v3, aro menta), deitada sobre a barriga, cabo saindo pela direita.
//  - <PontoDor>: ponto menta de brilho FIXO (não pisca) sobre a barriga.
//  - <MiniSilhueta>: Pipo 2D de frente no canto superior direito, com o ponto aceso (D/E para ler o lado do paciente).
//  - camZenital / UMBIGO_MUNDO: medidas para a câmera.
import { useLoader, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CAST_SCALE, Cast3D, type Pose } from "../../brand/Cast3D";
import { encostoPara, NaMaca, naMacaMundo } from "../../brand/CenarioTeste";
import type { Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { dobrarDedos, UMBIGO_PIPO } from "./Cena3";

type V3 = [number, number, number];
export const MENTA = "#5fe3b5";

/** Encosto da maca regulado para o Pipo (igual à cena 3). */
export const ENCOSTO_PIPO = encostoPara("pipo_v3");
/** Umbigo do Pipo no mundo (já com CAST_SCALE). */
export const UMBIGO_MUNDO: V3 = naMacaMundo("pipo_v3", UMBIGO_PIPO, ENCOSTO_PIPO);

/** Liga o recorte local do renderizador (planos por material). Coloque dentro do <ThreeCanvas>. */
export const LigaRecorte: React.FC = () => {
  const gl = useThree((s) => s.gl);
  gl.localClippingEnabled = true;
  return null;
};

/** Planos do quadrado de vidro (prisma vertical). `dentro` = mostra só o que está dentro; senão mostra só o que está fora. */
const planosQuadrado = (cx: number, cz: number, h: number, dentro: boolean) => {
  const s = dentro ? 1 : -1;
  return [
    new THREE.Plane(new THREE.Vector3(s, 0, 0), -s * (cx - h)),
    new THREE.Plane(new THREE.Vector3(-s, 0, 0), s * (cx + h)),
    new THREE.Plane(new THREE.Vector3(0, 0, s), -s * (cz - h)),
    new THREE.Plane(new THREE.Vector3(0, 0, -s), s * (cz + h)),
  ];
};
const aplicaRecorte = (root: THREE.Object3D, planos: THREE.Plane[], dentro: boolean) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[]) {
      if (mat.clippingPlanes !== planos) {
        mat.clippingPlanes = planos;
        mat.clipIntersection = !dentro; // fora: some só o que está dentro dos 4 planos ao mesmo tempo
        mat.clipShadows = true;
        mat.needsUpdate = true;
      }
    }
  });
};

/* ───────────────────────── Órgãos (BodyParts3D) ─────────────────────────
 * Dois GLBs no MESMO sistema (origem no centro do ceco, 1 unidade = 57 mm de adulto):
 *  - orgaos-apendice.glb (scripts/blender/apendice_bp3d.py): cólon e apêndice, os PROTAGONISTAS;
 *  - orgaos-abdomen.glb (scripts/blender/abdomen_bp3d.py): o resto do tronco (delgado, estômago, fígado, vesícula, pâncreas, baço,
 *    rins, bexiga, esôfago, pulmões, coração), mais discretos.
 * Eixos do GLB (medidos): x = esquerda do paciente, y = para trás (posterior), z = para cima (cranial).
 * No modelo do Pipo (x = esquerda, y = cima, z = frente): (x, y, z)_pipo = (s·gx, s·gz, −sProf·gy) + O  → rotação −90° em X.
 * Escala NÃO uniforme, de propósito:
 *  - largura e altura: 0,68 do adulto (s = 0,68 × 0,057 m por unidade). É a proporção de um menino de 6 anos (1,15 m) para o adulto
 *    do BodyParts3D, e é o máximo que cabe: com 0,75 os pulmões e o fígado passavam da lateral do peito (o tronco do Pipo tem só
 *    ~0,085 de meia-largura no peito) e a ponta dos pulmões subia para o pescoço;
 *  - profundidade: 0,46 do adulto. O Pipo é um boneco achatado (tronco com 11 cm de espessura no modelo; um adulto tem ~22): com a
 *    mesma escala da largura, fígado e pulmões furavam a pele da frente e das costas. Pela câmera de cima isso não aparece.
 * Posição: x = linha média do corpo do BodyParts3D (centro da caixa torácica, gx 1,14); o umbigo do adulto fica ~1,1 unidade acima do
 * centro do ceco (entre L3 e L4), então o ceco vai para y = 0,545 − 1,1·s (o umbigo do Pipo, 0,545, não muda).
 * O RETO fica oculto: é pélvico e posterior, passava da pele das costas e não ajuda a história. */
const S_ORG = 0.68 * 0.057;
export const ORGAOS = { s: S_ORG, sProf: 0.46 * 0.057, centroX: 1.14, ceco: 0.545 - 1.1 * S_ORG, profundidade: 0.004 };
const ORGAOS_VISIVEIS = ["Ceco", "Colon_Ascendente", "Colon_Transverso", "Colon_Descendente", "Apendice"];

/** Grupo que leva o espaço do GLB (BodyParts3D) para o espaço do modelo do Pipo. */
const EspacoOrgaos: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { s, sProf, centroX, ceco, profundidade } = ORGAOS;
  return (
    <group position={[-s * centroX, ceco, profundidade]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, sProf, s]}>
      {children}
    </group>
  );
};

export const OrgaosApendice: React.FC<{ planos?: THREE.Plane[]; inflamado?: boolean; brilho?: number; esconde?: string[]; ordem?: number }> = ({ planos, inflamado = false, brilho = 0.45, esconde = [], ordem = 30 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/apendicite06/orgaos-apendice.glb"));
  const cena = useMemo(() => {
    const r = gltf.scene.clone(true);
    const mats = new Map<string, THREE.MeshStandardMaterial>();
    r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const orig = m.material as THREE.MeshStandardMaterial;
      if (!mats.has(orig.uuid)) {
        const c = orig.clone();
        c.emissive.copy(c.color);
        c.emissiveIntensity = brilho;
        c.roughness = 0.5;
        c.transparent = true; // vai para a fila dos transparentes (depois do vidro), mas continua 100% opaco
        c.opacity = 1;
        c.depthWrite = true;
        mats.set(orig.uuid, c);
      }
      m.material = mats.get(orig.uuid)!;
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      // desenhados DEPOIS do vidro do corpo (renderOrder 20, sem escrita de profundidade): o vidro não esbranquiça os órgãos.
      // Continuam com teste de profundidade, então uma parte de órgão atrás de outra segue escondida.
      m.renderOrder = 30;
    });
    return r;
  }, [gltf, brilho]);
  useLayoutEffect(() => {
    cena.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const base = o.name.replace(/_\d+$/, "");
      const quer = inflamado ? base === "Apendice_Inflamado" || (base !== "Apendice" && ORGAOS_VISIVEIS.includes(base)) : ORGAOS_VISIVEIS.includes(base);
      o.visible = quer && !esconde.includes(base);
      // cena 5: enquanto os outros órgãos apagam, o cólon é desenhado ANTES deles (eles se misturam por cima e somem sem estalo)
      o.renderOrder = ordem;
    });
    if (planos) aplicaRecorte(cena, planos, true);
  });
  return (
    <EspacoOrgaos>
      <primitive object={cena} />
    </EspacoOrgaos>
  );
};

/** Aparência dos coadjuvantes: cores de tecido suaves (sem vermelho-sangue), brilho menor que o do cólon.
 * `ordem` = ordem de desenho (de trás para a frente, câmera de cima): fixa e sem empates, para nada piscar. O cólon e o apêndice são desenhados
 * depois (30). `veu` = translúcido SEM escrita de profundidade: não tapa o que vem depois (o cólon aparece através dele). */
type Look = { cor: string; opacidade: number; ordem: number; veu?: boolean; brilho?: number };
export const LOOK_TRONCO: Record<string, Look> = {
  Rim_D: { cor: "#b48468", opacidade: 1, ordem: 21 },
  Rim_E: { cor: "#b48468", opacidade: 1, ordem: 21.1 },
  Baco: { cor: "#a8737f", opacidade: 1, ordem: 21.2 },
  Esofago: { cor: "#e2b4a9", opacidade: 1, ordem: 21.3 },
  Pancreas: { cor: "#e9d2a2", opacidade: 1, ordem: 22 },
  Duodeno: { cor: "#efc6ba", opacidade: 1, ordem: 22.1 },
  Coracao: { cor: "#c98a8a", opacidade: 1, ordem: 23 },
  Figado: { cor: "#b97a80", opacidade: 1, ordem: 24 },
  Estomago: { cor: "#e8aca6", opacidade: 1, ordem: 23.5 },
  Vesicula: { cor: "#a9c79c", opacidade: 1, ordem: 25 },
  Bexiga: { cor: "#f1e5cf", opacidade: 1, ordem: 25.1 },
  Delgado: { cor: "#f0c3b6", opacidade: 1, ordem: 26 },
  // alças do íleo que, vistas de cima, passam na frente do ceco e do apêndice: só um véu claro
  Delgado_SobreCeco: { cor: "#f0c3b6", opacidade: 0.3, ordem: 27, veu: true },
  // pulmões: véu por cima das bordas do coração e do alto do fígado (como na anatomia vista de frente)
  Pulmao_D: { cor: "#f2d3d3", opacidade: 0.55, ordem: 28, veu: true },
  Pulmao_E: { cor: "#f2d3d3", opacidade: 0.55, ordem: 28.1, veu: true },
};

/** Ajustes ao corpo do Pipo, medidos contra a malha da pele (nada sai da pele, nem de frente, nem de lado, nem pelas costas):
 *  - TÓRAX (pulmões, coração, esôfago): o peito do Pipo é mais estreito e mais curto que o do adulto em proporção; o tórax encolhe
 *    para 85% na largura e na altura (a partir da base dos pulmões, gz 3,7) e 80% na profundidade. Sem isso, a ponta dos pulmões
 *    entrava no pescoço e a lateral passava da pele do peito.
 *  - PELVE (delgado e bexiga): abaixo do ceco (gz < 0) a altura vai a 75%, senão a bexiga e as alças mais baixas desciam para
 *    entre as pernas (a virilha do Pipo fica em y 0,44). O ceco, o apêndice e o cólon não mudam. */
const TORAX = { centro: [1.14, 0.45, 3.7], escala: [0.85, 0.8, 0.85], nomes: ["Pulmao_D", "Pulmao_E", "Coracao", "Esofago"] };
const PELVE = { fator: 0.75, nomes: ["Delgado", "Delgado_SobreCeco", "Bexiga"] };
const ajustaAoPipo = (nome: string, g: THREE.BufferGeometry) => {
  if (TORAX.nomes.includes(nome)) {
    const [cx, cy, cz] = TORAX.centro;
    const [ex, ey, ez] = TORAX.escala;
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(cx, cy, cz).multiply(new THREE.Matrix4().makeScale(ex, ey, ez)).multiply(new THREE.Matrix4().makeTranslation(-cx, -cy, -cz)));
  }
  if (PELVE.nomes.includes(nome)) {
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      if (z < 0) p.setZ(i, z * PELVE.fator);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  }
};

/** Os demais órgãos do tronco (BodyParts3D), no mesmo espaço do <OrgaosApendice>. `discreto` (0..1) apaga tudo junto (cena 5: foco no
 * apêndice); `esconde` = nomes que não aparecem. */
export const OrgaosTronco: React.FC<{ planos?: THREE.Plane[]; discreto?: number; esconde?: string[]; brilho?: number }> = ({ planos, discreto = 1, esconde = [], brilho = 0.3 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/apendicite06/orgaos-abdomen.glb"));
  const cena = useMemo(() => {
    const r = gltf.scene.clone(true);
    r.updateMatrixWorld(true);
    const prepasses: THREE.Mesh[] = [];
    r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const nome = m.name.replace(/_\d+$/, "");
      // geometria própria já no espaço do GLB (assa a transformação do nó) e ajustada ao tronco do Pipo
      const g = m.geometry.clone();
      g.applyMatrix4(m.matrixWorld);
      ajustaAoPipo(nome, g);
      m.geometry = g;
      m.position.set(0, 0, 0);
      m.quaternion.identity();
      m.scale.set(1, 1, 1);
      const look = LOOK_TRONCO[nome] ?? { cor: "#e8c4b8", opacidade: 1, ordem: 26 };
      const c = (m.material as THREE.MeshStandardMaterial).clone();
      c.color.set(look.cor);
      c.emissive.set(look.cor);
      c.emissiveIntensity = brilho;
      c.roughness = 0.6;
      c.side = THREE.FrontSide;
      c.transparent = true; // fila dos transparentes (depois do vidro do corpo), na ordem fixa de LOOK_TRONCO
      c.depthWrite = !look.veu;
      // o estômago passa um pouco por dentro do fígado (malhas de adulto achatadas na profundidade): empurra a profundidade dele
      // para trás, senão a linha de encontro com o fígado fica serrilhada
      if (nome === "Estomago") {
        c.polygonOffset = true;
        c.polygonOffsetFactor = 2;
        c.polygonOffsetUnits = 4;
      }
      c.userData.opacidade = look.opacidade;
      m.material = c;
      m.userData.nome = nome;
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      m.renderOrder = look.ordem;
      if (!look.veu) prepasses.push(m);
    });
    // Cena 5 (apagando): passe só de profundidade antes da cor. Assim cada órgão mostra só a superfície da frente enquanto fica
    // translúcido (sem as alças de trás aparecendo em manchas). Só liga com discreto < 1: na cena 4 nada muda.
    // `transparent` para entrar na MESMA fila do cólon e dos órgãos (ordem 20,5: depois do cólon em 20,4, antes dos órgãos).
    for (const m of prepasses) {
      const d = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true }));
      d.userData.prepasse = true;
      d.userData.nome = m.userData.nome;
      d.frustumCulled = false;
      d.renderOrder = 20.5;
      m.parent!.add(d);
      m.userData.depthWriteOriginal = (m.material as THREE.Material).depthWrite;
    }
    return r;
  }, [gltf, brilho]);
  useLayoutEffect(() => {
    const apagando = discreto < 1;
    cena.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const oculto = discreto <= 0.001 || esconde.includes(m.userData.nome);
      if (m.userData.prepasse) {
        m.visible = apagando && !oculto;
        return;
      }
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.opacity = mat.userData.opacidade * discreto;
      if (m.userData.depthWriteOriginal !== undefined) mat.depthWrite = apagando ? false : m.userData.depthWriteOriginal;
      m.visible = !oculto;
    });
    if (planos) aplicaRecorte(cena, planos, true);
  });
  return (
    <EspacoOrgaos>
      <primitive object={cena} />
    </EspacoOrgaos>
  );
};

/* ───────────────────────── Pipo de vidro ───────────────────────── */
/** Braços ao lado do corpo (a mão sobre o umbigo taparia o ponto): pulsos no colchão, cotovelos um pouco dobrados.
 * O esquerdo é o mesmo da cena 3; o direito é o espelho dele. Dedos dobrados numa cópia local da mão (o pipo_v3 não tem dedos que dobram). */
const IK_BRACOS = {
  "hand.L": { target: [0.165, 0.455, -0.04] as V3, pole: [0.4, 0.62, -0.1] as V3 },
  "hand.R": { target: [-0.165, 0.455, -0.04] as V3, pole: [-0.4, 0.62, -0.1] as V3 },
};
const CURL = 55;
/** No vidro a roupa some (uma camada só de vidro, a pele): várias camadas translúcidas empilhadas esbranquiçavam os órgãos. */
const ROUPA = ["shirt", "pants", "ov_", "bib", "manga_barra", "short_barra"];

/** Vidro menta no corpo e na roupa (as peças translúcidas do Cast3D): cor clara, brilho menta leve, só a face da frente. */
const vidroMenta = (root: THREE.Object3D, opacidade: number) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (!mat.transparent) return;
    if (!mat.userData.vidro) {
      mat.map = null;
      mat.emissiveMap = null;
      mat.color.set("#c9f7ea");
      mat.emissive.set(MENTA);
      mat.emissiveIntensity = 0.3;
      mat.roughness = 0.15;
      mat.side = THREE.FrontSide;
      mat.userData.vidro = true;
      mat.needsUpdate = true;
    }
    mat.opacity = opacidade;
  });
};

export const PipoVidro: React.FC<{
  /** Centro do quadrado de vidro (mundo, x e z) e meio-lado (m do mundo). meio = 0: tudo opaco; grande: tudo vidro. */
  centro: [number, number];
  meio: number;
  morphs: Morphs;
  pose?: Pose;
  opacidade?: number;
  inflamado?: boolean;
  /** Demais órgãos do tronco (0 = só cólon e apêndice; 1 = tronco cheio). */
  tronco?: number;
  /** Filhos no espaço do modelo do Pipo (ponto da dor, rastro...), desenhados por cima. */
  children?: React.ReactNode;
}> = ({ centro, meio, morphs, pose, opacidade = 0.24, inflamado, tronco = 1, children }) => {
  const g = ENCOSTO_PIPO;
  const [cx, cz] = centro;
  const h = Math.max(0, meio);
  // os planos são objetos estáveis; só as constantes mudam a cada quadro
  const dentro = useMemo(() => planosQuadrado(0, 0, 0, true), []);
  const fora = useMemo(() => planosQuadrado(0, 0, 0, false), []);
  const novos = [planosQuadrado(cx, cz, h, true), planosQuadrado(cx, cz, h, false)];
  dentro.forEach((p, i) => p.copy(novos[0][i]));
  fora.forEach((p, i) => p.copy(novos[1][i]));

  const poseFinal: Pose = { spine: [g, 0, 0], head: [-g * 0.5 + 18, 0, -4], "hand.L": [0, 70, 0], "hand.R": [0, -70, 0], ...pose };
  const posar = (planos: THREE.Plane[], interno: boolean) => (root: THREE.Object3D) => {
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (o.name === "hand_R") dobrarDedos(mesh, 1, CURL, 13);
      if (o.name === "hand_L") dobrarDedos(mesh, -1, CURL, 13);
    });
    if (interno) vidroMenta(root, opacidade);
    aplicaRecorte(root, planos, interno);
  };
  const posarFora = useMemo(() => posar(fora, false), [fora]); // eslint-disable-line react-hooks/exhaustive-deps
  const posarDentro = useMemo(() => posar(dentro, true), [dentro, opacidade]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <group scale={CAST_SCALE}>
      {/* A: corpo opaco, recortado FORA do quadrado */}
      <NaMaca id="pipo_v3" encostoGraus={g} morphs={morphs} pose={poseFinal} ik={IK_BRACOS} onPosed={posarFora}>
        {children}
      </NaMaca>
      {/* B: corpo de vidro (só a cabeça opaca) + órgãos, recortados DENTRO do quadrado */}
      {h > 0 ? (
        <NaMaca id="pipo_v3" encostoGraus={g} morphs={morphs} pose={poseFinal} ik={IK_BRACOS} onPosed={posarDentro} bodyOpacity={opacidade} hideExtra={ROUPA}>
          <OrgaosTronco planos={dentro} discreto={tronco} />
          <OrgaosApendice planos={dentro} inflamado={inflamado} ordem={tronco < 1 ? 20.4 : 30} />
        </NaMaca>
      ) : null}
    </group>
  );
};

/** Borda do vidro se espalhando: quadrado fino menta na altura da barriga (mundo). */
export const BordaVidro: React.FC<{ centro: [number, number]; meio: number; y: number; opacidade: number }> = ({ centro, meio, y, opacidade }) => {
  if (meio <= 0 || opacidade <= 0.01) return null;
  const e = 0.012;
  const lados: { p: V3; s: V3 }[] = [
    { p: [centro[0], y, centro[1] - meio], s: [2 * meio + e, 0.002, e] },
    { p: [centro[0], y, centro[1] + meio], s: [2 * meio + e, 0.002, e] },
    { p: [centro[0] - meio, y, centro[1]], s: [e, 0.002, 2 * meio + e] },
    { p: [centro[0] + meio, y, centro[1]], s: [e, 0.002, 2 * meio + e] },
  ];
  return (
    <group>
      {lados.map((l, i) => (
        <mesh key={i} position={l.p} scale={l.s} renderOrder={50}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={MENTA} transparent opacity={opacidade} depthTest={false} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ───────────────────────── Lupa deitada ─────────────────────────
 * No repouso do lupa_v3 a lupa já está deitada (vidro na horizontal) com o cabo para trás (−z) do vidro.
 * Centro do vidro no repouso: (−0,187; 0,738; 0,216) m. Girando −90° em Y, o cabo aponta para +x do mundo (direita da tela). */
const VIDRO_REPOUSO = new THREE.Vector3(-0.187, 0.738, 0.216);
/** A Lupa foi ampliada 1,3x no episódio: a lupa dela também. */
export const ESCALA_LUPA = CAST_SCALE * 1.3;
/** Meio-lado do vidro da lupa no mundo. */
export const MEIO_VIDRO_LUPA = (0.166 / 2) * ESCALA_LUPA;

export const LupaDeitada: React.FC<{ centroVidro: V3 }> = ({ centroVidro }) => {
  const off = VIDRO_REPOUSO.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2).multiplyScalar(ESCALA_LUPA);
  const pos: V3 = [centroVidro[0] - off.x, centroVidro[1] - off.y, centroVidro[2] - off.z];
  const semSombraNoVidro = useMemo(
    () => (root: THREE.Object3D) =>
      root.traverse((o) => {
        if (o.name.startsWith("mag_glass") || o.name.startsWith("mag_shine")) o.castShadow = false;
      }),
    [],
  );
  return <Cast3D id="lupa_v3" scale={ESCALA_LUPA} rotY={-Math.PI / 2} position={pos} only={["mag"]} onPosed={semSombraNoVidro} />;
};

/* ───────────────────────── Ponto da dor ───────────────────────── */
/** Ponto menta de brilho FIXO, no espaço do modelo do Pipo, deitado sobre a barriga (olha para +z do modelo = para cima). */
export const PontoDor: React.FC<{ pos: V3; escala: number }> = ({ pos, escala }) => {
  if (escala <= 0.001) return null;
  const camadas: [number, string, number][] = [
    [0.05, MENTA, 0.13],
    [0.032, MENTA, 0.3],
    [0.019, MENTA, 0.85],
    [0.011, "#eafff7", 1],
  ];
  return (
    <group position={pos} scale={escala}>
      {camadas.map(([r, c, o], i) => (
        <mesh key={i} position={[0, 0, 0.001 * i]} renderOrder={60 + i}>
          <circleGeometry args={[r, 40]} />
          <meshBasicMaterial color={c} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ───────────────────────── Câmera zenital ───────────────────────── */
/** Câmera de cima: `up` = −z do mundo (cabeça do Pipo no topo do quadro); a direita da tela é +x (lado ESQUERDO do Pipo). */
export const CamZenital: React.FC<{ position: V3; target: V3; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(0, 0, -1);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

/* ───────────────────────── Mini-silhueta 2D ───────────────────────── */
/** Pipo de frente (2D, simples) com o ponto da dor. `ponto` em coordenadas da silhueta (0..1; umbigo = [0,5; 0,5]).
 * D/E: o lado direito do Pipo fica à esquerda de quem assiste. */
export const MiniSilhueta: React.FC<{ entra: number; ponto?: [number, number]; rastro?: [number, number][] }> = ({ entra, ponto = [0.5, 0.5], rastro }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, (f - entra) / 8));
  if (t <= 0) return null;
  const e = 1 - Math.pow(1 - t, 3);
  const W = 170;
  const H = 300;
  const px = ponto[0] * W;
  const py = 30 + ponto[1] * 240;
  const corpo = "rgba(233,255,251,.92)";
  return (
    <div style={{ position: "absolute", top: 400, right: 34, width: W + 24, height: H + 24, opacity: e, transform: `scale(${0.85 + 0.15 * e})`, transformOrigin: "top right", background: "rgba(4,36,40,.72)", border: `3px solid ${MENTA}`, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="brilhoPonto">
            <stop offset="0%" stopColor={MENTA} stopOpacity={0.9} />
            <stop offset="100%" stopColor={MENTA} stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* cabeça, tronco, braços e pernas */}
        <circle cx={W / 2} cy={44} r={30} fill={corpo} />
        <rect x={W / 2 - 38} y={80} width={76} height={110} rx={28} fill={corpo} />
        <rect x={W / 2 - 60} y={86} width={20} height={92} rx={10} fill={corpo} transform={`rotate(10 ${W / 2 - 50} 90)`} />
        <rect x={W / 2 + 40} y={86} width={20} height={92} rx={10} fill={corpo} transform={`rotate(-10 ${W / 2 + 50} 90)`} />
        <rect x={W / 2 - 34} y={180} width={28} height={92} rx={13} fill={corpo} />
        <rect x={W / 2 + 6} y={180} width={28} height={92} rx={13} fill={corpo} />
        {rastro && rastro.length > 1 ? (
          <polyline points={rastro.map(([x, y]) => `${x * W},${30 + y * 240}`).join(" ")} fill="none" stroke={MENTA} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
        <circle cx={px} cy={py} r={22} fill="url(#brilhoPonto)" />
        <circle cx={px} cy={py} r={8} fill={MENTA} stroke="#eafff7" strokeWidth={2.5} />
        <text x={12} y={H - 6} fontFamily={FONT} fontWeight={900} fontSize={26} fill={MENTA}>D</text>
        <text x={W - 28} y={H - 6} fontFamily={FONT} fontWeight={900} fontSize={26} fill={MENTA}>E</text>
      </svg>
    </div>
  );
};
