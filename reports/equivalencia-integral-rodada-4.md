# Quarta rodada de equivalência integral

A rodada elevou o inventário de 33 para 48 páginas confirmadas de um total de 208. Os comportamentos dos exemplos do Falcon 3.26.0 foram verificados no Chromium em desktop de 1440 × 900 e celular emulado de 390 × 844, nos temas claro e escuro. A biblioteca usa o conteúdo fictício e o protótipo visual do Modelo Banpará.

| Página | Comportamentos verificados |
| --- | --- |
| [Acordeão](https://prium.github.io/falcon/v3.26.0/modules/components/accordion.html) | Quatro painéis, o primeiro aberto inicialmente e fechamento mútuo com Enter e Espaço. |
| [Trilha de navegação](https://prium.github.io/falcon/v3.26.0/modules/components/breadcrumbs.html) | Um a três níveis, página atual indicada, divisores padrão, textual e SVG e navegação para o nível anterior. |
| [Imagem com revelação](https://prium.github.io/falcon/v3.26.0/modules/components/pictures/hoverbox.html) | Revelação ao apontar, abertura pelo teclado, camada de informações e troca entre duas imagens. |
| [Imagens](https://prium.github.io/falcon/v3.26.0/modules/components/pictures/images.html) | Imagem responsiva, miniatura, alinhamentos, fluxo do texto junto às imagens alinhadas e ajuste de encaixe. |
| [Popovers](https://prium.github.io/falcon/v3.26.0/modules/components/popovers.html) | Abertura por botão, quatro posições preferenciais, ajuste junto à borda e fechamento por botão, Escape ou clique externo. |
| [Índice com rolagem](https://prium.github.io/falcon/v3.26.0/modules/components/scrollspy.html) | Quatro seções, seleção pelo índice, foco no destino e indicação ativa acompanhando a rolagem. |
| [Busca](https://prium.github.io/falcon/v3.26.0/modules/components/search.html) | Resultados aproximados, sugestões por categoria, links recentes, estado vazio, navegação e fechamento por teclado. |
| [Dicas](https://prium.github.io/falcon/v3.26.0/modules/components/tooltips.html) | Quatro posições preferenciais, conteúdo formatado, ativação pelo foco e ponteiro e dispensa por Escape. |
| [Texto animado](https://prium.github.io/falcon/v3.26.0/modules/components/typed-text.html) | Quatro frases em ciclo, digitação gradual, avanço, pausa, retomada e respeito à preferência por movimento reduzido. |
| [Seletor de emojis](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/emoji-button.html) | Abertura pelo teclado, seleção por categoria e filtro, estado sem resultados e inserção no ponto selecionado do texto. |
| [Faixas](https://prium.github.io/falcon/v3.26.0/modules/forms/basic/range.html) | Faixa padrão, limites de zero a cinco e passo fracionário de 0,5, com teclado, leitura de valor e restauração. |
| [Bootstrap Icons](https://prium.github.io/falcon/v3.26.0/modules/icons/bootstrap-icons.html) | Glifo de sino preenchido, indicador opcional, busca, paginação e seleção de identificador. |
| [Feather](https://prium.github.io/falcon/v3.26.0/modules/icons/feather.html) | Renderização do SVG de sino, busca, paginação e seleção de identificador. |
| [Font Awesome](https://prium.github.io/falcon/v3.26.0/modules/icons/font-awesome.html) | Glifo de sino sólido, indicador de aviso, busca, paginação e seleção de identificador. |
| [Material Icons](https://prium.github.io/falcon/v3.26.0/modules/icons/material-icons.html) | Ligadura de notificações, busca, paginação e seleção de identificador. |

As 60 combinações das páginas novas estão na [matriz de componentes](equivalencia-integral-componentes.json). Para reproduzir, execute `npm run build`, `python scripts/verify-integral-components.py`, `npm run report:coverage` e `npm run build:andamento`.
