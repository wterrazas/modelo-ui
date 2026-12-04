# Estado atual

A branch `main` de `wterrazas/modelo-ui` reúne a base v0.22.0 e os avanços feitos no Business. Use o [guia de retomada](HANDOFF.md) para preparar a próxima sessão no Codex Cloud.

| Área | Situação |
| --- | --- |
| Biblioteca | 235 rotas locais com entrada direta e navegação por fragmento. As rotas e as âncoras ficam reunidas no menu lateral do protótipo. |
| Referência externa | 208 páginas HTML analisadas com correspondência parcial. A equivalência funcional integral ainda tem zero páginas verificadas. |
| Revisão estrutural | 208 páginas revisadas no estado inicial em desktop e celular. Há 2.080 capturas do Falcon em cinco resoluções e dois temas. Pares e observações em `reports/`. |
| Identidade visual | O protótipo aprovado rege a biblioteca. A conferência visual detalhada de cada componente em todos os estados continua em andamento. |
| Wizard | Progresso acessível, revisão por seção, edição com retorno à revisão, confirmação fictícia e reinício. |
| Agenda | As vistas diária e semanal ajustam o término por arraste ou teclado. A vista semanal agrupa compromissos por dia e permite arrastar um compromisso para outra data. Os dois ajustes foram exercitados em Chromium, incluindo teclado e toque em emulação de celular. |
| Séries dos gráficos | Barras e linhas permitem editar valores fictícios da janela atual. O Canvas, o seletor de ponto, a tabela e o CSV refletem a edição. A suíte verifica limites, atualização e restauração. |
| Validação de formulário | As demonstrações de validação, datas e máscaras usam resumo navegável, foco e mensagens associadas aos campos. A página de validação também identifica campos válidos após o primeiro envio. A suíte cobre a correção de CEP e telefone junto a separadores e o preenchimento de **Fim** por teclado após erro. [Estados verificados e lacunas](../reports/formularios-estados.md). |
| Seleção de datas | Hoje, últimos sete dias e mês anterior preenchem as duas datas. A suíte cobre a virada de ano, fevereiro bissexto e a edição manual após um atalho. |
| Máscaras de entrada | CEP, telefone, data, hora em 12 e 24 horas e valor em reais têm máscaras. Data, hora, valor e URL são opcionais. A suíte cobre ano bissexto, AM e PM, limites de hora e de valor, correção de centavos e validação local de URLs HTTP e HTTPS. |
| Login simulado | A reabertura imediata do diálogo conserva o formulário e os dados preenchidos. A regressão é exercitada nas três variantes móveis. |
| Publicação anterior | A v0.22.0 de origem está no Site privado do workspace pessoal. A branch de desenvolvimento é a fonte da retomada. |

## Evidências de referência

- [Resultados da retomada no Business](../reports/continuity-validation.json) e [métricas da transferência inicial](../reports/RESUMO.md)
- [Revisão desktop](../reports/structural-review.md) e [revisão em celular](../reports/mobile-review.md)
- [Auditoria de estados do wizard](../reports/wizard-v022.json)
- [Status de cobertura](../coverage.json) e [matriz CSV](../validation-matrix.csv)
- [Limitações registradas](../LIMITACOES.md)

A comparação de pixels mede o conteúdo da primeira dobra da página inicial, fora da faixa do menu lateral. O menu é revisado em capturas de desktop e celular nos dois temas. O axe-core verifica regras automatizáveis, e a validação com leitores de tela segue pendente.

## Verificações em 04/12/2026

Os ícones do menu foram conferidos em desktop e celular emulado, nos dois temas. As 292 verificações de rotas e fluxos passaram, incluindo a presença de ícones nas opções e o carregamento da fonte local.

O menu unificado foi exercitado por teclado em 1440 × 900 e em celular emulado a 390 × 844, nos dois temas. A verificação inclui abertura da categoria, foco, indicação de rota atual, navegação direta e fechamento do menu no celular. A suíte confirma um link por rota no menu. Após a mudança, `npm test` passou com 292 verificações, 10 comparações visuais do conteúdo da primeira dobra e 104 combinações na auditoria axe amostral sem violações.

No Cloud, `npm test` passou com 291 verificações na base e 292 após as correções, 10 comparações da primeira dobra e 104 combinações na auditoria axe amostral sem violações. A [revisão dos formulários](../reports/formularios-estados.md) registra as 12 combinações de rota, tamanho e tema exercitadas por teclado.

Na verificação anterior, os comandos foram executados no Windows com Node.js 22, Python 3.10 e o Chromium instalado pelo Playwright.

| Verificação | Resultado |
| --- | --- |
| Build, rotas e fluxos em Chromium | 291 verificações aprovadas. Zero exceções JavaScript ou respostas HTTP com erro. |
| Comparação visual da primeira dobra | 10 cenários, similaridade de 97,92% a 99,96% com o protótipo. |
| Axe amostral | 104 combinações de rota e tema, sem violações detectadas. |
| Axe de todas as rotas | 470 combinações de rota e tema, sem violações detectadas. |
| Playground | 24 combinações de componente e tema, sem violações detectadas. |
| Diálogos móveis | 12 combinações de rota e tema, com teclado e sem violações detectadas. |
