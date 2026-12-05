# Nona rodada de equivalência integral

O inventário passou de 108 para 120 páginas confirmadas de um total de 208. A rodada comparou doze referências de componentes do Falcon 3.26.0 com as demonstrações correspondentes do Modelo Banpará UI.

| Página de referência | Comportamentos verificados |
| --- | --- |
| [Botões](https://prium.github.io/falcon/v3.26.0/modules/components/buttons.html) | Oito tons nas variantes sólidas e de contorno, fechamento, tamanhos, ícone, cápsula, grupos, barras de ferramentas, campo de protocolo, indisponibilidade e largura total. |
| [Menus suspensos](https://prium.github.io/falcon/v3.26.0/modules/components/dropdowns.html) | Gatilho por link ou botão, ação dividida, direções, tamanho, item ativo ou indisponível, alinhamento, cabeçalho, divisor, formulário e navegação por teclado. |
| [Diálogos](https://prium.github.io/falcon/v3.26.0/modules/components/modals.html) | Confirmação, cancelamento, fundo estático, validação de campos, dica, popover, rolagem longa e retorno de foco. |
| [Notificações](https://prium.github.io/falcon/v3.26.0/modules/components/toasts.html) | Posicionamento em uma prévia delimitada, empilhamento, atualização ao vivo, translucidez, cor, conteúdo com link e dispensa com retorno de foco. |
| [Gaveta](https://prium.github.io/falcon/v3.26.0/modules/components/offcanvas.html) | Quatro posições, fundo modal com e sem bloqueio de rolagem, abertura sem fundo, fechamento e navegação. |
| [Calendário](https://prium.github.io/falcon/v3.26.0/modules/components/calendar.html) | Navegação mensal e semanal, volta ao dia atual, dia com compromisso fictício, consulta dos detalhes e retorno de foco. |
| [Carrossel](https://prium.github.io/falcon/v3.26.0/modules/components/carousel/bootstrap.html) | Avanço e retorno, indicadores, legenda, transição gradual, rotação manual e respeito à preferência por movimento reduzido. |
| [Barra combinada](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/combo-navbar.html) | Controles superiores e laterais, migração para a lateral abaixo do ponto de quebra, seção selecionada e destino ativo no retorno. |
| [Barra superior dupla](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/double-top-navbar.html) | Seções e destinos em barras separadas, busca, recolhimento responsivo, cores, escurecimento na rolagem e destino ativo. |
| [Barra horizontal](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/navbar.html) | Destinos principais e adicionais, item indisponível, busca, cores e expansão por teclado. |
| [Barra superior](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/top-navbar.html) | Seções, busca, recolhimento responsivo, cores, escurecimento na rolagem e restauração do destino. |
| [Barra vertical](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/vertical-navbar.html) | Variantes padrão, invertida, vibrante e em cartão, espaçamento compacto, recolhimento responsivo e destino ativo. |

A demonstração de calendário usa controles locais e um compromisso fictício. O posicionamento das notificações e o escurecimento das barras são exercitados dentro das respectivas prévias.

As doze páginas acrescentaram 48 cenários em desktop de 1440 × 900 e celular emulado de 390 × 844, nos temas claro e escuro. O roteiro verifica interações, ausência de transbordamento horizontal e acessibilidade com axe-core na região da demonstração. Os resultados estão na [matriz de componentes](equivalencia-integral-componentes.json).

Para reproduzir, execute `npm run build`, `python scripts/verify-integral-components.py`, `npm test`, `npm run report:coverage`, `python scripts/verify-equivalence.py --batch 1` e `npm run build:andamento`.
