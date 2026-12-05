# Equivalência funcional — lote de 104 páginas

O lote cobre 103 módulos e a página Widgets. São 104 referências em 103 rotas locais, pois duas referências compartilham a rota de feedback. O recorte prioriza componentes reutilizáveis e usa as páginas que já tinham critérios mapeados e verificados, sem incluir as seis páginas com pendências do item 1. O denominador permanece em 208 páginas de referência. Os 471 critérios mapeados no lote apontam para suas evidências funcionais anteriores. O inventário mantém o status de equivalência integral por página.

A matriz gerada vincula cada referência à rota local, ao relatório dos critérios, às quatro capturas de referência e à nova verificação no Chromium. Foram executadas 416 combinações de página, tema e tamanho, com checagem de carregamento, título, conteúdo e rolagem horizontal. Nenhuma apresentou rolagem horizontal na página. As verificações da matriz complementam as suítes de interação e têm escopo de renderização. [Matriz de 104 páginas](equivalencia-lote-1.json) · [Critérios por referência](andamento-criterios.json)

## Diferenças corrigidas

O controle de Exibição agora demonstra os casos visível apenas em telas médias e oculto apenas em telas médias, inspirados nas combinações documentadas na referência. O CSS copiável inclui as regras responsivas e de impressão. Os testes conferem 767, 768, 991 e 992 px. A referência também apresenta outras combinações de tela e impressão, que permanecem fora desta correção. [Display](https://prium.github.io/falcon/v3.26.0/modules/utilities/display.html)

Em Alinhamento vertical, acrescentei o alinhamento pelo topo e pela base do texto. As opções demonstram `text-top` e `text-bottom` no conteúdo em linha, com a alternativa correspondente na célula da tabela. Conferi as duas por teclado nos dois temas e tamanhos. [Vertical Align](https://prium.github.io/falcon/v3.26.0/modules/utilities/vertical-align.html)

## Reproduzir

1. Execute `npm run build`.
2. Execute `python scripts/verify-equivalence.py` para atualizar a matriz.
3. Execute `npm test`, `python scripts/verify-catalogs-maps-tables.py`, `python scripts/verify-chart-examples.py` e `python scripts/verify-widgets.py` para repetir as verificações gerais e focadas.
4. Execute `npm run build:andamento` para ver a métrica do lote separada da equivalência integral.

A próxima rodada deve formalizar os critérios ainda ausentes nas páginas do lote e confirmar cada caso antes de promover sua classificação. Ainda faltam auditar as outras 104 páginas nessa mesma matriz.

As verificações focadas de catálogos, mapas, tabelas, gráficos e widgets passaram nas quatro combinações. A suíte de gráficos executou 240 verificações de exemplos em 12 páginas. O painel exibiu separadamente 104/208 auditadas e a contagem de equivalência integral em desktop e celular emulado.
