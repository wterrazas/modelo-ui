# Modelo Banpará - Interactive UI Library

Biblioteca frontend demonstrativa, construída a partir do HTML aprovado. Abra o **Catálogo de demonstrações** em **Visão geral** no menu lateral. Em **Biblioteca**, expanda uma categoria como **Formulários** para ver suas demonstrações. Use Ctrl + K ou Cmd + K para focar a pesquisa da barra superior. As rotas internas usam fragmentos para funcionar em hospedagem estática.

## Retomar no Codex Cloud

Abra o repositório **wterrazas/modelo-ui** na branch `main` e comece pelo [guia de retomada](.codex-context/HANDOFF.md). O [estado atual](.codex-context/STATUS.md) registra as entregas, os testes e as pendências.

## Executar e publicar

Com Node.js 20+ e Python 3.10+ instalados:

```sh
npm ci
npm run dev
```

Abra http://127.0.0.1:3000. Para produção, execute `npm run build` e publique apenas o conteúdo de `dist/`. Sirva o diretório via HTTP para que o navegador possa carregar os registros JSON. O build inclui a página aprovada, as demonstrações, a marca extraída do anexo e os registros usados pela interface. O pacote `modelo-banpara-dist.zip` contém apenas os arquivos prontos para hospedagem estática. O pacote completo inclui código-fonte, documentação, inventário e evidências.

## Estrutura

- `reference/modelo-banpara-hero-original.html` preserva o anexo integral.
- `scripts/build.mjs` gera a página estática a partir do anexo e extrai a imagem original.
- `src/library.js` implementa as rotas complementares e seus fluxos.
- `src/form-lab.js` e `src/component-lab.js` contêm demonstrações de formulários e componentes, incluindo interações por teclado.
- `src/chart-lab.js`, `src/utility-lab.js` e `scripts/data-pages.mjs` mantêm as demonstrações de gráficos, utilitários e tabelas.
- `scripts/form-pages.mjs`, `scripts/component-pages.mjs` e `scripts/auth-pages.mjs` relacionam as demonstrações às referências no inventário.
- `src/commerce.js`, `src/learning.js`, `src/support-flow.js` e `src/collaboration.js` implementam fluxos locais das aplicações.
- `src/library.css` adiciona estilos às demonstrações e pequenos ajustes de contraste.
- `scripts/registry.mjs` gera o catálogo e os registros de componentes, tokens e padrões.
- `reference-inventory.json` registra a análise do Falcon e as correspondências parciais.
- `coverage.json`, `reports/` e `captures/` documentam o que foi executado.
- `AGENTS.md`, `llms.txt` e `design-system-context.md` orientam a manutenção do projeto.

## Testar e atualizar o levantamento

Instale as dependências Python com `python -m pip install -r requirements.txt`. A suíte aceita `CHROMIUM_PATH`, procura `chromium` no PATH e usa o navegador do Playwright quando necessário. Consulte a [preparação do ambiente](.codex-context/ENVIRONMENT.md).

| Comando | Resultado |
| --- | --- |
| `npm test` | Build, verificação de rotas e fluxos, capturas, axe e medições locais |
| `npm run test:e2e` | Verificações de navegação e interação |
| `npm run test:visual` | Comparação por pixels do conteúdo da primeira dobra da página inicial com o anexo |
| `npm run test:accessibility` | Amostra de rotas nos temas claro e escuro com axe-core |
| `npm run test:accessibility:full` | Todas as rotas em dois temas, com resultado em `reports/accessibility-full.json` |
| `npm run crawl` | Refaz a descoberta de documentos HTML vinculados no Falcon |
| `python scripts/crawl.py --retry` | Repete as requisições que falharam |
| `python scripts/capture-reference.py` | Captura as URLs selecionadas do inventário |
| `python scripts/capture-reference.py --missing --limit 12` | Retoma em lote as páginas sem todas as capturas |
| `npm run report:coverage` | Atualiza o inventário e resume a cobertura |

Veja [Limitações](LIMITACOES.md) para a situação dos critérios de aceite. Dados de exemplo ficam no navegador. Use somente dados fictícios nos formulários.

## Gráficos e consulta de dados

