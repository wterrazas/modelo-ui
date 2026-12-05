# Frente 4 — Aplicações

O painel registra 38 páginas e 114 critérios iniciais com base no inventário do Falcon 3.26.0 e nas rotas locais. Os critérios cobrem calendário, chat, comércio, aprendizagem, caixa postal, eventos, Kanban, colaboração social e central de suporte. O mapeamento permite acompanhar cada página individualmente. A equivalência integral continua conforme a auditoria de cada rota.

## Primeira verificação

Na agenda em `#/calendario`, o teste abriu a rota pelo atalho de Gestão de projetos. Avançou o mês, mudou para a visualização semanal, avançou uma semana e adicionou um compromisso fictício. A lista confirmou o compromisso e o navegador retornou ao dashboard. O teste usou teclado em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. As verificações de edição, persistência e filtragem ficaram para a rodada seguinte. [Referência da agenda](https://prium.github.io/falcon/v3.26.0/app/calendar.html)

O registro de critérios e o relatório da frente 3 indicam o fluxo já exercitado. Para repeti-lo, execute `npm run build` e `python scripts/verify-dashboards.py`.

## Lote até 80 critérios

O lote cruza os resultados da suíte geral com os casos complementares de `scripts/verify-applications.py`. A classificação da página continua conforme a auditoria de equivalência integral. Os resultados representam os fluxos locais com dados fictícios.

| Grupo | Critérios verificados | Evidência exercitada |
| --- | ---: | --- |
| Agenda e chat | 6 | Navegação, criação, edição de compromisso, recuperação de horário após recarga, filtros e retorno de foco. No chat, seleção, busca com e sem resultado, histórico local, presença, envio de mensagem e anexo fictícios e estado de leitura. |
| Comércio | 36 | Cadastro e rejeição de duplicado, lista e cards com categoria, ausência de resultados, produto com preço e estoque, seleção e carrinho, quantidade e remoção. Seleção e persistência do perfil de faturamento, fechamento com entrega e cupom, confirmação, listagem, detalhes, cliente, fatura e download. |
| Aprendizagem | 17 | Busca, filtros, lista e cards, criação e bloqueio de duplicado, inscrição, andamento e recarga, área do aluno com e sem cursos, experiência e links do instrutor. O critério de resumo, nível e aulas ficou para o fechamento. |
| Caixa postal | 9 | Validação da composição, resposta, rascunho persistente, envio simulado, abertura de detalhe, troca de estado lido, busca, pastas, seleção individual e em lote, arquivamento, lixeira e restauração. |
| Eventos | 7 | Formulário com categoria, validação de término, salvamento, conferência dos detalhes, alternância de inscrição com recarga e retorno ao evento na agenda. Na listagem, troca de visão, navegação, pesquisa e filtro. |
| Kanban e mural | 5 | Criação, movimento por teclado, prioridade, edição, checklist e comentários com recarga. No mural, validação, postagem fictícia, comentário e reação. |

Os testes complementares usaram Chromium em desktop (1440 × 900) e celular simulado (390 × 844), nos temas claro e escuro. Em cada rota desse roteiro, o teste verifica se a página cabe no viewport e, nas tabelas auditadas, verifica também o axe. A suíte geral cobre os demais fluxos citados na tabela. Para repetir, execute `npm test` e `python scripts/verify-applications.py` após o build.

Naquele ponto, restavam 34 critérios de eventos, aprendizagem, mural, atividade social e suporte.

## Fechamento dos 34 critérios

| Páginas | Critérios verificados | Fluxos exercitados |
| --- | ---: | --- |
| Detalhes do curso | 1 | Abertura pelo catálogo, resumo, nível e lista de três aulas. |
| Lista de eventos | 2 | Busca sem resultados, criação de evento pela lista, abertura do registro salvo, cópia do resumo e confirmação da inscrição. |
| Histórico de atividades e mural | 4 | Ordem das publicações, origem no mural, destino com foco na publicação correta e retorno à atividade. Reação e comentário atualizam os contadores e permanecem após recarga. |
| Equipes e notificações | 6 | Busca com e sem resultados, ativação e remoção de acompanhamento, preferência após recarga, aviso com origem, filtro de não lidos, confirmação e estado vazio. |
| Cards, contatos e detalhes de contato | 9 | Filtros e vazio dos cards, abertura e retorno do chamado, busca de contato por área, lista vazia, perfil da equipe, chamado atribuído e restauração de foco no retorno aos contatos. |
| Atalhos | 3 | Dois grupos de atalhos, quatro destinos acionados pelo teclado e retorno à lista em desktop e celular simulado. |
| Relatórios, tabela e detalhes do chamado | 9 | Busca, filtros, paginação, estado vazio, rolagem da tabela pelo teclado em celular, seleção do chamado, mudança de situação e equipe, histórico, retorno e recarga. A série reflete a atualização e o CSV confere com o recorte filtrado. |

O roteiro complementar roda em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. Ele cobre interações por teclado e persistência local com dados fictícios. Execute `npm run build` e `python scripts/verify-applications.py` para reproduzir. A frente totaliza 114/114 critérios verificados em 38 páginas. A classificação de equivalência integral segue a auditoria de cada página.
