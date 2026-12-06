# Décima rodada de equivalência integral

O inventário passou de 120 para 148 páginas confirmadas de um total de 208. A rodada acrescentou 28 referências do Falcon 3.26.0, exercitadas nas demonstrações do Modelo Banpará UI.

| Família | Páginas e comportamentos verificados |
| --- | --- |
| Demonstrações de navegação (7) | Barra combinada, barra dupla, barra superior e menus verticais padrão, em card, invertido e vibrante. Os testes percorrem menus e subgrupos, seguem destinos e voltam pelo histórico, exercitam recolhimento, foco e filtros do painel. |
| Formulários (9) | Seleção avançada, arquivos, faixa dupla, marcação, controles, grupos de entrada, composição, rótulos flutuantes e formulário em etapas. Os testes cobrem validação, seleção, foco, apresentação responsiva, variantes visuais, edição e confirmação. |
| Tabelas (3) | Básica, avançada e seleção em lote. Foram verificadas as onze variações básicas, busca e filtros, paginação, exportação, resposta a falha no carregamento e confirmação de atualização em lote. |
| Páginas de apoio (7) | FAQ por categoria, associações, convites, privacidade, preços em cards, comparação de preços e página inicializadora. Os testes percorrem os destinos, conferem filtros, persistência local, periodicidade, escolha de plano, diálogos e cópia do link fictício. |
| Vídeo (2) | Vídeo incorporado e vídeo com controles. Os testes conferem proporção responsiva, faixa de legendas, reprodução e velocidade do vídeo local e a montagem e remoção dos players externos. |

A equivalência auditada é funcional dentro da biblioteca. Os painéis de demonstração usam indicadores e dados fictícios. O carregamento de YouTube e Vimeo foi validado com respostas simuladas para testar os endereços e o comportamento da integração. A reprodução dos vídeos de terceiros depende dos respectivos provedores.

As 28 páginas acrescentaram 112 cenários. Cada página foi exercitada a 390 × 844 e 1440 × 900 nos temas claro e escuro, com inspeção de transbordamento horizontal, erros de JavaScript e axe-core na região de demonstração.

A [matriz da rodada](equivalencia-integral-rodada10.json) identifica as referências e rotas exatas. Para reproduzir, execute `npm run build`, `python scripts/verify-integral-round10.py`, `npm test`, `npm run report:coverage`, `python scripts/verify-equivalence.py --batch 1`, `python scripts/verify-equivalence.py --batch 2`, `python scripts/verify-equivalence.py --batch 3` e `npm run build:andamento`.
