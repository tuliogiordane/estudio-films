// Material de tecido natural para a anatomia do BodyParts3D (Eps. 14 e 15).
// Física leve: cor de tecido, brilho úmido discreto (clearcoat), veludo na borda (sheen) e um pouco de emissão para não "afundar"
// no fundo petróleo. Sem vermelho-sangue: tons de atlas.
import * as THREE from "three";

export const MENTA = "#5fe3b5";

/** Paleta de tecidos (atlas). Artéria e veia em vermelho e azul suaves, como no atlas; nada de sangue. */
export const COR_TECIDO: Record<string, string> = {
  rim: "#a65b4d",
  rimApagado: "#8d817c",
  ureter: "#e2c4a6",
  bexiga: "#e3b9a2",
  arteria: "#c25a52",
  veia: "#5d70a6",
  osso: "#ece1c8",
  figado: "#9a4a41",
  vesicula: "#6f8d48",
  bile: "#9fcf6a",
  ducto: "#a7c27a",
  estomago: "#d99c8c",
  duodeno: "#dea08f",
  delgado: "#e4ab9b",
  colon: "#d6a083",
  pancreas: "#e3c48c",
  baco: "#8b4a5a",
};

export type OpTecido = { cor: string; opacidade?: number; brilho?: number; umido?: number; veu?: boolean; lado?: THREE.Side };

/** Cria o material de tecido. `veu` = translúcido sem escrever profundidade (não tapa o que vem depois). */
export const tecido = ({ cor, opacidade = 1, brilho = 0.16, umido = 0.35, veu = false, lado = THREE.FrontSide }: OpTecido) => {
  const m = new THREE.MeshPhysicalMaterial({
    color: cor,
    roughness: 0.48,
    metalness: 0,
    clearcoat: umido,
    clearcoatRoughness: 0.45,
    sheen: 0.5,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(cor).lerp(new THREE.Color("#ffffff"), 0.55),
    emissive: new THREE.Color(cor),
    emissiveIntensity: brilho,
    side: lado,
  });
  m.transparent = true; // fila dos transparentes: desenhado depois do vidro do corpo (renderOrder), continua opaco com opacidade 1
  m.opacity = opacidade;
  m.depthWrite = !veu && opacidade > 0.6;
  return m;
};

/** Contorno (casca invertida um pouco maior, só as costas). `tracejado` = faixas que somem em volta do órgão. */
export const contorno = (cor: string, tracejado = false) => {
  if (!tracejado) {
    const m = new THREE.MeshBasicMaterial({ color: cor, side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false });
    return m;
  }
  return new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(cor) }, opacidade: { value: 1 }, n: { value: 22 } },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 cor; uniform float opacidade; uniform float n; varying vec3 vP;
      void main(){ float a = atan(vP.y, vP.x + vP.z); if (fract(a / 6.28318 * n) > 0.55) discard; gl_FragColor = vec4(cor, opacidade); }`,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });
};

/** Casca de contorno: copia a geometria e empurra pelas normais (em metros). */
export const geometriaCasca = (g: THREE.BufferGeometry, espessura: number) => {
  const c = g.clone();
  if (!c.attributes.normal) c.computeVertexNormals();
  const p = c.attributes.position as THREE.BufferAttribute;
  const n = c.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * espessura, p.getY(i) + n.getY(i) * espessura, p.getZ(i) + n.getZ(i) * espessura);
  p.needsUpdate = true;
  return c;
};
