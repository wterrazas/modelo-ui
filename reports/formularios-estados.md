# Revisão dos estados de formulário em 04/12/2026

A revisão partiu do commit `5add50a` e das três correspondências do [inventário](../reference-inventory.json). As interações foram comparadas com os exemplos do Falcon 3.26.0. Os cards locais foram revisados em relação ao **Formulário de exemplo** do [protótipo Banpará](../reference/modelo-banpara-hero-original.html), considerando cabeçalho, rótulos, superfícies, campos, espaçamento, botões e indicadores de foco nos dois temas.

| Rota | Comportamento observado no Falcon | Fluxo exercitado no Modelo Banpará | Critérios em aberto |
| --- | --- | --- | --- |
| `#/validacao` | **Custom Styles** exibe mensagens junto aos campos e inclui seleção e aceite obrigatório. **Tooltips** exibe mensagens positivas e negativas em balões. [Validation](https://prium.github.io/falcon/v3.26.0/modules/forms/validation.html) | Foram exercitados envio vazio ou parcial, resumo de erros, correção por teclado e confirmação fictícia nos exemplos de texto, seleção e tooltips. | A demonstração local usa balões no fluxo da página. A equivalência das regras de todos os campos e estados da referência ainda exige verificação. |
| `#/data` | **Validation** exibiu dois erros no envio vazio e liberou o envio após preencher data e hora. Em **Range**, duas escolhas fecharam o período no mesmo controle. **Predefined Ranges** documenta atalhos com nome e período configurados. **Time Picker** e **Date & Time Picker** oferecem seletores próprios. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html) | Envio vazio, foco no resumo, erro de ordenação, edição manual e atalhos. O calendário exercitou ordem inversa, travessia entre meses e período de um dia. Os atalhos personalizados foram criados, atualizados e reaplicados. | Critérios completos de interação dos calendários e seletores da referência e validação em dispositivos físicos. |
| `#/mascara` | O exemplo de ZIP inseriu o hífen durante a digitação e aceitou excluir e reinserir um dígito junto ao separador. **Date** e **Time** declaram data e horários em 24 e 12 horas. **Currency** configura duas casas decimais e teto de 999,99 em dólares. **URL** usa conversão para minúsculas. **Credit Card**, **IP Address** e os dois exemplos de telefone dos EUA declaram máscaras próprias. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html) | CEP, telefone, data, hora, valor em reais, URL, IPv4, cartão fictício e telefone dos EUA foram exercitados. A suíte cobre correção junto aos separadores, edição de centavos, limites, retorno pelo resumo e confirmação local. | Equivalência permanece parcial. Faltam revisar as diferenças de preenchimento dos exemplos na referência, incluindo regras de colagem e edição, além de leitores de tela e dispositivos físicos. |

As três páginas seguem com **correspondência parcial**. A cobertura registrada na matriz geral continua sendo a de rota, evidência estrutural e auditoria. Este relatório registra a verificação de estados dos fluxos acima.

## Verificação no Cloud

- Chromium 156 com Playwright em Linux. As três rotas foram exercitadas por teclado em 1440 × 900 e em emulação de celular a 390 × 844, nos temas claro e escuro. As 12 combinações passaram, sem rolagem horizontal detectada.
- A revisão por capturas incluiu estado inicial, preenchimento, erros, correção e confirmação. A auditoria axe do formulário passou nas 36 verificações de erro ou confirmação, incluindo as três operações de exclusão junto a separadores.
- `npm test` passou antes e depois da alteração. A suíte foi de 291 para 292 verificações aprovadas, com zero exceções JavaScript ou respostas HTTP com erro. As duas execuções registraram 10 comparações da primeira dobra, com similaridade de 97,69% a 99,96%, 104 combinações na auditoria axe amostral sem violações e cinco medições locais de desempenho.
- Restam testes com leitores de tela e em dispositivos físicos, incluindo os seletores e teclados virtuais de data e número.

### Revisão do feedback positivo

O fluxo em `#/validacao` foi repetido por teclado em 1440 × 900 e 390 × 844, nos dois temas. A revisão por capturas e pelo axe abrangeu cinco estados por combinação: preenchimento antes do envio, acerto e erros no mesmo formulário, correção, confirmação e edição posterior. As 20 verificações do formulário passaram, sem rolagem horizontal. A mensagem positiva e a instrução do código foram verificadas juntas na descrição acessível do campo.

