# Histórico das decisões

| Marco | Decisão ou entrega |
| --- | --- |
| Pedido inicial | Construir a biblioteca a partir do HTML aprovado, manter a identidade Banpará e usar o Falcon 3.26.0 como referência para descoberta e demonstrações. |
| v0.14.0 | A revisão de checkout passou a incluir entrega, pagamento fictício, cupom e total discriminado. Foram pareadas capturas de desktop e celular das 208 páginas de referência. |
| v0.15.0–v0.16.0 | A revisão manual em desktop avançou primeiro a 104 das 208 páginas e depois a 208. O percentual se referia à revisão estrutural do estado inicial. |
| v0.17.0–v0.18.0 | A revisão em celular chegou a 208 das 208 páginas em 390 × 844. O menu móvel recebeu gerenciamento de foco. A agenda ganhou navegação por setas e retorno de foco. A suíte passou a verificar os destinos internos no conteúdo inicial. |
| v0.19.0 | Os fluxos de autenticação móvel foram testados nas três variantes. O login ganhou diálogo e a agenda passou a ajustar duração em passos de 15 minutos. |
| Publicação privada | A prévia temporária do Cloud retornou 503 para o usuário. O projeto passou a ter acesso privado pelo Sites, com implantação apenas da distribuição estática. |
| Correção visual | O usuário apontou queda de qualidade nos gráficos novos. Pediu que **todos** os componentes seguissem o padrão visual da primeira página, inclusive gráficos, tabelas e formulários. Esse padrão vale para cada avanço posterior. |
| v0.20.0 | Estilos compartilhados, hierarquia dos gráficos, comandos secundários das tabelas e campos dos formulários foram alinhados ao protótipo. |
| v0.21.0 | Os painéis reutilizaram o gráfico de linhas aprovado, com período, tabela e CSV. Analytics e SaaS ganharam roscas com valores em texto. |
| v0.22.0 | O formulário em etapas ganhou progresso, revisão editável por seção, confirmação e reinício, com foco e validação testados. |
| Transferência | O usuário pediu a continuidade no workspace Business **Time de Desenvolvimento**, preservando código, contexto e evidências. A aplicação permanece na v0.22.0. |
| Continuidade no Business | A vista diária da agenda passou a oferecer ajuste direto de término por arraste, toque e teclado para compromissos com horário definido. O ajuste reutiliza a gravação local protegida por Web Locks e a verificação de conflitos entre abas. |
| Agenda semanal | Os compromissos ficaram agrupados por dia, com ajuste direto de término e movimentação entre datas testados no mesmo fluxo. Os botões de dia usam datas compactas, com a data completa no nome acessível. |
| Edição de séries | Barras e linhas ganharam edição de valores fictícios em diálogo, com validação de inteiros de 0 a 100, recuperação do valor original e atualização do Canvas, da consulta em tabela e do CSV. A edição fica limitada à visita à demonstração. |
| Validação de formulário | A página de validação ganhou resumo de erros com foco, atalhos para os campos e mensagens associadas que desaparecem após a correção. A reabertura imediata do diálogo de acesso passou a conservar o formulário e os dados preenchidos. |
| Validação de datas e máscaras | Seleção de datas e máscaras de CEP e telefone passaram a reutilizar o resumo de erros. A data final é revalidada quando a inicial muda. A suíte cobre períodos de um dia e telefones com oito ou nove dígitos após o DDD. |
| Retomada no Codex Cloud | A base de desenvolvimento passou a reunir os avanços do Business na branch `main`. O guia documenta a instalação e a primeira tarefa. Os testes e capturas compartilham a seleção de Chromium e a validação de retomada fica registrada em `reports/`. |
| Correção por teclado em máscaras e datas | CEP e telefone passaram a apagar o dígito adjacente ao separador na direção de Backspace ou Delete. A edição do campo **Fim** deixou de reatribuir a data mínima a cada tecla. Os três formulários foram exercitados em dois tamanhos e nos dois temas e seguem com correspondência parcial. [Revisão dos estados](../reports/formularios-estados.md). |
| Menu lateral unificado | A navegação passou a reunir as rotas e as âncoras no menu do protótipo, com ícones, cor de texto do tema e grupos expansíveis. O menu abre a categoria da rota atual. |
| Ícones do menu lateral | Cada categoria, rota e âncora passou a usar um ícone relacionado ao seu assunto, com a fonte Bootstrap Icons local. |
| Feedback positivo em validação | Em `#/validacao`, a primeira tentativa de envio ativa as mensagens por campo. As mensagens acompanham as correções e as edições seguintes, e a confirmação geral é limpa quando um valor muda. |
| Períodos predefinidos | Em `#/data`, os atalhos **Hoje**, **Últimos 7 dias** e **Mês anterior** preenchem as datas locais do período. Os dois campos continuam editáveis e a confirmação passa pela validação da ordem. |
| Máscara de data | Em `#/mascara`, a data fictícia opcional recebe barras durante a digitação e valida dias, meses e anos bissextos. A correção junto às barras usa o mesmo comportamento de teclado do CEP e do telefone. |
| Máscara de hora | Em `#/mascara`, a hora fictícia opcional recebe os dois-pontos durante a digitação e valida horas, minutos e segundos no formato de 24 horas. |
| Máscara monetária | Em `#/mascara`, o valor em reais aceita vírgula ou ponto na digitação, colagem de valores formatados em reais e limite de R$ 999,99. |
| Máscara de hora em 12 horas | Em `#/mascara`, o campo opcional de 12 horas formata os dois-pontos e o período em maiúsculas e valida hora, minutos, segundos e AM ou PM. |
| Validação de URL | Em `#/mascara`, o campo opcional aceita endereços HTTP e HTTPS completos. A validação ocorre no formulário e preserva maiúsculas e minúsculas do endereço. |
| IPv4, cartão fictício e telefone dos EUA | Em `#/mascara`, o campo IPv4 valida octetos, o cartão fictício agrupa 16 dígitos e o telefone dos EUA aceita os formatos nacional e internacional com +1. |
| Seleção e aceite obrigatório | Em `#/validacao`, um exemplo independente passou a validar seleção de área e confirmação de uso fictício com resumo navegável e mensagens por campo. |
| Hora e data com hora | Em `#/data`, um exemplo independente passou a usar controles nativos com segundos e validação por campo. |
| Calendário de intervalo | Em `#/data`, o mesmo calendário passou a preencher **Início** e **Fim** com duas escolhas, incluindo ordem inversa, intervalos de um dia e navegação por teclado entre meses. |
| Validação com tooltips | Em `#/validacao`, um exemplo separado acrescentou balões de erro e sucesso ligados aos campos, com resumo navegável e espaço reservado pelo fluxo da página. |
| Períodos personalizados | Em `#/data`, um período válido pode ser salvo com nome e reaplicado enquanto a demonstração estiver aberta. Salvar com o mesmo nome atualiza o atalho. |

