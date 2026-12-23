// Ep. 22: o nariz por dentro, no visor da câmera da Bel (BodyParts3D, CC BY 4.0, © DBCLS; crédito na descrição).
// Modelo: public/modelos/rinoplastia22/nariz.glb + nariz.json (scripts/blender/lote_20_21_22_bp3d.py, modo nariz22).
// Diorama: 1 unidade = 100 mm; x = esquerda do paciente, y = cima, z = frente. O septo é a parede do meio (cartilagem + vômer +
// lâmina do etmoide); "SeptoTorto" é o mesmo septo entortado por nós para a esquerda do paciente (+x), sem encostar no corneto.
// Leitura: CORTE DE FRENTE (plano coronal): um plano de recorte em z tira a frente (cartilagens e ponta), e se veem os dois corredores,
// os cornetos e a parede. Mucosa rosada lisa, sem sangue. O ar são bolinhas menta que andam pelos corredores.
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import dados from "../../../public/modelos/rinoplastia22/nariz.json";
import { Luva } from "../rim14/Instrumentos";
import { clamp01, MENTA, mix, type V3 } from "../rim14/comum";
import { tecido } from "../rim14/tecido";

export const N22 = dados as unknown as {
  centro: V3; narinaE: V3; narinaD: V3;
  corredorE: V3[]; corredorD: V3[]; corredorEtorto: V3[]; corredorDtorto: V3[];
};

export const COR22 = { mucosa: "#e9a0a0", osso: "#efe6d4", cartilagem: "#dfe8ea", corneto: "#e39494", maxila: "#e6dccb" };

const usePecas = () => {
  const gltf = useLoader(GLTFLoader, staticFile("modelos/rinoplastia22/nariz.glb"));
  return useMemo(() => {
    const m: Record<string, THREE.Mesh> = {};
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) m[o.name] = o as THREE.Mesh; });
    return m;
  }, [gltf]);
};

export type EstadoNariz = {
  /** 0 = septo reto · 1 = septo torto (troca suave das duas peças) */
  torto?: number;
  /** destaque menta do septo (0..1) */
  destaque?: number;
  /** recorte coronal: tudo à frente deste z some (null = sem recorte, nariz inteiro) */
  recorte?: number | null;
  /** fase das bolinhas de ar (0..1 por volta) e se há ar */
  ar?: number;
  fase?: number;
  /** pulso de luz único (0..1) */
  pulso?: number;
  /** marcas menta dentro de cada narina (cortes por dentro), 0..1 */
  marcas?: number;
  /** luvas chegando pela narina esquerda (0 = fora do quadro, 1 = na entrada da narina, sem entrar) */
  luvas?: number;
  /** opacidade das cartilagens da frente (quando não há recorte) */
  frente?: number;
};

const curva = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));

