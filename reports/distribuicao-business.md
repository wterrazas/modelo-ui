# Item 4 · Distribuição no Business

Os dois Sites privados ativos têm publicação separada. O conector retornou `NOT_FOUND` tanto na consulta quanto na solicitação de credencial de escrita dos dois projetos Business previstos nos manifestos. A listagem de projetos próprios e editáveis na conta ativa encontrou apenas os dois Sites com sufixo `-cloud`. O acesso e o deploy nos destinos Business originais permanecem em aberto.

A verificação autenticada em produção conferiu o conteúdo da página inicial, do catálogo, de Analytics, da tabela avançada e do painel. O Lighthouse 12.8.2 usou a navegação móvel padrão em Chromium. As primeiras quatro rotas atingiram a meta de 90 nas quatro categorias.

O painel publicado antes da correção marcou 80 em desempenho, com CLS de 0,445. O carregamento assíncrono do inventário reposicionava o conteúdo depois da pintura inicial. O build agora incorpora os dados na página do painel e a renderização inicial usa esses dados diretamente. O endpoint `andamento.json` continua disponível. A prévia local otimizada marcou 97 em desempenho. A medição de produção do painel otimizado está em andamento.

[Site da biblioteca](https://modelo-banpara-ui-cloud.time-de-dese-5242.chatgpt.site) · [Site do painel](https://modelo-banpara-andamento-cloud.time-de-dese-5242.chatgpt.site/#pendencias-projeto)