| Localização do calendário | O calendário de intervalo passou a exibir português do Brasil, inglês do Reino Unido e bengali, com semana, dias e nomes acessíveis localizados. A troca preserva o intervalo e os valores internos. |

| Limites de agendamento | A revisão do Date Picker encontrou exemplos sem restrição mínima ou máxima declarada. A página local ganhou um formulário separado para validar datas de hoje até 30 dias depois, com mensagens distintas para cada limite. |

| Seleção múltipla de arquivos | A comparação com File Uploader levou a arraste local, miniaturas e motivos de recusa por arquivo. A remoção por teclado devolve o foco à ação vizinha ou ao seletor. |

| Seleção única de arquivo | A seleção válida substitui o arquivo anterior. O exemplo preserva o arquivo após recusa e devolve o foco ao seletor após remoção. |

| Envio simulado | A seleção única passou a demonstrar progresso, falha reproduzível e nova tentativa. A substituição ou remoção do arquivo encerra a tentativa em andamento. |

| Envio simulado por arquivo | A seleção múltipla passou a exibir progresso independente. Uma falha ou remoção mantém o estado dos outros arquivos. |

| Envio simulado em lote | O comando da seleção múltipla inicia pendências e repete falhas, preservando arquivos em andamento e concluídos. |

| Cancelamento do envio simulado | Uma tentativa pode ser encerrada com o arquivo ainda selecionado e o foco retorna à ação de nova tentativa. |