Os 18 gráficos usam Canvas e dados fictícios. O seletor de período atualiza a visualização, a tabela acessível e o CSV. Barras, linhas e radar também permitem escolher a série exibida. Nos gráficos mensais com eixo categórico, use o seletor de ponto ou passe o ponteiro sobre o gráfico para consultar valores. As legendas dos gráficos de barras, linhas e radar também controlam as séries. Nos gráficos com zoom, reduza a janela para dois ou mais meses e navegue entre os intervalos. A tabela e o CSV acompanham a janela e conservam as séries tabulares quando uma delas está oculta no gráfico.

Em **Gráfico de barras** e **Gráfico de linhas**, abra **Editar valores** para alterar um ponto de uma série fictícia. O editor oferece os meses da janela atual e aceita inteiros de 0 a 100. Ao aplicar, o gráfico, o seletor de ponto, a tabela e o CSV usam o novo valor. **Usar valor original** preenche o valor de exemplo do ponto selecionado para reaplicar. A edição vale até sair da demonstração ou recarregar a página.

As tabelas avançadas combinam os filtros de área, situação e pesquisa. A seleção é mantida ao paginar ou filtrar e é limpa ao aplicar uma alteração em lote. O comando de selecionar todos acrescenta os resultados do filtro à seleção atual. O CSV e o JSON da consulta incluem os registros do filtro, inclusive os que estão fora da página visível. As preferências de visibilidade, ordem, largura, agrupamento e quantidade por página ficam no navegador. Cada linha tem um menu de ações com edição local. A impressão usa todos os resultados do filtro nas colunas visíveis.

Nos utilitários, ajuste o seletor para ver o efeito, expanda **Ver propriedades CSS** e copie os estilos do estado ativo.

## Fluxos locais

- **Loja demonstrativa**. Cadastre itens fictícios, ajuste quantidades, revise o estoque, escolha um perfil fictício e confirme um pedido. O estoque e o carrinho são atualizados no mesmo registro local. A fatura é um demonstrativo em texto.
- **Aprendizagem**. Crie um curso, inscreva-se e marque as aulas concluídas. O progresso aparece no painel do aluno e os cursos são vinculados ao perfil do instrutor.
- **Central de suporte**. A prévia, os cards, a tabela e os relatórios consultam a mesma lista de chamados. A prévia guarda o histórico de situação, prioridade e equipe responsável. Atualizações de situação também aparecem na tabela.
- **Colaboração**. A agenda exibe eventos com data e horário, inscrição fictícia e opção de copiar o resumo. As mensagens e os avisos de equipe permanecem no navegador.

## Componentes, bibliotecas e mapas

As demonstrações incluem navegação combinada, dupla e lateral, carrossel com gesto, galeria modal, reordenação por arraste ou botões, carregamento, dicas e vídeo local com legendas. As variantes de layout são prévias navegáveis dentro da biblioteca. O tema e o HTML de abertura continuam apoiados no protótipo fornecido.

Chart.js, D3, ECharts e os mapas carregam seus arquivos locais sob demanda. A tabela mostra os mesmos dados simulados da visualização. O mapa regional usa geometria Natural Earth distribuída pelo World Atlas e permite escolher unidades fictícias e ajustar o zoom. Os catálogos de ícones permitem buscar exemplos, consultar licenças e copiar os identificadores. Confira as licenças inclusas em `dist/vendor/licenses/`.

### Caixa postal e mural

A caixa postal tem pastas de entrada, enviadas, rascunhos, arquivo e lixeira, além de favoritos. A busca consulta assunto, equipe e conteúdo. Abra uma mensagem para responder ou voltar a marcá-la como não lida. Selecione resultados para arquivar, mover para a lixeira ou restaurar. Rascunhos, envios simulados e as mensagens migradas das versões anteriores ficam no navegador. A lixeira permite restauração e não apaga mensagens definitivamente.

O mural permite publicar, filtrar, comentar e reagir. A página de atividade mostra os totais de comentários e reações. As equipes seguidas e os avisos usam a mesma simulação local.

### Page Builder

Monte páginas com títulos, parágrafos, botões, cards, avisos, listas, campos e separadores. Selecione um bloco para editar o tipo, o conteúdo e a largura. Mude a ordem pelos botões ou por arraste. Use até três colunas, ajuste o espaçamento e teste a prévia em larguras de celular e tablet. O painel de widgets também pode preparar um card para inserir no construtor.

