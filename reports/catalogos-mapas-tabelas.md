# Verificação de ícones, mapas, tabelas e fluxos adicionais

| Família | O que foi exercitado em Chromium |
| --- | --- |
| Ícones | Os quatro catálogos carregam as coleções locais, paginam a busca, aceitam seleção e fornecem o identificador. As fontes renderizam os glifos e Feather usa SVG. Material Icons usa as ligaduras extraídas da fonte da dependência. Em Bootstrap Icons e Font Awesome, o indicador pode ser exibido e ocultado pelo teclado. |
| Mapas | No exemplo Leaflet, o mapa usa geometria Natural Earth local, com atribuição e três pontos fictícios. Foram verificados abertura do marcador por teclado, zoom, deslocamento com setas e arraste, além da restauração da vista. O mapa regional e a vista de rua do Google seguem em revisão. |
| Tabelas | A coleção básica mostra as 11 variações enumeradas no Falcon. Foram verificadas seleção por teclado, semântica, estilos e rolagem própria da tabela responsiva. Na avançada, foram exercitados paginação numerada, busca vazia, filtro e carregamento JSON com falha simulada e nova tentativa. A seleção em lote já tinha fluxo dedicado na suíte geral, incluindo seleção entre páginas, estado parcial, CSV, cancelamento e confirmação. |
| Formulários | A inserção de emoji preserva a posição do cursor e devolve o foco. Foram exercitadas a seleção e alteração de estrelas por teclado, o anúncio da confirmação e a faixa nativa em 1, 2 e 5. |
| Componentes | Foram exercitados o aviso de preferência na primeira visita, a persistência, a alteração da escolha, o popover, a reordenação por arraste e por teclado e a abertura e o fechamento das dicas por ponteiro ou teclado. |
| Utilitários CSS | Foram exercitados contenção de flutuação, lado de flutuação, grade, rolagem por teclado, proporção 21:9, margem, reticências, visibilidade com espaço preservado, divisor vertical, contorno de foco, link com ícone e rótulos ocultos visualmente. |

A [verificação focada](../scripts/verify-catalogs-maps-tables.py) cobre 1440 × 900 e 390 × 844, nos temas claro e escuro. Inclui axe-core nos catálogos, no mapa, na tabela básica e no exemplo de rótulos ocultos visualmente. O [relatório](catalogos-mapas-tabelas.json) registra os quatro cenários. Os fluxos anteriores de tabelas e as rotas seguem cobertos pela [suíte geral](e2e.json). Consulte o [inventário](../coverage-pages.json) para as referências do Falcon das rotas.

As páginas permanecem com correspondência parcial no inventário até a conclusão da auditoria de equivalência integral.

As três páginas de tabelas passaram à equivalência integral após a décima rodada. [Relatório da rodada](equivalencia-integral-rodada-10.md)
