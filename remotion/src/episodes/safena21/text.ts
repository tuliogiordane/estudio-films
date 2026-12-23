// Ep. 21 (ponte de safena: a Vó Nena): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/21-ponte-de-safena/04-decupagem.json (bloco "textos"; mesmas chaves) + extras dos adesivos da modelagem.
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "etapa1": "1/4 · Problema",
    "etapa2": "2/4 · Desvio",
    "etapa3": "3/4 · A veia",
    "etapa4": "4/4 · Depois",
    "rotArteria": "ARTÉRIA DO CORAÇÃO",
    "rotDentro": "POR DENTRO",
    "rotFora": "POR FORA",
    "rotPeito": "PEITO",
    "rotBraco": "BRAÇO",
    "rotPerna": "PERNA",
    "placaPedagio": "ABRAÇO",
    "digitado": "PONTE",
    "gancho": "VEIA DA PERNA NO CORAÇÃO?",
    "problema": "ARTÉRIA ESTREITA",
    "diferenca": "STENT: POR DENTRO · PONTE: POR FORA",
    "ponte": "PONTE = DESVIO",
    "de-onde": "VEIA SAFENA",
    "reserva": "VEIA DE RESERVA",
    "cta": "COMENTE: PONTE",
    "cartaoPalavra": "PONTE",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel",
    "obra": "OBRA",
    "stent": "STENT",
    "remedio": "REMÉDIO",
    "caminhada": "CAMINHADA"
  },
  "en": {
    "etapa1": "1/4 · Problem",
    "etapa2": "2/4 · Detour",
    "etapa3": "3/4 · The vein",
    "etapa4": "4/4 · After",
    "rotArteria": "HEART ARTERY",
    "rotDentro": "INSIDE",
    "rotFora": "AROUND",
    "rotPeito": "CHEST",
    "rotBraco": "ARM",
    "rotPerna": "LEG",
    "placaPedagio": "HUG",
    "digitado": "BYPASS",
    "gancho": "A LEG VEIN FOR THE HEART?",
    "problema": "NARROWED ARTERY",
    "diferenca": "STENT: INSIDE · BYPASS: AROUND",
    "ponte": "BYPASS = DETOUR",
    "de-onde": "SAPHENOUS VEIN",
    "reserva": "A SPARE VEIN",
    "cta": "COMMENT: BYPASS",
    "cartaoPalavra": "BYPASS",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels",
    "obra": "ROADWORK",
    "stent": "STENT",
    "remedio": "MEDICINE",
    "caminhada": "WALKING"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