O documento e até 20 passos de histórico ficam no navegador. Os JSONs anteriores, no formato de lista de blocos, ainda podem ser importados. Exporte o HTML completo com estilos e interações ou baixe o CSS e o JavaScript separadamente.

### Component Playground

Escolha entre doze componentes e veja as alterações na prévia. Em botões, ajuste variante, cor semântica, tamanho, ícone, posição do ícone, dica, largura e estados de carregamento e desabilitado. A prévia permite escolher o tema e simular larguras de celular e tablet. Abas, acordeões e diálogos podem ser operados por teclado.

A seção Código permite copiar ou baixar HTML, CSS e JavaScript. Para usar os arquivos separados, inclua o CSS no documento e carregue o JavaScript depois do HTML do componente. O botão **Baixar exemplo completo** reúne os arquivos em um único HTML que roda localmente.

### Kanban

Use a busca, os filtros e as três colunas para localizar cartões. Abra **Editar** para definir prioridade, etiqueta, equipe responsável e prazo, acrescentar itens ou comentários e marcar o checklist. O arraste e os botões de posição permitem reordenar cartões. A lista **Mover para** também funciona por teclado. Os dados permanecem neste navegador.

### Calendário e chat

O calendário mostra mês, semana, dia ou lista. Busque por título e descrição, filtre por categoria e abra o compromisso para editar a data, o horário e a duração. Arraste um item para outro dia nas vistas mensal e semanal. Na semana, os compromissos ficam agrupados por dia. Para mudar a data, arraste o cabeçalho do compromisso até um dos dias acima. A edição por formulário oferece a mesma movimentação por teclado. Nas vistas **Diária** e **Semanal**, arraste o controle **Ajustar término** ou use as setas do teclado em compromissos com início e término definidos. As setas ajustam um minuto por vez. O novo horário aparece durante o ajuste e é salvo no navegador ao concluir a operação. A agenda de eventos conserva os vínculos para inscrição fictícia e resumo.

No chat, escolha uma equipe, consulte presença e histórico, procure mensagens e insira emojis. A leitura é simulada. O controle de anexo registra o nome e o tamanho do arquivo local sem ler seu conteúdo ou fazer upload.

### Matriz de validação

A revisão estrutural em desktop cobre 208 das 208 páginas de referência. A revisão em celular cobre 208 pares registrados em `reports/mobile-review.md`. Na agenda, as setas selecionam o dia, e o foco retorna à lista após salvar ou à grade após excluir. Em **Cobertura**, filtre páginas com revisão estrutural ou com capturas disponíveis e baixe a matriz CSV. Os indicadores contabilizam separadamente teste de rota, evidência visual, revisão estrutural e equivalência funcional. Os pares de captura em desktop e celular estão registrados em `reports/structural-evidence.json`, e as conclusões da revisão em `reports/structural-review.md`. Para atualizar os pares, execute `python scripts/capture-structural.py` com o build servido localmente.

### Revisão do pedido

O checkout demonstrativo permite escolher retirada, entrega padrão ou expressa e simular Pix, cartão ou boleto. Aplique o cupom `DEMO10` para conferir um desconto de 10% sobre os itens. O resumo discrimina subtotal, entrega, desconto e total. O pedido confirmado preserva esses valores e o demonstrativo pode ser baixado.

Com a prévia do build em execução, rode `BANPARA_CAPTURE_URL=http://127.0.0.1:3000/ python scripts/verify-mobile-dialogs.py` para verificar a navegação por teclado e executar axe-core nos diálogos da agenda, do Kanban, da gaveta, da confirmação e do formulário de registros em 390 × 844, nos dois temas. O relatório fica em `reports/mobile-dialog-accessibility.json`.

As três variantes de acesso oferecem formulário em diálogo. A suíte testa login, cadastro, logout, recuperação, redefinição, confirmação e bloqueio nas três variantes em 390 × 844. O calendário permite aumentar ou reduzir o horário de término em passos de 15 minutos no diálogo.


### Validação de formulário

Em **Validação de formulário**, **Seleção de datas** e **Máscaras de entrada**, envie os campos vazios ou com valores inválidos para ver o resumo de erros. O foco vai para o resumo. Use Tab para percorrer os itens e Enter para ir ao campo correspondente. As mensagens de erro desaparecem à medida que os valores são corrigidos. O envio usa dados fictícios.

