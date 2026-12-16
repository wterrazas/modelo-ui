# Estado atual

A branch `main` de `wterrazas/modelo-ui` reúne a base v0.22.0 e os avanços feitos no Business. Use o [guia de retomada](HANDOFF.md) para preparar a próxima sessão no Codex Cloud.

| Área | Situação |
| --- | --- |
| Biblioteca | 235 rotas locais com entrada direta e navegação por fragmento. As rotas e as âncoras ficam reunidas no menu lateral do protótipo. |
| Referência externa | 208 páginas HTML analisadas com correspondência parcial. A equivalência funcional integral ainda tem zero páginas verificadas. |
| Revisão estrutural | 208 páginas revisadas no estado inicial em desktop e celular. Há 2.080 capturas do Falcon em cinco resoluções e dois temas. Pares e observações em `reports/`. |
| Identidade visual | O protótipo aprovado rege a biblioteca. A conferência visual detalhada de cada componente em todos os estados continua em andamento. |
| Wizard | Progresso acessível, revisão por seção, edição com retorno à revisão, confirmação fictícia e reinício. |
| Agenda | As vistas diária e semanal ajustam o término por arraste ou teclado. A vista semanal agrupa compromissos por dia e permite arrastar um compromisso para outra data. Os dois ajustes foram exercitados em Chromium, incluindo teclado e toque em emulação de celular. |
| Séries dos gráficos | Barras e linhas permitem editar valores fictícios da janela atual. O Canvas, o seletor de ponto, a tabela e o CSV refletem a edição. A suíte verifica limites, atualização e restauração. |
| Validação de formulário | Validação, datas e máscaras usam resumo navegável e mensagens por campo. A página de validação inclui exemplos independentes de campos de texto, seleção com aceite obrigatório e tooltips de validação. [Estados verificados e lacunas](../reports/formularios-estados.md). |
| Seleção de datas | Atalhos predefinidos e personalizados e um calendário de intervalo preenchem as duas datas. O calendário oferece português do Brasil, inglês do Reino Unido e bengali, preservando a seleção durante a troca. Há exemplos separados de hora, data com hora e agendamento com limites inclusivos no fuso do navegador. A suíte cobre fevereiro bissexto, seleção em ordem inversa, navegação por teclado entre meses e reaplicação de atalhos. |
| Máscaras de entrada | Há exemplos de CEP, telefone, data, hora, valor em reais, URL, IPv4, cartão fictício e telefone dos EUA. A suíte cobre edição de separadores e centavos, ano bissexto, AM e PM, os dois formatos dos EUA e a validação local de URL e IPv4. |
| Seleção de arquivos | A seleção múltipla local aceita arraste e exibe miniaturas PNG/JPEG. A recusa identifica formato, arquivo vazio, tamanho, duplicação ou limite da lista. A remoção por teclado mantém o foco em um controle disponível. |
| Login simulado | A reabertura imediata do diálogo conserva o formulário e os dados preenchidos. A regressão é exercitada nas três variantes móveis. |
| Publicação anterior | A v0.22.0 de origem está no Site privado do workspace pessoal. A branch de desenvolvimento é a fonte da retomada. |

## Evidências de referência

- [Resultados da retomada no Business](../reports/continuity-validation.json) e [métricas da transferência inicial](../reports/RESUMO.md)
- [Revisão desktop](../reports/structural-review.md) e [revisão em celular](../reports/mobile-review.md)
- [Auditoria de estados do wizard](../reports/wizard-v022.json)
- [Status de cobertura](../coverage.json) e [matriz CSV](../validation-matrix.csv)
- [Limitações registradas](../LIMITACOES.md)

A comparação de pixels mede o conteúdo da primeira dobra da página inicial, fora da faixa do menu lateral. O menu é revisado em capturas de desktop e celular nos dois temas. O axe-core verifica regras automatizáveis, e a validação com leitores de tela segue pendente.

## Verificações em 04/12/2026

Os ícones do menu foram conferidos em desktop e celular emulado, nos dois temas. As 292 verificações de rotas e fluxos passaram, incluindo a presença de ícones nas opções e o carregamento da fonte local.

O menu unificado foi exercitado por teclado em 1440 × 900 e em celular emulado a 390 × 844, nos dois temas. A verificação inclui abertura da categoria, foco, indicação de rota atual, navegação direta e fechamento do menu no celular. A suíte confirma um link por rota no menu. Após a mudança, `npm test` passou com 292 verificações, 10 comparações visuais do conteúdo da primeira dobra e 104 combinações na auditoria axe amostral sem violações.

