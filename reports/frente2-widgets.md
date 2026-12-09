# Frente 2 — Widgets

A página Widgets reúne sete grupos de exemplos. O painel lista critérios por conjunto funcional, incluindo indicadores e gráficos, tabelas e listas, comércio, pessoas e mural, erros, formulários e cartões complementares. A classificação da rota segue parcial. [Página Widgets do Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/widgets.html)

Em `#/painel-widgets`, o cartão **Receita bruta fictícia** usa seis meses de dados simulados. Alterar o mês atualiza o total, as barras e a comparação dos valores semanais com o mês anterior. A tabela usa valores em reais e cabeçalhos de linha e coluna. O indicador original de solicitações permanece disponível acima do novo cartão.

O teste focado conferiu janeiro, fevereiro e junho por teclado, a passagem de dezembro fictício para janeiro, o total, os valores das duas séries, a tabela e a ausência de rolagem horizontal da página. Foi executado no Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro, com axe no novo cartão. A equivalência das interações do gráfico de receita e das demais famílias segue em revisão no painel.

## Lote de 29 critérios

As demonstrações foram adicionadas à página `#/painel-widgets`, com dados fictícios. A cobertura é contabilizada por critério funcional. A página continua parcial enquanto houver exemplos pendentes ou diferenças na auditoria de equivalência integral.

| Critérios | Fluxos exercitados |
| --- | --- |
| Receita bruta e indicadores comerciais | Alternar e restaurar séries do comparativo, conferir colunas e valores por semana. Mudar período e conferir clientes, pedidos, receita, vendas, variação e tendência. |
| Participação, capacidade, audiência e conversão | Trocar as três distribuições e conferir que somam 100%. Conferir capacidade, espaço livre e banda economizada. Mudar período e conferir sessões, audiência por navegador, país e dispositivo, metas, taxas, gastos, buscas, retenção e região. |
| Desempenho comercial, aprendizagem, metas e funil | Conferir itens, reembolsos, envios, balcão e portal, alunos, instrutores, notas, matrículas e taxa. Conferir progresso em relação ao limite e as etapas e taxas de conversão do funil. |
| Projetos, velas, navegação de cursos e volumes de chamados | Conferir equipes e progresso por projeto. Mudar período e série do gráfico de velas e conferir valores tabulados. Alternar cursos novos e pagos. Conferir quatro estados de chamados em quatro divisões. |
| Compras, clientes, cursos inscritos, pagamentos e arquivos | Exercitar seleção individual e de página, seleção entre páginas, ordenação, paginação, reembolso e arquivamento fictícios. Filtrar acesso de cursos e ordenar por avaliação. Conferir cartão mascarado, histórico e metadados dos arquivos. |
| Experiência, tarefas, transações e atividade | Abrir destinos dos links de experiência e páginas mais vistas. Alternar período e situação da tarefa. Aplicar arquivamento e exclusão simulada a registros individuais e conferir o total. Conferir ordem e links da atividade recente. |
| Sugestões, campanhas e suporte | Abrir destinos das sugestões de conteúdo, técnica e geografia. Trocar o período e conferir receita e cliques. Selecionar um chamado e atribuir responsável fictício, com confirmação. |
| Comércio, mural, erros e comunicação | Alternar ciclo de cobrança e conferir totais, abrir os fluxos de carrinho e pedido. Filtrar pessoas, alternar acompanhamento e abrir atalhos associados. Abrir erros 403, 404 e 500 e retornar ao catálogo. Abrir conversa, agenda e aviso de confirmação por e-mail. |

Os testes focados usaram Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. A verificação incluiu foco e teclado, controles de tabela, navegação entre rotas, rolagem contida e axe na rota de Widgets. A suíte geral também exercita carrinho, conclusão, fatura e fluxos de colaboração nas rotas reutilizadas.

Ao final daquele lote, ficaram pendentes formulários de conta, criação e mídia, integração e preferências e cartões complementares. Os atalhos de conta e mídia encaminhavam às rotas existentes até a implementação das variantes na página de Widgets.

Para repetir a revisão focada, execute `npm run build` e `python scripts/verify-widgets.py` na raiz do projeto.

## Fechamento de Widgets

- **Formulários de conta.** Exercitados cadastro, acesso, recuperação, redefinição e perfil com experiência. O envio vazio foi bloqueado e a redefinição foi repetida com senhas divergentes e depois iguais. Campos de senha são limpos na confirmação fictícia.
- **Criação e mídia.** Exercitadas postagem e mensagem locais, com conteúdo em branco e texto contendo marcação exibido literalmente. O teste selecionou foto única e múltiplos arquivos, incluindo um tipo recusado e o estado de confirmação simulada.
- **Integração e preferências.** Exercitados convite local, destino de preferências, dispensa do aviso, progresso do checklist, cancelamento e confirmação de transferência e exclusão fictícias. O foco voltou aos acionadores dos diálogos.
- **Cartões complementares.** Exercitada a troca de local e a atualização de clima e progresso. Foram conferidos reunião e pedido fictício e abertos os atalhos para catálogo, planos, reunião, agenda e pedido.

