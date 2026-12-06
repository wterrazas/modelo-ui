# Décima terceira rodada de equivalência integral

A rodada verificou as 25 páginas que permaneciam parciais no inventário. Vinte cumpriram os critérios de confirmação da biblioteca, elevando o resultado de 183 para 203 de 208 páginas (97,60%). Cinco continuam com equivalência parcial.

| Páginas confirmadas | Comportamentos verificados |
| --- | --- |
| Caixa de e-mail, leitura e composição | Busca, pastas, favoritos, leitura, resposta, rascunho persistido, envio simulado e ações em lote com restauração. |
| Analytics, CRM, Comércio, LMS, Gestão, SaaS e Suporte | Indicadores e séries por período, filtros, comparações, tarefas, transações, atribuição e atalhos conforme o painel. |
| Índice | Fila de operações com três categorias e acesso à consulta por teclado, com retorno ao painel. |
| ECharts, mapa coroplético e Leaflet | Alteração de período e região, variantes da referência, leitura de dados, configuração, pontos de interesse, deslocamento e zoom. |
| Componentes legados | Inicialização, paginação simples e numerada, rolagem vertical por teclado, coluna fixa e seleções simples e múltipla. |
| Assistente de formulário, apresentação, perfil e preferências | Validação e revisão das etapas, destinos dos atalhos, edição do perfil, persistência local e aparência automática. |
| Painel de widgets | Indicadores, gráficos, filtros, ações simuladas, formulários e links dos cartões exercitados pela suíte de widgets. |

| Página parcial | Resultado desta rodada | Verificação restante |
| --- | --- | --- |
| Seletor de datas | Intervalo invertido, mensagem de erro, foco no resumo e correção. | Comportamento dos seletores nativos em aparelho físico. |
| Máscaras | Campos obrigatórios, instruções acessíveis e formatação de CEP e telefone. | Teclado virtual em aparelho físico e fluxo com leitor de tela. |
| Validação | Resumo, foco, salto para o campo, correção e confirmação. | Leitura e navegação com leitor de tela. |
| Editor | Listas, citação, texto literal, inserção de imagem, tabela e vídeo de exemplo, desfazer e refazer por botão ou teclado. | Comparar opções de edição de imagem, tabela e mídia da referência e validar com leitor de tela. |
| Mapa regional | Seleção de local, zoom, link público e contrato de abertura e fechamento da incorporação. | Renderização e navegação no panorama real com chave válida do Google Maps Embed API. |

Foram exercitadas 100 combinações de página, tamanho e tema em Chromium a 390 × 844 e 1440 × 900 nos temas claro e escuro. A [matriz integral](equivalencia-integral-rodada13.json) guarda os 80 cenários das 20 confirmações. A [matriz parcial](equivalencia-parcial-rodada13.json) guarda os 20 cenários das outras cinco páginas. As verificações incluem erros JavaScript, transbordamento horizontal e auditoria automatizada com axe-core. O teste do Street View usa uma resposta controlada para verificar a incorporação. O editor usa ativos locais na inserção de imagem e vídeo. A tabela pode ser editada no texto Markdown.

Para reproduzir, execute `npm run build`, `python scripts/verify-chart-examples.py`, `python scripts/verify-integral-round13.py`, `npm test` e `npm run report:coverage`. Reexecute `python scripts/verify-equivalence.py --batch N` para os lotes 1, 2 e 3, e gere o painel com `npm run build:andamento`.
