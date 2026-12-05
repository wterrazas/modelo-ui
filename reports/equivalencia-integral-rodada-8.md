# Oitava rodada de equivalência integral

O inventário passou de 98 para 108 páginas confirmadas de um total de 208. Foram comparadas dez referências de componentes do Falcon 3.26.0 com as demonstrações correspondentes do Modelo Banpará UI.

| Página de referência | Comportamentos verificados |
| --- | --- |
| [Alertas](https://prium.github.io/falcon/v3.26.0/modules/components/alerts.html) | Oito tons, exemplos com e sem ícone, conteúdo complementar, link, dispensar e restaurar com foco por teclado. |
| [Badges](https://prium.github.io/falcon/v3.26.0/modules/components/badges.html) | Três situações, oito tons, estilo sutil ou sólido e acabamento regular ou em cápsula. |
| [Cards](https://prium.github.io/falcon/v3.26.0/modules/components/cards.html) | Composição básica, imagem no topo, imagem de fundo, agrupamento responsivo, notificação dispensável, fundos e bordas coloridos e navegação à consulta. |
| [Progresso](https://prium.github.io/falcon/v3.26.0/modules/components/progress-bar.html) | Rótulo, altura, cores, duas séries, listras, animação, movimento reduzido e atualização acessível ao concluir etapas. |
| [Carregamento](https://prium.github.io/falcon/v3.26.0/modules/components/spinners.html) | Indicadores circular e expansivo, oito cores, tamanho compacto, indicador no botão, cancelamento e conclusão com aviso acessível. |
| [Linha do tempo](https://prium.github.io/falcon/v3.26.0/modules/components/timeline.html) | Disposições vertical e alternada, datas, imagem e filtro por situação. A disposição alternada volta a uma coluna no celular. |
| [Ícones animados](https://prium.github.io/falcon/v3.26.0/modules/components/animated-icons.html) | Rotação, carregamento, destaque, seleção de cor e duração, iniciar, parar e preferência por movimento reduzido. |
| [Barra inferior](https://prium.github.io/falcon/v3.26.0/modules/components/bottom-bar.html) | Barra disponível, acionamento por botão ou rolagem, limite de largura, disparo antecipado e navegação por teclado. |
| [Aviso de armazenamento](https://prium.github.io/falcon/v3.26.0/modules/components/cookie-notice.html) | Preferência local, alternância manual, atraso de exibição, dispensa com expiração e supressão temporária após recarga. |
| [Links em linha e em pilha](https://prium.github.io/falcon/v3.26.0/modules/components/navs-and-tabs/navs.html) | Disposição horizontal e vertical, cápsulas, preenchimento, larguras iguais, item indisponível e restauração do link ativo ao voltar. |

As demonstrações usam a linguagem visual do protótipo aprovado. Os ícones são animados com CSS e a barra inferior acompanha a rolagem dentro da prévia. O aviso usa uma preferência e uma expiração locais, com dados de demonstração.

As dez páginas acrescentaram 40 cenários em desktop de 1440 × 900 e celular emulado de 390 × 844, nos temas claro e escuro. O roteiro verifica interações, reações à mudança de estado e acessibilidade com axe-core na região de demonstração. Os resultados estão na [matriz de componentes](equivalencia-integral-componentes.json).

Para reproduzir, execute `npm run build`, `python scripts/verify-integral-components.py`, `npm run test`, `npm run report:coverage`, `python scripts/verify-equivalence.py --batch 1` e `npm run build:andamento`.
