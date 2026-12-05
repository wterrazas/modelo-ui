# Frente 3 — Dashboards

A frente reúne sete páginas no Falcon 3.26.0. O painel registra 43 critérios, incluindo os indicadores, filtros, gráficos, tabelas e destinos de cada página. A análise de equivalência integral de cada dashboard continua parcial.

| Dashboard | Rota local | Critérios mapeados |
| --- | --- | --- |
| Analytics | `#/analytics` | 7 |
| CRM | `#/crm` | 6 |
| Comércio eletrônico | `#/comercio` | 6 |
| Aprendizagem | `#/lms` | 6 |
| Gestão de projetos | `#/gestao` | 6 |
| SaaS | `#/saas` | 6 |
| Central de suporte | `#/suporte` | 6 |

Em Analytics, o filtro de período atualiza tanto a série mensal quanto a distribuição por canal. O teste por teclado alternou de seis para três meses e voltou para seis. Conferiu a quantidade de linhas da tabela, os percentuais dos três canais e o anúncio de status. A revisão foi executada em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro, com axe na página. [Referência de Analytics](https://prium.github.io/falcon/v3.26.0/dashboard/analytics.html)

Os demais critérios seguem abertos no painel. Para repetir o fluxo já verificado, execute `npm run build` e `python scripts/verify-widgets.py`.

## Lote de 39 verificações adicionais

A rodada acrescentou blocos específicos aos sete Dashboards. Os exemplos usam dados fictícios e reaproveitam os componentes de série, tabela, filtros, receita e atribuição já exercitados em Widgets. A revisão usou Chromium em 1440 × 900 e 390 × 844, com temas claro e escuro, navegação por teclado e auditoria axe.

| Dashboard | Total verificado | Fluxos exercitados nesta rodada |
| --- | ---: | --- |
| Analytics | 7/7 | Indicadores de engajamento e suas variações, audiência por navegador, país e dispositivo, metas e conversão. Troca de período de campanhas, ordenação de páginas e recorte de horário. Abertura das três sugestões em gráficos e mapa. |
| CRM | 5/6 | Troca de período dos novos contatos, usuários e leads, participações por canal, mudança de janela do funil e leitura dos volumes e taxas, seleção de região e duração de chamadas. Conclusão de tarefa e abertura e recolhimento do contato. |
| Comércio eletrônico | 5/6 | Totais e variações, alternância entre fatias de produto e mercado, expedição e reembolsos, etapas do funil, produtos em destaque, seleção em lote e arquivamento fictício de compras. Comparação de vendas por ponto e retorno de clientes. |
| Aprendizagem | 6/6 | Indicadores, metas, matrículas por canal e taxa, filtro de cursos gratuitos e pagos, ordenação por avaliação, mudança de região, palavras-chave e gastos. Abertura e recolhimento dos detalhes e navegação ao catálogo de cursos. |
| Gestão de projetos | 5/6 | Cadastro fictício de reunião a partir do atalho e navegação para equipe e processos. Comparação do progresso por período, mudança do recorte de localidades, tabela de equipes e projetos, atividade ordenada e projetos em andamento. |
| SaaS | 6/6 | Indicadores, mês da receita e alternância de séries, velas com valores e previsões, usuários, seleção de metadados do arquivo, banda economizada, navegação para planos e arquivamento individual com atualização do total. |
| Central de suporte | 6/6 | Totais por situação, prioridade e satisfação, quatro estados em quatro divisões de chamados, seleção e atribuição de responsável, abertura e recolhimento dos detalhes mantendo a situação da fila acessível. |

Os três critérios pendentes cobrem previsão de oportunidades por responsável no CRM, ida aos detalhes de produto ou pedido e retorno no dashboard de Comércio eletrônico, e navegação na agenda com tarefas em Gestão de projetos. As classificações de equivalência integral continuam parciais por página.

Para repetir a revisão do lote, execute `npm run build` e `python scripts/verify-dashboards.py` na raiz do projeto.

## Fechamento dos três critérios

- **CRM.** Alterar período e responsável atualiza previsão, oportunidades fechadas, meta e progresso. A revisão conferiu totais de duas equipes e o valor do progresso.
- **Comércio eletrônico.** Os atalhos abrem produto em foco e pedido recente. A página de detalhe traz retorno explícito ao painel. Foram conferidos preço, retorno e estado sem pedidos.
- **Gestão de projetos.** A lista permite concluir e reabrir uma tarefa. A partir do atalho, foram exercitadas navegação da agenda, troca para modo semanal, criação de compromisso e retorno ao painel.

Os três fluxos passaram por teclado em desktop e celular, nos temas claro e escuro. A frente chegou a 43 de 43 critérios mapeados verificados. A classificação de equivalência integral segue conforme a auditoria por página.