export const NarizDiorama: React.FC<EstadoNariz> = ({ torto = 0, destaque = 0, recorte = 0.12, ar = 0, fase = 0, pulso = 0, marcas = 0, luvas = 0, frente = 1 }) => {
  const m = usePecas();
  const plano = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), []);
  plano.constant = recorte ?? 99;
  const cortes = useMemo(() => (recorte === null ? [] : [plano]), [recorte, plano]);
  const mats = useMemo(() => {
    const mk = (c: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, side: THREE.DoubleSide, ...extra });
    return {
      septo: Object.assign(tecido({ cor: COR22.mucosa, umido: 0.3, lado: THREE.DoubleSide }), { emissive: new THREE.Color(MENTA), emissiveIntensity: 0 }),
      torto: Object.assign(tecido({ cor: COR22.mucosa, umido: 0.3, lado: THREE.DoubleSide }), { emissive: new THREE.Color(MENTA), emissiveIntensity: 0, transparent: true }),
      osso: mk(COR22.osso),
      cart: mk(COR22.cartilagem, { transparent: true }),
      corneto: tecido({ cor: COR22.corneto, umido: 0.3, lado: THREE.DoubleSide }),
      maxila: mk(COR22.maxila),
    };
  }, []);
  // estado do septo e do recorte
  const k = clamp01(torto);
  mats.septo.emissiveIntensity = 0.55 * destaque + 0.6 * pulso;
  mats.torto.emissiveIntensity = 0.55 * destaque + 0.6 * pulso;
  mats.septo.transparent = k > 0.001 && k < 0.999;
  mats.septo.opacity = 1 - k; mats.septo.depthWrite = k < 0.5;
  mats.torto.opacity = k; mats.torto.depthWrite = k >= 0.5;
  mats.cart.opacity = frente; mats.cart.depthWrite = frente > 0.95;
  for (const mt of Object.values(mats)) { mt.clippingPlanes = cortes; mt.clipShadows = true; mt.needsUpdate = true; }
  const peca = (nome: string, mat: THREE.Material, vis = true) => (m[nome] && vis ? <mesh geometry={m[nome].geometry} material={mat} castShadow receiveShadow /> : null);

  // ar: bolinhas nos dois corredores; com o septo torto, o lado esquerdo trava no aperto (só passa pelo direito)
  const cE = useMemo(() => curva(N22.corredorE), []);
  const cD = useMemo(() => curva(N22.corredorD), []);
  const cEt = useMemo(() => curva(N22.corredorEtorto), []);
  const bolas: React.ReactNode[] = [];
  if (ar > 0) {
    for (let i = 0; i < 6; i++) {
      const u = (fase + i / 6) % 1;
      const pD = cD.getPointAt(u);
      const corte = recorte ?? 99;
      if (pD.z < corte) bolas.push(<mesh key={`d${i}`} position={pD}><sphereGeometry args={[0.015, 16, 12]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.6} transparent opacity={ar} toneMapped={false} /></mesh>);
      // esquerdo: com torto=1, as bolinhas param antes do aperto (u ≈ 0,3) e se acumulam
      const uE = mix(u, Math.min(u, 0.18 + 0.025 * i), k);
      const pE = cE.getPointAt(uE).lerp(cEt.getPointAt(uE), k);
      if (pE.z < corte) bolas.push(<mesh key={`e${i}`} position={pE}><sphereGeometry args={[0.015, 16, 12]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.6} transparent opacity={ar * (1 - 0.35 * k)} toneMapped={false} /></mesh>);
    }
  }
  return (
    <group>
      {peca("Septo", mats.septo, k < 0.999)}
      {peca("SeptoTorto", mats.torto, k > 0.001)}
      {peca("Corneto_E", mats.corneto)}
      {peca("Corneto_D", mats.corneto)}
      {peca("Maxilas", mats.maxila)}
      {peca("OssosNasais", mats.osso, recorte === null || recorte > 0.25)}
      {peca("CartLaterais", mats.cart, recorte === null && frente > 0.01)}
      {peca("CartAlares", mats.cart, recorte === null && frente > 0.01)}
      {bolas}
      {marcas > 0 && [N22.narinaE, N22.narinaD].map((p, i) => (
        // tracinho menta DENTRO de cada narina (no lado de dentro da asa, perto do septo): onde costumam ficar os cortes
        <mesh key={i} position={[p[0] * 0.55, p[1] + 0.012, p[2] - 0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, marcas, 1]}>
          <capsuleGeometry args={[0.008, 0.07, 4, 10]} />
          <meshBasicMaterial color={MENTA} toneMapped={false} />
        </mesh>
      ))}
      {luvas > 0 && (
        // pontas da mão de luva chegando POR BAIXO, pela entrada da narina (fora da mucosa, sem lâmina); no corte de frente, só aparecem
        // as pontas dos dedos no pé do septo
        <group position={[0.03, -0.5 + 0.25 * luvas, 0.1]}>
          <Luva position={[0, 0, 0]} rotation={[0, 0, 0]} open={0.1} escala={0.32} />
        </group>
      )}
    </group>
  );
};

/** Placa de trânsito MÃO ÚNICA / MÃO DUPLA (2D), pendurada na borda do visor. `dupla` 0..1 vira a placa. */
export const PlacaMao: React.FC<{ x: number; y: number; dupla?: number; textoUnica: string; textoDupla: string; o?: number }> = ({ x, y, dupla = 0, textoUnica, textoDupla, o = 1 }) => {
  const vira = Math.cos(Math.PI * clamp01(dupla));
  const lado = dupla < 0.5;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 110, opacity: o, transform: `scaleX(${Math.abs(vira)})` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 16, background: lado ? "#f4f7f8" : MENTA, border: "6px solid #0d2e33", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 34, color: "#0d2e33", boxShadow: "0 8px 20px rgba(0,0,0,.35)" }}>
        <svg width={60} height={40} viewBox="0 0 60 40">
          {lado ? <path d="M4 20 H46 M34 8 L50 20 L34 32" stroke="#0d2e33" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            : <><path d="M4 12 H44 M34 3 L48 12 L34 21" stroke="#0d2e33" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M56 30 H16 M26 21 L12 30 L26 39" stroke="#0d2e33" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
        </svg>
        {lado ? textoUnica : textoDupla}
      </div>
    </div>
  );
};
