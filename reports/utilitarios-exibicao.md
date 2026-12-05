# Cor, exibição e dimensões

| Rota local | Fluxo verificado | Referência |
| --- | --- | --- |
| `#/cores-utilitarias` | Selecionar cor por teclado e conferir seu valor computado. Aplicar texto a 85% com a cor de texto do tema. | [Colors](https://prium.github.io/falcon/v3.26.0/modules/utilities/colors.html) |
| `#/exibicao` | Alternar bloco, linha e ocultação. Conferir ocultação apenas em tela estreita. Ativar a mídia de impressão e retornar à tela, conferindo a visibilidade do conteúdo exclusivo de impressão. | [Display](https://prium.github.io/falcon/v3.26.0/modules/utilities/display.html) |
| `#/dimensoes` | Conferir largura de 25%, 50% e 100% da área disponível, altura de 50% do conteúdo do painel e dimensões de 25 vw e 25 vh. | [Sizing](https://prium.github.io/falcon/v3.26.0/modules/utilities/sizing.html) |

Foram exercitadas quatro combinações em Chromium, a 1440 × 900 e 390 × 844, nos temas claro e escuro. Os resultados fecham os nove critérios mapeados nessas rotas. A classificação de equivalência integral continua sujeita à auditoria da página.

A auditoria do item 2 acrescentou as opções de visibilidade exclusiva em telas médias. Os testes verificam a transição em 767, 768, 991 e 992 px nos dois temas, além do exemplo CSS copiável. [Evidência do lote](equivalencia-lote-1.md)