### Revisão dos períodos predefinidos

Em `#/data`, **Últimos 7 dias** conta sete datas de calendário, incluindo hoje. O Falcon usa o instante de sete dias atrás como início do atalho correspondente. O Modelo Banpará calcula as datas no fuso do navegador e mantém os dois campos editáveis.

Foram exercitados envio vazio, aplicação dos três atalhos, alteração manual por teclado, correção da ordem e confirmação, em 1440 × 900 e 390 × 844, nos dois temas. A revisão por capturas e a auditoria axe abrangeram cinco estados por combinação, sem violações detectadas ou rolagem horizontal. O atalho **Hoje** também foi exercitado por toque em emulação de celular. A suíte usou o fuso de Belém para verificar um horário próximo da meia-noite UTC, a virada de ano e fevereiro bissexto.

### Revisão da máscara de data

Em `#/mascara`, foram exercitados o envio sem data, a digitação com barras, fevereiro inválido, a correção para um ano bissexto e a exclusão e reinserção junto às duas barras por teclado. Foram aceitos 29/02/2000 e 29/02/2028 e rejeitados 29/02/1900, 29/02/2027, 31/04/2028 e o ano zero. A revisão por capturas e axe foi feita em 1440 × 900 e 390 × 844, nos dois temas, nos estados inicial, inválido, corrigido e confirmado. As 16 verificações passaram sem violações detectadas ou rolagem horizontal.

### Revisão da máscara de hora

Em `#/mascara`, foram exercitados o envio sem hora, a digitação de seis dígitos, a correção pelo resumo e a exclusão e reinserção junto aos dois separadores por teclado. Foram aceitos 00:00:00 e 23:59:59 e rejeitados 24:00:00, 00:60:00, 23:59:60 e valores incompletos. A revisão por capturas e axe foi feita em 1440 × 900 e 390 × 844, nos dois temas, nos estados inicial, inválido, corrigido e confirmado. As 16 verificações passaram sem violações detectadas ou rolagem horizontal.

### Revisão da máscara monetária

Em `#/mascara`, foram exercitados o envio sem valor, a digitação de ponto e vírgula, a apresentação de duas casas decimais, a correção de centavos e a colagem com o prefixo R$ e o separador de milhar. Foram aceitos R$ 0,00 e R$ 999,99 e rejeitados R$ 1.000,00, valores negativos e valores com mais de duas casas decimais. A revisão por teclado, capturas e axe foi feita em 1440 × 900 e 390 × 844, nos dois temas, nos estados inicial, inválido, corrigido e confirmado. As 16 verificações passaram sem violações detectadas ou rolagem horizontal.

### Revisão da máscara de hora em 12 horas

Em `#/mascara`, foram exercitados o envio sem hora, a inserção de dois-pontos e do espaço, a digitação de AM e PM em minúsculas, a correção junto aos separadores e a confirmação fictícia. Foram aceitos 12:00:00 AM, correspondente à meia-noite, e 12:00:00 PM, correspondente ao meio-dia. A suíte rejeitou horas 00 e 13, minutos e segundos fora do intervalo e períodos ausentes ou incorretos. As 16 verificações dos estados inicial, inválido, corrigido e confirmado passaram no axe e sem rolagem horizontal em 1440 × 900 e 390 × 844, nos dois temas.

### Revisão do campo de URL

Em `#/mascara`, foram exercitados o envio sem URL, endereços completos HTTP e HTTPS, a rejeição de endereços incompletos ou de outro protocolo e a correção pelo resumo de erros. A suíte verificou que o formulário permanece na mesma rota e que a validação ocorre sem requisições. O campo local preserva maiúsculas e minúsculas do caminho, dos parâmetros e do fragmento. As 16 verificações dos estados inicial, inválido, corrigido e confirmado passaram no axe e sem rolagem horizontal em 1440 × 900 e 390 × 844, nos dois temas.

### Revisão de IPv4, cartão fictício e telefone dos EUA

Em `#/mascara`, os octetos IPv4 têm comprimento variável e são verificados de 0 a 255. O exemplo de cartão verifica o formato de quatro grupos de quatro dígitos fictícios. Um único campo de telefone cobre as duas grafias dos EUA. Foram exercitados erro de limite do IPv4, cartão incompleto, código de país diferente de +1, correção pelo resumo, formatação e confirmação. O fluxo por teclado e a auditoria axe após a correção passaram em 1440 × 900 e 390 × 844, nos dois temas.

