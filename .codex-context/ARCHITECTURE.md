# Arquitetura e decisões técnicas

## Build e navegação

- Frontend estático em HTML, CSS e JavaScript, sem servidor de aplicação. `scripts/build.mjs` gera `dist/` a partir de [reference/](../reference/), [src/](../src/), [media/](../media/) e dos registros. Ele extrai a marca do HTML aprovado e gera `prototype.css`.
- `src/library.js` resolve rotas `#/…` pelo `page-registry.json` e chama os montadores. O protótipo permanece na página inicial. Edite os arquivos de origem e reproduza `dist/` pelo build.
- O menu lateral usa o `nav` do protótipo e monta as opções do registro dentro das seções **Visão geral**, **Biblioteca** e **Desenvolvimento**. Ao adicionar uma categoria ao registro, inclua-a no menu. A suíte verifica que cada rota tem um único link na navegação.
- `src/sidebar-icons.json` associa as rotas, âncoras e categorias aos nomes do Bootstrap Icons. O build valida essas associações e gera os códigos da fonte local já usada na biblioteca.
- `scripts/registry.mjs` e os módulos `*-pages.mjs` registram as páginas de demonstração. `component-registry.json`, `design-tokens.json` e `ui-patterns.json` descrevem a biblioteca.

## Interface e módulos

- `src/library.css` complementa o CSS do protótipo. Use as estruturas existentes de card, cabeçalho, corpo, campos, botões e tabelas.
- `src/chart-lab.js` implementa demonstrações Canvas e `src/external-lab.js` carrega Chart.js, D3 e Apache ECharts sob demanda. Os painéis em `src/library.js` reutilizam a estrutura SVG do protótipo, com tabela e CSV.
- `src/form-lab.js` contém formulários e o wizard. `src/component-lab.js`, `src/interface-lab.js`, `src/navigation-lab.js` e `src/utility-lab.js` implementam os demais exemplos.
- `src/page-builder.js` e `src/playground.js` exportam HTML, CSS e JavaScript. Preserve os formatos de importação anteriores.
- Agenda, Kanban, chat, loja, LMS, suporte, caixa postal, mural e colaboração têm módulos em `src/`. Os dados e preferências são locais ao navegador. O código usa Web Locks em fluxos que protegem atualizações entre abas. Dados de uma origem de prévia ou publicação pertencem a ela.

## Qualidade e publicação

- `scripts/verify.py` executa Chromium com Playwright, comparação de capturas com Pillow e axe-core. `verify-playground.py` e `verify-mobile-dialogs.py` verificam estados abertos. `scripts/browser.py` centraliza a seleção do Chromium para testes e capturas.
- `scripts/coverage.mjs` combina o inventário, a suíte e as capturas presentes. Preserve a evidência e somente aumente o status de equivalência quando os fluxos correspondentes forem exercitados.
- A publicação pessoal anterior usa uma cópia de distribuição em um repositório separado do Sites. O histórico desse repositório representa publicações estáticas. Este repositório Git contém a base de desenvolvimento da transferência.
- O servidor de prévia, o Site privado, as conexões de conta e a configuração do Codex Cloud são recursos do workspace de origem. Configure separadamente o que for necessário no destino.
