# Equivalência integral dos utilitários CSS

A auditoria comparou o HTML da documentação do Falcon 3.26.0 e seus exemplos com as demonstrações locais. O Chromium verificou cada página em 390 × 844 e 1440 × 900, nos temas claro e escuro. As quatro combinações por página constam na [matriz de resultados](equivalencia-integral-utilitarios.json).

| Página | Cobertura verificada | Referência |
| --- | --- | --- |
| Clearfix | Dois elementos flutuam em direções opostas. O contêiner passa a envolver ambos quando a contenção é ativada. | [Clearfix](https://prium.github.io/falcon/v3.26.0/modules/utilities/clearfix.html) |
| Flutuação | Esquerda, direita e sem flutuação nos dois tamanhos, com aplicação condicional a partir de telas médias. | [Float](https://prium.github.io/falcon/v3.26.0/modules/utilities/float.html) |
| Proporção | A prévia preserva as quatro proporções demonstradas, incluindo 16:9 do exemplo inicial. | [Ratio](https://prium.github.io/falcon/v3.26.0/modules/utilities/ratio.html) |
| Link com ícone | Posição antes e depois do rótulo, deslocamento à direita ao apontar e ativação pela tecla Enter. | [Icon Link](https://prium.github.io/falcon/v3.26.0/modules/utilities/icon-link.html) |
| Truncamento | Reticências em bloco e em elemento em linha com largura limitada, mantendo o texto completo no DOM. | [Text Truncation](https://prium.github.io/falcon/v3.26.0/modules/utilities/text-truncation.html) |
| Divisor vertical | Divisor comum e divisor que acompanha a altura interna do contêiner flexível. | [Vertical Rule](https://prium.github.io/falcon/v3.26.0/modules/utilities/vertical-rule.html) |
| Visibilidade | O conteúdo invisível sai da árvore acessível e mantém seu espaço. A opção visível restaura a apresentação. | [Visibility](https://prium.github.io/falcon/v3.26.0/modules/utilities/visibility.html) |
| Oculto visualmente | Rótulo visualmente oculto preserva o nome acessível. O foco revela o link isolado e o contêiner com atalho. | [Visually Hidden](https://prium.github.io/falcon/v3.26.0/modules/utilities/visually-hidden.html) |

Para reproduzir, rode `npm run build`, `python scripts/verify-integral-utilities.py`, `npm run report:coverage` e `npm run build:andamento`.

## Segunda rodada

| Página | Cobertura verificada | Referência |
| --- | --- | --- |
| Exibição | Nove valores de `display`, visibilidade em cada um dos cinco intervalos e em dois intervalos consecutivos, e nove regras de impressão em mídia emulada. | [Display](https://prium.github.io/falcon/v3.26.0/modules/utilities/display.html) |
| Anel de foco | Dois tamanhos e nove variantes de cor, com o indicador acionado por Tab nos dois temas. | [Focus Ring](https://prium.github.io/falcon/v3.26.0/modules/utilities/focus-ring.html) |
| Link estendido | Área clicável do cartão, delimitação pela região interna ou pelo próprio link e delimitação por transformação CSS. Ativação por teclado. | [Stretched Link](https://prium.github.io/falcon/v3.26.0/modules/utilities/stretched-link.html) |
| Alinhamento vertical | Os seis valores são aplicados tanto ao conteúdo em linha quanto às células, incluindo linha de base e as duas bordas do texto. | [Vertical Align](https://prium.github.io/falcon/v3.26.0/modules/utilities/vertical-align.html) |
| Posicionamento | Posições estática, relativa, absoluta e aderente; topo e base fixos na prévia; preenchimento, cantos e centralização nos eixos. A posição aderente foi exercitada com rolagem por teclado e a variante responsiva, na transição de 767 para 768 px. | [Position](https://prium.github.io/falcon/v3.26.0/modules/utilities/position.html) |

Os 13 utilitários passaram nas 52 combinações de página, tamanho e tema. Dimensionamento, cores de links e barra de rolagem seguem parciais. O fechamento das 208 páginas também depende de verificações em aparelhos físicos, de leitor de tela e do Street View.