No Cloud, `npm test` passou com 291 verificações na base e 292 após as correções, 10 comparações da primeira dobra e 104 combinações na auditoria axe amostral sem violações. A [revisão dos formulários](../reports/formularios-estados.md) registra as 12 combinações de rota, tamanho e tema exercitadas por teclado.

Na verificação anterior, os comandos foram executados no Windows com Node.js 22, Python 3.10 e o Chromium instalado pelo Playwright.

| Verificação | Resultado |
| --- | --- |
| Build, rotas e fluxos em Chromium | 291 verificações aprovadas. Zero exceções JavaScript ou respostas HTTP com erro. |
| Comparação visual da primeira dobra | 10 cenários, similaridade de 97,92% a 99,96% com o protótipo. |
| Axe amostral | 104 combinações de rota e tema, sem violações detectadas. |
| Axe de todas as rotas | 470 combinações de rota e tema, sem violações detectadas. |
| Playground | 24 combinações de componente e tema, sem violações detectadas. |
| Diálogos móveis | 12 combinações de rota e tema, com teclado e sem violações detectadas. |

Na retomada da branch no Cloud, `npm test` passou com 305 verificações, incluindo idioma, navegação Home/End e troca de idioma durante a seleção. A [auditoria do calendário localizado](../reports/calendar-localization.json) cobre 12 combinações dos três idiomas em desktop e celular, nos temas claro e escuro, sem violações detectadas. A publicação do novo build ficou pendente de acesso ao Sites do Business nesta sessão.

Nesta etapa, `npm test` passou com 306 verificações. O exemplo de agendamento passou também em 16 cenários de validação com axe-core, em desktop e celular, nos dois temas. [Resultados da auditoria](../reports/booking-date-validation.json).

A seleção múltipla foi validada com 307 verificações em Chromium e com 12 cenários de acessibilidade em desktop e celular, nos dois temas. O axe-core não detectou violações nesses cenários. [Relatório](../reports/local-file-validation.json).

A seleção única em `#/arquivos` mantém uma lista independente da seleção múltipla. A revisão visual e o axe-core cobriram quatro combinações de tela e tema no estado de recusa com arquivo preservado. [Auditoria](../reports/single-file-validation.json).

O envio simulado da seleção única em `#/arquivos` cobre andamento, falha reproduzível, nova tentativa e conclusão. A revisão visual e o axe-core cobriram 12 estados em desktop e celular emulado, nos temas claro e escuro, sem violações detectadas. [Auditoria](../reports/file-upload-simulation.json).

A suíte em Chromium registrou 309 verificações aprovadas, incluindo progresso, falha, nova tentativa e reinício ao substituir ou remover o arquivo. [Resultado](../reports/e2e.json).

A seleção múltipla em `#/arquivos` tem progresso, falha e nova tentativa por arquivo. A revisão visual e o axe-core cobriram 12 estados nos dois temas em desktop e celular emulado. [Auditoria](../reports/multiple-upload-simulation.json).

O envio em lote inicia pendências e repete falhas, preservando o progresso dos demais arquivos. A revisão cobriu 12 estados em desktop e celular emulado, nos temas claro e escuro. [Auditoria](../reports/batch-upload-simulation.json).

O cancelamento do envio simulado foi exercitado por teclado nas duas modalidades, incluindo retomada em lote e independência entre arquivos. Na seleção múltipla, o axe-core não apontou violações nos 12 estados auditados nos dois temas, em desktop e celular emulado. [Auditoria](../reports/upload-cancellation.json).

A máscara de telefone brasileiro foi exercitada com número excedente, código internacional diferente, correção por colagem integral com +55 e confirmação. O axe-core não detectou violações nos oito estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/brazilian-phone-paste.json).

A colagem de CEP e data foi validada com dígitos excedentes, correção pelo resumo e confirmação após edição por teclado. O axe-core não detectou violações em oito cenários de desktop e celular emulado, nos temas claro e escuro. [Auditoria](../reports/cep-date-paste.json).

A colagem de horários de 12 e 24 horas foi exercitada com dígitos excedentes, correção pelo resumo e confirmação. O axe-core não detectou violações nos oito estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/clock-paste.json).

A colagem monetária foi exercitada com milhares, três casas decimais, edição com separador após o cursor e correção pelo resumo. O axe-core não detectou violações nos oito estados auditados em desktop e celular emulado, nos temas claro e escuro. [Auditoria](../reports/currency-paste.json).

A colagem de URL e IPv4 foi exercitada com porta inválida, parte de IPv4 acima do limite, correção pelo resumo e confirmação. O axe-core não detectou violações nos oito estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/url-ipv4-paste.json).

Os exemplos de cartão fictício e telefone dos EUA foram exercitados com colagem inválida, correção pelo resumo e confirmação por teclado. O axe-core não detectou violações nos oito estados auditados nos dois temas em desktop e celular emulado. [Auditoria](../reports/card-us-phone-paste.json).

