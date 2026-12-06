# Item 4 · Distribuição no Business

**Dois de quatro marcos concluídos (50%).** A biblioteca e o painel têm publicações separadas nos Sites privados ativos e passaram pela verificação autenticada em produção. O conector retornou `NOT_FOUND` na consulta e na solicitação de credencial de escrita dos dois projetos Business previstos nos manifestos. A listagem da sessão ativa encontrou os dois projetos com sufixo `-cloud`. O acesso de escrita e a publicação com verificação nos destinos Business originais continuam em aberto.

## Lighthouse em produção

Medições de navegação móvel padrão do Lighthouse 12.8.2 em Chromium, em 6 de dezembro de 2026. A verificação conferiu o conteúdo esperado dos Sites em sessão autenticada e preservou a audiência privada. A meta de 90 foi atingida nas quatro categorias nas cinco rotas medidas.

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| Início | 100 | 100 | 100 | 90 |
| Catálogo de demonstrações | 98 | 100 | 100 | 90 |
| Analytics | 100 | 100 | 100 | 90 |
| Tabela avançada | 100 | 96 | 100 | 90 |
| Painel de andamento | 100 | 100 | 100 | 90 |

O painel começou com desempenho 80 e CLS de 0,445. O carregamento assíncrono do inventário movia o conteúdo após a pintura inicial. O build passou a incorporar os dados e a preparar o painel antes da primeira pintura. Na repetição em produção, o desempenho chegou a 100 e o CLS ficou em 0. O endpoint `andamento.json` permanece disponível. O link de documentação do painel aponta para a biblioteca publicada na sessão ativa.

[Dados e métricas de cada rota](distribuicao-business.json) · [Biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) · [Painel](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site/#pendencias-projeto)

A retomada dos dois marcos restantes depende de acesso de edição aos dois IDs Business originais no conector. Com esse acesso, publique os dois builds nesses projetos e confira seus URLs autenticados.
