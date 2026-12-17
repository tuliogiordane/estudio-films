// Ep. 12 (hérnia inguinal): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/12-hernia-inguinal/04-decupagem.json (bloco "textos").
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "gancho": "CAROÇO NA VIRILHA?",
    "nome": "HÉRNIA INGUINAL",
    "passagem": "UMA PORTINHA QUE FICOU ABERTA",
    "forca-deita": "SAI E VOLTA",
    "nao-fecha": "CRIANÇA: TEM QUE OPERAR",
    "logo": "FECHA LOGO",
    "mesmo-dia": "CASA NO MESMO DIA",
    "urgencia": "SINAIS DE EMERGÊNCIA",
    "cta": "COMENTE: CAROÇO",
    "etapa1": "1/4 · A portinha",
    "etapa2": "2/4 · Sai e volta",
    "etapa3": "3/4 · Fechar",
    "etapa4": "4/4 · Em casa",
    "antesDeNascer": "ANTES DE NASCER",
    "forca": "FORÇA",
    "calmo": "CALMO",
    "duro": "DURO",
    "dor": "DOR",
    "naoVolta": "NÃO VOLTA",
    "vomito": "VÔMITO",
    "digitado": "CAROÇO",
    "cartaoPalavra": "HÉRNIA",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel"
  },
  "en": {
    "gancho": "A LUMP IN THE GROIN?",
    "nome": "INGUINAL HERNIA",
    "passagem": "A TINY DOOR LEFT OPEN",
    "forca-deita": "OUT AND BACK IN",
    "nao-fecha": "KIDS: IT NEEDS SURGERY",
    "logo": "CLOSED SOON",
    "mesmo-dia": "HOME THE SAME DAY",
    "urgencia": "EMERGENCY SIGNS",
    "cta": "COMMENT: LUMP",
    "etapa1": "1/4 · The door",
    "etapa2": "2/4 · Out and back",
    "etapa3": "3/4 · Closing",
    "etapa4": "4/4 · Home",
    "antesDeNascer": "BEFORE BIRTH",
    "forca": "PUSHING",
    "calmo": "CALM",
    "duro": "HARD",
    "dor": "PAIN",
    "naoVolta": "WON'T GO BACK",
    "vomito": "VOMITING",
    "digitado": "LUMP",
    "cartaoPalavra": "HERNIA",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