Em **Validação de formulário**, após a primeira tentativa de envio, cada campo recebe uma mensagem de erro ou de formato válido. A mensagem se atualiza durante a edição. Se você voltar a editar após confirmar, a confirmação geral é limpa até o próximo envio.

No exemplo **Seleção e confirmação**, escolha uma área fictícia e marque a confirmação de uso de dados fictícios. Você pode testar esses dois controles sem preencher o exemplo de texto acima.

Em **Validação com tooltips**, envie um identificador com espaço para ver o balão de erro. Ao trocar o espaço por um sublinhado, o balão confirma a correção junto ao campo.

Em **Seleção de datas**, os atalhos **Hoje**, **Últimos 7 dias** e **Mês anterior** preenchem **Início** e **Fim** usando a data local do navegador. Os últimos sete dias incluem hoje. Os campos continuam editáveis e **Validar período** confirma que o fim é igual ou posterior ao início. Alterar o início atualiza a validação do fim.

Em **Escolher no calendário**, selecione dois dias para preencher o período. Para um período de um dia, selecione a mesma data duas vezes. Use as setas para percorrer dias e Page Up ou Page Down para mudar de mês.

Em **Períodos personalizados**, preencha **Início** e **Fim**, dê um nome ao atalho e use **Salvar período como atalho**. Clique no novo atalho para reaplicar as datas. Salvar com o mesmo nome atualiza o período. Os atalhos ficam disponíveis enquanto a demonstração estiver aberta.

Em **Data de agendamento**, escolha uma data de hoje até 30 dias à frente, no fuso do navegador. Os dois limites são aceitos. O resumo indica datas fora da janela, e o campo nativo usa o formato de exibição do navegador. Esse formulário é separado do calendário de intervalo.

O exemplo **Hora e data com hora** usa controles nativos com segundos e tem seu próprio botão de validação.

Em **Máscaras de entrada**, o CEP exige oito dígitos e o telefone exige DDD seguido de oito ou nove dígitos. Data e hora são opcionais. O formulário confere se a data em **DD/MM/AAAA** existe no calendário. Para a hora, há um campo de 24 horas e outro de 12 horas. No segundo, digite seis dígitos seguidos de AM ou PM. Por exemplo, `120000am` vira `12:00:00 AM`.

O valor em reais também é opcional e aceita de **R$ 0,00** a **R$ 999,99**. Ao digitar, use vírgula ou ponto para separar os centavos. Ao sair do campo ou confirmar, valores válidos ficam com duas casas decimais. Você também pode colar um valor fictício já formatado em reais.

A URL fictícia é opcional e aceita endereços completos com `http://` ou `https://`. O formulário valida o formato localmente e preserva maiúsculas e minúsculas do endereço.

Os exemplos opcionais também incluem IPv4 com quatro octetos de 0 a 255, cartão fictício com 16 dígitos em quatro grupos e telefone fictício dos EUA com ou sem `+1`.

Nas máscaras de CEP, telefone, data e hora, use **Backspace** logo após um separador ou **Delete** logo antes dele para apagar o dígito na direção da tecla. O campo reaplica a máscara e mantém o cursor no ponto da edição.

A [revisão dos formulários](reports/formularios-estados.md) registra os estados exercitados e as lacunas das três rotas.

### Critério visual da biblioteca

O protótipo em `reference/` é o padrão visual de aceite de todos os componentes. Compare hierarquia, superfícies, tipografia, cores, espaçamento, controles e estados em desktop e celular, nos temas claro e escuro. Use o conteúdo como elemento principal de cada card. Agrupe opções avançadas e preserve acesso por teclado, rótulos e exportações.

Os painéis reutilizam o gráfico de evolução do protótipo aprovado, com duas séries, seleção de período no cabeçalho e dados disponíveis em tabela ou CSV. Os painéis Analytics e SaaS também apresentam a distribuição em rosca acompanhada dos percentuais em texto.

O formulário em etapas apresenta progresso, revisão por seção, edição com retorno direto à revisão e confirmação fictícia. A ação de nova solicitação limpa os campos e devolve o foco à primeira etapa.

