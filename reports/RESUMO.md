# Relatório de validação · transferência inicial da v0.22.0

Para a verificação do estado atual no Business, consulte [Estado atual](../.codex-context/STATUS.md) e o [relatório da retomada](continuity-validation.json).

| Verificação | Resultado |
| --- | --- |
| Build estático | Gerado com `npm run build` |
| Rotas locais | 235 |
| Navegação e fluxos em Chromium | 289/289 verificações passaram |
| Referências a rotas internas no conteúdo inicial | 795 destinos por rota, sem destino desconhecido na suíte |
| Fluxos de autenticação em celular | Sete fluxos em três variantes, incluindo abertura do login por teclado em diálogo |
| Erros nos fluxos testados | 0 exceções JavaScript e 0 respostas HTTP com erro registradas |
| Semelhança da primeira dobra com o protótipo original | 97.69% a 99.96% em 10 comparações |
| Acessibilidade automatizada | 104 combinações de rota e tema. 0 violações detectadas na amostra |
| Acessibilidade automatizada de todas as rotas | 470 combinações de rota e tema. 0 violações detectadas |
| Referência externa | 208 páginas HTML analisadas, 208 com correspondência parcial e 0 com equivalência verificada |
| Capturas da referência | 2080 capturas em 208 páginas |
| Páginas de referência com capturas pareadas | 208 de 208 em desktop e celular |
| Revisão estrutural em desktop | 208 pares avaliados em `reports/structural-review.md` |
| Diálogos em celular | 12 combinações de rota e tema com teclado. 0 violações detectadas pelo axe-core |
| Revisão estrutural em celular | 208 de 208 pares avaliados em `reports/mobile-review.md` |

O score visual é a proporção de pixels RGB idênticos no viewport. A avaliação funcional abrange as rotas e interações registradas na suíte. A amostra de acessibilidade usa regras WCAG 2 e 2.1 de nível A e AA do axe-core. Os arquivos JSON deste diretório incluem detalhes por rota e tema e medições de performance em localhost.