Os 34 critérios mapeados estão verificados. A auditoria integral da página segue registrada à parte. As quatro últimas verificações foram repetidas em Chromium nos dois tamanhos e temas da rodada anterior.

## Revisão da abertura da coleção

A rota `#/painel-widgets` começa com cartões de clientes, pedidos e receita. Em seguida, reúne vendas semanais, pedidos por dia, participação por canal, composição de produtos e uso de armazenamento. A sequência usa a página de Widgets do Falcon como referência de hierarquia e mantém cores, superfícies e tipografia da biblioteca Banpará.

Os indicadores da abertura usam dados fictícios. Os três primeiros cartões levam às páginas relacionadas. A série dos gráficos está disponível como texto, e o uso de armazenamento é apresentado por um medidor nativo. Os filtros e as demonstrações interativas continuam disponíveis abaixo da abertura.

A revisão focada passou em Chromium a 1440 × 900 e 390 × 844, nos temas claro e escuro. Os três atalhos abriram por teclado, a nova abertura coube na largura da tela e o axe-core registrou zero ocorrências no novo bloco.

## Reprodução dos 12 prints

A abertura passa a incorporar o trecho autorizado de Falcon 3.26.0 entre **Number Stats & Charts** e **Candle Chart**, seguindo a composição dos 12 recortes. A paleta do Modelo UI é aplicada aos cartões, destaques, séries e temas. O menu e a navegação pertencem ao Modelo UI. Os exemplos interativos da biblioteca continuam abaixo.

| Print | Componentes da seção |
| --- | --- |
| 1 | Clientes, pedidos, receita, vendas semanais, total de pedidos, participação de mercado e produto, armazenamento, usuários ativos, receita e conversão |
| 2 | Seis indicadores comerciais, quatro métricas de aprendizagem, pagamentos e economia de banda |
| 3 | Usuários on-line, produtos e vendas por período |
| 4 | Abas de audiência e sessões por navegador |
| 5 | Usuários por país, usuários ativos por dispositivo e barras de metas |
| 6 | Perfil, gastos, tempo no site, notas, palavras-chave, metas mensais e inscrições |
| 7 | Tendência de rejeição e origem do tráfego |
| 8 | Mapa de calor por horário, retorno de clientes e radar por local de venda |
| 9 | Mapa e tabela de localização, despesas de marketing e suas categorias |
| 10 | Comparação de vendas e métricas do carrinho |
| 11 | Receita bruta e estatísticas de projetos |
| 12 | Velas, zoom e indicadores de previsão |

A verificação dedicada percorre os 12 grupos e testa a inicialização das séries, as abas de audiência, o filtro de pagamentos, o zoom de velas, a abertura do menu e a navegação em desktop e celular, nos temas claro e escuro.

A checagem do documento incorporado em desktop registrou zero violações nas regras WCAG 2.0 e 2.1 A/AA do axe-core nos dois temas.

## Continuação da coleção Falcon

A coleção prossegue depois do gráfico de velas com **Browsing New Courses** e as abas de chamados. A sequência segue pelos recortes de tabelas, arquivos, listas, comércio, usuários, feed, erros, formulários e cartões complementares, até **Please check your email!**.

A rota passou a apresentar um único catálogo. Os indicadores simulados e as demonstrações antigas abaixo da coleção foram retirados da rota a pedido do solicitante. As páginas próprias da biblioteca continuam disponíveis pelo menu.

O mapa de localização usa a malha local do World Atlas e mantém os controles de zoom e os agrupamentos de marcadores. O cartão de vídeo abre o player da referência ao selecionar a reprodução. A miniatura original e a reprodução dependem do YouTube. Formulários, anexos e alterações do carrinho são demonstrativos.

Os roteiros anteriores que acessavam os cartões simulados documentam a versão histórica. A verificação da coleção atual é feita com `python scripts/verify-falcon-widgets.py`.

## Comparação com os dois conjuntos de prints

A revisão conferiu a sequência dos blocos, os agrupamentos e os controles em relação aos prints. A medição na versão publicada encontrou uma capa de perfil que crescia com a altura do catálogo inteiro. A capa passou a usar a altura da janela. O cartão de perfil passou de 9.319 px para 508 px de altura na comparação em desktop. As áreas de upload, a navegação horizontal das abas e os contornos dos botões também foram ajustados.

A tipografia segue a pilha do Modelo UI. Os títulos e as ações principais estão em português, e a marca visível passou a ser **Modelo UI**. A origem do código e dos ativos está identificada na documentação. A composição do mapa usa geografia local, e a miniatura do vídeo depende de acesso ao YouTube.

[Seletores e funções para reutilizar widgets](../src/falcon-widgets/README.md#localizar-um-widget-no-github)
