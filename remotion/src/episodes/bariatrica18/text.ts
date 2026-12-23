// Ep. 18 (bariátrica: manga e bypass): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/18-bariatrica/04-decupagem.json (bloco "textos"; mesmas chaves) + extras dos adesivos da modelagem.
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "etapa1": "1/3 · As duas",
    "etapa2": "2/3 · Manga",
    "etapa3": "3/3 · Bypass",
    "rotManga": "MANGA",
    "rotBypass": "BYPASS",
    "plaquinha": "QUARTO DE HÓSPEDES",
    "lista": "MINHAS PERGUNTAS",
    "digitado": "ESTÔMAGO",
    "cartaoPalavra": "BARIÁTRICA",
    "gancho": "JOGAM FORA O ESTÔMAGO?",
    "manga": "MANGA: A MAIOR PARTE SAI",
    "manga-caminho": "CAMINHO DE SEMPRE",
    "bypass": "BYPASS: BOLSINHA NO ALTO",
    "resto": "O RESTO FICA NO CORPO",
    "mas": "ESCOLHA COM A EQUIPE",
    "cta": "COMENTE: ESTÔMAGO",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel",
    "pedido": "PEDIDO DE CIRURGIA"
  },
  "en": {
    "etapa1": "1/3 · Both",
    "etapa2": "2/3 · Sleeve",
    "etapa3": "3/3 · Bypass",
    "rotManga": "SLEEVE",
    "rotBypass": "BYPASS",
    "plaquinha": "GUEST ROOM",
    "lista": "MY QUESTIONS",
    "digitado": "STOMACH",
    "cartaoPalavra": "BARIATRIC",
    "gancho": "IS MY STOMACH THROWN AWAY?",
    "manga": "SLEEVE: MOST OF IT COMES OUT",
    "manga-caminho": "THE USUAL ROUTE",
    "bypass": "BYPASS: SMALL TOP POUCH",
    "resto": "THE REST STAYS INSIDE",
    "mas": "CHOSEN WITH YOUR TEAM",
    "cta": "COMMENT: STOMACH",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels",
    "pedido": "SURGERY REQUEST"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