Em **Seleção de arquivos**, escolha ou arraste até cinco PDFs, PNGs ou JPEGs fictícios de até 5 MiB cada. As imagens recebem miniatura. A lista informa por que cada arquivo foi recusado, e a remoção pode ser feita pelo teclado. A demonstração mantém a seleção apenas na página.

Em **Seleção única**, escolha ou arraste um arquivo para substituir o atual. Se o arquivo for recusado ou o arraste trouxer vários arquivos, a seleção anterior continua disponível. A remoção devolve o foco ao seletor.

Ainda em **Seleção única**, marque **Simular falha nesta tentativa** e acione **Simular envio**. A barra para em 60% e **Tentar novamente** permite concluir a simulação usando o mesmo arquivo local.

Em **Seleção múltipla**, cada arquivo tem controles próprios de envio simulado. É possível provocar falha em um arquivo, concluir outro e refazer apenas a tentativa que falhou.

Use **Simular envio em lote** para iniciar os arquivos pendentes e repetir os que falharam. Arquivos em andamento ou concluídos preservam seu progresso.

Durante a simulação, use **Cancelar envio simulado** para interromper a tentativa e conservar o arquivo. O foco retorna a **Tentar novamente**. Na lista múltipla, **Simular envio em lote** também pode retomar a tentativa cancelada.

Em **Máscaras de entrada**, o telefone fictício com DDD aceita a colagem do número completo com `+55`. Se o número tiver dígitos demais ou outro código internacional explícito, corrija o valor pelo resumo de validação.

Ao colar um CEP ou uma data com dígitos excedentes, o campo preserva o valor e o resumo de validação aponta a correção necessária.

As máscaras de 12 e 24 horas mantêm dígitos excedentes para correção. No formato de 12 horas, a edição dos segundos preserva AM ou PM.

No campo em reais, a colagem aceita valores como `R$ 1.234`. O campo identifica os milhares, conserva a precisão informada e aplica o limite de R$ 999,99 na validação.

Em **Máscaras de entrada**, a URL remove espaços externos na colagem, rejeita portas inválidas e conserva maiúsculas no caminho, na consulta e no fragmento. O IPv4 aceita espaços externos e vírgulas na colagem, com a faixa de 0 a 255 por parte validada no formulário.

O exemplo de cartão fictício mantém letras coladas visíveis para correção. No telefone fictício dos EUA, cole um número completo como `1 (202) 555-0100` para obter `+1 202-555-0100`.

Em **Seleção de datas**, use Shift com Page Up ou Page Down para mudar o ano. **Ir para hoje** só move o foco. **Cancelar seleção** descarta o início pendente e Escape fecha o calendário. Em **Períodos personalizados**, use **Remover** ao lado do atalho.

Em **Data de agendamento**, abra **Escolher data de agendamento no calendário**. É possível escolher uma data entre hoje e 30 dias depois, inclusive, limpar a data e alternar o idioma do calendário. A seleção fecha o calendário e preenche o campo nativo.

Em **Hora e data com hora**, abra **Escolher data e hora no calendário**, escolha um dia, informe a hora e use **Aplicar data e hora**. Escape descarta a edição pendente. **Usar hora local** altera apenas o campo **Hora de exemplo**.

Abra **Ajustar hora de exemplo** para editar a hora separadamente. Os controles **−5 min** e **+5 min** preservam os segundos. **Limpar hora** limpa a edição pendente. Use **Aplicar hora** para confirmar ou Escape para sair sem alterar o valor.

O idioma escolhido em cada seletor de hora determina a apresentação da prévia em edição e do valor preenchido. Os campos nativos conservam a data e hora locais ao trocar o idioma.

Em **Hora e data com hora**, **Limpar hora de exemplo** e **Limpar data e hora** atuam apenas no campo correspondente. O foco volta ao campo limpo para permitir a correção pelo teclado.

Em **Datas do período**, use **Inverter datas** para corrigir um fim anterior ao início, **Usar início como fim** para preencher um dia e **Limpar período** para apagar as duas datas. A duração inclui os extremos. No agendamento, **Ir ao último dia disponível** move o foco sem alterar a data preenchida.

Em **Editor**, selecione linhas e use **Título** ou **Lista**. No texto, Ctrl ou Command com B alterna negrito e com I alterna itálico. A prévia mostra os estilos e **Copiar Markdown** continua disponível.
