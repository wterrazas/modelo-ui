# Modelo Banpará - Interactive UI Library

- Trate o protótipo em `reference/` como referência visual aprovada. Preserve o hero, a imagem da marca, a ordem das seções e a hierarquia da página inicial.
- Reúna as opções em um único menu lateral no padrão do protótipo, com ícones, rótulos de seção e a cor de texto do tema. Use grupos expansíveis dentro desse menu para incluir novas rotas.
- Escolha para cada opção do menu um ícone Bootstrap que represente seu assunto. Registre a associação em `src/sidebar-icons.json` e mantenha o rótulo textual como nome acessível.
- Consulte `page-registry.json`, `component-registry.json`, `design-tokens.json` e `ui-patterns.json` antes de criar demonstrações.
- Reutilize os estilos e padrões em `src/`. Use HTML semântico, rótulos de campos, estados de foco e alternativas ao arraste por teclado.
- Use português do Brasil nos títulos e cabeçalhos dos dashboards, inclusive nos painéis incorporados de referências autorizadas. Preserve nomes próprios.
- Mantenha dados fictícios e valide entradas e importações. Escape dados antes de inseri-los em HTML.
- Atualize o registro, a documentação e as limitações quando acrescentar demonstrações. Registre cobertura somente após exercitar o fluxo correspondente. Execute `npm test` antes de concluir uma mudança.

- Aplique a linguagem visual do protótipo aprovado a todos os componentes e demonstrações. Use a mesma hierarquia de títulos, cabeçalhos de card, superfícies, tipografia, paleta, controles, espaçamento e estados de foco.
- Use no tema escuro as superfícies do Falcon 3.26.0 definidas em `design-tokens.json`. Reutilize os tokens também nas páginas incorporadas. Preserve a marca e a tipografia do Modelo UI.
- Garanta que a biblioteca e os documentos incorporados exibam o conteúdo somente após a carga das folhas de estilo ativas.
- Dê prioridade visual ao conteúdo de cada card. Em gráficos, use a paleta do protótipo, grade discreta, uma legenda e filtros essenciais no cabeçalho. Em tabelas, destaque os dados e agrupe os comandos secundários. Em formulários, alinhe os rótulos, campos e ações aos exemplos originais.
- Para aceitar uma alteração visual, compare a demonstração com o protótipo em desktop e celular, nos temas claro e escuro. Revise os estados relevantes e execute os testes de interação.

## Contexto para continuidade

- Ao concluir uma interação com mudanças no projeto, atualize o handoff com o estado verificado, as pendências e o próximo passo. Registre as alterações em um commit e publique no GitHub na branch de trabalho acordada para que outra sessão possa retomar pelo repositório. Se a publicação estiver bloqueada, informe o commit local e o motivo.
- A cada interação com entrega no projeto, atualize o GitHub na branch acordada e atualize o painel de andamento com o que mudou e os resultados verificados. Publique o build da biblioteca e o build do painel em dois projetos separados no Sites da sessão logada no momento, mesmo quando apenas um dos builds mudar. Confirme as duas publicações e registre os links. Use os identificadores versionados somente se forem editáveis na sessão ativa. Se pertencerem a outra sessão, encontre os projetos correspondentes na sessão ativa ou crie os privados que estiverem faltando. Siga o [guia de publicação](.codex-context/ENVIRONMENT.md#publicação-no-sites).

Leia os documentos nesta ordem para retomar o desenvolvimento:

- [Instruções de transferência](.codex-context/HANDOFF.md)
- [Estado atual](.codex-context/STATUS.md)
- [Roteiro de desenvolvimento](.codex-context/ROADMAP.md)
- [Contexto e requisitos](.codex-context/CONTEXT.md)
- [Histórico das decisões](.codex-context/HISTORY.md)
- [Arquitetura](.codex-context/ARCHITECTURE.md)
- [Preparação do ambiente](.codex-context/ENVIRONMENT.md)
