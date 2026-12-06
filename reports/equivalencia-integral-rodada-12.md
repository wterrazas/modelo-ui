# Décima segunda rodada de equivalência integral

O inventário passou de 164 para 183 páginas confirmadas de 208 (87,98%). Permanecem 25 referências com equivalência parcial.

| Páginas | Comportamentos verificados |
| --- | --- |
| Catálogo de cursos em cards e em lista | Pesquisa, filtros por categoria e preço, estado vazio, alternância de visualização e abertura do curso. |
| Criação e detalhe do curso, painel do aluno e perfil do instrutor | Validação do formulário, publicação no catálogo, preço fictício, requisitos, prévia, inscrição, conclusão de aula persistida e navegação entre painel, curso e instrutor. |
| Tabela, cards e detalhe de chamados | Paginação e pesquisa na tabela, filtros combinados nos cards, atualização de situação, prioridade e equipe, histórico, notas internas e respostas simuladas persistidas. |
| Contatos de suporte, perfil de contato, atalhos e relatórios | Pesquisa e filtro de equipes, chamados atribuídos, retorno de foco, navegação pelo atalho e exportação CSV de contagens por área e prioridade. |
| Mural, atividade, seguidores e notificações | Publicações, reações e comentários persistidos, busca no histórico, retorno à publicação com foco, acompanhamento de equipe e controle de leitura de avisos. |
| Chat | Pesquisa de conversas, rascunhos por equipe, emoji, identificação de anexo e leitura simulada persistida. |
| Kanban | Criação, edição, filtros, movimentação entre colunas, checklist e comentários persistidos. |

Os fluxos usam dados fictícios e armazenamento no navegador. A prévia do curso apresenta o título da primeira aula. As respostas de suporte e as mensagens do chat são demonstrações locais. O chat registra o nome do anexo.

A [matriz da rodada](equivalencia-integral-rodada12.json) associa as 19 referências Falcon 3.26.0 às rotas e registra 76 cenários em Chromium. Os cenários abrangem 390 × 844 e 1440 × 900, nos temas claro e escuro, e verificam erros de JavaScript, transbordamento horizontal e acessibilidade automatizada com axe-core.

Para reproduzir, execute `npm run build`, `python scripts/verify-integral-round12.py`, `npm test`, `npm run report:coverage`, `python scripts/verify-equivalence.py --batch 2` e `npm run build:andamento`.
