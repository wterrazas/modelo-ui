# Quinta rodada de equivalência integral

O inventário passou de 48 para 65 páginas confirmadas de um total de 208. A rodada comparou os exemplos do Falcon 3.26.0 com a biblioteca Banpará e verificou as rotas em Chromium a 390 × 844 e 1440 × 900, nos temas claro e escuro. Os guias de configuração e build ensinam o fluxo npm e os arquivos deste projeto.

| Página | Comportamentos verificados |
| --- | --- |
| [Primeiros passos](https://prium.github.io/falcon/v3.26.0/documentation/getting-started.html) | Início rápido, destino da prévia, distribuição pronta e vínculos para build, tokens e Playground. |
| [Configuração](https://prium.github.io/falcon/v3.26.0/documentation/customization/configuration.html) | Opções de registro, trecho copiável e navegação para preferências e catálogo. |
| [Tema escuro](https://prium.github.io/falcon/v3.26.0/documentation/customization/dark-mode.html) | Caixa, interruptor, ícone, menu e botões de opção sincronizados, modos persistentes e acompanhamento do tema do sistema. |
| [Plugins](https://prium.github.io/falcon/v3.26.0/documentation/customization/plugin.html) | Carregamento de scripts, integração com ou sem nova compilação, biblioteca instalada e links para demonstrações. |
| [Estilos](https://prium.github.io/falcon/v3.26.0/documentation/customization/styling.html) | Ordem das folhas, exemplo copiável, card renderizado e substituição de cores por propriedades CSS. |
| [Arquivo de design](https://prium.github.io/falcon/v3.26.0/documentation/design-file.html) | Acesso ao protótipo aprovado, registros do projeto, trecho copiável e rota de tokens. |
| [Perguntas frequentes](https://prium.github.io/falcon/v3.26.0/documentation/faq.html) | Acordeão por teclado, instruções de hospedagem, integração e recuperação da instalação. |
| [Build](https://prium.github.io/falcon/v3.26.0/documentation/gulp.html) | Fluxo npm, trechos copiáveis, prévias separadas e saídas da biblioteca e do painel. |
| [Histórico](https://prium.github.io/falcon/v3.26.0/changelog.html) | Aviso antes da atualização, versão atual coerente com o pacote e registros em ordem decrescente. |
| [Página 404](https://prium.github.io/falcon/v3.26.0/pages/errors/404.html) | Rota explícita e endereço desconhecido, conferência do endereço, volta ao catálogo e acesso ao suporte. |
| [Página 500](https://prium.github.io/falcon/v3.26.0/pages/errors/500.html) | Falha simulada, nova tentativa por recarga, volta ao catálogo e acesso ao suporte. |
| [Paginação](https://prium.github.io/falcon/v3.26.0/modules/components/pagination.html) | Seleção numerada, controles com texto ou ícones, limites, foco, tamanhos e alinhamentos. |
| [Grupo de itens](https://prium.github.io/falcon/v3.26.0/modules/components/list-group.html) | Lista básica, item ativo, variante sem bordas laterais, contadores, fundo e links. |
| [Avatares](https://prium.github.io/falcon/v3.26.0/modules/components/pictures/avatar.html) | Sete formatos, oito tamanhos, imagem e grupo sobreposto. |
| [Esqueleto](https://prium.github.io/falcon/v3.26.0/modules/components/placeholder.html) | Linhas e cartão com imagem, larguras, cores, tamanhos, brilho e onda, fim do carregamento e troca pelo conteúdo. |
| [Carrossel com gesto](https://prium.github.io/falcon/v3.26.0/modules/components/carousel/swiper.html) | Miniaturas, setas e indicadores, navegação por teclado ou toque emulado, ciclo automático e pausa. |
| [Hierarquia](https://prium.github.io/falcon/v3.26.0/modules/components/treeview.html) | Variantes básica, listrada e com seleção, expansão, recolhimento, seleção por ramo e estado intermediário. |

As 68 combinações constam na [matriz de verificação](equivalencia-integral-paginas.json). Executei `npm ci` e gerei as duas saídas em uma cópia limpa. Para reproduzir a verificação de comportamento, execute `npm run build`, `npm run build:andamento`, `python scripts/verify-integral-pages.py` e `npm run report:coverage`.
