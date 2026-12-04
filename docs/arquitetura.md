# Arquitetura e limites

`remotion/` é o motor principal: cena 3D, elenco GLB, expressões, áudio, legendas e composições já existentes são preservados como cópia. A cópia não se atualiza automaticamente com mudanças posteriores em Films. Os arquivos Blender de origem não foram duplicados; continuam no projeto Films e devem ser mantidos intactos.

`motor-utilidades/` preserva o motor alternativo e seu acervo. Seus assets são objetos Three.js e têm potencial para outros nichos, mas não há adaptador comprovado para o Remotion nem compatibilidade garantida com o rig e a estética do elenco Films. Qualquer reutilização requer testes de escala, materiais, desempenho, tempo determinístico por quadro e aprovação visual. O player, os personagens e o formato de storyboard são independentes do Remotion.

Os scripts do motor original foram preservados para referência, não auditados para uso seguro neste projeto. Em particular, suas rotinas de renderização, empacotamento e instalação incluem remoções e/ou sobrescritas; não executá-las sem adaptação e verificação de destino. Não instalar nem apagar automaticamente. Segredos ficam em `.env` privado e nunca devem entrar em cópias ou relatórios.

## Usar o Remotion

No terminal, dentro de `remotion/`, depois de instalar as dependências: `npm run dev`. Para verificar composições: `npx remotion compositions src/index.ts`. Para renderizar, usar `npx remotion render src/index.ts ID CAMINHO-DE-SAIDA` e escolher um destino novo dentro de `projetos/<nome>/render/`. A configuração antiga permite sobrescrita automática: confira o destino antes de executar e nunca use nomes de vídeos aprovados.

Os roteiros de `modelos/` são uma estrutura editorial independente. Não são consumidos automaticamente pelas composições existentes; adaptação de roteiro, integração dos assets e geração de versão por tier ainda precisam ser implementadas e validadas visualmente.

Os cenários de Films e a fala do elenco tiveram ajustes registrados após parte dos documentos anteriores; examinar a versão efetiva antes de afirmar que problemas permanecem ou foram resolvidos.