Em `#/data`, os testes por teclado cobrem navegação anual, retorno a hoje, cancelamento com preservação de datas, fechamento por Escape e remoção de atalhos. O axe-core não detectou violações nos 12 estados auditados em desktop e celular emulado, nos temas claro e escuro. [Auditoria](../reports/calendar-navigation-correction.json).

O calendário de agendamento foi exercitado com seleção dos limites inclusivos, tentativa fora da faixa, edição manual, limpeza, Escape e idioma independente. O axe-core não detectou violações nos 12 estados auditados em desktop e celular emulado, nos temas claro e escuro. [Auditoria](../reports/booking-calendar.json).

A seleção combinada de data e hora foi exercitada por teclado com dia ausente, hora ausente, aplicação com segundos, retorno de foco, edição e Escape. O preenchimento da hora local usa o fuso do navegador. O axe-core não detectou violações nos 12 estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/combined-date-time.json).

O seletor independente de hora e o combinado foram exercitados com passos de cinco minutos, virada de 24 horas com segundos preservados, limpeza e retomada pelo teclado. O axe-core não detectou violações nos 12 estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/time-picker-adjustments.json).

As prévias localizadas de hora e de data com hora foram exercitadas com troca de idioma durante edição, aplicação e preservação dos valores locais. O axe-core não detectou violações nos 24 estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/temporal-localization.json).

Na execução da base em paralelo, dois testes de abertura dos seletores apresentaram falhas intermitentes de temporização. A suíte da entrega aprovou os dois fluxos e as 328 verificações. Se a intermitência voltar, revise a transição `toggle` dos painéis de agendamento e de hora independente.

O teste de abertura imediata reproduziu a perda do primeiro ajuste na base e passou após a inicialização síncrona. A limpeza e a correção dos campos nativos também passaram. O axe-core não detectou violações nos 12 estados auditados nos dois temas, em desktop e celular emulado. [Auditoria](../reports/native-time-correction.json).

Os controles de período foram exercitados com inversão, redução a um dia, limpeza, duração inclusiva e retorno de foco. O agendamento ganhou salto ao último dia sem alterar o campo até a escolha. O axe-core não detectou violações nos 12 estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/period-actions.json).

