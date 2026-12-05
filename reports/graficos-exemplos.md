# Revisão dos exemplos de gráficos

O inventário do Falcon 3.26.0 registra 60 exemplos nas 12 páginas de gráficos. A coleção **Exemplos do gráfico** está nas mesmas rotas, abaixo da demonstração interativa existente. Ela usa dados fictícios e oferece **Prévia**, **Configuração** e **Dados do exemplo**. As abas respondem às setas, Home e End. Os controles de etapa dos exemplos dinâmicos aceitam seleção direta, reprodução e pausa.

| Página local | Exemplos exercitados | Referência |
| --- | ---: | --- |
| [Chart.js](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/#/chartjs) | 9 | [Chart.js](https://prium.github.io/falcon/v3.26.0/modules/charts/chartjs.html) |
| [D3](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/#/d3) | 1 | [D3](https://prium.github.io/falcon/v3.26.0/modules/charts/d3js.html) |
| Barras `#/grafico-barras` | 12 | [Bar Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/bar-charts.html) |
| Velas `#/grafico-velas` | 2 | [Candlestick Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/candlestick-charts.html) |
| Medidor `#/grafico-medidor` | 6 | [Gauge Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/gauge-charts.html) |
| Mapas `#/mapa-coropletico` | 2 | [Geo Map](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/geo-map.html) |
| Calor `#/grafico-calor` | 2 | [Heatmap Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/heatmap-charts.html) |
| Guia ECharts `#/echarts-guia` | 1 | [How to Use](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/how-to-use.html) |
| Linhas `#/grafico-linhas` | 11 | [Line Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/line-charts.html) |
| Rosca `#/grafico-rosca` | 7 | [Pie Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/pie-charts.html) |
| Radar `#/grafico-radar` | 3 | [Radar Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/radar-charts.html) |
| Dispersão `#/grafico-dispersao` | 4 | [Scatter Charts](https://prium.github.io/falcon/v3.26.0/modules/charts/echarts/scatter-charts.html) |

A [matriz de exemplos](chart-examples.json) registra a seleção por teclado, a renderização de marcas, a tabela com valores, a navegação da prévia para a configuração e a ausência de rolagem horizontal em Chromium a 1440 × 900 e 390 × 844, nos dois temas. O teste checa propriedades que distinguem as variantes, como valores negativos, pilhas, marcadores, escala logarítmica, barras de volume, valor inicial, eixos e múltiplos radares. Para exemplos com etapas, exercita seleção manual, reprodução e pausa. O axe-core verifica a coleção em cada rota, tela e tema. A suíte geral cobre também os quatro critérios locais de período, indicador e tabela já registrados no painel.

Reproduza os testes com `npm run build` e `python scripts/verify-chart-examples.py`. Use `BANPARA_CHART_REPORT` para gravar o relatório fora do checkout e `BANPARA_CHART_CAPTURES` para capturar as primeiras variantes de Chart.js, barras e linhas.

A coleção foi comparada no nível dos exemplos enumerados. A referência tem implementação e dados próprios. A terceira rodada confirmou dez páginas após a revisão dos exemplos e dos controles de interação. O mapa geográfico e o guia ECharts ainda estão em auditoria. [Terceira rodada](equivalencia-integral-rodada-3.md)