| Colagem de telefone brasileiro | A máscara trata o prefixo explícito +55 na colagem integral e valida números longos preservando os dígitos para correção. |

| Colagem de CEP e data | As máscaras mantêm os dígitos excedentes visíveis, e o formulário sinaliza o formato antes da confirmação. |

| Colagem de horários | As máscaras de 12 e 24 horas mantêm dígitos excedentes e permitem editar o horário pelo resumo. |

| Colagem de valores em reais | O campo monetário reconhece milhares e mantém a posição do cursor em relação aos caracteres preservados. |

| Colagem de URL e IPv4 | A URL valida a estrutura e remove espaços externos na colagem. O IPv4 remove espaços externos e converte vírgulas em pontos. |

| Colagem de cartão fictício e telefone dos EUA | O cartão preserva letras para correção, e o telefone reconhece o prefixo 1 em números completos colados. |

| Navegação e correção no calendário | A seleção de período ganhou navegação anual, retorno a hoje, cancelamento e fechamento por Escape. Os atalhos personalizados passaram a ter remoção com retorno de foco. |

| Calendário de agendamento | A seleção única passou a respeitar os limites nativos, preservar a edição manual, oferecer limpeza e manter idioma independente do calendário de intervalo. |

| Seletor combinado de data e hora | O calendário prepara dia e horário com segundos antes de aplicar. A hora local preenche o campo independente. |

| Seletor de hora | A hora independente ganhou seleção com aplicação explícita e Escape. Os dois seletores passaram a oferecer ajuste em passos de cinco minutos e limpeza. |

| Apresentação de data e hora | As prévias em edição e preenchidas seguem a localidade do seletor mantendo os valores ISO locais. |

| Abertura e correção dos seletores | A abertura passou a preparar o estado antes da primeira interação. Os campos de hora e data com hora ganharam limpeza independente com retorno de foco. |

| Ações de período e agendamento | O período passou a oferecer inversão, redução a um dia, limpeza e duração inclusiva. O calendário de agendamento ganhou navegação ao limite final sem aplicar a data. |

| Editor Markdown | O exemplo passou a aplicar títulos e listas e alternar negrito e itálico por teclado, com prévia local. |

Os marcos até a transferência registram o desenvolvimento no workspace pessoal. O snapshot da transferência é o primeiro commit do repositório Git de desenvolvimento.

- Ao retomar a `main` no Cloud, foi adicionada a limpeza independente dos três exemplos em `#/validacao`, com retorno de foco e reinício da validação.

- O prefixo do identificador passou a compartilhar a borda de validação do campo. O aceite recebeu cores de feedback nos dois temas e manteve o destaque de foco.

- A faixa dupla ganhou uma representação visual do intervalo e restauração dos valores 20–80. Os resumos de validação receberam nomes próprios por formulário, resolvendo a ocorrência de regiões com o mesmo nome.

- A faixa dupla passou a usar uma única trilha com marcações, clique no ponto mais próximo e arraste por mouse ou toque. Ao arrastar pontos coincidentes, a direção inicial determina o limite que será ajustado.

- A faixa simples ganhou escala numerada, trilha preenchida até o valor atual e variantes independentes em verde e âmbar. A restauração repõe os três valores iniciais.

## Painel de andamento

O catálogo passou a expor os indicadores reais do inventário e as entregas registradas no Git em uma página vinculada à Documentação. A visão geral permanece estável durante a comparação histórica. O histórico usa relatórios versionados por commit e mantém separadas a contagem de verificações e a equivalência integral.

O painel ganhou um Site independente, publicado na raiz do próprio domínio. O build da biblioteca deixou de incluir a página e o atalho na Documentação. Ambos os Sites partem da mesma `main`, com comandos de build e manifestos de publicação próprios.

O editor ganhou comandos de lista numerada e citação, com prévia semântica e preservação da seleção. A regra de publicação passou a exigir a atualização do painel e a publicação dos dois builds a cada commit no Sites da sessão logada no momento.

O painel passou a detalhar critérios verificados e pendentes por página, com links para as evidências. A visão de cada frente mostra o total de critérios conhecidos e quantas páginas entraram no cálculo.