### Revisão da seleção e do aceite obrigatório

Em `#/validacao`, o segundo exemplo foi exercitado por teclado com ambos os controles vazios, correção pelo resumo, seleção pelas setas, aceite com Espaço, confirmação e revogação do aceite. A suíte confirmou que o formulário original fica independente. As capturas e a auditoria axe cobriram quatro estados em 1440 × 900 e 390 × 844, nos dois temas, sem violações detectadas ou rolagem horizontal.

### Revisão de hora e data com hora

Em `#/data`, foram exercitados o envio vazio, a navegação pelo resumo, o preenchimento da hora com segundos e de uma data em fevereiro bissexto com hora. A suíte também confirma a edição de uma hora com a seta do teclado, a limpeza da confirmação após editar e a independência do formulário de período. As capturas e a auditoria axe cobriram quatro estados em 1440 × 900 e 390 × 844, nos dois temas.

### Revisão do calendário de intervalo

Em `#/data`, foram exercitados dois cliques no mesmo dia, escolhas em ordem inversa e a travessia entre fevereiro e março de um ano bissexto. A suíte confirma o foco das setas e de Page Down, o preenchimento dos campos e a volta aos atalhos. A revisão por capturas e axe abrangeu o calendário aberto, a primeira escolha e o intervalo completo em 1440 × 900 e 390 × 844, nos dois temas. Também foi exercitado o toque na emulação móvel.

### Revisão dos tooltips de validação

Em `#/validacao`, os balões aparecem abaixo dos campos após o primeiro envio e mantêm as mensagens associadas aos respectivos controles. Foram exercitados identificador inválido, cidade em branco, correção a partir do resumo, confirmação e retorno ao erro sem perda de foco. A revisão por capturas e a auditoria axe abrangeram os estados inicial, inválido, corrigido e confirmado em 1440 × 900 e 390 × 844, nos dois temas.

### Revisão dos atalhos personalizados

Em `#/data`, a referência configura nome e datas no exemplo. A demonstração local permite criar e atualizar atalhos durante a visita. Foram exercitados período inválido, nome em branco, criação de dois atalhos, reaplicação, atualização com o mesmo nome e confirmação separada. A revisão por teclado, capturas e axe abrangeu 1440 × 900 e 390 × 844, nos dois temas, com reaplicação por toque na emulação móvel. Os atalhos se encerram com a visita à demonstração.

### Localização do calendário

O exemplo **Localization** da referência inclui um calendário de intervalo em Bengali. No Modelo Banpará, a preferência é aplicada ao calendário em `#/data`, com português do Brasil por padrão, inglês do Reino Unido e bengali. Foram exercitados nomes de meses e de dias, números bengalis, semana iniciada na segunda-feira em inglês, Home e End, e preservação da data inicial enquanto o idioma muda. Os campos do formulário conservam as datas selecionadas. [Auditoria dos 12 estados abertos](calendar-localization.json). A escolha de idioma vale durante a visita à demonstração.

Capturas do calendário em bengali no [celular em tema escuro](../captures/implementation/states/calendario-bengali-celular.png) e em [desktop em tema claro](../captures/implementation/states/calendario-bengali-desktop.png).

### Seleção de data com limites

Os exemplos de Date Picker da referência usam seleção simples, data e hora e intervalo. A página consultada não declara `minDate` ou `maxDate` nesses exemplos. Em `#/data`, a demonstração **Data de agendamento** acrescenta uma regra fictícia independente, de hoje até 30 dias depois, com os dois limites inclusivos. A regra usa datas do calendário no fuso local. A suíte cobre virada de dia entre UTC e Belém, fevereiro bissexto, envio vazio, excesso em ambas as direções, correção pelo resumo e aceitação dos limites. Os campos do formulário de período permanecem independentes. [Auditoria das validações de agendamento](booking-date-validation.json).

Capturas da rejeição após a data máxima no [celular em tema escuro](../captures/implementation/states/agendamento-fora-do-limite-celular.png) e em [desktop em tema claro](../captures/implementation/states/agendamento-fora-do-limite-desktop.png).

### Seleção múltipla de arquivos

