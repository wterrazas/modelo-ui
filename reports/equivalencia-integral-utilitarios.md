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

Exibição, dimensionamento, posicionamento, cores de links, anéis de foco e barra de rolagem permanecem parciais. A revisão encontrou combinações responsivas e de impressão, classes de largura e altura, posições, variantes de cor e integração da barra de rolagem ainda fora dos exemplos exercitados.
