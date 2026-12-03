# Estado atual

**Versão de desenvolvimento transferida: v0.22.0.** A entrega preserva o código, o protótipo aprovado, os registros de componentes e as evidências revisadas.

| Área | Situação |
| --- | --- |
| Biblioteca | 235 rotas locais com entrada direta e navegação por fragmento. |
| Referência externa | 208 páginas HTML analisadas com correspondência parcial. A equivalência funcional integral ainda tem zero páginas verificadas. |
| Revisão estrutural | 208 páginas revisadas no estado inicial em desktop e celular. Há 2.080 capturas do Falcon em cinco resoluções e dois temas. Pares e observações em `reports/`. |
| Identidade visual | O protótipo aprovado rege a biblioteca. A conferência visual detalhada de cada componente em todos os estados continua em andamento. |
| Wizard | Progresso acessível, revisão por seção, edição com retorno à revisão, confirmação fictícia e reinício. |
| Entrega anterior | v0.22.0 publicada em Site privado no workspace pessoal. A transferência prepara o desenvolvimento no Business. |

## Evidências de referência

- [Relatório de validação e métricas](../reports/RESUMO.md)
- [Revisão desktop](../reports/structural-review.md) e [revisão em celular](../reports/mobile-review.md)
- [Auditoria de estados do wizard](../reports/wizard-v022.json)
- [Status de cobertura](../coverage.json) e [matriz CSV](../validation-matrix.csv)
- [Limitações registradas](../LIMITACOES.md)

A comparação de pixels mede a primeira dobra da página inicial. O axe-core verifica regras automatizáveis, e a validação com leitores de tela segue pendente.

## Verificação executada para a transferência

| Verificação | Resultado |
| --- | --- |
| Build, rotas e fluxos em Chromium | 289/289 passaram. Sem erros de JavaScript ou respostas HTTP com erro na suíte. |
| Comparação visual da primeira dobra | 10 cenários, similaridade de 97.68% a 99.96% com o protótipo. |
| Axe amostral | 104 combinações, sem violações detectadas. |
| Axe de todas as rotas | 470 combinações, sem violações detectadas. |
| Playground | 24 combinações, sem violações detectadas. |
| Diálogos móveis | 12 combinações, sem violações detectadas. |
