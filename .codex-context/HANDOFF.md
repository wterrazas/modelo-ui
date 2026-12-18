# Retomada no Codex Cloud

**Repositório:** [wterrazas/modelo-ui](https://github.com/wterrazas/modelo-ui) · **Branch:** `main` · **Base:** Modelo Banpará UI v0.22.0, com os avanços do workspace Business.

1. Use o checkout do repositório na branch `main`. Leia [AGENTS.md](../AGENTS.md), [STATUS.md](STATUS.md) e [ROADMAP.md](ROADMAP.md). Consulte [CONTEXT.md](CONTEXT.md), [HISTORY.md](HISTORY.md) e [ARCHITECTURE.md](ARCHITECTURE.md) para requisitos, decisões e pontos de entrada.
2. Prepare o ambiente conforme [ENVIRONMENT.md](ENVIRONMENT.md) e rode `npm test`. O [relatório da retomada](../reports/continuity-validation.json) registra a última execução, feita em Windows com Chromium do Playwright. O [relatório original](../reports/RESUMO.md) conserva as métricas da transferência inicial.
3. Na prévia local, abra `#/calendario`, `#/grafico-barras`, `#/grafico-linhas`, `#/validacao`, `#/data`, `#/mascara` e `#/login`. Os fluxos abaixo indicam os estados relevantes para conferir.

## Avanços desde a transferência

| Área | Como conferir |
| --- | --- |
| Menu lateral | Abra **Formulários** dentro de **Biblioteca** e escolha **Validação de formulário**. As categorias e opções usam ícones que representam seus assuntos. Em celular, a seleção fecha o painel. Ao entrar por um link direto, a categoria correspondente se abre e a rota recebe destaque. |
| Agenda diária e semanal | Cadastre um compromisso com início e fim. Ajuste o término com mouse, toque ou teclado. Na semana, mova o compromisso para outra data e confira que o horário foi preservado. |
| Edição de séries | Em barras ou linhas, abra **Editar valores**. Confira a janela de meses, os limites de 0 a 100, a atualização do gráfico, da tabela e do CSV e a recuperação do valor original. A edição vale até sair da demonstração ou recarregar. |
| Validação de formulários | Envie os campos vazios ou inválidos nas três demonstrações. Confira o foco no resumo, a navegação até o campo e a remoção das mensagens após a correção. Nas datas, altere o início para conferir a revalidação do fim. |
| Feedback por campo | Em `#/validacao`, preencha apenas o nome e envie. O nome recebe confirmação e o resumo lista os dois campos pendentes. Corrija os campos, envie e volte a editar o código para conferir a troca imediata da mensagem. |
| Seleção e aceite | Em `#/validacao`, envie **Seleção e confirmação** em branco. No resumo, escolha a área pelas setas e confirme o uso fictício com Espaço. O teste de dados de exemplo é independente. |
| Validação com tooltips | Em `#/validacao`, envie `equipe teste` no terceiro exemplo. Abra o campo pelo resumo, corrija para `equipe_teste` e preencha a cidade. Os balões acompanham o estado de cada campo. |
| Correção por teclado em datas e máscaras | Em `#/data`, envie vazio e preencha **Fim** por teclado. Em `#/mascara`, apague um dígito junto a um separador com Delete ou Backspace, corrija pelo resumo e reenvie. |
| Máscara de data | Em `#/mascara`, com CEP e telefone fictícios preenchidos, digite `29022027` e valide. Abra o campo pelo resumo e corrija para `29/02/2028`. A data é opcional. |
| Máscara de hora | Em `#/mascara`, com CEP e telefone fictícios preenchidos, digite `235960` e valide. Abra o campo pelo resumo e corrija para `23:59:59`. A hora é opcional. |
| Máscara de hora em 12 horas | Em `#/mascara`, digite `120000am` no campo opcional para obter `12:00:00 AM`. Com CEP e telefone preenchidos, valide, retire a letra A com Delete junto ao espaço e corrija o período para PM. |
| Campo de URL | Em `#/mascara`, com CEP e telefone fictícios, valide `exemplo.test/Produto`. Volte ao campo pelo resumo, acrescente `https://` no início e valide novamente. |
| Máscaras adicionais | Valide `192.0.2.256`, corrija para `192.0.2.1` e experimente `0000 0000 0000 0000` e `+1 202-555-0100`. São exemplos opcionais e a validação ocorre no formulário. |
| Máscara monetária | Em `#/mascara`, digite `12.5` no valor fictício opcional e pressione Tab para conferir `12,50`. Com CEP e telefone preenchidos, cole `R$ 1.000,00` e valide para conferir o limite de `R$ 999,99`. |
| Períodos predefinidos | Em `#/data`, use **Hoje**, **Últimos 7 dias** ou **Mês anterior**. Confira os valores em **Início** e **Fim**, ajuste as datas por teclado e use **Validar período**. |
| Calendário de intervalo | Em `#/data`, abra **Escolher no calendário**. Selecione duas datas com as setas e Enter. Confira os campos **Início** e **Fim**, inclusive ao escolher em ordem inversa ou selecionar o mesmo dia duas vezes. |
| Atalhos personalizados | Em `#/data`, preencha as datas e abra **Períodos personalizados**. Salve um atalho com nome, altere as datas e reaplique o atalho. Salvar com o mesmo nome atualiza o período durante a visita à demonstração. |
| Localização do calendário | Em `#/data`, abra **Escolher no calendário** e alterne entre Português (Brasil), Inglês (Reino Unido) e Bengali (Bangladesh). Confira cabeçalhos, números, nomes acessíveis e a preservação da primeira data durante a troca. No inglês, Home e End vão para segunda-feira e domingo. |
| Agendamento com limites | Em `#/data`, abra **Data de agendamento**. Confirme o intervalo ao lado do campo e tente uma data antes, depois e exatamente nos limites. O resumo leva ao campo e informa o limite ultrapassado. |
| Hora e data com hora | Em `#/data`, envie **Validar horários** em branco. Use o resumo para localizar os dois campos, complete os segmentos e confirme. O formulário de período é independente. |
| Seleção de arquivos | Em `#/arquivos`, selecione ou arraste PDF, PNG e JPEG fictícios. Confira miniaturas, motivos de recusa e o foco ao remover por teclado. A seleção se encerra ao sair da página. |
| Envio simulado | Em `#/arquivos`, escolha um arquivo fictício na seleção única. Marque **Simular falha nesta tentativa**, inicie o envio e confira a falha com o arquivo preservado. Use **Tentar novamente** para chegar a 100%. |
| Login simulado | Abra e reabra rapidamente o diálogo. O formulário, o valor preenchido e o foco devem permanecer disponíveis. A suíte reproduz essa sequência nas três variantes de login. |

## Próximo recorte do roteiro

A primeira revisão dos estados de `#/validacao`, `#/data` e `#/mascara` foi concluída no Cloud. O `npm test` passou com 292 verificações, e os fluxos locais foram exercitados por teclado em desktop e celular emulado, nos temas claro e escuro. Consulte a [revisão dos formulários](../reports/formularios-estados.md) para ver os critérios cobertos e abertos.

A localização do calendário de intervalo foi comparada com **Localization** e validada com a suíte de 305 verificações e [12 estados de calendário aberto](../reports/calendar-localization.json). A revisão da referência de datas encontrou opções de intervalo, localização e horário sem limites mínimos ou máximos declarados na página. A regra de agendamento é um exemplo complementar e independente. A seleção múltipla em `#/arquivos` foi comparada ao **File Uploader** e recebeu arraste, miniaturas locais, mensagens específicas de recusa e remoção com retorno de foco. A seleção única em `#/arquivos` foi implementada com substituição válida e preservação do arquivo quando a entrada é recusada. A seleção única também demonstra progresso, falha e nova tentativa no navegador. A seleção múltipla oferece progresso, falha e nova tentativa independentes por arquivo e uma ação em lote para iniciar pendentes ou repetir falhas. Uma tentativa em andamento pode ser cancelada pelo teclado, mantendo o arquivo disponível para nova tentativa individual ou em lote. Em `#/mascara`, a colagem integral de telefone com `+55` preserva o DDD e os dígitos nacionais. Comprimentos excedentes permanecem visíveis para correção. CEP e data preservam os dígitos excedentes e permitem corrigir pelo resumo. Os horários de 12 e 24 horas também preservam dígitos excedentes e permitem correção pelo resumo. O campo monetário aceita colagem de valores em reais com agrupamento de milhares e preserva a posição do cursor durante a normalização. A URL valida a estrutura e preserva maiúsculas. O IPv4 remove espaços externos na colagem e mantém as regras de faixa. No cartão fictício, letras coladas permanecem visíveis para correção. No telefone fictício dos EUA, a colagem integral com 1 e dez dígitos locais é formatada com +1. Em `#/data`, o calendário permite navegar por ano, voltar a hoje sem alterar o período, cancelar uma seleção incompleta ou fechar com Escape. Os atalhos personalizados podem ser removidos sem alterar o período ativo. O agendamento possui calendário de seleção única com limites inclusivos, idioma independente, limpeza e retorno de foco. O seletor combinado permite montar dia e hora com segundos antes de aplicar. Escape descarta edições pendentes. A hora local preenche apenas o campo de hora independente. O seletor independente de hora e o seletor combinado permitem ajustar minutos em passos de cinco, limpar a edição e aplicar explicitamente. A virada de 24 horas mantém o dia já escolhido no calendário combinado. As prévias pendentes e aplicadas de data e hora acompanham o idioma de cada seletor. Os valores nativos e a edição em andamento são preservados. A abertura dos seletores passou a carregar os valores antes da interação, e os campos nativos de hora e de data com hora podem ser limpos de forma independente e corrigidos pelo resumo. O período pode ser invertido quando as datas estão fora de ordem, reduzido a um dia ou limpo. A duração conta o primeiro e o último dia. O calendário de agendamento também pode levar o foco ao limite final. A verificação dos controles nativos em aparelhos físicos continua pendente. No recorte de arquivos, resta conferir o seletor nativo de arquivos em aparelho físico e revisar os critérios restantes do File Uploader. A comparação está na [revisão dos formulários](../reports/formularios-estados.md#seleção-única-de-arquivos). O teste dos seletores nativos de data e hora em dispositivos físicos continua pendente. A biblioteca tem 235 rotas locais e 208 correspondências parciais com o Falcon. A equivalência integral só avança após a verificação dos critérios completos da página.

Use o [protótipo aprovado](../reference/modelo-banpara-hero-original.html) como referência visual e o Falcon 3.26.0 como referência funcional. Mantenha as simulações com dados fictícios e registre avanços em [STATUS.md](STATUS.md) e [HISTORY.md](HISTORY.md). As capturas históricas de terceiros servem como evidência de comparação. Consulte as [licenças](../THIRD-PARTY-LICENSES.md) para distribuição.

A cada commit na `main`, atualize o painel e publique a biblioteca e o painel no Sites da sessão logada no momento. Use os projetos editáveis na sessão ativa. Se faltarem, crie os correspondentes privados nessa sessão e registre seus endereços. Consulte o [guia de publicação](ENVIRONMENT.md#publicação-no-sites).

## Retomada da validação de formulários

Em `#/validacao`, os três formulários têm **Limpar formulário**. Para reproduzir, envie um exemplo inválido, acione a limpeza por teclado e confira os campos vazios, o foco no primeiro campo e o desaparecimento do resumo. As instruções permanentes continuam disponíveis e os outros formulários conservam seus dados.

A revisão visual de `#/validacao` alinhou o prefixo do identificador à borda do campo e aplicou os estados de erro e confirmação ao aceite. Para reproduzir, envie os cards de tooltips e de seleção em branco, corrija pelo resumo e confira a transição de cores. Limpe o formulário para verificar o retorno ao estado inicial. Os resumos de erros agora têm nomes distintos por formulário, inclusive quando as contagens coincidem. Nesta retomada, o Sites retornou os metadados do projeto, mas a emissão de credencial de escrita respondeu `Sites project not found`. A publicação permanece pendente.

## Retomada da faixa dupla

Em `#/faixa-dupla`, use End no limite inicial e Home no final para conferir que os valores podem coincidir. Use a seta para separar os limites, confira a atualização da faixa visual e acione **Restaurar intervalo** para voltar a 20–80. O foco continua no botão. A revisão comparou as capturas de Range Slider em desktop e celular. A trilha única e as marcações de 25 em 25 foram implementadas. Para testar pontos coincidentes, traga o limite inicial até o final e arraste a partir da posição comum para cada lado. A direção inicial escolhe o limite, e os controles continuam rotulados e separados na ordem de Tab. O gesto de faixa dupla em aparelho físico segue pendente.

## Retomada da faixa simples

Em `#/faixa`, use Home, End e as setas para ajustar cada uma das três prioridades, de 1 a 5. A trilha, os números e o valor exibido devem acompanhar o controle em uso. **Restaurar prioridades** repõe 3, 2 e 4 mantendo o foco no botão. A faixa simples usa controles nativos, e seus três exemplos têm nomes distintos. O próximo recorte é revisar o editor de texto, começando pela comparação de seus comandos e estados em `#/editor`. Nesta rodada, a credencial de escrita do Sites continuou indisponível.

## Retomada do editor

A entrega do editor partiu de `557481e`. Em `#/editor`, selecione linhas e use **Título** ou **Lista**. Use Ctrl ou Command com B ou I para alternar a formatação de um trecho. A prévia interpreta a estrutura e exibe HTML digitado como texto. O próximo recorte pode revisar alinhamento, links e ferramentas de edição a partir do inventário do Falcon. O checkout anterior preserva o trabalho local de preenchimento parcial em validação.

## Painel de andamento

Abra o [Site de andamento](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/). O comando `npm run build:andamento` combina `coverage.json` e `coverage-pages.json` com os marcos em `reports/andamento-entregas.json`. Ao acrescentar uma entrega ao histórico, use o SHA do commit que contém os resultados, confirme a quantidade de verificações aprovadas em `reports/e2e.json` daquele commit e registre totais, parciais e integrais do seu `coverage.json`. Insira a entrega mais recente no início. Registre a mudança de escopo ao comparar bases diferentes. Mantenha pendências do painel alinhadas com os relatórios e preserve a classificação parcial até a verificação completa dos critérios.

O painel ordena as frentes em `scripts/build-andamento.mjs`. Trabalhe uma frente por vez quando o usuário solicitar. A sequência começa por **Módulos da biblioteca**, no recorte de formulários e acessibilidade, segue para **Widgets** e **Dashboards** e depois avança para **Aplicações**, **Páginas**, **Demonstrações**, **Documentação**, **Índice** e **Histórico**. Registre evidências e atualize a documentação a cada entrega.

## Frente 1 em andamento

A frente reúne 109 referências de módulos. Use 44 páginas com equivalência integral verificada como primeiro patamar de pelo menos 40% do inventário dessa frente. O registro atual segue com 109 correspondências parciais. Para retomar, abra `#/editor`, selecione duas linhas e alterne entre **Lista numerada** e **Citação** por teclado. A próxima revisão deve inventariar as ferramentas restantes do editor e retornar aos critérios em aberto de validação, datas e máscaras. Registre os critérios e suas evidências antes de promover uma página a integral.

Os Sites editáveis nesta sessão foram a [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e o [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/). Reconfirme os destinos no Sites da sessão que estiver ativa na próxima entrega.

### Critérios verificados por página

O painel calcula a verificação parcial a partir de `reports/andamento-criterios.json`, com registros indexados pelos IDs de `coverage-pages.json`. Em cada página mapeada, liste os comportamentos conhecidos em `verified` ou `pending` e aponte `evidence` para o relatório que comprova os testes. Mova um critério para `verified` só com evidência. O percentual usa o total conhecido e muda quando o escopo mapeado cresce. As páginas sem lista ficam como **Sem base de critérios**. A equivalência integral continua vindo do inventário.

### Mapa completo da frente 1

As 109 páginas de `modules` têm registro em `reports/andamento-criterios.json`. O mapa foi montado do inventário e dos títulos de exemplos do HTML do Falcon 3.26.0 consultado para as 109 referências. Para páginas com títulos genéricos ou sem marcação de âncora, os critérios descrevem o comportamento do exemplo. `examples` guarda os títulos observados. `evidence` é obrigatória ao registrar um critério verificado. Preserve a classificação parcial e complete os critérios em aberto conforme revisar a referência. O build do painel acusa páginas da frente sem registro.

### Gráficos da frente 1

As 12 rotas de gráficos têm **Exemplos do gráfico**, com 60 variantes inventariadas. A configuração fica em `src/chart-examples.js`. Os 64 critérios mapeados do grupo estão verificados, quatro na suíte geral e 60 na [matriz de exemplos](../reports/chart-examples.json). Para repetir, use `npm run build` e `python scripts/verify-chart-examples.py`. A [revisão dos exemplos](../reports/graficos-exemplos.md) registra referências, resultados e o limite da verificação. A classificação integral segue sujeita à auditoria de equivalência da página.

### Catálogos, mapas, tabelas e fluxos adicionais

Use `npm ci`, `npm run build` e `python scripts/verify-catalogs-maps-tables.py`. O mapa Leaflet consome geometria Natural Earth já distribuída localmente. A biblioteca usa os metadados instalados para Bootstrap Icons, Feather e Font Awesome Classic Solid, e o catálogo de ligaduras correspondente à fonte Material Icons em `src/material-icon-names.json`. Se mudar a versão de Material Icons, extraia novamente as ligaduras GSUB da fonte cheia da dependência. Consulte o [relatório de verificação](../reports/catalogos-mapas-tabelas.md) e o painel para retomar os critérios abertos, incluindo o exemplo de mapa regional e a vista de rua, além dos fluxos de formulários que exigem aparelhos físicos ou leitor de tela.

### Ordem para as próximas frentes

A próxima sessão deve continuar a verificação da frente 1. Após os 100% dos critérios mapeados dessa frente, cadastre critérios das 99 páginas das frentes 2 a 9. A verificação das frentes seguintes será conduzida conforme solicitação do usuário. Consulte o [roteiro](ROADMAP.md#ordem-de-mapeamento-e-verificação).

Em Utilitários CSS, as rotas de cor, exibição e dimensões concluíram seus nove critérios mapeados. Consulte o [relatório](../reports/utilitarios-exibicao.md). A frente 1 ainda tem 287 critérios pendentes. Entre eles estão seletores nativos e teclado virtual em aparelho físico, além de validação manual com leitores de tela. A publicação da base das frentes 2 a 9 aguarda o fechamento da frente 1.

Bordas e fundos fecharam seus 13 critérios mapeados. Nas duas rotas, o seletor alterna os exemplos e a seção de propriedades mostra a configuração atual. A frente 1 ainda tem 274 critérios pendentes. Para retomar, consulte o [relatório](../reports/utilitarios-bordas-fundos.md) e o painel.

Flexbox concluiu os 13 critérios mapeados. Em `#/flex`, o seletor percorre as 20 variantes e as propriedades mostram a configuração atual. Consulte o [relatório](../reports/utilitarios-flex.md). A frente 1 permanece com 261 critérios pendentes, e as frentes 2 a 9 aguardam o fechamento para iniciar o mapeamento.

Os 72 critérios de Utilitários CSS estão verificados. As cinco últimas páginas foram links coloridos, posicionamento, link estendido, tipografia e alinhamento vertical. A frente 1 ainda tem 240 critérios pendentes em Componentes, Formulários e Mapas. A auditoria de equivalência integral segue separada. Após o fechamento da frente 1, mapeie as 99 páginas restantes sem iniciar a verificação delas. [Relatório](../reports/utilitarios-revisao-final.md).

As seis páginas de navegação e feedback fecharam seus critérios mapeados. A frente 1 tem 216 critérios pendentes em Componentes, Formulários e Mapas. Consulte o [relatório](../reports/componentes-feedback.md) para repetir os fluxos e preserve o mapeamento das frentes 2 a 9 para após o fechamento da frente 1.

A rodada de navegação verificou 39 critérios em dez páginas. O índice de rolagem usa coordenadas relativas à área rolável e o modo justificado mantém larguras iguais em telas estreitas. A frente 1 tem 177 critérios pendentes em Componentes, Formulários e Mapas. As frentes 2 a 9 aguardam o fechamento da frente 1 para mapeamento. [Evidências](../reports/componentes-navegacao.md).

A rodada de ações e diálogos fechou os critérios mapeados de quatro páginas: botões, cartões, modais e gaveta. Use o seletor de exemplos nas duas primeiras e os seletores de comportamento ou posição nas demais. O modal longo permite rolagem pelo teclado; os diálogos retornam o foco ao acionador. A frente 1 ainda tem 145 critérios pendentes em Componentes, Formulários e Mapas. [Relatório](../reports/componentes-acoes-dialogos.md).

As quatro rotas do [relatório de seleção](../reports/formularios-selecoes.md) fecharam seus critérios mapeados. Para retomar, consulte as pendências de Componentes (88), Formulários (40) e Mapas (2). Testes que dependem de leitor de tela ou dispositivo físico continuam pendentes. As 99 páginas das frentes 2 a 9 aguardam o fechamento da frente 1 para mapeamento.

Controles de formulário fechou 5/6 critérios. Valide a escolha no menu nativo de sugestões em uma sessão gráfica e retome os grupos de entrada e os layouts. Permanecem 88 critérios em Componentes, 35 em Formulários e 2 em Mapas. A frente 1 está em 342/467. As frentes 2 a 9 aguardam a conclusão da frente 1. [Evidências](../reports/formularios-controles.md)

A frente 1 está em 444/467 critérios verificados (95,1%). Restam 23 critérios e o indicador de equivalência integral segue a auditoria de cada página. Consulte as entradas pendentes no painel e priorize as quatro variantes que ficaram abertas nesta rodada. Os seletores nativos em aparelho físico e os fluxos com leitor de tela ainda exigem testes manuais. Após concluir os 23 critérios, mapeie as 99 páginas das frentes 2 a 9. [Evidências por rota](../reports/frente1-variantes.md).

Destinos de publicação desta rodada no Sites da sessão ativa. [Biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [Painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-1).

A frente 1 está em 460/467 e a próxima revisão deve concentrar-se nos sete critérios ainda abertos. Confira os players externos, o panorama do Google Maps, os testes assistivos e em aparelho físico. Após verificar 467/467, inicie o mapeamento das 99 páginas das frentes 2 a 9. [Evidências e sete critérios pendentes](../reports/frente1-fechamento.md).

Destinos no Sites da sessão ativa. [Biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [Painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-1).

A integração opcional de Street View em `#/mapa-regional` está preparada. Use a chave de navegador com restrições descrita em [Ambiente](ENVIRONMENT.md#street-view-no-mapa-regional) para verificar o panorama real. O reteste dos players externos e o inventário de comandos do editor estão no [relatório de critérios finais](../reports/frente1-fechamento.md#integração-e-reteste-dos-critérios-finais). Permanecem sete critérios em aberto, e a próxima frente aguarda o fechamento.

A frente 2 está em execução por decisão do usuário, com os sete critérios da frente 1 preservados como pendentes. Em Widgets, abra `#/painel-widgets` e compare os valores semanais ao mudar o mês da receita. A página está mapeada, com 1/34 critérios verificados. Retome a comparação das séries e os outros grupos de widgets pelo painel. [Evidências](../reports/frente2-widgets.md)

Em Widgets, a rodada verificou 29 critérios e elevou o total a 30/34. Para retomar, consulte os quatro critérios pendentes no painel. Rode `npm run build` e `python scripts/verify-widgets.py` para repetir os fluxos já verificados. [Evidências](../reports/frente2-widgets.md)

A frente 2 fechou os 34 critérios mapeados. A frente 3 começou com 7/7 páginas mapeadas e 1/43 critérios verificados. Para retomar, abra `#/analytics` e alterne o período com o teclado para conferir série, tabela e canais. Consulte as 42 pendências no painel. O script `scripts/verify-widgets.py` inclui os cenários finais de Widgets e o primeiro de Analytics. [Evidências](../reports/frente3-dashboards.md)

Dashboards está em 40/43. Para retomar, consulte os três critérios pendentes de CRM, Comércio eletrônico e Gestão de projetos na seção da frente 3 do painel. Preserve a classificação parcial de equivalência integral. Para repetir os fluxos desta rodada, execute `npm run build` e `python scripts/verify-dashboards.py`. [Evidências](../reports/frente3-dashboards.md)

A frente 3 fechou os 43 critérios mapeados. A frente 4 está aberta com 38/38 páginas mapeadas e 1/114 critérios verificados. Retome pela edição e filtragem em `#/calendario`. A navegação por período e a criação de compromisso já foram exercitadas. [Evidências](../reports/frente4-aplicacoes.md)

A frente 4 está em 80/114. A revisão combinou a suíte geral e o roteiro complementar em `scripts/verify-applications.py`. Consulte as 34 pendências no painel e preserve a classificação de equivalência integral por página. [Evidências](../reports/frente4-aplicacoes.md)

A frente 4 concluiu 114/114 critérios nas 38 páginas mapeadas. A frente 5 começou em `#/confirmacao-email-card`, com três critérios verificados e 1/36 páginas mapeadas. Retome o mapeamento pelas demais variantes de autenticação no inventário e mantenha a classificação de cada página conforme sua auditoria. Após o build, repita o fluxo com `python scripts/verify-applications.py`. [Frente 4](../reports/frente4-aplicacoes.md#fechamento-dos-34-critérios) · [Frente 5](../reports/frente5-paginas.md) · [Biblioteca no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) · [Painel no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-5)

A frente 5 está mapeada em 36/36 páginas, com 3/175 critérios verificados. Para verificar a próxima rodada, abra a família Autenticação em card no painel e comece pelo critério de composição da confirmação de e-mail e pelos fluxos de recuperação, acesso e encerramento. Use dados fictícios e registre somente o que exercitar. [Painel no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-5) · [Biblioteca no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) [Frente 5](../reports/frente5-paginas.md)

A frente 5 está em 100/175, com 75 pendências. Em autenticação, retome pelos cinco critérios da redefinição em tela dividida e pelas opções de acesso e cadastro pendentes nas três variantes. As demais famílias ainda aguardam verificação. Para repetir, execute `npm run build` e `python scripts/verify-pages.py`. [Painel no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-5) · [Biblioteca no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) [Frente 5](../reports/frente5-paginas.md#rodada-de-autenticação)

A frente 5 concluiu 175/175 critérios nas 36 páginas mapeadas. Para reproduzir as interações, execute `npm run build` e `python scripts/verify-pages.py`. Na próxima frente, consulte Demonstrações no inventário e no painel antes de marcar critérios. A equivalência integral segue a auditoria por página. [Painel no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-5) · [Biblioteca no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) [Frente 5](../reports/frente5-paginas.md#fechamento-dos-75-critérios)

A frente 6 está em 21/42, com 7/7 páginas mapeadas. Repita a verificação com `npm run build` e `python scripts/verify-demos.py`. A próxima rodada pode começar pelos menus recolhidos e pelos subgrupos e seguir pelos controles dos painéis que acompanham as variantes. [Painel no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-6) · [Biblioteca no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) [Frente 6](../reports/frente6-demonstracoes.md)

A frente 6 concluiu 42/42 critérios. Repita os testes com `npm run build` e `python scripts/verify-demos.py`. A frente 7 tem 8/8 páginas mapeadas e 0/40 critérios verificados. Comece pelo início rápido e pelo guia de build ao iniciar as verificações. [Frente 6 no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-6) · [Frente 7 no Sites](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-7) · [Biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) [Documentação](../reports/frente7-documentacao.md)

A frente 7 avançou para 10/40 em Primeiros passos e Build. A partir de um clone limpo, repita `npm ci`, `npm run dev` e `npm run build:andamento`. A biblioteca sai em `dist/` e o painel em `dist-andamento/`. Confira a cópia do trecho e os vínculos por teclado. Retome por Configuração e Tema escuro, com os critérios ainda abertos no painel. Os projetos Business de biblioteca e painel recusaram a emissão de credencial de escrita nesta sessão. [Evidências da frente 7](../reports/frente7-documentacao.md#verificação-de-primeiros-passos-e-build)

A Documentação fechou em 40/40, com os 30 critérios restantes exercitados nos seis guias. Gere `npm run build:andamento` para ver o painel local. Restam sete critérios mapeados, todos em Módulos da biblioteca. Retome pelos players YouTube e Vimeo, prepare o Street View e agende as verificações em aparelho físico e com leitor de tela. A classificação das 208 páginas no inventário continua parcial. O [roteiro](ROADMAP.md#sequência-proposta-após-o-fechamento-da-documentação) registra a ordem sugerida e as verificações de homologação. Nesta sessão, o conector não emitiu as credenciais de escrita dos dois Sites Business.

## Item 2 — equivalência funcional

O lote de 104/208 páginas reúne 103 módulos e Widgets. Use a [matriz](../reports/equivalencia-lote-1.json) para encontrar a referência, a rota e a evidência por página. `python scripts/verify-equivalence.py` repete as quatro combinações de tamanho e tema. `npm run build:andamento` atualiza a métrica da auditoria. O lote conserva as classificações de equivalência integral. A melhoria em `#/exibicao` inclui visibilidade exclusiva em telas médias e seus limites de largura. `#/alinhamento-vertical` também ganhou os exemplos de topo e base do texto. Retome pela identificação das variantes que ainda faltam nas páginas já auditadas, antes de alterar a classificação, e depois amplie a matriz para as demais referências. Mantenha o item 1 adiado. A credencial de escrita dos dois projetos Business continua indisponível. [Escopo do lote](../reports/equivalencia-lote-1.md)

### Segundo lote do item 2

O painel agora agrega 156/208 referências auditadas. O lote 2 cobre 7 Dashboards, 38 Aplicações e 7 Demonstrações. A barra superior dupla restaura a seção, a busca e o destino ativo ao voltar pelo histórico. Repita `python scripts/verify-equivalence.py --batch 2` e as suítes focadas após `npm run build`. Os próximos grupos independentes somam 46 referências, nas famílias Páginas, Documentação, Índice e Histórico. As seis páginas vinculadas às pendências do item 1 seguem adiadas. Os dois projetos Sites Business seguem sem credencial de escrita nesta sessão. [Relatório do lote 2](../reports/equivalencia-lote-2.md)

### Terceiro lote do item 2

O painel agrega 202/208 referências auditadas. O lote 3 verificou 46 referências de Páginas, Documentação, Índice e Histórico em desktop e celular emulado nos temas claro e escuro. Repita `python scripts/verify-equivalence.py --batch 3` e `python scripts/verify-pages.py` após `npm run build`. Restam as seis referências ligadas ao item 1 adiado e a auditoria de variantes para confirmar equivalência integral. [Relatório do lote 3](../reports/equivalencia-lote-3.md)

Os projetos originais do Sites retornaram `Sites project not found` nesta sessão. Foram criados dois destinos privados para esta entrega, [Biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) e [Painel](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site).

### Equivalência integral

Oito utilitários CSS tiveram a equivalência integral verificada e registrada. Reproduza com `python scripts/verify-integral-utilities.py` após o build. O indicador agora é gerado pelo relatório de testes e distingue as oito confirmações das 202 referências já auditadas nos três lotes. Para retomar a meta de 125 páginas, comece pelas variantes faltantes de Exibição, Dimensionamento e Posicionamento. [Evidências](../reports/equivalencia-integral-utilitarios.md)

A segunda rodada acrescentou Exibição, Anel de foco, Link estendido, Alinhamento vertical e Posicionamento. O inventário está em 13/208 páginas integrais. Próximos utilitários com lacunas registradas incluem Dimensionamento, Cores de links e Barra de rolagem. [Relatório](../reports/equivalencia-integral-utilitarios.md#segunda-rodada)

A terceira rodada confirmou 20 páginas adicionais, divididas entre dez componentes e formulários e dez páginas de gráficos. O inventário está em 33/208. Para reproduzir, use os dois roteiros do relatório. Mapa geográfico e guia ECharts continuam parciais. [Relatório](../reports/equivalencia-integral-rodada-3.md)

A quarta rodada confirmou mais 15 páginas de componentes, formulários e coleções de ícones. O inventário está em 48/208. As variantes verificadas e o roteiro de testes estão no [relatório da rodada](../reports/equivalencia-integral-rodada-4.md).

A quinta rodada confirmou mais 17 páginas, entre guias, páginas de erro, histórico e seis componentes. O inventário está em 65/208. Os procedimentos e casos exercitados estão no [relatório da rodada](../reports/equivalencia-integral-rodada-5.md).

A sexta rodada confirmou mais 13 páginas de autenticação. O inventário está em 78/208. O novo roteiro cobre confirmação, recuperação, redefinição e bloqueio nas três apresentações e encerramento na variante simples. [Relatório](../reports/equivalencia-integral-rodada-6.md)

A sétima rodada acrescenta oito páginas de autenticação, dez de utilitários CSS e duas de FAQ. Para reproduzir, execute os três roteiros do relatório antes de regenerar a cobertura. Retome pelas 110 páginas ainda parciais e confira as variantes do fluxo antes de confirmar cada referência. [Relatório](../reports/equivalencia-integral-rodada-7.md)

A oitava rodada acrescentou dez componentes e levou a equivalência integral a 108/208 páginas. Reproduza com o roteiro de componentes e atualize o lote 1. Restam 100 referências parciais. A próxima rodada pode fechar variantes de botões, menus e gavetas. [Relatório](../reports/equivalencia-integral-rodada-8.md)

A nona rodada confirmou doze componentes e levou a equivalência integral a 120/208. As matrizes estão no relatório. Restam 88 referências parciais e cinco confirmações para atingir a meta intermediária de 125. [Relatório](../reports/equivalencia-integral-rodada-9.md)

A décima rodada confirmou 28 páginas de demonstrações, formulários, tabelas, apoio e vídeo. Para reproduzir a rodada, use o roteiro e as três matrizes de lote referenciadas no relatório. Restam 60 referências com equivalência parcial. [Relatório](../reports/equivalencia-integral-rodada-10.md)

A décima primeira rodada acrescentou 16 páginas de comércio, eventos e agenda. O inventário está em 164/208. Reproduza a auditoria da rodada e atualize o lote 2. Restam 44 referências parciais. [Relatório](../reports/equivalencia-integral-rodada-11.md)

A décima segunda rodada confirmou mais 19 páginas de aprendizagem, suporte, mural, chat e Kanban. O inventário está em 183/208. Reproduza os 76 cenários e a auditoria do lote 2. Retome pelas 25 referências parciais da matriz de validação. [Relatório](../reports/equivalencia-integral-rodada-12.md)

Destinos de publicação da décima segunda rodada no Sites. [Biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) · [Painel](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site).

A décima terceira rodada revisou todas as 25 páginas que restavam e confirmou 20. O indicador está em 203/208. Retome datas e máscaras em aparelho físico, valide os fluxos com leitor de tela, compare as opções de edição de imagem, tabela e mídia do editor e execute o Street View real com chave Maps Embed API válida. [Relatório](../reports/equivalencia-integral-rodada-13.md)

Destinos do Sites para esta rodada. [Biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) · [Painel](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site).

O item 3 tem indicador próprio no painel, em `#homologacao`. O registro atual é 5/8 critérios (62,5%). A amostra de 24 cenários exercita seis diálogos e cobre retorno de foco e tema dos controles nativos. O Manual de Identidade Visual foi localizado no portal oficial. Retome a revisão de estados além da amostra, os testes com leitor de tela e a obtenção da variante institucional para tema escuro. [Relatório](../reports/homologacao-transversal.md)

Destinos do Sites. [Biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) · [Painel de homologação](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site/#homologacao).

A medição do item 3 está em 8/8 critérios (100%) no painel. A rodada ampliou a inspeção para 88 cenários visuais, registrou 15 etapas anunciadas pelo Orca e aplicou a marca institucional para tema escuro. Use a seção Quanto falta nos quatro itens para acompanhar os denominadores. No item 4, retome os três marcos de homologação Business e Lighthouse. [Relatório](../reports/homologacao-transversal.md)

Os itens 1 e 2 foram encerrados por aceite do usuário diante da indisponibilidade de aparelhos físicos. O painel mostra 0% restante nos dois itens. O inventário técnico conserva 462 critérios verificados e 203 páginas integralmente verificadas. Retome pelo item 4. [Registro do aceite](../reports/aceite-itens-1-2.json)

O item 4 está em 50% concluído. A biblioteca e o painel ativos passaram no Lighthouse em produção em cinco rotas. Os dois projetos Business originais retornaram NOT_FOUND ao consultar e ao solicitar credenciais de escrita. Retome com uma sessão que tenha acesso de edição aos dois IDs dos manifestos e verifique os URLs após publicar. [Relatório](../reports/distribuicao-business.md)

A frente 7 já estava em 40/40 no Git. A distribuição Business está em 4/4. Os dois projetos originais dos manifestos estão acessíveis e publicados na sessão ativa. Preserve a política de acesso ao atualizar a biblioteca e o painel. [Biblioteca Business](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) · [Painel Business](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#pendencias-projeto) [Relatório](../reports/distribuicao-business.md)

A abertura de `#/painel-widgets` foi reorganizada com três indicadores principais, gráficos compactos, composição por canal e produto e medidor de armazenamento. Os exemplos interativos ficam abaixo. Os destinos Business dos manifestos retornaram NOT_FOUND na sessão da revisão. Os destinos editáveis desta sessão são a [coleção de Widgets](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site/#/painel-widgets) e o [painel de andamento](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site). [Relatório](../reports/frente2-widgets.md)

A rota `#/painel-widgets` incorpora o trecho autorizado da página Falcon correspondente aos 12 prints, em `src/falcon-widgets/`. A grade de desktop, os cartões e as configurações das séries vêm da referência. O Modelo UI fornece paleta, navegação e temas. Valide com `python scripts/verify-falcon-widgets.py` depois de gerar o build. Nesta sessão, os IDs Business dos manifestos seguiram indisponíveis. [Coleção de Widgets Cloud](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site/#/painel-widgets) · [Painel Cloud](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site) · [Relatório](../reports/frente2-widgets.md)

A coleção de Widgets agora segue de **Number Stats & Charts** até **Please check your email!**. A rota contém apenas o documento incorporado em `src/falcon-widgets/`. Para verificar a sequência, filtros, paginação, carrinho, editor e calendário, use `python scripts/verify-falcon-widgets.py`. O mapa usa geometria local. O vídeo usa o player da referência sob demanda. Nesta sessão, os dois projetos editáveis eram os destinos Cloud. [Coleção de Widgets](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site/#/painel-widgets) · [Painel Cloud](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site)

A comparação pós-publicação corrigiu a altura da capa de perfil, que usava a altura total do catálogo, e ajustou os uploads, as abas, as fontes e os botões. A interface usa títulos principais em português e apresenta a marca Modelo UI. O guia de Widgets lista cinco seletores com suas inicializações para reutilização em sistemas. Os destinos editáveis nesta sessão são a [biblioteca Cloud](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site/#/painel-widgets) e o [painel Cloud](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site).

O menu Dashboards reúne Original (página inicial aprovada, `#inicio`), Default, Analytics, CRM, E commerce, LMS, Management, SaaS e Support desk. Os oito itens usam as rotas já existentes. Aguarde as especificações do usuário antes de redesenhar os painéis.

Dashboards → Default (`#/operacoes`) passou a incorporar as cinco fileiras do painel Falcon 3.26.0 autorizado, em `src/falcon-widgets/default.html`, com cores do Modelo UI e tipografia Segoe UI. O menu Original mantém a página inicial aprovada em `#inicio`. Preserve a separação ao editar os outros dashboards.

Dashboards → Analytics (`#/analytics`) incorpora as quatro fileiras da referência Falcon 3.26.0 em `src/falcon-widgets/analytics.html`. O painel compartilha a integração de temas e altura do Default e mantém os dados demonstrativos da referência. Para conferir abas, paginação e menu por teclado, rode `npm test` ou `python scripts/verify-dashboards.py` após o build.

Analytics e Default têm títulos e cabeçalhos em português do Brasil. O CRM (`#/crm`) integra as quatro fileiras da referência autorizada do Falcon 3.26.0 em `src/falcon-widgets/crm.html`. Consulte `scripts/dashboard_crm.py` para os controles exercitados e use o padrão de títulos em português do `AGENTS.md` nos próximos dashboards.

E Commerce (`#/comercio`), LMS (`#/lms`) e Management (`#/gestao`) incorporam os painéis autorizados do Falcon 3.26.0. Os quatro painéis com as grades XXL da referência, incluindo o CRM, compartilham `dashboard-layout.js` e o CSS gerado em `scripts/build.mjs`. O Management usa o mapa Leaflet com geometria local. O formulário de compromisso é demonstrativo e fecha ao enviar. O fluxo completo de cadastro continua na página de eventos. Rode `python scripts/verify-dashboards.py` após o build. Os destinos ativos são a [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e o [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

SaaS (`#/saas`) e Support Desk (`#/suporte`) completam as oito opções de dashboards Falcon 3.26.0. Reutilizam a integração de tema e a grade responsiva dos demais. Em SaaS, teste a mudança de mês, o botão de comparação e o menu de transações. Em Support Desk, confira gráficos, tarefas, paginação, seleção coletiva e a alternância entre tabela e cartões. As ações de negócio seguem demonstrativas. Os destinos desta entrega são a [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e o [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

O menu lateral passou a seguir a ordem e a hierarquia do Falcon 3.26.0, em `src/sidebar-menu.json`. O grupo Dashboards mantém Original como primeiro item. Os quatro grupos seguintes usam os rótulos da referência. Use `source` para cruzar um item com o inventário e `route` para localizar a demonstração existente. Os nove destinos de Multi level sem página na referência usam `empty: true` e exibem apenas o título. O item Modal abre o diálogo de acesso já existente. Wizard e feedback aparecem em duas posições da referência, usando suas rotas atuais. Rotas exclusivas do Modelo UI seguem disponíveis pela busca, pelo catálogo ou por link direto. A validação da árvore e da navegação fica em `scripts/verify.py`. Destinos desta entrega: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

Os rótulos do menu estão em português do Brasil. Calendário (`#/calendario`) e Chat (`#/chat`) incorporam os layouts autorizados do Falcon 3.26.0 com textos, datas e mensagens demonstrativas em português e a identidade Modelo UI. Agendamento e mensagens são gravados no navegador. As implementações anteriores, com os dados originais, continuam disponíveis em `#/agenda-local` e `#/chat-local`. Os novos testes ficam em `scripts/app_reference_checks.py`. Destinos ativos: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

O tema escuro segue as superfícies do Falcon 3.26.0. Os valores de referência ficam em `design-tokens.json` e são emitidos em `dark-palette.css` pelo build. A biblioteca e as páginas incorporadas consomem o mesmo arquivo. As rotas `#/email`, `#/mensagem` e `#/email-redigir` usam a estrutura localizada da referência de e-mail e o editor TinyMCE em português. A caixa postal anterior permanece em `#/email-local`, `#/mensagem-local` e `#/redigir-local` e compartilha as mensagens salvas localmente. O envio é simulado no navegador. Confira `scripts/email_reference_checks.py`. Destinos: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

A regressão visual da página inicial compara o layout aprovado sob a paleta escura atual. A cor efetiva do fundo e dos cartões é conferida separadamente em `scripts/email_reference_checks.py`.

Os quatro menus Eventos, Comércio eletrônico, Ensino on-line e Kanban têm 22 páginas incorporadas da referência Falcon 3.26.0, com as cores do Modelo UI e uma edição portuguesa dos textos demonstrativos. A propriedade `referenceApp` no registro liga cada rota ao HTML em `src/falcon-widgets/`. A busca e o catálogo também oferecem as versões locais anteriores em `#/local-<rota>`, com o armazenamento existente. O pedido é simulado. Use `scripts/catalog_reference_checks.py` para conferir a árvore de rotas e as interações exercitadas. Os destinos são a [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/) e o [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

## Social, Central de suporte e carregamento de estilos

- As 11 rotas canônicas usam os documentos de `src/falcon-widgets/app-*.html`. As implementações anteriores continuam acessíveis com o prefixo `#/local-`.
- Abra **Social** para conferir mural, atividade, notificações e seguidores. Abra **Central de suporte** para conferir chamados em tabela e cartões, contatos e perfil, prévia, atalhos e relatórios.
- `src/style-gate.js` é inserido pelo build no início do HTML da biblioteca e das páginas incorporadas. Mantém o documento oculto até carregar o CSS ativo e apresenta uma mensagem em caso de falha.
- Preserve a classificação parcial até a auditoria de todos os estados, ações secundárias, acessibilidade e equivalência visual. As alterações das demonstrações são locais ao navegador.
- Evidência em Chromium: 44 aberturas, combinando as 11 rotas, 1440 × 900 e 390 × 844 nos dois temas. A suíte exercita CSS atrasado e indisponível, publicação, leitura de notificações, busca de seguidores e chamados, navegação por teclado, resposta local e inicialização dos gráficos e ícones.
- Sites da sessão: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [painel de andamento](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site).

## Página inicializadora e Apresentação da biblioteca

As rotas `#/pagina-inicial-modelo` e `#/apresentacao` incorporam as páginas Starter e Landing da versão 3.26.0, com texto em português e identidade do Modelo UI. A versão inicial conduz à documentação. A apresentação inclui prévias do painel local, navegação interna, tema sincronizado, carrossel e formulários demonstrativos. Os caminhos `#/local-pagina-inicial-modelo` e `#/local-apresentacao` preservam os fluxos anteriores da frente 5. A página inicial aprovada continua em `#inicio`.

Abra as duas rotas em desktop e celular, nos temas claro e escuro. Em apresentação, use o menu móvel, troque o tema, avance o carrossel e teste o cadastro com senhas diferentes e iguais. A suíte cobre esses fluxos em `scripts/catalog_reference_checks.py`. A equivalência integral continua parcial até auditar os demais estados e controles.

Sites da sessão: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site). A conferência em Chromium fez oito aberturas nas duas rotas combinando 1440 × 900 e 390 × 844 com temas claro e escuro, sem falhas de recursos ou transbordamento horizontal.
O teste de avanço do carrossel fixa a preferência de movimento reduzido para conferir a ação de teclado sem disputa com a rotação automática.

## Autenticação

O menu **Páginas → Autenticação** incorpora 23 destinos em português da referência 3.26.0. São sete fluxos em cada uma das variantes Simples, Cartão e Tela dividida, além do Assistente e do Modal. O registro aponta para os documentos em `src/falcon-widgets/`. `app-auth.js` reúne navegação, validação, confirmação e estado demonstrativo de sessão. `#/local-<rota>` mantém o acesso às versões anteriores dos 21 fluxos e do assistente.

No Assistente, a cobrança usa dados de exemplo fixos. Os formulários usam dados fictícios, sem integração externa. A aplicação usa apenas indicadores de sessão e de preferência no armazenamento da aba. Senhas e dados do formulário não são armazenados.

O teste `scripts/auth_reference_checks.py` exercita entrada, bloqueio e desbloqueio, saída, cadastro com correção de senhas, confirmação, recuperação, redefinição, avanço, volta e reinício no Assistente, além de cadastro e Escape no Modal. A equivalência integral permanece parcial até a auditoria dos estados e da acessibilidade de cada variante.

Sites da sessão: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site).
A conferência em Chromium abriu os 23 destinos em 1440 × 900 e 390 × 844, nos temas claro e escuro, totalizando 92 aberturas sem falhas de recursos ou transbordamento na largura testada.

## Usuário, Preços e Perguntas frequentes

Os sete destinos de **Páginas** usam os documentos do Falcon 3.26.0 em português com os estilos e temas do Modelo UI. As versões anteriores seguem em `#/local-<rota>`.
- Perfil e Preferências compartilham o perfil demonstrativo, os registros locais de experiência e formação e os controles de visibilidade. As fotos escolhidas são prévias da sessão da página.
- As duas páginas de preços alternam cobrança mensal e anual e simulam a escolha de plano.
- As três FAQs mantêm os formatos de lista, categorias em colunas e acordeão. A avaliação de utilidade e o envio de pergunta são simulações.

Os testes de interação estão em `scripts/user_pages_reference_checks.py`. A equivalência integral continua parcial até revisar os estados secundários e a acessibilidade de cada página. Sites da sessão: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site).

A revisão automatizada em Chromium registrou 28 aberturas dos sete destinos, combinando 1440 × 900 e 390 × 844 com os temas claro e escuro, sem falha de recursos ou transbordamento horizontal nessas larguras.

## Erros, Diversos e Layouts

Os nove itens dos três menus usam a referência autorizada Falcon 3.26.0, em português e com a marca, as cores e a tipografia do Modelo UI. As rotas com prefixo `#/local-` preservam as versões anteriores.

- Erros 404 e 500 abrem as telas de status demonstrativas. Os atalhos levam ao Início e à Central de suporte. A tentativa na tela 500 mostra o estado simulado.
- Diversos inclui associações registradas no navegador, convites locais com prevenção de duplicatas, cópia de link e índice de privacidade. A página de privacidade organiza as sete seções da referência e descreve o comportamento da biblioteca.
- As quatro rotas de layout usam o painel Padrão e alteram a navegação do documento principal. As rotas locais anteriores seguem com prefixo `#/local-`.

`scripts/navigation_pages_reference_checks.py` cobre os fluxos exercitados. O Chromium abriu as nove rotas em 1440 × 900 e 390 × 844, nos temas claro e escuro, somando 36 aberturas sem falha de recursos ou transbordamento horizontal inicial. A equivalência integral continua parcial até revisar os estados secundários e a acessibilidade de cada página.

Sites da sessão: [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site).

## Sites da sessão atual

Cada interação com entrega atualiza a branch acordada no GitHub, o painel de andamento e os dois projetos do Sites. Os manifestos identificam os projetos da sessão atual. A biblioteca usa [Modelo Banpará UI](https://modelo-banpara-ui.frostytide37.chatgpt.site) e o painel usa [Modelo Banpará Andamento](https://modelo-banpara-andamento.frostytide37.chatgpt.site). Gere ambos os builds a partir do mesmo commit e confirme as duas publicações. Os endereços Business anteriores permanecem como registro histórico.

## Correção da estrutura global dos layouts

A seleção no menu navega para o documento principal com `?layout=` e a rota escolhida. O layout permanece ativo nas rotas seguintes e fica salvo no navegador. Vertical mantém o menu lateral, horizontal move a navegação para cima, barra dupla usa duas linhas e combinado distribui os grupos entre topo e lateral. Em telas estreitas, as variantes horizontal e dupla expandem a navegação no cabeçalho. As variantes vertical e combinada usam o menu lateral recolhível. Os gráficos vêm do painel Padrão compartilhado. O painel incorporado contém somente o conteúdo da demonstração.

O teste dirigido em `scripts/navigation_pages_reference_checks.py` verifica a recarga real pelo tempo de início da navegação, a persistência, a ausência de navegação dentro do painel, a troca de tema e o menu móvel. A revisão complementar usou 1722 × 954 e 390 × 844 nos dois temas.

A sessão atual permite publicar os projetos Business [biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) e [painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site). Os manifestos e os links do painel apontam para esses projetos.

A auditoria de acessibilidade carrega o axe em cada documento que abrir sem a ferramenta. Assim, continua cobrindo as rotas após uma troca real de layout.

## Comparação visual dos quatro layouts

Foram comparadas as quatro páginas do Falcon 3.26.0 em 1897, 1440 e 390 px. A geometria aplicada ao Modelo UI usa um contêiner centralizado de até 1480 px, com 250 px reservados à lateral nas variantes vertical e combinada em desktop. As superfícies do painel alinham com a primeira coluna útil do cabeçalho. A barra dupla tem duas linhas, e os grupos dos menus superiores são organizados em colunas conforme `src/layout-mega-menu.json`. Os nomes e destinos apontam para o conteúdo em português da biblioteca. O layout combinado conserva todos os grupos na lateral e no menu superior.

`scripts/navigation_pages_reference_checks.py` verifica a largura e o alinhamento do painel, o menu Módulos com quatro colunas e 850 px no desktop, a navegação e o comportamento móvel. A revisão visual comparou os quatro layouts em 1897 × 954 e 390 × 844, nos temas claro e escuro.

Os menus superiores e laterais compartilham a família tipográfica, o peso e a cor de texto. A barra de rolagem lateral fica oculta e a navegação continua rolável.

## Menu Formulários

As 17 rotas canônicas passaram a abrir as demonstrações autorizadas da referência por iframe, com adaptação em `src/falcon-widgets/app-forms.js` e `app-forms.css`. As versões anteriores seguem com prefixo `#/local-`. O item **Módulos → Formulários → Assistente** usa `#/assistente-formularios`, enquanto **Páginas → Autenticação → Assistente** segue em `#/wizard`.

Retome pelos fluxos e lacunas registrados em [Formulários na referência](../reports/formularios-referencia.md). Use `scripts/forms_reference_checks.py` para regressão dos exemplos atuais. Mantenha os critérios históricos e a revisão de equivalência integral identificados pelo escopo da evidência.

A suíte Chromium da biblioteca registrou 363 verificações aprovadas, incluindo o fluxo de Formulários em quatro combinações de tela e tema. O painel registra esta entrega com os critérios históricos preservados.

- [Modelo Banpará UI no Sites do workspace ativo](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/#/campos)
- [Painel de andamento no Sites do workspace ativo](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/)

## Menus Tabelas e Gráficos

As 15 rotas canônicas dos dois menus incorporam as demonstrações autorizadas e localizadas. Use `#/local-…` para os laboratórios anteriores. **Data Grid** passou a aparecer como **Grade de dados**. Os exemplos ECharts usam `src/falcon-widgets/charts-echarts-examples.js`, o tema compartilhado e os dados locais dos mapas.

A [revisão de Tabelas e Gráficos](../reports/tabelas-graficos-referencia.md) registra os fluxos exercitados e a cobertura que segue aberta.

A suíte Chromium registrou 364 verificações de ponta a ponta. A entrega foi incluída no painel de andamento. Os destinos no workspace ativo são [Biblioteca](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/#/tabelas) e [Painel de andamento](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/).

Na última execução de `npm test`, 363 das 364 verificações de ponta a ponta passaram. A única falha foi o avanço de mês por Enter no Calendário, reproduzido também no teste isolado. Tabelas e Gráficos passaram nas 60 combinações exercitadas, e as 104 verificações amostrais do axe ficaram sem violações detectadas. Uma execução anterior registrou 364 de 364.

## Revisão de Controles de formulário pelos prints

A página `#/campos` segue os três prints recebidos. A folha `app-campos.css` ajusta apenas essa rota. O seletor de arquivos continua nativo e a interface da página exibe a ação e os nomes em português. As classes Bootstrap continuam com seus identificadores originais. A conferência em Chromium cobriu desktop e celular, nos temas claro e escuro, incluindo abertura do seletor por Enter.

A auditoria axe da página, feita diretamente no documento incorporado, ficou sem violações nos dois temas após ajustar o contraste do texto somente para leitura e dos trechos de código. A suíte registrou 364 verificações de ponta a ponta aprovadas.

## Revisão de Grupos de entrada pelos prints

A rota `#/grupo-input` reproduz os seis cartões enviados, com as abas de cada exemplo, as alturas dos grupos pequeno, padrão e grande e a organização dos complementos. Os textos visíveis e os nomes acessíveis estão em português. Os valores demonstrativos mantêm o dólar dos prints e exibem vírgula decimal. `app-forms-examples.css` reúne a base visual compartilhada com Controles de formulário, e `app-grupo-input.css` contém os ajustes exclusivos desta página.

A conferência visual e de teclado cobriu desktop e celular nos temas claro e escuro. O axe executado diretamente na página incorporada ficou sem violações detectadas nos dois temas.

## Revisão de Seleção simples pelo print

A rota `#/selecao` usa a base compartilhada `app-forms-examples.css` para os cartões, os espaçamentos e as abas de Padrão e Tamanhos. Os seletores nativos medem 36, 43 e 29 px na ordem padrão, grande e pequeno. Os textos, opções e nomes acessíveis estão em português. A suíte de formulários confere as três alturas, a seleção pelo teclado e a preservação da escolha ao voltar de Código para Prévia. A auditoria do documento incorporado ficou sem violações detectadas nos temas claro e escuro.

A primeira rodada de `npm test` registrou 362 de 364 verificações. Durante a suíte, Seleção simples ficou oculta esperando um evento de carregamento de estilo. Ajustamos a liberação da página para conferir a folha quando a janela termina de carregar. A regressão foi exercitada em quatro combinações de tela e tema, bloqueando deliberadamente o evento da folha de exemplos. A outra falha da primeira rodada foi o avanço por Enter no Calendário.
