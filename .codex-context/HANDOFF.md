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

A localização do calendário de intervalo foi comparada com **Localization** e validada com a suíte de 305 verificações e [12 estados de calendário aberto](../reports/calendar-localization.json). A revisão da referência de datas encontrou opções de intervalo, localização e horário sem limites mínimos ou máximos declarados na página. A regra de agendamento é um exemplo complementar e independente. A seleção múltipla em `#/arquivos` foi comparada ao **File Uploader** e recebeu arraste, miniaturas locais, mensagens específicas de recusa e remoção com retorno de foco. A seleção única em `#/arquivos` foi implementada com substituição válida e preservação do arquivo quando a entrada é recusada. A seleção única também demonstra progresso, falha e nova tentativa no navegador. A seleção múltipla oferece progresso, falha e nova tentativa independentes por arquivo e uma ação em lote para iniciar pendentes ou repetir falhas. Uma tentativa em andamento pode ser cancelada pelo teclado, mantendo o arquivo disponível para nova tentativa individual ou em lote. Em `#/mascara`, a colagem integral de telefone com `+55` preserva o DDD e os dígitos nacionais. Comprimentos excedentes permanecem visíveis para correção. CEP e data preservam os dígitos excedentes e permitem corrigir pelo resumo. Os horários de 12 e 24 horas também preservam dígitos excedentes e permitem correção pelo resumo. No próximo recorte de máscaras, revise colagem e edição do valor monetário. No recorte de arquivos, resta conferir o seletor nativo de arquivos em aparelho físico e revisar os critérios restantes do File Uploader. A comparação está na [revisão dos formulários](../reports/formularios-estados.md#seleção-única-de-arquivos). O teste dos seletores nativos de data e hora em dispositivos físicos continua pendente. A biblioteca tem 235 rotas locais e 208 correspondências parciais com o Falcon. A equivalência integral só avança após a verificação dos critérios completos da página.

Use o [protótipo aprovado](../reference/modelo-banpara-hero-original.html) como referência visual e o Falcon 3.26.0 como referência funcional. Mantenha as simulações com dados fictícios e registre avanços em [STATUS.md](STATUS.md) e [HISTORY.md](HISTORY.md). As capturas históricas de terceiros servem como evidência de comparação. Consulte as [licenças](../THIRD-PARTY-LICENSES.md) para distribuição.

O repositório GitHub contém o código de desenvolvimento. Quando uma entrega mudar o site, publique a `main` no GitHub e atualize a distribuição estática no mesmo [Modelo Banpará UI no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site). O [guia de publicação](ENVIRONMENT.md#publicação-no-sites) descreve a retomada.

O acesso ao projeto existente do Sites foi restabelecido. Use o mesmo projeto configurado em `.openai/hosting.json` e associe cada distribuição ao commit correspondente da `main`.
