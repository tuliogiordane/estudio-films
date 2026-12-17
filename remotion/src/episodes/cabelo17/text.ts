// Ep. 17 (transplante de cabelo): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/17-transplante-cabelo/04-decupagem.json (bloco "textos").
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "gancho": "A CALVÍCIE LEVA DE NOVO?",
    "nome": "TRANSPLANTE DE CABELO",
    "dht": "DHT: HORMÔNIO QUE ENCOLHE",
    "resiste": "RESISTENTES AO DHT",
    "planta": "DE TRÁS PARA A FRENTE",
    "leva": "O FIO LEVA A RESISTÊNCIA",
    "queda": "QUEDA NAS PRIMEIRAS SEMANAS",
    "volta": "VOLTAM A CRESCER",
    "final": "UM ANO OU MAIS",
    "cta": "COMENTE: RAIZ",
    "etapa1": "1/4 · De onde vem",
    "etapa2": "2/4 · O hormônio",
    "etapa3": "3/4 · A mudança",
    "etapa4": "4/4 · Crescer",
    "rotTras": "PARTE DE TRÁS",
    "rotFrente": "FRENTE",
    "cartinha": "TCHAU!",
    "digitado": "RAIZ",
    "cartaoPalavra": "CABELO",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel"
  },
  "en": {
    "gancho": "WON'T BALDNESS TAKE IT TOO?",
    "nome": "HAIR TRANSPLANT",
    "dht": "DHT: THE SHRINKING HORMONE",
    "resiste": "DHT-RESISTANT",
    "planta": "FROM BACK TO FRONT",
    "leva": "THE HAIR KEEPS ITS SHIELD",
    "queda": "SHEDDING IN THE FIRST WEEKS",
    "volta": "THEY GROW BACK",
    "final": "A YEAR OR MORE",
    "cta": "COMMENT: ROOTS",
    "etapa1": "1/4 · Where from",
    "etapa2": "2/4 · The hormone",
    "etapa3": "3/4 · The move",
    "etapa4": "4/4 · Regrowth",
    "rotTras": "BACK OF THE HEAD",
    "rotFrente": "FRONT",
    "cartinha": "BYE!",
    "digitado": "ROOTS",
    "cartaoPalavra": "HAIR",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