O Falcon 3.26.0 apresenta **Single File Upload** e **Multiple File Upload** com DropzoneJS, área de arraste e miniaturas. A demonstração local em `#/arquivos` usa o seletor nativo e aceita arraste para a lista múltipla. Foram exercitados seleção mista, arquivo vazio, tipo recusado, limite de tamanho, limite da lista, duplicação, miniatura e remoção por teclado. As miniaturas são locais. A demonstração funciona sem envio. [File Uploader](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/file-uploader.html) · [Auditoria dos estados locais](local-file-validation.json)

Capturas da seleção e recusa em [celular no tema escuro](../captures/implementation/states/arquivos-selecao-celular.png) e [desktop no tema claro](../captures/implementation/states/arquivos-selecao-desktop.png).

### Seleção única de arquivos

Na revisão da `main` em `298e5b7`, a demonstração Banpará permite acumular até cinco arquivos. O exemplo **Single File Upload** do Falcon 3.26.0 declara `maxFiles: 1`, oferece seleção nativa e arraste e prevê miniatura, remoção, progresso e erro de envio. A revisão foi feita no HTML da referência. [File Uploader do Falcon](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/file-uploader.html)

A página oferece uma seleção única independente com PDF, PNG e JPEG fictícios de até 5 MiB. Um arquivo válido substitui o anterior. Se a nova seleção falhar ou o usuário soltar vários arquivos, a página preserva o arquivo ativo e informa o motivo. A remoção pelo teclado devolve o foco ao seletor. O exemplo mantém o arquivo no navegador durante a visita.


O axe-core não detectou violações em quatro estados com arquivo preservado após recusa, em desktop e celular emulado, nos temas claro e escuro. A cobertura segue parcial. Transmissão de arquivos e seletor nativo em aparelho físico seguem abertos. [Auditoria da seleção única](single-file-validation.json)


### Envio simulado na seleção única

Na referência **Single File Upload**, o HTML inclui barra de progresso e mensagem de erro vinculadas ao DropzoneJS. Na demonstração Banpará, **Envio simulado** usa um arquivo local. Marcando **Simular falha nesta tentativa**, o progresso para em 60% e a ação muda para **Tentar novamente**. O arquivo permanece selecionado, e a tentativa seguinte pode chegar a 100%. Substituir ou remover o arquivo durante a simulação encerra a tentativa. Todo o fluxo funciona no navegador.

A revisão visual e o axe-core cobriram andamento, falha e conclusão em desktop e celular emulado, nos temas claro e escuro. O axe-core não apontou violações nos 12 estados auditados. [Auditoria do envio simulado](file-upload-simulation.json)

### Progresso por arquivo na seleção múltipla

A lista local oferece progresso, falha e nova tentativa independentes por arquivo. Remover um arquivo cancela a simulação correspondente e transfere o foco para a próxima remoção disponível ou para o seletor. As operações permanecem no navegador.

A revisão visual e o axe-core cobriram progresso, falha e conclusão em desktop e celular emulado, nos temas claro e escuro. Foram 12 estados auditados sem violações detectadas. [Auditoria](multiple-upload-simulation.json).

### Envio simulado em lote

A ação inicia os arquivos pendentes e repete tentativas que falharam. As transferências em andamento ou concluídas são preservadas. O teste por teclado cobre início, falha, nova tentativa, preservação de progresso e remoção de todos os arquivos. A transmissão real e o seletor nativo em aparelho físico seguem pendentes.

O axe-core não apontou violações nos 12 estados auditados em desktop e celular emulado, nos temas claro e escuro. [Auditoria](batch-upload-simulation.json)

### Cancelamento do envio simulado

O controle interrompe a tentativa em andamento, mantém o arquivo selecionado e devolve o foco a **Tentar novamente**. As outras transferências seguem independentes. O lote também pode reiniciar um arquivo cancelado. O fluxo permanece local.

O teste de teclado confirmou cancelamento nas duas modalidades, preservação do arquivo, retorno de foco e retomada em lote. A auditoria visual e com axe-core cobriu andamento, cancelamento e conclusão da seleção múltipla em desktop e celular emulado, nos dois temas. [Auditoria](upload-cancellation.json).

### Colagem de telefone brasileiro

O Falcon documenta exemplos de telefone dos EUA. A máscara brasileira do Banpará tem uma regra local: ao substituir todo o campo por um número com `+55` e 10 ou 11 dígitos nacionais, a colagem conserva DDD e número. Um valor nacional longo permanece visível para correção e um código internacional diferente segue inválido. A cobertura do recorte permanece parcial.

