# Terceira rodada de equivalência integral

O inventário passou de 13 para 33 páginas confirmadas de um total de 208. A rodada comparou os exemplos do Falcon 3.26.0 com os comportamentos das rotas locais e repetiu os testes em Chromium a 390 × 844 e 1440 × 900, nos temas claro e escuro. O projeto usa dados fictícios e a linguagem visual do protótipo Banpará.

| Página | Comportamentos verificados |
| --- | --- |
| [Âncoras](https://prium.github.io/falcon/v3.26.0/modules/components/anchor.html) | Destino por fragmento, retorno de foco à seção, indicação da seção ativa e reabertura direta por URL. |
| [Fundos](https://prium.github.io/falcon/v3.26.0/modules/components/background.html) | Imagem de fundo, reprodução automática do fundo em vídeo, repetição, pausa e troca de modo. |
| [Recolhimento](https://prium.github.io/falcon/v3.26.0/modules/components/collapse.html) | Link e botão para o mesmo painel, estado expandido sincronizado, alvos individuais e comando conjunto. |
| [Contador](https://prium.github.io/falcon/v3.26.0/modules/components/countup.html) | Formatos inteiro, decimal, moeda, sufixo e separadores alternativos, duração de dez segundos e movimento reduzido. |
| [Abas](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/tabs.html) | Abas básicas e cápsulas, troca de painel e foco por teclado. |
| [Figuras](https://prium.github.io/falcon/v3.26.0/modules/components/pictures/figures.html) | Imagem com texto alternativo e alinhamento da legenda no início, centro e fim. |
| [Galeria](https://prium.github.io/falcon/v3.26.0/modules/components/pictures/lightbox.html) | Galeria navegável, imagem individual, fechamento e retorno do foco. |
| [Lista ordenável](https://prium.github.io/falcon/v3.26.0/modules/components/sortable.html) | Ordenação dentro da lista e transferência entre duas listas por teclado, arraste e toque emulado. |
| [Avaliação](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/rating.html) | Dez valores de meia a cinco estrelas, prévia por ponteiro, escolha por teclado e confirmação de nota fracionária. |
| [Seleção](https://prium.github.io/falcon/v3.26.0/modules/forms/basic/select.html) | Seleção nativa e os três tamanhos computados, preservando a opção durante a troca. |

| Página de gráficos | Exemplos conferidos | Comportamentos e propriedades incluídos |
| --- | ---: | --- |
| [Chart.js](https://prium.github.io/falcon/v3.26.0/modules/charts/chartjs.html) | 9 | Tipos individuais, combinação de linha e barras e alternância pela legenda. |
| [D3](https://prium.github.io/falcon/v3.26.0/modules/charts/d3js.html) | 1 | Bolhas empacotadas, valores, rótulos e dados tabulares. |
| [Barras](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/bar-charts.html) | 12 | Direções, séries, negativos, pilhas, gradiente com zoom, combinação com linha, etapas e cascata. |
| [Velas](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/candlestick-charts.html) | 2 | Abertura, fechamento, mínima e máxima, zoom, média móvel, volume e eixos vinculados. |
| [Medidores](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/gauge-charts.html) | 6 | Progresso, anéis, múltiplos valores, títulos e faixas. |
| [Mapas de calor](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/heatmap-charts.html) | 2 | Uma ou várias séries, escala de cor e valores com rótulos corretos na tabela. |
| [Linhas](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/line-charts.html) | 11 | Áreas, pilhas, marcadores, trechos, etapas, gradiente, escala logarítmica e dados compartilhados. |
| [Pizzas e roscas](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/pie-charts.html) | 7 | Raios, arredondamento, múltiplas séries, alinhamento dos rótulos, aninhamento e legendas. |
| [Radar](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/radar-charts.html) | 3 | Grades, símbolos, painéis múltiplos e seleção por legenda. |
| [Dispersão](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/scatter-charts.html) | 4 | Dispersão, dimensões de bolha, quadrantes e um eixo. |

Os dez gráficos confirmados reúnem 57 exemplos. A suíte percorre também as três variantes do mapa geográfico e do guia de ECharts. Essas duas páginas continuam parciais. As matrizes registram os cenários de [componentes](equivalencia-integral-componentes.json) e [gráficos](chart-examples.json).

Para reproduzir, execute `npm run build`, `python scripts/verify-integral-components.py`, `python scripts/verify-chart-examples.py`, `npm run report:coverage` e `npm run build:andamento`.
