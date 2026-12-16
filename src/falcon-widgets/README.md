# Widgets do Modelo UI

A coleção usa, com autorização informada pelo solicitante, a estrutura e as configurações de gráficos de [Falcon 3.26.0, ThemeWagon/Prium](https://prium.github.io/falcon/v3.26.0/widgets.html). Os arquivos `index.html`, `theme.min.css`, `theme.js`, `world.js` e `assets/` derivam dessa versão. A coleção começa em **Indicadores e gráficos** e termina em **Confira seu e-mail!**. A sequência inclui os cartões identificados nos dois conjuntos de prints.

O build publica esta pasta em `dist/falcon-widgets/`. A rota `#/painel-widgets` incorpora o documento para isolar os estilos do Falcon da navegação e dos demais componentes do Modelo UI. O arquivo `palette.css` concentra a adaptação de cores, tipografia, botões e dimensões relativas à janela e `integration.js` sincroniza tema e altura com a página hospedeira. O breakpoint de desktop é relativo à largura do conteúdo embutido. Os três links iniciais abrem as demonstrações correspondentes no Modelo UI.

O bundle do Falcon foi preparado para executar apenas as inicializações usadas pelo trecho. Os gráficos que aguardavam a rolagem da janela são inicializados no documento embutido. As versões de ECharts, Chart.js e D3 vêm do build da biblioteca. Os recursos são locais, com reprodução do vídeo da referência via YouTube sob demanda. O mapa de localização carrega dados do World Atlas já incluídos na biblioteca. As simulações de formulários e anexos permanecem no documento.

- Bootstrap, Popper, Lodash, Day.js, CountUp.js e List.js seguem as respectivas licenças MIT.
- Plyr, GLightbox, Dropzone, Flatpickr, FullCalendar Standard e Leaflet.markercluster seguem as licenças MIT. O editor usa TinyMCE 8.2.0, disponibilizado sob GPL v2 ou posterior.
- Font Awesome Free inclui ícones CC BY 4.0 e código MIT.

Para verificar a integração, execute `npm run build` e `python scripts/verify-falcon-widgets.py`.


## Localizar um widget no GitHub

Abra `src/falcon-widgets/index.html` na branch `main` e busque pelo seletor ou título da tabela. Quando usar um widget em outra aplicação, consulte a inicialização associada e os estilos de `palette.css`. Preserve o layout e as interações do cartão e vincule os dados à aplicação de destino.

| Widget | Seletor | Comportamento no código |
| --- | --- | --- |
| Compras recentes | `#recentPurchaseTable` | `listInit` e `bulkSelectInit` em `theme.js` |
| Chamados em aberto | `#ticketsTable` | `listInit`, `bulkSelectInit` e `unresolvedTicketsTabInit` em `theme.js` |
| Carrinho de compras | `#widget-shopping-cart` | `renderCart` em `integration.js` |
| Gráfico de velas | `#candle-chart` | `candleChartInit` em `theme.js` |
| Calendário com agenda lateral | `#managementAppCalendar` e `#management-calendar-events` | `managementCalendarInit` em `theme.js` |

## Dashboard Default

A rota `#/operacoes` incorpora `default.html`, com as cinco fileiras de cartões da [página inicial Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/index.html), conforme autorização informada pelo solicitante. O documento reutiliza o CSS e as inicializações ECharts locais. `default.css` adapta a tipografia e os pontos de quebra ao espaço ocupado pelo painel na biblioteca. `palette.css` fornece as cores e `default-integration.js` sincroniza o tema e a altura com o Modelo UI. Os dados e imagens são os demonstrativos da referência. O menu Original continua em `#inicio`.

## Dashboard Analytics

A rota `#/analytics` incorpora `analytics.html`, com as quatro fileiras do [Analytics do Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/dashboard/analytics.html), conforme autorização informada pelo solicitante. O documento mantém os dados, os componentes e as interações demonstrativas da referência. A paleta, a tipografia e a sincronização com o tema reutilizam a integração do Default. Os gráficos e o mapa usam os recursos locais da coleção Falcon.

## Dashboard CRM

A rota `#/crm` incorpora `crm.html`, com as quatro fileiras do [CRM do Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/dashboard/crm.html), conforme autorização informada pelo solicitante. As inicializações do CRM usam os recursos locais da referência, com o mapa ECharts, o seletor Flatpickr e as tabelas List.js. A integração reaproveita o tema, a fonte e o ajuste de altura dos outros painéis. Os títulos e cabeçalhos seguem o português do Brasil.

## E Commerce, LMS e Management

As rotas `#/comercio`, `#/lms` e `#/gestao` incorporam [E Commerce](https://prium.github.io/falcon/v3.26.0/dashboard/e-commerce.html), [LMS](https://prium.github.io/falcon/v3.26.0/dashboard/lms.html) e [Management](https://prium.github.io/falcon/v3.26.0/dashboard/project-management.html) do Falcon 3.26.0 autorizado. O E Commerce reutiliza ECharts e List.js. O LMS usa também o gráfico D3 de palavras-chave. Management reutiliza FullCalendar, Flatpickr e Leaflet com a geometria local, sem serviço de mapas externo. Os links que têm correspondência na biblioteca apontam para as demonstrações locais. O calendário preserva o envio demonstrativo do formulário rápido e oferece acesso à página de criação de eventos em Mais opções.

## SaaS e Support Desk

As rotas `#/saas` e `#/suporte` incorporam [SaaS](https://prium.github.io/falcon/v3.26.0/dashboard/saas.html) e [Support Desk](https://prium.github.io/falcon/v3.26.0/dashboard/support-desk.html). O SaaS oferece gráficos de receita, comparação de meses, velas e resumo de transações. O Support Desk apresenta os gráficos de chamados, a lista de tarefas e os chamados em tabela ou cartões. As ações de negócio são demonstrativas e os links de detalhes disponíveis abrem as páginas correspondentes da biblioteca.

## Calendário e Chat

As rotas `#/calendario` e `#/chat` incorporam as páginas de aplicativos do Falcon 3.26.0 com a identidade Modelo UI, conteúdo em português do Brasil e dados fictícios. A versão de calendário usa o FullCalendar local e guarda compromissos novos no navegador. A versão de chat reutiliza as abas, a galeria e a lateral da referência. O envio é local, e o anexo guarda apenas o nome exibido. Agenda local e Chat local fornecem as implementações anteriores e seus dados.

## E-mail e tema escuro

Caixa de entrada, Detalhes da mensagem e Redigir usam as páginas autorizadas do Falcon 3.26.0, localizadas para português. Redigir usa TinyMCE local e a tradução pt-BR do pacote `tinymce-i18n`. O envio fica no navegador e os anexos guardam o nome exibido. As superfícies do tema escuro vêm do CSS gerado a partir de `design-tokens.json`, compartilhado com a biblioteca.

## Eventos, Comércio eletrônico, Ensino on-line e Kanban

As entradas com `referenceApp` em `page-registry.json` apontam para as 22 páginas incorporadas. Elas compartilham a paleta aprovada, a integração de tema e os recursos locais de Choices, Swiper e Sortable. O adaptador em `app-catalog.js` oferece registros demonstrativos no navegador. As rotas `#/local-<rota>` mantêm os fluxos anteriores com seus dados.

## Social e Central de suporte

As rotas do menu carregam as versões em português da referência 3.26.0. `app-social-support.js` reúne a publicação local no mural, a leitura de notificações, a busca de seguidores, o registro local de respostas e a inicialização dos gráficos e ícones. As versões anteriores continuam disponíveis nas rotas com prefixo `#/local-`.

O build inclui `src/style-gate.js` nos documentos incorporados. Se faltar uma folha de estilo ativa, o documento mostra uma mensagem de erro com orientação para recarregar.

## Página inicializadora e Apresentação da biblioteca

Os documentos `app-pagina-inicial-modelo.html` e `app-apresentacao.html` são as variantes localizadas de Starter e Landing. A apresentação usa as prévias estáticas de `#/operacoes` nos dois temas. O menu interno aponta para as rotas existentes, com o catálogo como destino para itens sem demonstração correspondente. O seletor de tema envia a preferência à biblioteca para atualizar a página hospedeira e todos os documentos incorporados. A confirmação do cadastro valida os campos na sessão do navegador.

## Autenticação

Os grupos Simples, Cartão e Tela dividida incorporam as três variantes localizadas do Falcon 3.26.0. O Assistente usa a sequência Conta, Perfil, Cobrança e Conclusão. O Modal usa o cadastro da referência dentro de um diálogo nativo da biblioteca. `app-auth.js` reutiliza as validações, mensagens e transições. O armazenamento da aba conserva somente indicadores da sessão demonstrativa e a preferência do controle Lembrar meu acesso. Os dados de cartão do Assistente são fixos e fictícios.

## Usuário, Preços e Perguntas frequentes

As sete páginas localizadas usam `app-user-pages.js` para as interações e `app-user-pages.css` para limitar a altura da capa dentro do iframe e ajustar o contraste dos botões de plano no tema escuro. O perfil demonstrativo, as preferências de visibilidade e os registros de experiência e formação usam armazenamento local. Preços, avaliação das FAQs e envio de perguntas são demonstrações.

## Erros, Diversos e Layouts

Os documentos de Erros e Diversos usam `app-navigation-pages.js` e `app-navigation-pages.css`. As rotas de layout reutilizam `default.html` para o painel. A navegação de cada variante é montada no documento principal em `library.js` e `library.css`. O índice da privacidade e os menus da demonstração podem ser operados por teclado. Convites e associações são locais e demonstrativos.

## Menu Formulários

Os documentos `app-*.html` de Formulários reúnem as demonstrações em ordem da referência autorizada. `app-forms.js` complementa a inicialização do tema com comportamento por teclado, validação local, localização e controle dos quatro assistentes. Os recursos específicos ficam em `forms-vendor/`. Consulte [as rotas e os fluxos verificados](../../reports/formularios-referencia.md).

Inputmask, noUiSlider, rater-js, Emoji Mart, Prism e Lottie são distribuídos sob licença MIT. Os scripts são locais e os exemplos usam dados fictícios.

## Menus Tabelas e Gráficos

Os 15 documentos incorporados reutilizam List.js, Chart.js, D3.js e ECharts. O módulo `charts-echarts-examples.js` conserva os exemplos da referência autorizada e usa os utilitários do tema compartilhado. `app-tables-charts.js` inicializa as demonstrações Chart.js, D3.js e de tabelas, e `charts-usa.js` registra a geometria do mapa dos Estados Unidos. O [relatório da rodada](../../reports/tabelas-graficos-referencia.md) descreve a cobertura dos testes.