O teste usou um evento de colagem no Chromium após selecionar o campo por teclado. A auditoria com axe-core cobriu os estados excedente e corrigido em desktop e celular emulado, nos dois temas, sem violações detectadas. [Auditoria](brazilian-phone-paste.json)

### Colagem e correção de CEP e data

O Falcon configura **ZIP Code** com cinco e três dígitos separados por hífen e **Date** com uma máscara de data. O Banpará preserva todos os dígitos, inclusive excedentes, para que o usuário corrija um valor que seria truncado para um CEP ou uma data aparentemente válida. O teste usa a área de transferência do Chromium e `Ctrl+V`, corrige pelo resumo e confirma os campos após trocar a data de um ano não bissexto pelo ano bissexto. A equivalência segue parcial. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html)

A revisão visual e o axe-core cobriram os estados de excesso e correção em desktop e celular emulado, nos temas claro e escuro. O axe-core não apontou violações nos oito cenários. [Auditoria](cep-date-paste.json)

### Colagem e correção de horários

O Falcon configura exemplos de 12 e 24 horas com a máscara de data e hora. No Banpará, a colagem com dígitos excedentes passou a manter o valor visível. O teste usa a área de transferência do Chromium e `Ctrl+V`, confirma os erros pelo resumo, corrige os segundos sem remover PM e valida os campos. A equivalência permanece parcial. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html)

A revisão visual e o axe-core cobriram os estados de excesso e correção em desktop e celular emulado, nos temas claro e escuro. O axe-core não apontou violações nos oito cenários. [Auditoria](clock-paste.json)

### Colagem e edição de valores em reais

O Falcon configura **Currency** com limite de 999,99 em dólares. O campo em reais reconhece milhares na colagem, aceita o prefixo monetário e mantém o limite local. A remoção de separadores desloca o cursor apenas pelos caracteres removidos antes dele. A suíte usa a área de transferência do Chromium e `Ctrl+V` para conferir excesso de casas decimais, limite de valor, correção pelo resumo e confirmação. A equivalência segue parcial. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html)

A revisão visual e o axe-core verificaram os estados acima do limite e corrigido nos dois temas, em desktop e celular emulado. O axe-core não apontou violações nos oito cenários. [Auditoria](currency-paste.json)

### Colagem e correção de URL e IPv4

A referência Falcon configura conversão para minúsculas na URL e usa uma máscara pontuada para IPv4. No Banpará, o navegador valida a estrutura da URL HTTP ou HTTPS, incluindo a porta, removendo apenas espaços externos na colagem. O IPv4 remove espaços externos ao colar, converte vírgulas em pontos e mantém a validação de faixa e de zeros à esquerda. A suíte exercita `Ctrl+V`, porta inválida, IPv4 acima de 255, correção pelo resumo e confirmação. A equivalência segue parcial. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html)

A revisão visual e o axe-core cobriram erro e correção nos dois temas, em desktop e celular emulado. O axe-core não apontou violações nos oito cenários auditados. [Auditoria](url-ipv4-paste.json)

### Colagem de cartão fictício e telefone dos EUA

O Falcon configura o cartão em quatro grupos de quatro dígitos e oferece dois exemplos de telefone dos EUA. No Banpará, letras coladas no cartão ficam disponíveis para correção no resumo, e a colagem integral de um telefone dos EUA com prefixo 1 e dez dígitos reconhece o código +1. A suíte usa `Ctrl+V`, corrige os dois campos por teclado e confirma a validação com dados fictícios. A equivalência permanece parcial. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html)

A revisão visual e o axe-core cobriram erro e correção nos dois temas, em desktop e celular emulado. O axe-core não apontou violações nos oito cenários auditados. [Auditoria](card-us-phone-paste.json)

### Navegação e correção no calendário de intervalo

O exemplo **Range** do Falcon é a referência funcional. O calendário Banpará permite voltar à data atual sem modificar os campos, mudar o ano com Shift e Page Up ou Page Down, cancelar um início pendente ou fechar com Escape. O teste de ano bissexto confirma que 29/02 é ajustado para 28/02 ao mudar para um ano comum. A remoção de um atalho do período mantém as datas selecionadas e leva o foco ao atalho vizinho ou ao nome do atalho. A equivalência permanece parcial. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html)