O painel recebeu o mapa das 109 referências da frente 1, organizado por família. Cada página tem critérios, acesso à referência e à rota local, além de evidência quando há verificações registradas. A visão geral usa o novo escopo de 467 critérios.

As 12 páginas de gráficos receberam coleções de exemplos com Chart.js, D3 e ECharts. Os 60 exemplos novos e os quatro critérios anteriores fecharam o mapa da família em 64 de 64. O painel mostra o total verificado junto ao nome de cada família.

A frente 1 ampliou os catálogos de ícones e acrescentou exemplos de indicadores, um mapa Leaflet local, as onze variações de tabelas básicas, paginação numerada e carregamento JSON. A rodada também registrou testes de formulários, componentes e utilitários CSS.

O contador recebeu formatos inteiro, decimal e monetário. Os fluxos de contador e texto animado foram verificados com e sem preferência por movimento reduzido. O roteiro passou a registrar que o mapeamento das 99 páginas das frentes seguintes vem após a conclusão da frente 1.

Os exemplos de Utilitários CSS receberam opacidade de texto, exibição por largura de tela e na impressão, altura relativa ao painel e medidas relativas à janela. Os nove critérios das três páginas foram registrados após os testes.

As demonstrações de bordas e fundos foram ampliadas e os 13 critérios mapeados das duas páginas foram verificados em Chromium.

A demonstração de Flexbox ganhou 20 variantes, cobrindo os 13 critérios mapeados da página. Os fluxos foram verificados por teclado nos dois temas e larguras.

A revisão de links, posicionamento, tipografia e alinhamento vertical concluiu os 21 critérios restantes de Utilitários CSS.

Foram ampliadas e verificadas as demonstrações de acordeão, alertas, badges, recolhimento, progresso e carregamento. As seis páginas fecharam 24 critérios do painel.

As prévias de navegação ganharam controles de aparência, recolhimento, filtro e HTML. A trilha recebeu três separadores, as abas receberam cápsulas e a paginação recebeu opções de ícone, tamanho e alinhamento. A revisão corrigiu a seleção de seção ao voltar ao topo do índice de rolagem e verificou 39 critérios.

As coleções de botões e cartões ganharam as variantes mapeadas. Foram acrescentados exemplos de modal com fundo estático, dica, popover e conteúdo longo, além das quatro posições e do fundo estático da gaveta. A revisão verificou 32 critérios.

Foram acrescentados estado parcial em caixas de seleção, interruptor, opções de tamanho dos seletores, rótulos flutuantes em texto longo e seleção e validação acessível da unidade principal. A revisão verificou 15 critérios.

A rota `#/campos` recebeu exemplos de tamanhos, leitura, arquivo e sugestões. Cinco critérios passaram em Chromium nos dois tamanhos e temas. [Evidências](../reports/formularios-controles.md)

Uma revisão de 23 páginas ampliou as variantes de Componentes e Formulários e verificou 102 critérios da frente 1 em duas larguras e dois temas. O painel chegou a 95,1%. [Evidências por rota](../reports/frente1-variantes.md).

A revisão final acrescentou variantes de interação, submeteu os formulários e verificou mais 16 critérios. [Evidências e sete critérios pendentes](../reports/frente1-fechamento.md).

O mapa regional recebeu integração opcional com a Maps Embed API e link para o panorama público. Foram registrados os retestes de vídeo e os comandos do editor Falcon.

O usuário adiou sete pendências da frente 1 e iniciou a frente 2. A página Widgets recebeu critérios por conjunto funcional e um cartão de receita com comparação por mês.

O lote de Widgets implementou exemplos de métricas, séries e tabelas, reutilizou rotas de comércio e colaboração, e verificou 29 critérios em quatro combinações de tela e tema.

Os quatro critérios finais de Widgets passaram. Foram mapeadas as sete páginas de Dashboards e verificada a atualização sincronizada do filtro em Analytics.

Foram montados blocos específicos para os sete Dashboards, com reutilização dos widgets de receita, séries, tabelas e atribuição de chamados. A rodada acrescentou 39 verificações e levou a frente 3 a 40/43.

