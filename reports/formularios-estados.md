# Revisão dos estados de formulário em 04/12/2026

A revisão partiu do commit `5add50a` e das três correspondências do [inventário](../reference-inventory.json). As interações foram comparadas com os exemplos do Falcon 3.26.0. Os cards locais foram revisados em relação ao **Formulário de exemplo** do [protótipo Banpará](../reference/modelo-banpara-hero-original.html), considerando cabeçalho, rótulos, superfícies, campos, espaçamento, botões e indicadores de foco nos dois temas.

| Rota | Comportamento observado no Falcon | Fluxo exercitado no Modelo Banpará | Critérios em aberto |
| --- | --- | --- | --- |
| `#/validacao` | **Custom Styles** exibiu mensagens positivas nos campos preenchidos e erros nos obrigatórios. A mensagem do usuário desapareceu após a correção, e o exemplo liberou o envio ao completar os campos. [Validation](https://prium.github.io/falcon/v3.26.0/modules/forms/validation.html) | Envio vazio e parcial, mensagens de campo válido junto aos erros, foco no resumo, correção com Tab e Enter, confirmação fictícia e retorno ao erro após editar o código. A suíte também cobre nome em branco e e-mail inválido. | Variantes com tooltip e exemplos com seleção e aceite obrigatório. |
| `#/data` | **Validation** exibiu dois erros no envio vazio e liberou o envio após preencher data e hora. Em **Range**, duas escolhas fecharam o período no mesmo controle. **Predefined Ranges** oferece hoje, semana anterior, mês anterior e um exemplo de intervalo configurado. [Date Picker](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/date-picker.html) | Envio vazio, foco no resumo, preenchimento por teclado, erro de fim anterior ao início e confirmação fictícia. Também foram exercitados os atalhos Hoje, Últimos 7 dias e Mês anterior, seguidos de edição manual. | Calendário de intervalo em um controle, configuração de atalhos personalizados, hora, data com hora e localização do calendário da referência. |
| `#/mascara` | O exemplo de ZIP inseriu o hífen durante a digitação, apagou o dígito à direita ao usar Delete junto ao separador e aceitou a reinserção de um dígito. A página tem exemplos de preenchimento independentes. [Input Mask](https://prium.github.io/falcon/v3.26.0/modules/forms/advance/input-mask.html) | Envio vazio, digitação de CEP e telefone, Delete antes do hífen, Backspace após o hífen e após o separador do DDD, erro de comprimento, retorno pelo resumo, reinserção no ponto da correção e confirmação fictícia. A suíte cobre telefone de oito e de nove dígitos após o DDD. | Máscaras adicionais de data, hora, moeda, cartão, URL e IP, além das variantes internacionais de telefone. |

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
