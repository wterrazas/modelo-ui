# Décima primeira rodada de equivalência integral

O inventário passou de 148 para 164 páginas confirmadas de 208. A rodada comparou 16 referências do Falcon 3.26.0 com aplicações do Modelo Banpará UI.

| Página ou grupo de páginas | Comportamentos exercitados |
| --- | --- |
| Faturamento | Seleção e persistência do perfil padrão, escolha de plano para avaliação simulada e navegação à comparação de planos. |
| Catálogo em cards e lista | Pesquisa, categoria, ordem por preço, quantidade de resultados, estado vazio, abertura do detalhe e troca entre as duas apresentações. |
| Cadastro e detalhe de produto | Campos obrigatórios, recusa de nomes duplicados, limpeza do formulário, cadastro, descrição, código, garantia, limite de estoque, quantidade e avaliação local persistida. |
| Carrinho e checkout | Alteração de quantidade, total, limite de estoque, remoção, estado vazio, entrega, pagamento simulado, cupom válido ou inválido e confirmação. |
| Lista e detalhe de pedidos e fatura | Filtros por cliente e identificação, exportação, detalhamento do pedido e download e acionamento da impressão do demonstrativo. |
| Lista e detalhe de clientes | Busca por unidade, exportação filtrada, perfil de faturamento e histórico vinculado aos pedidos do cliente. |
| Criação, detalhe e lista de eventos | Validação de horário, seleção de modalidade e ingresso, registro, filtro, busca, cópia do resumo, inscrição persistida e cancelamento. |
| Agenda | Seleção de dia por teclado, inclusão, edição de horário e categoria, visualizações mensal, semanal e diária, controle de duração e exclusão confirmada. |

A loja e os eventos usam cadastros e valores fictícios. A confirmação grava registros no navegador e o download da fatura gera um demonstrativo sem valor fiscal. A verificação de impressão confere o acionamento no navegador. A interface de cobrança e inscrição permanece demonstrativa.

A [matriz da rodada](equivalencia-integral-rodada11.json) identifica a referência e a rota de cada página. A auditoria percorre 64 combinações de página, tamanho e tema em Chromium a 390 × 844 e 1440 × 900. Também verifica erros de JavaScript, transbordamento horizontal e acessibilidade automatizada com axe-core.

Para reproduzir, execute `npm run build`, `python scripts/verify-integral-round11.py`, `npm test`, `npm run report:coverage`, `python scripts/verify-equivalence.py --batch 2` e `npm run build:andamento`.