A revisão visual e o axe-core cobriram seleção pendente, cancelamento e atalho salvo nos dois temas, em desktop e celular emulado. O axe-core não apontou violações nos 12 cenários auditados. [Auditoria](calendar-navigation-correction.json)

### Calendário de seleção única no agendamento

O exemplo **Date Picker** do Falcon oferece escolha de um dia. O agendamento Banpará acrescenta limites fictícios inclusivos e reutiliza a navegação por dia, semana, mês e ano. Datas indisponíveis têm estado acessível e a tentativa de selecioná-las mantém o valor. A escolha disponível atualiza o campo nativo e devolve o foco ao controle de abertura. A edição manual, limpeza e Escape permanecem disponíveis. O idioma deste calendário é independente do intervalo. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html)

A revisão visual e o axe-core cobriram tentativa fora do limite, data selecionada e limpeza em desktop e celular emulado, nos dois temas. O axe-core não apontou violações nos 12 cenários. A verificação dos seletores nativos em aparelho físico e a equivalência integral permanecem abertas. [Auditoria](booking-calendar.json)

### Seleção combinada de data e hora

O **Date & Time Picker** do Falcon oferece um calendário com controle de horário. No Banpará, o calendário permite escolher um dia e preparar a hora com segundos antes de aplicar ao campo nativo. A aplicação exige dia e hora, atualiza a validação e devolve o foco ao controle de abertura. A edição manual pode ser reaberta no calendário, e Escape descarta mudanças pendentes. **Usar hora local** preenche independentemente **Hora de exemplo**. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html)

A revisão visual e o axe-core cobriram dia ausente, hora ausente e seleção aplicada em desktop e celular emulado, nos temas claro e escuro. O axe-core não apontou violações nos 12 cenários. A equivalência integral e a validação em aparelhos físicos seguem abertas. [Auditoria](combined-date-time.json)

### Controle de hora independente e combinado

O **Time Picker** do Falcon separa a seleção de hora do calendário e declara a apresentação em horas e minutos. O Banpará mantém segundos e usa botões de ajuste em passos de cinco minutos no seletor independente e no combinado. A virada de 24 horas ajusta somente o horário e mantém o dia escolhido. Limpar ou ajustar altera somente a edição pendente até a aplicação. O seletor independente devolve o foco ao controle de abertura ao aplicar ou pressionar Escape. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html)

A revisão visual e o axe-core cobriram o seletor independente vazio, o horário ajustado e o ajuste combinado em desktop e celular emulado, nos dois temas. O axe-core não apontou violações nos 12 cenários auditados. A equivalência permanece parcial. [Auditoria](time-picker-adjustments.json)

### Apresentação localizada de data e hora

A referência Falcon demonstra **Localization** e seletores de hora. No Banpará, o horário independente ganha idioma próprio, e o combinado usa o idioma do seu calendário. As prévias pendentes e aplicadas informam o idioma assistivo e preservam a data e hora locais ao trocar a apresentação, inclusive perto da meia-noite. Os campos nativos continuam sujeitos à apresentação do navegador. A equivalência permanece parcial. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html)

A revisão visual e o axe-core cobriram prévias dos dois seletores nos três idiomas, nos dois temas e em desktop e celular emulado. O axe-core não apontou violações nos 24 cenários. [Auditoria](temporal-localization.json)

### Abertura e correção dos seletores de horário

A abertura agora carrega o valor do formulário antes da primeira interação. Os testes reproduzem, no mesmo ciclo, abertura e ajuste de cinco minutos, além de abertura e seleção no agendamento. A limpeza dos campos nativos de hora e data com hora mantém o outro valor, remove a prévia correspondente e devolve o foco ao campo limpo. Após validação, o resumo leva ao controle para corrigir e confirmar. A equivalência segue parcial e os controles nativos ainda precisam ser verificados em aparelhos físicos.

O teste de abertura imediata falhou na base ao perder o primeiro ajuste e passou com a inicialização síncrona. A revisão visual e o axe-core cobriram preenchimento, limpeza e correção em desktop e celular emulado, nos dois temas, sem violações detectadas. [Auditoria](native-time-correction.json)

### Ações de período e navegação no agendamento

O Banpará oferece inversão para datas fora de ordem, preenchimento de um único dia, limpeza e duração inclusiva. O cálculo usa dias de calendário e a suíte inclui um intervalo que cruza a mudança de horário de verão em Nova York. No agendamento, ir ao último dia disponível preserva a seleção até a confirmação por teclado. Esses controles foram acrescentados à demonstração local. A comparação com **Range** e **Date Picker** do Falcon segue parcial. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html)

