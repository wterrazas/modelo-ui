# Frente 6 — Demonstrações

As sete páginas do inventário Falcon 3.26.0 foram mapeadas em 42 critérios. A primeira rodada verificou 21 (50%), três em cada página. As demonstrações locais apresentam as variantes dentro do catálogo. A classificação de equivalência integral permanece parcial.

| Demonstração | Rota Banpará | Verificados | Fluxos exercitados |
| --- | --- | ---: | --- |
| Menu combinado | `#/layout-combinado` | 3/6 | Barra superior e menu lateral, sincronização da seleção nos dois sentidos por teclado, abertura de Preferências e retorno. |
| Barra superior dupla | `#/layout-topo-duplo` | 3/6 | Ordem das faixas, atualização dos atalhos na segunda barra ao selecionar Biblioteca, abertura de Formulários e retorno. |
| Navegação horizontal | `#/layout-topo` | 3/6 | Faixa de atalhos acima do conteúdo, ordem de Tab e abertura por Enter de Operações, Kanban e Calendário, com retorno. |
| Menu vertical | `#/layout-vertical` | 3/6 | Posição do menu e empilhamento no celular, seleção de Biblioteca, abertura de Formulários e retorno. |
| Menu em card | `#/layout-vertical-card` | 3/6 | Moldura e cantos do menu, posição e empilhamento, seleção, entrada em Formulários e retorno. |
| Menu invertido | `#/layout-vertical-invertido` | 3/6 | Fundo azul-escuro e título claro, posição e empilhamento, seleção, entrada em Formulários e retorno. |
| Menu em destaque | `#/layout-vertical-destaque` | 3/6 | Superfície azul destacada e título claro, posição e empilhamento, seleção, entrada em Formulários e retorno. |

O roteiro `scripts/verify-demos.py` passou em Chromium, em 1440 × 900 e 390 × 844, nos temas claro e escuro. Foram conferidos o estado ativo, o foco ao navegar e o comportamento em tela estreita. Três variantes usavam seletores CSS que não correspondiam às classes geradas pela prévia. O ajuste restaurou a moldura do card e os fundos próprios dos menus invertido e em destaque.

Os outros 21 critérios detalhados no painel abrangem subgrupos, menus recolhidos em celular, ações do cabeçalho, verificação de contraste e foco nos estados adicionais e uso da navegação junto dos controles dos painéis de referência. As referências e as rotas locais estão vinculadas em cada página do painel.

[Página da frente 6 no painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-6) · [Inventário de referência](../reference-inventory.json)
