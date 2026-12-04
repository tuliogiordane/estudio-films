// All on-screen text for the cataract episode. Never hard-code text in scenes.
// Rule: max 8 words per caption, in each language. Timing lives in timeline.ts.

export type Lang = "en" | "pt";

export const CAPTIONS = {
  world: { pt: "Para quem tem catarata, o mundo é assim", en: "With cataracts, the world can look like this" },
  frosted: { pt: "Tudo parece embaçado, como um vidro fosco", en: "Everything looks blurry, like frosted glass" },
  cause: { pt: "A causa está dentro do olho", en: "The cause is inside the eye" },
  lensTurned: { pt: "Uma lente natural, o cristalino, ficou turva", en: "A natural lens inside it turned cloudy" },
  milky: { pt: "Repare: a pupila parece leitosa", en: "Notice: the pupil looks milky" },
  slice: { pt: "Vamos abrir o olho em corte", en: "Let's slice the eye open to look" },
  cornea: { pt: "A córnea é a janela da frente", en: "The cornea is the front window" },
  iris: { pt: "A íris é a parte colorida", en: "The iris is the coloured part" },
  lens: { pt: "Atrás dela, o cristalino: uma lente", en: "Behind it sits the lens" },
  retina: { pt: "Ele foca a luz na retina, no fundo", en: "It focuses light onto the retina" },
  scatter: { pt: "Turvo, ele espalha a luz", en: "When cloudy, it scatters the light" },
  blurry: { pt: "Por isso a visão fica borrada", en: "That is why vision gets blurry" },
  surgeryDay: { pt: "Agora, o dia da cirurgia", en: "Now, the day of surgery" },
  awake: { pt: "O paciente fica deitado e acordado", en: "The patient lies down, fully awake" },
  drops: { pt: "Gotas de colírio anestesiam o olho", en: "Numbing drops are put in the eye" },
  noPain: { pt: "Ele não sente dor durante a cirurgia", en: "He feels no pain during surgery" },
  inside: { pt: "Agora, vamos acompanhar por dentro do olho", en: "Now let's follow it inside the eye" },
  tinyCut: { pt: "Um corte minúsculo, de 2 a 3 milímetros", en: "A tiny cut, just 2 to 3 millimetres" },
  edge: { pt: "Ele fica na borda da córnea", en: "It sits at the edge of the cornea" },
  gel: { pt: "Um gel enche a frente do olho", en: "A gel fills the front of the eye" },
  gelProtects: { pt: "Ele mantém o espaço e protege a córnea", en: "It keeps the space and protects the cornea" },
  capsule: { pt: "O cristalino fica dentro de uma cápsula", en: "The lens sits inside a thin capsule" },
  window: { pt: "Abre-se uma janela redonda na frente", en: "A round window is opened at the front" },
  windowWhy: { pt: "Por ela sai o cristalino velho", en: "The old lens comes out through it" },
  fluid: { pt: "Um jato de líquido solta o cristalino", en: "A gentle stream of fluid frees the lens" },
  probe: { pt: "Uma ponteira vibra com ultrassom", en: "A probe vibrates with ultrasound" },
  breaks: { pt: "A vibração quebra o cristalino em pedaços", en: "The vibration breaks the lens into pieces" },
  suction: { pt: "Os pedaços são aspirados pela ponteira", en: "The pieces are sucked out through the tip" },
  sameCut: { pt: "Tudo sai pelo mesmo corte pequeno", en: "Everything leaves through the same small cut" },
  emptyCapsule: { pt: "A cápsula fica vazia, mas inteira", en: "The capsule stays empty, but intact" },
  madeToMeasure: { pt: "A lente nova é feita sob medida", en: "The new lens is made to measure" },
  folded: { pt: "Ela entra dobrada, pelo mesmo corte", en: "It goes in folded, through the same cut" },
  unfolds: { pt: "Dentro da cápsula, ela se abre", en: "Inside the capsule, it unfolds" },
  arms: { pt: "Dois braços finos a seguram no lugar", en: "Two thin arms hold it in place" },
  gelOut: { pt: "O gel é retirado e o corte fecha", en: "The gel is removed; the cut seals" },
  noStitches: { pt: "Sozinho, sem precisar de pontos", en: "On its own, with no stitches" },
  lightPasses: { pt: "Agora a luz passa sem obstáculos", en: "Now light passes through freely" },
  focus: { pt: "E volta a focar na retina", en: "And focuses on the retina again" },
  answer: { pt: "Resposta: o cristalino é trocado", en: "Answer: the natural lens is replaced" },
  after: { pt: "E depois da cirurgia?", en: "And after surgery?" },
  home: { pt: "Ele volta para casa no mesmo dia", en: "He goes home the same day" },
  dropsShield: { pt: "Usa colírios e um protetor no olho", en: "He uses eye drops and an eye shield" },
  days: { pt: "Em poucos dias, a visão costuma clarear", en: "Within days, vision usually clears up" },
  sharp: { pt: "O mesmo mundo, agora nítido", en: "The same world, now sharp" },
} as const;

export type CaptionId = keyof typeof CAPTIONS;

export const LABELS = {
  cornea: { pt: "Córnea", en: "Cornea" },
  iris: { pt: "Íris", en: "Iris" },
  lens: { pt: "Cristalino", en: "Natural lens" },
  retina: { pt: "Retina", en: "Retina" },
  incision: { pt: "Corte", en: "Incision" },
  gel: { pt: "Gel protetor", en: "Protective gel" },
  capsule: { pt: "Cápsula", en: "Capsule" },
  iol: { pt: "Lente intraocular", en: "Artificial lens" },
} as const;

export type LabelKey = keyof typeof LABELS;

export const UI = {
  question: { pt: "Qual parte do olho é trocada?", en: "Which part of the eye is replaced?" },
  frontView: { pt: "Vista de frente", en: "Front view" },
  stages: {
    problem: { pt: "1/5 · O problema", en: "1/5 · The problem" },
    prep: { pt: "2/5 · Preparo", en: "2/5 · Preparation" },
    access: { pt: "3/5 · Acesso", en: "3/5 · Access" },
    removal: { pt: "4/5 · Remoção", en: "4/5 · Removal" },
    newLens: { pt: "5/5 · Lente nova", en: "5/5 · New lens" },
  },
  title: { pt: "CATARATA", en: "CATARACT" },
} as const;
