# Tabelas e Gráficos no Modelo UI

As 15 rotas canônicas do menu Módulos foram adaptadas da referência autorizada Falcon 3.26.0. Os exemplos mantêm a sequência dos cards, as abas de prévia e código e a estrutura dos controles. A comparação estrutural confirmou 77 pares de prévia e código nas 15 páginas. Os documentos incorporados usam a paleta, a tipografia, o tema escuro e a navegação do Modelo UI.

| Menu | Páginas |
| --- | --- |
| Tabelas | Grade de dados, Tabela avançada, Seleção em lote |
| Gráficos | Chart.js, D3.js, linhas, barras, velas, mapa coroplético, dispersão, rosca, medidor de desempenho, radar, mapa de calor e guia Apache ECharts |

A tabela avançada usa List.js para pesquisa, filtros, ordenação e paginação. O exemplo final simula a consulta de pedidos com dados fictícios. A seleção em lote mantém o seletor principal, a consulta das linhas marcadas e a confirmação demonstrativa da ação selecionada.

As demonstrações usam os pacotes locais de Chart.js, D3.js e ECharts, com geometrias de mapa locais. Os laboratórios anteriores seguem nas rotas `#/local-…`, inclusive para edição, exportação e consulta tabular quando disponíveis.

## Verificação

A suíte `scripts/tables_charts_reference_checks.py` abre as 15 páginas em 1440 × 900 e 390 × 844, nos temas claro e escuro. Ela verifica as abas de código, a busca sem resultados e sua limpeza, o filtro de país, a ordenação com Enter e Espaço, as duas paginações exercitadas, a seleção em lote por teclado e a leitura das linhas selecionadas. Também confere as nove instâncias Chart.js, o conjunto de bolhas D3.js e 51 gráficos ou mapas ECharts, incluindo a abertura da aba de linhas do guia.

A inspeção visual incluiu a grade e a tabela avançada em desktop, além de linhas e rosca em celular, nos temas claro e escuro.

A classificação anterior do inventário continua vinculada aos critérios e às evidências históricas. A auditoria integral das novas páginas ainda inclui os estados de interação que ficaram fora da amostra, outros navegadores, leitores de tela e dispositivos físicos.
