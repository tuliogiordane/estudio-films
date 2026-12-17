# Corte 3 · Implementação

O corte usa as sete locuções reais de `public/voice/cesarea/pt-v4/`, com duração de fala mais 0,3 s e uma pausa maior no nascimento. São 1.140 quadros a 30 fps. A composição está em `src/episodes/cesarea07/entry-corte3.tsx`.

As cenas de cuidado usam a Bel inclinada em um encosto simples, coberta à frente por pano azul. As mãos lilás foram construídas em código com palma e dedos arredondados. O plano do acompanhante mantém a Lupa junto à irmã. O bebê tem corpo envolto numa manta, olhos fechados e duas mãos de apoio. A câmera acompanha a subida acima do pano. O único pulso aparece nessa subida.

O relógio acompanha o esquema em camadas do C1, cujas marcas se apagam. O calendário destaca 39 semanas completas. Voz e legenda usam os tempos dos áudios. A propriedade `musica={false}` permite uma trilha única na montagem final.

## Conferência e limites

Foram inspecionados quadros do cuidado, do acompanhante e do nascimento. Na primeira tentativa, equipamentos do cenário antigo escondiam a Bel, por isso a cena final usa um encosto e pano próprios. O recorte da Lupa no plano de acompanhante foi corrigido com posição mais próxima e câmera frontal mais afastada.

Os gestos de explicar e ouvir são simples. A cena de privacidade cobre o corpo com o pano e mostra uma segunda mão, mas não tem biombo animado. O acompanhante está presente ao lado; a pegada detalhada entre as mãos das irmãs não foi simulada. A Bel aparece com o vestido aprovado sob o pano. O recém-nascido é um modelo estilizado feito para este enquadramento. A maquete de perfil é um esquema em SVG que vem do C1.
