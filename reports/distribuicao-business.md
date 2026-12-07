# Item 4 · Distribuição no Business

**Quatro de quatro marcos concluídos (100%).** A sessão Business confirmou acesso de edição à biblioteca e ao painel previstos nos manifestos. Os dois projetos originais foram publicados separadamente e mantiveram a política de acesso existente.

Em 7 de dezembro de 2026, os dois endereços responderam HTTP 200 com autenticação. Comparei byte a byte a página inicial e dois recursos por projeto com o build do commit `59dadad`. Na biblioteca, conferi o registro de páginas e o script principal. No painel, conferi `andamento.json` e o script de renderização. [Biblioteca Business](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site) · [Painel Business](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#pendencias-projeto)

## Lighthouse em produção

Medições de navegação móvel padrão do Lighthouse 12.8.2 em Chromium, em 6 de dezembro de 2026, nos Sites com sufixo `-cloud` ativos naquela sessão. A verificação conferiu o conteúdo esperado dos Sites em sessão autenticada e preservou a audiência privada. A meta de 90 foi atingida nas quatro categorias nas cinco rotas medidas.

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| Início | 100 | 100 | 100 | 90 |
| Catálogo de demonstrações | 98 | 100 | 100 | 90 |
| Analytics | 100 | 100 | 100 | 90 |
| Tabela avançada | 100 | 96 | 100 | 90 |
| Painel de andamento | 100 | 100 | 100 | 90 |

O painel começou com desempenho 80 e CLS de 0,445. O carregamento assíncrono do inventário movia o conteúdo após a pintura inicial. O build passou a incorporar os dados e a preparar o painel antes da primeira pintura. Na repetição em produção, o desempenho chegou a 100 e o CLS ficou em 0. O endpoint `andamento.json` permanece disponível. O link de documentação do painel aponta para a biblioteca publicada na sessão ativa.

[Dados e métricas de cada rota](distribuicao-business.json) · [Biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) · [Painel](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site/#pendencias-projeto)
