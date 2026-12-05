# Frente 4 — Aplicações

O painel registra 38 páginas e 114 critérios iniciais com base no inventário do Falcon 3.26.0 e nas rotas locais. Os critérios cobrem calendário, chat, comércio, aprendizagem, caixa postal, eventos, Kanban, colaboração social e central de suporte. O mapeamento permite acompanhar cada página individualmente. A equivalência integral continua conforme a auditoria de cada rota.

## Primeira verificação

Na agenda em `#/calendario`, o teste abriu a rota pelo atalho de Gestão de projetos. Avançou o mês, mudou para a visualização semanal, avançou uma semana e adicionou um compromisso fictício. A lista confirmou o compromisso e o navegador retornou ao dashboard. O teste usou teclado em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. As verificações de edição, persistência e filtragem continuam abertas na frente 4. [Referência da agenda](https://prium.github.io/falcon/v3.26.0/app/calendar.html)

O registro de critérios e o relatório da frente 3 indicam o fluxo já exercitado. Para repeti-lo, execute `npm run build` e `python scripts/verify-dashboards.py`.
