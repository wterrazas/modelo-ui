# Verificação de variantes da frente 1

O lote comparou exemplos do Falcon 3.26.0 inventariados no painel com as demonstrações do Modelo Banpará UI. Cada linha informa o comportamento exercitado em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. A revisão automatizada conferiu ausência de rolagem horizontal da página e executou axe nas áreas das demonstrações.

| Rota | Comportamentos exercitados |
| --- | --- |
| `#/ancoras` | Link de fragmento, ativação por Enter, atualização da seção corrente e foco no destino. |
| `#/icones-animados` | Rotação, carregamento e destaque. Início e interrupção por teclado. |
| `#/fundos-componentes` | Fundo com imagem e reprodução ou pausa do vídeo local por teclado. |
| `#/barra-inferior` | Links da barra básica, variante acionável e condição de largura estreita. |
| `#/carrossel` | Navegação, indicadores ativos, legenda e transição gradual. |
| `#/carrossel-toque` | Miniaturas, setas, indicadores, gestos simulados e rotação acionada pelo usuário. |
| `#/menus` | Treze variantes, incluindo gatilho link, divisão da ação, formulário, item ativo e indisponível, quatro direções e retorno de foco por Escape. |
| `#/plugins-legados` | Tabela básica, paginação simples e numerada, região de rolagem, coluna fixa, seleção simples e múltipla. |
| `#/lista-grupo` | Lista básica, item ativo, borda externa removida, contadores, fundo e links. |
| `#/avatar` | Formatos, imagem, iniciais, emoji, indicador online, tamanhos e grupo. |
| `#/figuras` | Imagem com legenda e alinhamentos de legenda. |
| `#/imagem-revelacao` | Abrir e recolher o conteúdo; alternar a imagem e os detalhes associados. |
| `#/imagens` | Comportamento responsivo, miniatura e três alinhamentos. |
| `#/galeria-modal` | Galeria com navegação e imagem individual, Escape e retorno de foco. |
| `#/esqueleto` | Largura, cor, tamanho e animação durante a consulta demonstrativa. |
| `#/linha-tempo` | Etapas, filtro, imagem e legenda da conferência. |
| `#/feedback` | Notificações básicas, empilhadas, ao vivo, translúcidas, coloridas e com link. Criação e dispensa por teclado. |
| `#/arvore` | Árvore aninhada, expansão e recolhimento, listas listradas e seleção por teclado. |
| `#/arquivos` | Seleção única e múltipla com arquivos fictícios. |
| `#/faixa-dupla` | Movimento por teclado e restauração nos modos padrão, conectado, com marcas, colorido e com cursores amplos. |
| `#/grupo-input` | Prefixo, sufixo, quebra, tamanhos, caixa de seleção, opção, múltiplos campos e complementos. Validação e correção do identificador. |
| `#/layout-formulario` | Layout horizontal, tamanhos, grade e endereço, proporções, colunas automáticas, espaçamento e controles em linha. O formulário existente confirmou o envio fictício por teclado. |
| `#/wizard` | Validação de etapa, barra de progresso, retorno a etapas já alcançadas, revisão e confirmação. |

Os critérios pendentes permanecem enumerados no [registro](andamento-criterios.json). Este lote mantém em aberto o exemplo adicional sem navegação do Swiper, o grupo de avatares densos com sobreposição, o esqueleto em formato de cartão e o envio independente do exemplo básico de layout. As classificações de equivalência integral continuam conforme a auditoria por página. As dimensões de celular foram exercitadas por viewport, e os gestos foram simulados.