A revisão visual e o axe-core cobriram ordem incorreta, período corrigido e foco no último dia disponível em desktop e celular emulado, nos dois temas. O axe-core não apontou violações nos 12 cenários. [Auditoria](period-actions.json)

### Limpeza dos exemplos de validação

A ação **Limpar formulário** reinicia somente o exemplo em uso. Remove erros, confirmações e associações a mensagens transitórias. O foco volta para o primeiro campo, as instruções permanentes são preservadas e o próximo envio volta a iniciar a validação.

### Feedback visual nos grupos de campos

Em `#/validacao`, o prefixo do identificador compartilha a borda do campo nos estados inicial, inválido e válido. O foco de teclado envolve o grupo e continua visível quando há erro. O aceite usa outline de erro e cor de confirmação quando marcado após a validação. O resumo e as mensagens dos campos continuam disponíveis durante a correção.

Em uma checagem adicional do axe-core com todos os critérios ativos, dois resumos abertos com o mesmo número de erros acionaram a regra de boas práticas `landmark-unique`. Os títulos dos resumos são gerados pela contagem de erros. O diagnóstico apontou a necessidade de identificar cada formulário no nome da região.

A mesma ocorrência de `landmark-unique` foi reproduzida com o formulário do commit anterior.

### Faixa dupla e resumos simultâneos

O exemplo **Range Connect** da referência representa o intervalo em uma trilha compartilhada. Em `#/faixa-dupla`, dois controles nativos rotulados atualizam a faixa visual e permitem valores coincidentes. A ação **Restaurar intervalo** volta a 20–80 e mantém o foco. Os estados foram verificados em 390 × 844 e 1440 × 900, nos temas claro e escuro. [Capturas da referência](../captures/falcon/modules/forms/advance/range-slider).

Em `#/validacao`, os nomes das regiões passaram a identificar cada formulário. A regra `landmark-unique` passou com dois resumos de mesma contagem abertos nas quatro combinações.

### Trilha compartilhada e marcações de escala

Em `#/faixa-dupla`, os pontos de ajuste ficam na mesma trilha, com marcações alinhadas em 0, 25, 50, 75 e 100. Clique ou toque na trilha para ajustar o limite mais próximo. Arrastar pontos coincidentes para a esquerda ajusta o início, e arrastar para a direita ajusta o fim. Tab percorre os dois controles nativos rotulados e indica o ponto em foco. Os gestos foram exercitados com mouse e toque emulado. A validação em aparelho físico continua pendente.

### Faixa simples e variantes de cor

Em `#/faixa`, os exemplos padrão, verde e âmbar usam a mesma escala de 1 a 5 e o mesmo controle nativo. Cada exemplo exibe o nível atual por escrito e colore a trilha até o valor selecionado. A seção de variantes acompanha a comparação com **Colored Sliders**. [Capturas da referência](../captures/falcon/modules/forms/advance/range-slider).

### Editor de texto

O Falcon usa TinyMCE para edição rica. O Banpará usa texto Markdown com prévia. A revisão acrescentou título e lista simples e exercitou formatação de seleção por teclado, limite de 2.000 caracteres e exibição de HTML como texto. A equivalência permanece parcial. [Editor](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/editor.html)

A revisão visual e o axe-core cobriram título, lista e texto literal nos dois temas, em desktop e celular emulado. O axe-core não apontou violações nos 12 cenários. [Auditoria](editor-formatting.json)

### Listas numeradas e citações no editor

Em `#/editor`, os comandos **Lista numerada** e **Citação** aplicam ou removem a formatação das linhas selecionadas. A lista começa no número informado no Markdown digitado. A prévia usa elementos de lista ordenada e citação, mantendo HTML digitado como texto. A aplicação devolve o foco e a seleção ao editor.

Foram exercitados por teclado a aplicação, a conversão de lista para citação, a remoção e a coexistência de listas ordenadas e não ordenadas. A revisão cobriu 1440 × 900 e 390 × 844 em Chromium, nos temas claro e escuro. As quatro combinações passaram no axe-core para o conteúdo da rota e sem rolagem horizontal. Alinhamento, links, demais ferramentas do editor de referência, leitores de tela e aparelhos físicos seguem em aberto.
