// Ep. 22 (rinoplastia: a Tia Bel): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/22-rinoplastia/04-decupagem.json (bloco "textos"; mesmas chaves) + extras dos adesivos da modelagem.
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "etapa1": "1/4 · Por dentro",
    "etapa2": "2/4 · O problema",
    "etapa3": "3/4 · Cirurgia",
    "etapa4": "4/4 · Depois",
    "maoUnica": "MÃO ÚNICA",
    "maoDupla": "MÃO DUPLA",
    "rotFormato": "FORMATO",
    "rotResp": "RESPIRAÇÃO",
    "regua": "1-2 SEMANAS",
    "reguaAno": "ATÉ 1 ANO",
    "digitado": "NARIZ",
    "gancho": "OPERAR O NARIZ?",
    "septo": "SEPTO",
    "bolada": "SEPTO DESVIADO",
    "nao-so-formato": "TAMBÉM PRA RESPIRAR",
    "por-dentro": "CORTES POR DENTRO",
    "tala": "TALA: 1 A 2 SEMANAS",
    "mas": "RESULTADO FINAL: ATÉ 1 ANO",
    "cta": "COMENTE: NARIZ",
    "cartaoPalavra": "RINOPLASTIA",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel",
    "semana": "SEMANA",
    "mes": "MÊS",
    "ano": "ANO",
    "spray": "SPRAY"
  },
  "en": {
    "etapa1": "1/4 · Inside",
    "etapa2": "2/4 · Problem",
    "etapa3": "3/4 · Surgery",
    "etapa4": "4/4 · After",
    "maoUnica": "ONE WAY",
    "maoDupla": "TWO WAY",
    "rotFormato": "SHAPE",
    "rotResp": "BREATHING",
    "regua": "1-2 WEEKS",
    "reguaAno": "UP TO 1 YEAR",
    "digitado": "NOSE",
    "gancho": "NOSE SURGERY?",
    "septo": "SEPTUM",
    "bolada": "DEVIATED SEPTUM",
    "nao-so-formato": "ALSO FOR BREATHING",
    "por-dentro": "CUTS ON THE INSIDE",
    "tala": "SPLINT: 1-2 WEEKS",
    "mas": "FINAL RESULT: UP TO 1 YEAR",
    "cta": "COMMENT: NOSE",
    "cartaoPalavra": "RHINOPLASTY",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels",
    "semana": "WEEK",
    "mes": "MONTH",
    "ano": "YEAR",
    "spray": "SPRAY"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
