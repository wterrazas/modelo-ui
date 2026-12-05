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
