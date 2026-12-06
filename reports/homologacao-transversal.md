# Item 3 · Homologação transversal

O painel divide o número de critérios concluídos pelo total de oito critérios, com peso igual. A medida é do item 3. A revisão visual interativa recebe crédito somente quando sair do recorte amostral e atender à cobertura combinada no roteiro. Os resultados parciais ficam visíveis no detalhe.

## Revisão visual e acessibilidade

A revisão estrutural do estado inicial cobre 208 referências em desktop e celular. A suíte de homologação verifica os diálogos da agenda, do Kanban, da gaveta, do login, de confirmação e de cadastro em tabela em 390 × 844 e 1440 × 900, nos temas claro e escuro. Os 24 cenários incluem foco inicial, retorno do último para o primeiro controle e vice-versa, ausência de transbordamento horizontal, Escape e restauração do foco. A verificação identificou a saída do foco sequencial pela borda do diálogo nativo. O ajuste faz o retorno diretamente para a outra extremidade. As capturas também mostraram campos nativos de data e hora com fundo claro nos diálogos escuros. Esses campos passaram a seguir os tokens do tema e o esquema de cores dos controles nativos.

A inspeção de capturas usa o protótipo aprovado como referência de superfícies, controles e hierarquia. A comparação por pixels da suíte geral continua restrita à primeira dobra da página inicial. Faltam a revisão dos demais estados interativos e a validação com leitor de tela em uso.

- [Revisão estrutural em desktop](structural-review.md) e [em celular](mobile-review.md)
- [Cenários de diálogos](homologacao-dialogos.json) e [auditoria automatizada de 470 combinações](accessibility-full.json)
- [Protótipo aprovado](../reference/modelo-banpara-hero-original.html)

## Marca

O Manual de Identidade Visual e Aplicação da Marca de 2019 está no portal de Publicidade do Banpará. A página 9 prioriza a versão plena horizontal e apresenta a relação fixa entre símbolo e logotipo. A revisão preservou a versão fornecida no protótipo. A homologação de uma variante escura requer o arquivo institucional aprovado para uso digital.

[Portal de Publicidade](https://www.banpara.b.br/banpara/publicidade/) · [Manual oficial, página 9](https://www.banpara.b.br/PortalImagens/etnpylcm/manual_de_marca_banpar__-_2019.pdf?mode=pad&rnd=134338698793670000#page=9)

## Configuração e localização

As seções 38 e 40 do pedido original definem português do Brasil como idioma inicial e inglês como alternativa. O escopo inclui textos de interface e formatação de datas, números, moeda e percentuais. A direção LTR ou RTL e a densidade serão opções do configurador, com persistência local e restauração dos padrões aprovados. A ordem de leitura e foco deve continuar coerente em ambas as direções. A densidade inicial e a apresentação da marca seguem o protótipo aprovado. A implementação completa dessas preferências fica para a etapa correspondente.

[Pedido original](../reference/requisitos-originais.md)

Para reproduzir, execute `npm run build`, `python scripts/verify-cross-cutting.py`, `npm run test:accessibility:full`, `npm test` e `npm run build:andamento`. Defina `BANPARA_REVIEW_CAPTURES` para guardar as capturas dos diálogos em um diretório de revisão.