Em `#/validacao`, os três exemplos podem ser reiniciados separadamente. A limpeza por teclado foi exercitada em 390 × 844 e 1440 × 900, nos temas claro e escuro, com retorno de foco e sem rolagem horizontal. [Revisão dos formulários](../reports/formularios-estados.md#limpeza-dos-exemplos-de-validação).

O comando `npm test` passou com 332 verificações de ponta a ponta, 10 comparações visuais e 104 verificações de acessibilidade amostrais, sem violações detectadas pelo axe-core.

O prefixo `@` do identificador passou a compartilhar a borda do campo, e o aceite passou a usar as cores de erro e confirmação. Foram verificados os estados inicial, inválido, válido e limpo em 390 × 844 e 1440 × 900, nos temas claro e escuro. [Revisão dos formulários](../reports/formularios-estados.md#feedback-visual-nos-grupos-de-campos).

Nesta revisão, `npm test` passou com 332 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações na seleção de regras WCAG da suíte. A checagem adicional com todos os critérios confirmou a ocorrência preexistente de `landmark-unique` com dois resumos abertos.

A faixa dupla e a correção de nomes dos resumos foram verificadas em quatro combinações de tamanho e tema. As duas regiões de erro abertas simultaneamente passaram na regra `landmark-unique` do axe-core. A faixa dupla foi exercitada com limites coincidentes, separação por tecla de seta e restauração dos valores.

O comando `npm test` passou com 332 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações detectadas.

A trilha compartilhada passou por verificação de teclado, arraste a partir de valores coincidentes nas duas direções, restauração e regra de acessibilidade em 390 × 844 e 1440 × 900 nos temas claro e escuro. O teste móvel usou toque emulado. [Revisão dos formulários](../reports/formularios-estados.md#trilha-compartilhada-e-marcações-de-escala).

O comando `npm test` passou com 332 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações. O teste de regressão do arraste com os limites coincidentes passou também em execução direcionada.

A faixa simples passou pela verificação visual e de teclado em desktop e celular emulado, nos temas claro e escuro. Clique e toque mudaram o valor de uma variante sem alterar as outras. A restauração repôs 3, 2 e 4 e manteve o foco. O axe-core não apontou violações nas quatro verificações direcionadas.

O comando `npm test` passou com 332 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações. O teste de regressão ampliado da faixa simples passou em execução direcionada.

O editor foi exercitado com título, lista, alternância de formato por teclado, limite de texto e HTML literal. O axe-core não detectou violações nos 12 estados auditados em desktop e celular emulado, nos dois temas. [Auditoria](../reports/editor-formatting.json).

## Painel de andamento

O [Site de andamento](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/) tem a visão geral do inventário, equivalência por categoria, pendências e comparação de entregas por commit. A primeira série histórica reúne `5add50a`, `557481e` e `ce7e1f5`, com 289, 332 e 333 verificações aprovadas registradas nos respectivos commits. A equivalência integral segue em 0 de 208. O roteiro mantém em aberto a definição completa de critérios por página, necessária para medir conclusão global.

O acesso pela Documentação, a mudança de entrega por teclado, a permanência da visão geral, o encaixe na largura da tela e a auditoria axe-core foram verificados em Chromium a 1440 × 900 e 390 × 844 nos temas claro e escuro, sem violações detectadas.

O painel apresenta uma sequência explícita de execução pela dependência entre as frentes. A primeira é **Módulos da biblioteca**, começando pelos formulários e pela acessibilidade. A ordem de execução é independente dos percentuais de equivalência.

Na frente 1, o editor Markdown ganhou listas numeradas e citações com aplicação, conversão e remoção por teclado. A prévia mantém o HTML digitado como texto. Os quatro cenários de tela e tema passaram no fluxo focado e na auditoria automatizada. A frente tem 109 correspondências parciais e nenhuma página integral verificada. [Evidências](../reports/formularios-estados.md#listas-numeradas-e-citações-no-editor).

O painel mostra a verificação por critério na frente 1. A primeira base reúne Validação, Datas, Máscaras e Editor, com 16 de 24 critérios conhecidos verificados e 105 páginas ainda sem critérios mapeados. O percentual de equivalência integral permanece em 0 de 109. O detalhamento, a abertura por teclado e a visualização sem rolagem horizontal foram exercitados a 1440 × 900 e 390 × 844, nos temas claro e escuro, sem violações detectadas pelo axe-core.

O mapa da frente 1 inclui 109 de 109 páginas em sete famílias. Foram registrados 467 critérios, com 50 verificados por evidências já disponíveis e 417 pendentes. A ampliação da base de 24 para 467 critérios explica a mudança da taxa de verificação de 66,7% para 10,7%. As 109 referências continuam com correspondência parcial. O painel foi exercitado por teclado e com axe-core em desktop e celular emulado, nos dois temas.

A família Gráficos tem 64 de 64 critérios mapeados verificados, com 100% nas 12 páginas. A suíte específica cobriu 60 exemplos em quatro combinações de tamanho e tema, com navegação por teclado, dados e configuração, totalizando 240 cenários. O axe-core verificou a coleção em 48 combinações de rota, tamanho e tema. O total da frente 1 é 110 de 467 critérios verificados. O inventário mantém a classificação parcial das páginas até a auditoria de equivalência integral. [Evidências de gráficos](../reports/graficos-exemplos.md).

Nesta rodada, as seis famílias solicitadas passaram de 46 para 103 critérios verificados de 403. Ícones fechou em 10/10 e Tabelas em 19/19. Mapas está em 3/5, Formulários em 34/89, Componentes em 21/208 e Utilitários CSS em 16/72. O [relatório de verificação](../reports/catalogos-mapas-tabelas.md) registra os fluxos e cenários. A meta de 100% das seis famílias permanece aberta.

Os critérios conhecidos do contador e do texto animado foram exercitados com teclado, nos dois temas e nas duas larguras, com e sem movimento reduzido. Componentes está em 25/208. A frente 1 está em 171/467. As 99 páginas das frentes 2 a 9 aguardam o fechamento da frente 1 para o mapeamento, conforme a ordem solicitada. [Evidências](../reports/movimento-reduzido.md).

Utilitários CSS passou a 25/72 com nove critérios de cor, exibição e dimensões testados por teclado e com impressão emulada. A frente 1 está em 180/467. [Relatório](../reports/utilitarios-exibicao.md).

Utilitários CSS está em 38/72 após a verificação de 13 critérios de bordas e fundos. A frente 1 está em 193/467. [Evidências](../reports/utilitarios-bordas-fundos.md).

Flexbox fechou 13/13 critérios mapeados. Utilitários CSS está em 51/72, e a frente 1 está em 206/467. Foram exercitadas 20 variantes, em desktop e celular emulado, nos temas claro e escuro. [Evidências](../reports/utilitarios-flex.md).

Utilitários CSS fechou 72/72 após a revisão das cinco páginas restantes. A frente 1 está em 227/467. Permanecem 183 critérios de Componentes, 55 de Formulários e dois de Mapas. [Evidências](../reports/utilitarios-revisao-final.md).

Componentes avançou para 49/208. Foram verificados 24 critérios em acordeão, alertas, badges, recolhimento, progresso e carregamento. A frente 1 soma 251/467 critérios, com 216 pendentes. [Evidências](../reports/componentes-feedback.md).

O teste de regressão do checklist identifica a barra pelo nome acessível, pois a página passou a exibir também uma barra de demonstração. A primeira execução encontrou a ambiguidade no seletor da suíte.

Componentes está em 88/208 após a verificação de 39 critérios nas dez páginas de navegação. A frente 1 soma 290/467 critérios, com 177 pendentes. [Relatório](../reports/componentes-navegacao.md).

Componentes está em 120/208 após a verificação de 32 critérios em botões, cartões, modais e gaveta. A frente 1 está em 322/467, com 145 pendências. [Evidências](../reports/componentes-acoes-dialogos.md).

Formulários está em 49/89 após a verificação de 15 critérios de marcação, seletores e rótulos flutuantes. A frente 1 está em 337/467, com 130 pendências. [Evidências](../reports/formularios-selecoes.md).

Controles de formulário está em 5/6. Formulários chegou a 54/89 e a frente 1 a 342/467, com 125 pendências. [Evidências](../reports/formularios-controles.md)

A frente 1 alcançou 444/467 (95,1%). A rodada verificou 77 critérios de Componentes e 25 de Formulários em 23 páginas. Restam 11 em Componentes, 10 em Formulários e 2 em Mapas. [Evidências por rota](../reports/frente1-variantes.md).

A frente 1 está em 460/467 critérios verificados (98,5%). Restam dois critérios em Componentes, quatro em Formulários e um em Mapas. [Evidências e sete critérios pendentes](../reports/frente1-fechamento.md).

Foram preparados o panorama opcional no mapa regional e o inventário dos comandos do editor. Os retestes dos players têm evidência parcial. A frente 1 permanece em 460/467 (98,5%). [Evidências](../reports/frente1-fechamento.md)

A pedido do usuário, os sete critérios abertos da frente 1 foram adiados. A frente 2 começou pelo mapeamento da página Widgets e a verificação do filtro de receita bruta. São 34 critérios mapeados, um verificado e 33 pendentes. [Evidências](../reports/frente2-widgets.md)

Widgets chegou a 30/34 critérios verificados (88,2%). A página permanece parcial. Restam formulários de conta, criação e mídia, integração e preferências e cartões complementares. [Evidências](../reports/frente2-widgets.md)

Widgets chegou a 34/34 critérios verificados. Dashboards tem 7/7 páginas mapeadas, com 43 critérios e uma verificação concluída em Analytics. A classificação de equivalência integral permanece parcial. [Widgets](../reports/frente2-widgets.md) · [Dashboards](../reports/frente3-dashboards.md)

A frente 3 alcançou 40/43 critérios verificados (93,0%). Restam previsão e metas por responsável em CRM, detalhes de produto ou pedido e retorno ao painel em Comércio eletrônico, e agenda e tarefas em Gestão de projetos. [Evidências](../reports/frente3-dashboards.md)

Dashboards chegou a 43/43 critérios mapeados verificados. Aplicações começou com 38/38 páginas mapeadas e 1/114 critérios verificados. A equivalência integral segue conforme a auditoria por página. [Aplicações](../reports/frente4-aplicacoes.md)

Aplicações chegou a 80/114 critérios verificados (70,2%). Restam 34 critérios, discriminados por página no painel. [Evidências](../reports/frente4-aplicacoes.md)

Aplicações concluiu 114/114 critérios nas 38 páginas mapeadas. Páginas começou com três critérios verificados na confirmação de e-mail em card e 1/36 páginas mapeadas. A classificação de equivalência integral segue a auditoria por página. [Aplicações](../reports/frente4-aplicacoes.md#fechamento-dos-34-critérios) · [Páginas](../reports/frente5-paginas.md)

A frente Páginas tem 36/36 páginas mapeadas e 175 critérios. A confirmação de e-mail em card conserva três verificações. Há 172 critérios pendentes e 36 páginas com equivalência parcial. [Frente 5](../reports/frente5-paginas.md)

A frente Páginas chegou a 100/175 critérios verificados nas 36 páginas mapeadas. A rodada acrescentou 97 verificações de autenticação e deixou 75 pendências. [Frente 5](../reports/frente5-paginas.md#rodada-de-autenticação)

Aplicações permanece em 114/114 e Páginas concluiu 175/175 critérios nas 36 páginas mapeadas. A auditoria de equivalência integral continua parcial por página. [Frente 5](../reports/frente5-paginas.md#fechamento-dos-75-critérios)

Demonstrações está mapeada em 7/7 páginas e chegou a 21/42 critérios verificados (50%). As sete variantes de navegação mantêm equivalência parcial. [Frente 6](../reports/frente6-demonstracoes.md)

Demonstrações concluiu 42/42 nas sete páginas mapeadas. Documentação tem 8/8 páginas mapeadas com 40 critérios pendentes. [Documentação](../reports/frente7-documentacao.md)

A frente 7 está em 10/40 critérios após os testes de Primeiros passos e Build em clone limpo. As duas saídas foram servidas por HTTP, e os vínculos e a cópia foram conferidos nos dois temas em desktop e celular emulado.

O comando `npm test` passou com 333 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade. O build do painel conferiu 10 critérios verificados e 30 pendentes na frente 7.

A frente 7 está em 40/40 critérios. Os seis guias restantes foram exercitados em desktop e celular emulado, nos dois temas. Sete critérios permanecem abertos em Módulos da biblioteca. O inventário conserva 208 páginas com equivalência parcial. [Evidências](../reports/frente7-documentacao.md#fechamento-dos-30-critérios-restantes)

O comando `npm test` passou com 333 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações. O build do painel confirmou 908 de 915 critérios verificados nas sete frentes.

O item 2 tem 104 de 208 páginas na matriz de auditoria, com 416 combinações de navegador e 471 critérios mapeados vinculados a sua evidência funcional. O inventário manteve as classificações parciais. A rota de Exibição ganhou controle de visibilidade exclusivo para telas médias. A rota de Alinhamento vertical ganhou exemplos de topo e base do texto. O item 1 permanece adiado. [Relatório do lote](../reports/equivalencia-lote-1.md)

O comando `npm test` passou com 333 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações. As suítes focadas de catálogos, mapas, tabelas, gráficos e widgets também passaram.

O item 2 avançou a 156/208 referências auditadas. O segundo lote inclui 7 Dashboards, 38 Aplicações e 7 Demonstrações, com 208 combinações de tamanho e tema e 199 critérios mapeados vinculados às evidências. O painel agrega os dois lotes e conserva a contagem separada de equivalência integral. [Relatório do lote 2](../reports/equivalencia-lote-2.md)

O comando `npm test` passou com 333 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade sem violações detectadas. As três suítes focadas passaram nos dois temas e tamanhos, e o painel foi conferido nas duas larguras.

O terceiro lote do item 2 levou o painel a 202/208 referências auditadas. As 46 referências renderizaram nas 184 combinações verificadas sem rolagem horizontal da página. O Índice e o Histórico também tiveram verificações próprias. A suíte de Páginas passou nos quatro cenários depois de atualizar as expectativas para as oito perguntas atuais do FAQ. [Evidências](../reports/equivalencia-lote-3.md)

A suíte geral passou com 333 verificações de ponta a ponta, 10 comparações visuais e 104 verificações amostrais de acessibilidade.

A equivalência integral começou pelos utilitários CSS. Oito das 208 páginas foram confirmadas nas quatro combinações de tamanho e tema. [Evidências](../reports/equivalencia-integral-utilitarios.md)

Cinco utilitários adicionais passaram na segunda rodada de equivalência integral. São 13/208 confirmados, com 52 combinações de página, tamanho e tema verificadas. [Relatório](../reports/equivalencia-integral-utilitarios.md#segunda-rodada)

A equivalência integral chegou a 33/208 (15,87%) na terceira rodada. Foram confirmadas mais 20 páginas nas quatro combinações de tamanho e tema. [Relatório](../reports/equivalencia-integral-rodada-3.md)

A quarta rodada elevou a equivalência integral a 48/208 (23,08%). As 15 páginas da rodada foram verificadas em 60 combinações de tela e tema. [Relatório](../reports/equivalencia-integral-rodada-4.md)

A quinta rodada elevou a equivalência integral a 65/208 (31,25%). As 17 páginas passaram em 68 combinações de tela e tema. [Relatório](../reports/equivalencia-integral-rodada-5.md)

A sexta rodada elevou a equivalência integral a 78/208 (37,50%). As 13 páginas de autenticação foram verificadas em 52 combinações de tela e tema. [Relatório](../reports/equivalencia-integral-rodada-6.md)

A sétima rodada eleva a equivalência integral a 98/208 (47,12%). As 20 páginas acrescentam 80 combinações de tela e tema. [Relatório](../reports/equivalencia-integral-rodada-7.md)

A oitava rodada elevou a equivalência integral a 108/208 (51,92%). Foram exercitados 40 cenários adicionais entre telas e temas. [Relatório](../reports/equivalencia-integral-rodada-8.md)

A nona rodada elevou a equivalência integral a 120/208 (57,69%). Foram exercitados 48 cenários adicionais entre telas e temas. [Relatório](../reports/equivalencia-integral-rodada-9.md)

A décima rodada elevou a equivalência integral a 148/208 (71,15%). Foram acrescentados 112 cenários em quatro combinações de tela e tema. [Relatório](../reports/equivalencia-integral-rodada-10.md)

A décima primeira rodada registrou 164/208 páginas integralmente confirmadas (78,85%), com 64 cenários adicionais entre telas e temas. [Relatório](../reports/equivalencia-integral-rodada-11.md)

A décima segunda rodada elevou a equivalência integral confirmada a 183/208 páginas (87,98%). O roteiro exercita 76 cenários em aprendizagem, suporte, mural, chat e Kanban. [Relatório](../reports/equivalencia-integral-rodada-12.md)

A décima terceira rodada levou o item 2 a 203/208 páginas confirmadas (97,60%). Foram escritos 80 cenários de confirmação e 20 cenários para as cinco páginas que continuam parciais. [Relatório](../reports/equivalencia-integral-rodada-13.md)

A homologação transversal do item 3 está em 5/8 critérios (62,5%), com peso igual por critério. Foram conferidas 470 combinações de rota e tema com axe-core, 24 cenários de diálogos e a visualização do indicador em desktop e celular nos dois temas. [Relatório](../reports/homologacao-transversal.md)

O item 3 foi concluído no escopo transversal do roteiro, com 8/8 critérios. A última rodada acrescentou 88 cenários interativos, 15 etapas com Orca 48.1 e a marca oficial para tema escuro. O painel mostra o percentual faltante de cada item. [Relatório](../reports/homologacao-transversal.md)

Itens 1 e 2 concluídos por decisão do usuário. O aceite abrange os sete critérios e as cinco páginas que ainda estavam em aberto. As classificações técnicas e as evidências anteriores permanecem distintas do aceite. [Registro do aceite](../reports/aceite-itens-1-2.json)

O item 4 avançou para dois de quatro marcos concluídos. O painel publicado passou de 80 para 100 no Lighthouse de desempenho após estabilizar a renderização inicial. O acesso e o deploy nos destinos Business originais seguem em aberto. [Relatório](../reports/distribuicao-business.md)

O item 4 de distribuição atingiu 4/4 marcos. Os dois projetos Business originais foram publicados e responderam HTTP 200 com autenticação e conteúdo idêntico ao build. Os resultados do Lighthouse são os medidos em 6 de dezembro nos Sites da sessão anterior. [Relatório](../reports/distribuicao-business.md)

A coleção de Widgets ganhou uma nova abertura em desktop e celular, nos dois temas, com indicadores comerciais, séries por dia, distribuição, composição de produtos e armazenamento. [Relatório](../reports/frente2-widgets.md)

Os widgets dos 12 prints foram incorporados à rota `#/painel-widgets`, do painel de indicadores ao gráfico de velas. As quatro combinações de tela e tema passaram na verificação dedicada da coleção. [Relatório](../reports/frente2-widgets.md)

A rota de Widgets foi ampliada com as seções de tabelas, arquivos, listas, comércio, usuários, feed, erros, formulários e cartões complementares dos novos prints. As demonstrações antigas do Modelo UI foram retiradas dessa rota. [Relatório](../reports/frente2-widgets.md)

A coleção passou pela revisão visual dos dois conjuntos de prints, com correção da altura da capa de perfil, das áreas de upload e dos controles dos cartões. Os rótulos principais foram localizados para português. [Revisão e documentação](../reports/frente2-widgets.md#comparação-com-os-dois-conjuntos-de-prints)

O grupo Dashboards contém Original e oito opções que mantêm as rotas e as telas existentes. Os novos conteúdos serão definidos pelo usuário.

Dashboards → Default está integrado à coleção Falcon autorizada e usa os dados demonstrativos e a disposição de cartões da referência.

Dashboards → Analytics usa os cartões, gráficos, mapa, tabelas e controles do Falcon 3.26.0 com a paleta e a tipografia do Modelo UI. A cobertura desta rodada inclui renderização em desktop e celular nos dois temas, abas de audiência, paginação das páginas e menu de sessões por navegador.

Default e Analytics têm títulos em português do Brasil. Dashboards → CRM oferece os indicadores, a previsão e o funil de negócios, o mapa de sessões, a lista de tarefas e a tabela de leads da referência. O teste dedicado confere as abas de gráficos, as tarefas, a seleção em lote e o menu pelo teclado.

Os dashboards E Commerce, LMS e Management usam o conteúdo do Falcon autorizado. A verificação dirigida cobre a legenda, a paginação e a seleção coletiva de compras, as abas e os gráficos do LMS e o mapa, o calendário, o diálogo e as tarefas de Management. As ações simuladas da referência, como o envio rápido de um compromisso, mantêm seu comportamento demonstrativo.

SaaS e Support Desk incorporam a referência Falcon autorizada. A regressão cobre mudança de mês, comparação de receita e menu de transações no SaaS, além de gráficos, tarefas, seleção coletiva, paginação e alternância entre tabela e cartões no Support Desk.

O menu lateral apresenta 216 opções em sua árvore, incluindo Original, com a ordem do Falcon 3.26.0. Nove destinos demonstrativos de Multi level exibem apenas o título. As páginas existentes mantêm seus endereços, incluindo as rotas do Modelo UI disponíveis pelo catálogo e pela busca.

O menu usa rótulos em português. Calendário e Chat usam a estrutura da referência, com conteúdo e controles localizados. A regressão cobre troca de visualização, criação e consulta de compromissos e troca de conversa, emoji, envio e recuperação de mensagens. O chat é uma demonstração local.

O tema escuro usa o fundo e as superfícies do Falcon 3.26.0 na biblioteca e nos painéis incorporados. Caixa de entrada, Detalhes da mensagem e Redigir estão em português, com a identidade Modelo UI. A verificação cobre filtro de mensagens não lidas, abertura, resposta, envio simulado e recuperação após recarregar.

Eventos, Comércio eletrônico, Ensino on-line e Kanban incorporam 22 telas do Falcon 3.26.0. A cobertura desta entrega inclui carregamento em desktop e celular nos dois temas, publicação local de um evento de teste, abas de produto, alteração de quantidade, abertura de curso e persistência de um cartão no Kanban. Os sistemas anteriores seguem nas rotas de versão local.

## Social e Central de suporte

As 11 páginas dos dois menus foram incorporadas a partir do Falcon 3.26.0, com interface em português e identidade do Modelo UI. Os registros anteriores continuam acessíveis em rotas locais. Mantém-se a classificação parcial. A biblioteca e as páginas incorporadas aguardam os estilos antes de revelar o conteúdo.

## Página inicializadora e apresentação

Os dois itens do menu **Páginas** incorporam o conteúdo localizado de Starter e Landing do Falcon 3.26.0. O acesso aguarda o CSS compartilhado e o tema acompanha a biblioteca. Entrar e cadastrar na apresentação são simulações. Os fluxos registrados anteriormente para a frente 5 seguem acessíveis nas rotas com prefixo `#/local-`.

## Autenticação incorporada

Os 23 itens do menu Autenticação seguem a organização da referência Falcon 3.26.0, com textos e controles em português, identidade Modelo UI, temas compartilhados e espera pelo CSS. As versões locais anteriores continuam disponíveis para os sete fluxos em três variantes e para o Assistente. Os formulários continuam demonstrativos, inclusive acesso social e cobrança. A revisão de equivalência dos novos documentos é parcial.

## Usuário, Preços e Perguntas frequentes

Perfil, Preferências, Planos de demonstração, Comparação de planos e as três FAQs foram incorporados da referência autorizada com interface em português. A revisão cobre interações demonstrativas e o estado inicial em desktop e celular nos dois temas. A equivalência integral permanece parcial.

## Erros, Diversos e Layouts

Os nove itens dos três menus usam páginas localizadas conforme a referência autorizada. As demonstrações de layout compartilham o conteúdo e os gráficos do painel Padrão. Convites e associações são operações locais. As versões anteriores continuam disponíveis em rotas com prefixo `#/local-` e a revisão de equivalência dos novos documentos permanece parcial.

As quatro opções de Layouts agora alteram a estrutura global e recarregam o documento principal. A navegação usa os grupos compartilhados da biblioteca e mantém a variante escolhida entre páginas.

A revisão visual alinhou o contêiner, as barras superiores e o painel de cada variante de Layouts. Módulos abre em quatro colunas. O layout combinado inclui todos os grupos na lateral e no topo em desktop.

## Menu Formulários

As 17 páginas do menu foram adaptadas da referência Falcon 3.26.0 autorizada, com suas demonstrações em português e integração visual ao Modelo UI. A [revisão de Formulários](../reports/formularios-referencia.md) descreve as rotas e os limites da validação.

## Menus Tabelas e Gráficos

As 15 rotas canônicas apresentam as demonstrações da referência autorizada Falcon 3.26.0 em português e com a identidade do Modelo UI. A [revisão dos dois menus](../reports/tabelas-graficos-referencia.md) registra os estados exercitados e os testes de renderização.
