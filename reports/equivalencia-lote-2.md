# Equivalência funcional — lote de 52 referências

O segundo lote abrange 7 Dashboards, 38 Aplicações e 7 Demonstrações de navegação. As 52 referências são distintas das 104 do primeiro lote. O painel passa a indicar 156 de 208 referências auditadas (75%). O inventário de equivalência integral permanece separado.

A matriz associa cada página à rota local, às quatro capturas de referência e ao relatório funcional correspondente. Os relatórios somam 199 critérios mapeados neste lote. A nova checagem de renderização em Chromium cobriu as 52 referências em desktop e celular emulado, nos temas claro e escuro. Foram 208 combinações sem rolagem horizontal da página. [Matriz deste lote](equivalencia-lote-2.json)

| Família | Referências | Critérios mapeados | Evidências |
| --- | ---: | ---: | --- |
| Dashboards | 7 | 43 | [Indicadores, filtros, gráficos e destinos](frente3-dashboards.md) |
| Aplicações | 38 | 114 | [Agenda, comércio, aprendizagem, comunicação e suporte](frente4-aplicacoes.md) |
| Demonstrações | 7 | 42 | [Menus, estados ativos e painel filtrável](frente6-demonstracoes.md) |

## Ajuste na barra superior dupla

Na demonstração de barra dupla, abrir um destino filtrado na segunda barra e voltar pelo histórico agora restaura a seção, a busca e a indicação do destino ativo. O teste percorre Biblioteca, filtra por Formulários, visita o destino e retorna. Em celular, reabre a barra recolhida para conferir o estado restaurado.

## Reproduzir

1. Rode `npm run build` e `python scripts/verify-equivalence.py --batch 2`.
2. Rode `python scripts/verify-dashboards.py`, `python scripts/verify-applications.py` e `python scripts/verify-demos.py`.
3. Rode `npm test` e `npm run build:andamento`. A contagem consolida os dois lotes e valida a unicidade de cada referência.

O próximo lote pode cobrir Páginas, Documentação, Índice e Histórico, num total de 46 referências. As seis páginas vinculadas às pendências do item 1 seguem adiadas. As evidências dos dois lotes permitem priorizar a verificação de variantes restantes antes de promover qualquer página a equivalência integral.
