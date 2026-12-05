# Equivalência funcional — terceiro lote

O lote reúne 36 referências de Páginas, oito de Documentação, o Índice e o Histórico. As primeiras 44 usam as evidências de interação das frentes 5 e 7. A matriz registra a renderização local nas quatro combinações de desktop e celular emulado nos temas claro e escuro.

- Índice em `#/operacoes` com três categorias na fila e acesso por teclado à consulta. A navegação de volta retorna ao painel.
- Histórico em `#/historico-versoes` com a versão atual, versões anteriores em ordem decrescente e um resumo por versão.

A matriz usa as capturas do Falcon como referências. A classificação integral continua sujeita à auditoria de cada página.

Para repetir, execute `npm run build`, `python scripts/verify-equivalence.py --batch 3` e `python scripts/verify-pages.py`. Para gerar o painel, execute `npm run build:andamento`.