O fechamento de Dashboards cobriu previsão por responsável no CRM, detalhes com retorno no Comércio eletrônico e agenda e tarefas em Gestão de projetos. O fluxo da agenda abriu as verificações de Aplicações.

Foram verificadas a agenda, chat, rotas de comércio e aprendizagem, caixa postal, eventos, Kanban e mural. A frente Aplicações chegou a 80 de 114 critérios verificados.

O fechamento de Aplicações incluiu nível do curso, lista e ações de eventos, vínculos entre mural e atividade, estados de equipes e notificações, além da navegação, filtros e relatório de suporte. A frente chegou a 114/114. A frente Páginas abriu com três verificações na confirmação de e-mail em card.

Foram mapeadas as 36 páginas da frente 5 com 175 critérios. O painel ganhou grupos por família para facilitar o acompanhamento. Foram preservadas as três verificações registradas na confirmação de e-mail em card. [Frente 5](../reports/frente5-paginas.md)

A frente 5 chegou a 100/175 critérios. Foram verificados 97 critérios adicionais nas variantes de autenticação. O bloqueio de sessão passou a identificar a pessoa fictícia e a explicar como retomar o acesso. [Frente 5](../reports/frente5-paginas.md#rodada-de-autenticação)

A frente Páginas concluiu 175/175 critérios. A rodada verificou as 75 pendências e completou controles locais de autenticação, páginas de erro, navegação da privacidade, convites, preços, perfil e preferências. [Frente 5](../reports/frente5-paginas.md#fechamento-dos-75-critérios)

A suíte de autenticação em celular passou a localizar o campo de e-mail pelo rótulo exato após a inclusão da opção de lembrar o e-mail.

Demonstrações foi mapeada em 42 critérios para sete páginas. Foram verificados 21 critérios, e as variantes em card, invertida e em destaque voltaram a aplicar seus estilos de menu. [Frente 6](../reports/frente6-demonstracoes.md)

Demonstrações concluiu os 21 critérios restantes e chegou a 42/42. Documentação foi mapeada em 40 critérios para oito páginas. [Documentação](../reports/frente7-documentacao.md)

- A verificação da documentação em clone limpo levou à atualização do início rápido, dos atalhos técnicos e dos comandos separados de build e prévia da biblioteca e do painel.

- A frente 7 foi concluída com 40/40 critérios após a revisão de Configuração, Tema escuro, Plugins, Estilos, Arquivo de design e FAQ. A verificação prática usou um clone descartável para adicionar rota e ajustar o CSS.

- Com o item 1 adiado, a auditoria do item 2 registrou 104 páginas, passou a aparecer separadamente no painel e acrescentou dois comportamentos de exibição em telas médias e dois modos de alinhamento de texto.

- A auditoria do item 2 incorporou 52 referências e chegou a 156/208. Na barra superior dupla, a navegação de volta passou a restaurar o filtro, a seção e o destino ativo.

- A auditoria do item 2 passou a 202/208 com o terceiro lote. A verificação incluiu a consulta da fila por teclado no Índice e a ordenação das versões no Histórico.

- A primeira rodada de equivalência integral confirmou oito utilitários CSS e passou a gerar a classificação do inventário a partir da matriz de verificação.

- A segunda rodada de utilitários ampliou a equivalência integral para 13 páginas com variantes responsivas e de impressão, foco e posicionamento.

- A terceira rodada confirmou mais 20 páginas. Foram acrescentados links de seção persistentes, contagem com formatos e duração, transferência entre listas, avaliação fracionária e controles de interação em gráficos.

- A quarta rodada confirmou mais 15 páginas. Foram completados estados de navegação, revelação de imagens, sobreposições, busca aproximada, animação de texto, seleção de emojis, faixas fracionárias e coleções de ícones.

- A quinta rodada confirmou mais 17 páginas. Foram revistos guias de configuração e build, controles de tema, recuperação de erros, histórico, paginação, grupos, avatares, carregamento, carrossel e hierarquia.

- A sexta rodada confirmou mais 13 páginas de autenticação. A recuperação passou a abrir o aviso com o destinatário da demonstração e a manter a variante até a redefinição.

- A sétima rodada acrescenta os fluxos de acesso e cadastro nas três apresentações, o encerramento em card e tela dividida, as variantes de dez utilitários e o feedback de utilidade no FAQ em lista. [Relatório](../reports/equivalencia-integral-rodada-7.md)

- A oitava rodada confirmou dez componentes, incluindo a barra inferior acionada por rolagem, o aviso temporário com expiração e as variantes de cards, indicadores e links de navegação. [Relatório](../reports/equivalencia-integral-rodada-8.md)

- A nona rodada confirmou doze componentes, incluindo posicionamento de notificações, modos de gaveta, seletor responsivo da navegação e escurecimento das barras ao rolar. [Relatório](../reports/equivalencia-integral-rodada-9.md)

- A décima rodada confirmou 28 páginas. Acrescentou variações de faixa e formulário em etapas, diálogos de perguntas e convites e a montagem sob demanda do vídeo incorporado. [Relatório](../reports/equivalencia-integral-rodada-10.md)

- A décima primeira rodada confirmou 16 aplicações. Acrescentou filtros e exportação nas listas de pedidos e clientes, especificações e avaliações de produtos, impressão de fatura e dados locais de modalidade e ingresso de eventos. [Relatório](../reports/equivalencia-integral-rodada-11.md)

A décima segunda rodada implementou prévia e preço de cursos, mensagens locais em chamados, agrupamento por prioridade nos relatórios e busca na atividade social. As 19 confirmações levaram o inventário a 183/208. [Relatório](../reports/equivalencia-integral-rodada-12.md)

A décima terceira rodada revisou as 25 referências remanescentes. A verificação consolidou 20 confirmações e registrou as pendências de aparelho físico, leitor de tela, ferramentas do editor e Street View. O editor recebeu desfazer, refazer e inserção de imagem, tabela e vídeo de exemplo. [Relatório](../reports/equivalencia-integral-rodada-13.md)

A homologação transversal ganhou medição no painel. A revisão corrigiu o retorno de foco nas extremidades dos diálogos e a aparência de campos nativos de data e hora no tema escuro. O manual de 2019 e o escopo de localização foram registrados. [Relatório](../reports/homologacao-transversal.md)

O item 3 fechou em 100% após ampliar a revisão visual, conferir anúncios reais do Orca e aplicar a versão da marca publicada pelo Banpará em fundo escuro. O painel recebeu a medição restante dos quatro itens. [Relatório](../reports/homologacao-transversal.md)

O usuário autorizou encerrar os itens 1 e 2 com as verificações restantes dispensadas. O painel passou a contabilizar esse aceite no percentual de tarefas restantes. [Registro do aceite](../reports/aceite-itens-1-2.json)

O item 4 recebeu a auditoria Lighthouse em produção nos dois Sites ativos. A incorporação do inventário no HTML eliminou o deslocamento observado no painel. O status de publicação original continua condicionado às permissões do conector. [Relatório](../reports/distribuicao-business.md)

A sessão Business recuperou acesso de edição aos projetos originais, publicou os dois builds e verificou seus endereços autenticados. O item 4 passou de 2/4 para 4/4. [Relatório](../reports/distribuicao-business.md)

O menu Dashboards passou a reunir a página inicial sob Original e os oito painéis com os rótulos solicitados. No celular, a abertura do menu direciona o foco ao primeiro controle, o grupo Dashboards.

O Default recebeu os cartões, gráficos e tabelas da referência Falcon 3.26.0 autorizada. A integração usa a paleta e a tipografia do Modelo UI.

## Dashboard Analytics

O Analytics passou a incorporar as quatro fileiras da referência Falcon 3.26.0 autorizada. O Default e o Analytics compartilham a sincronização de tema, a tipografia e a adaptação ao espaço do conteúdo da biblioteca. A regressão exercita abas, paginação e menu com o teclado.

## Dashboard CRM e títulos em português

Os títulos do Default e do Analytics foram localizados para português do Brasil, padrão registrado para os demais dashboards. O CRM passou a exibir os cartões, gráficos, mapa e tabelas do Falcon 3.26.0 com cores e tipografia do Modelo UI.

## E Commerce, LMS e Management

Os três painéis passaram a incorporar os cartões e controles do Falcon 3.26.0, com os títulos em português e as cores e a tipografia do Modelo UI. O CRM compartilha o mesmo tratamento dos pontos de quebra. Os links com correspondência na biblioteca abrem a demonstração local.

## SaaS e Support Desk

Os dois painéis passaram a incorporar as páginas do Falcon 3.26.0 com os títulos em português e o padrão de cores e tipografia do Modelo UI. A comparação de meses do SaaS ganhou botões operáveis por teclado.

## Menu lateral do Falcon 3.26.0

A navegação anterior foi substituída pela árvore da referência, com os grupos App, Pages, Modules e Documentation. O menu reaproveita as rotas existentes, conserva Original em Dashboards e usa fontes, cores e ícones do Modelo UI. Os itens sem destino no exemplo Multi level foram cadastrados com páginas vazias.

## Menu em português, Calendário e Chat

Os rótulos do menu foram localizados e os dois aplicativos passaram a usar a estrutura autorizada do Falcon 3.26.0, com fonte, cores e marca do Modelo UI. As rotas Agenda local e Chat local preservam as implementações e o armazenamento anteriores.

## Tema escuro e E-mail

As superfícies escuras passaram a compartilhar a paleta do Falcon 3.26.0 a partir de `design-tokens.json`. As páginas de caixa de entrada, detalhes e redação foram incorporadas e localizadas para português do Brasil. A caixa postal local anterior segue acessível para os fluxos de rascunho, favoritos e restauração.

## Eventos, Comércio eletrônico, Ensino on-line e Kanban

As 22 rotas do menu foram ligadas aos layouts autorizados da referência. Os arquivos de aplicativo reutilizam a integração de tema e tipografia existente, com ativos locais, interface em português e simulações no navegador.

## Aplicações Social e Central de suporte

Foram incorporadas quatro páginas de Social e sete da Central de suporte. O build passou a incluir uma proteção contra a exibição prematura de conteúdo sem estilo na biblioteca e nas páginas incorporadas.

## Starter e Landing

Foram incorporadas a Página inicializadora e a Apresentação da biblioteca no menu Páginas. A apresentação usa prévias do painel Modelo UI, textos em português, navegação para as rotas locais e cadastro demonstrativo.

## Autenticação em três variantes

Foram incorporados os 21 fluxos das variantes Simples, Cartão e Tela dividida, o Assistente de quatro etapas e o Modal de cadastro. Os formulários usam dados demonstrativos, e a biblioteca mantém os fluxos locais anteriores em rotas com o prefixo `#/local-`.

## Usuário, Preços e Perguntas frequentes

Foram incorporados sete destinos de Páginas. Perfil e Preferências compartilham os dados demonstrativos locais. Preços ganhou alternância mensal e anual, e as FAQs incluem acordeão, avaliação de utilidade e envio simulado de perguntas.

## Erros, Diversos e Layouts

Foram incorporadas as páginas 404 e 500, associações, convites e privacidade. O build passou a gerar os quatro layouts da referência a partir do painel Padrão, com navegação vertical, horizontal, superior dupla e combinada.

A seleção de layout passou a aplicar a variante ao site inteiro. Os quatro documentos aninhados deram lugar à navegação global e ao painel Padrão compartilhado.

Foram alinhados o cabeçalho, o painel e os menus em colunas dos quatro layouts aos prints do Falcon 3.26.0. A estrutura global e os destinos em português seguem compartilhados com a biblioteca.

## Formulários na biblioteca

As rotas de Formulários passaram a apresentar as demonstrações da referência autorizada com o padrão do Modelo UI. O assistente de formulários ganhou rota própria para preservar seus quatro exemplos e o assistente de autenticação. As demonstrações anteriores ficaram acessíveis por `#/local-`.

## Tabelas e Gráficos na biblioteca

As três páginas de Tabelas e as doze de Gráficos passaram a abrir as demonstrações da referência autorizada na estrutura do Modelo UI. Os laboratórios anteriores ficaram disponíveis nas rotas locais. A localização incluiu listas, ações, controles, nomes de séries e o formato de apresentação dos dados fictícios dos pedidos.
