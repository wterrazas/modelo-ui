# Contexto do Modelo Banpará UI

O projeto é uma biblioteca de interfaces demonstrativas em português, baseada no protótipo visual aprovado do Modelo Banpará. Ela reúne componentes reutilizáveis, documentação, gráficos, tabelas, formulários, painéis, aplicações fictícias e ferramentas para explorar e exportar exemplos.

## Fontes de referência

- [Protótipo aprovado](../reference/modelo-banpara-hero-original.html)
- [Pedido original arquivado](../reference/requisitos-originais.md)
- [Inventário funcional e visual](../reference-inventory.json)
- [Contexto de design](../design-system-context.md)
- [Instruções de trabalho](../AGENTS.md)

O arquivo com o pedido original preserva o histórico dos requisitos. As decisões posteriores em [HISTORY.md](HISTORY.md) e o padrão visual confirmado pelo usuário orientam a continuidade. O Falcon 3.26.0 é referência de inventário e fluxo. O protótipo Banpará rege a identidade visual da implementação.

## Critérios permanentes

- Preserve a página inicial aprovada, o hero original e a hierarquia do protótipo.
- Aplique a mesma linguagem visual a todos os componentes. Confira cards, cabeçalhos, tipografia, paleta, foco e espaçamento em desktop e celular, nos temas claro e escuro.
- Priorize gráfico, dados ou formulário dentro do card. Use ações secundárias agrupadas, legenda única e filtros essenciais no cabeçalho quando fizer sentido.
- Use dados fictícios. Sessão, pagamento, mensagens, anexos, pedidos e eventos são simulações. Mantenha as alternativas por teclado e proteja os campos e dados renderizados.
- Registre separadamente rota existente, interação testada, revisão visual e equivalência funcional.

O snapshot inicial transferiu o desenvolvimento do workspace pessoal para o Business **Time de Desenvolvimento**. A continuidade no Codex Cloud parte de `main` em `wterrazas/modelo-ui`. Veja o [guia de retomada](HANDOFF.md) para o estado mais recente.
