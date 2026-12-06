# Item 3 · Homologação transversal

O painel divide o número de critérios concluídos pelo total de oito critérios, com peso igual. A medida é do item 3. Resultado desta entrega: **8 de 8 critérios (100%)** no escopo transversal do roteiro. As verificações de equivalência de variantes continuam vinculadas aos itens 1 e 2.

## Revisão visual e acessibilidade

A revisão estrutural do estado inicial cobre 208 referências em desktop e celular. A suíte de homologação verifica os diálogos da agenda, do Kanban, da gaveta, do login, de confirmação e de cadastro em tabela em 390 × 844 e 1440 × 900, nos temas claro e escuro. Os 24 cenários incluem foco inicial, retorno do último para o primeiro controle e vice-versa, ausência de transbordamento horizontal, Escape e restauração do foco. A verificação identificou a saída do foco sequencial pela borda do diálogo nativo. O ajuste faz o retorno diretamente para a outra extremidade. As capturas também mostraram campos nativos de data e hora com fundo claro nos diálogos escuros. Esses campos passaram a seguir os tokens do tema e o esquema de cores dos controles nativos.

A inspeção de capturas usa o protótipo aprovado como referência de superfícies, controles e hierarquia. A comparação por pixels da suíte geral continua restrita à primeira dobra da página inicial. A rodada final acrescentou 88 cenários de estados interativos em 21 rotas. Foram conferidos abertura, preenchimento, erro, foco, ausência de resultados, carregamento, conclusão, filtragem, edição e seleção. O recorte abrange formulários, navegação, feedback, utilitários, mídia, tabelas, gráficos, mapas, dashboards, widgets, aplicações, documentação e Page Builder. Os quatro painéis de capturas foram inspecionados quanto a hierarquia, contraste, legibilidade e encaixe dos estados. Os 88 cenários se somam aos 24 de diálogos.

A validação com Orca 48.1, Chromium 156 e AT-SPI2 no Linux cobriu 15 etapas em seis fluxos. Foram conferidos rótulos, descrição de erro, foco recuperado, mudança de aba por seta, abertura e fechamento de diálogo e anúncios de carregamento e conclusão. A sessão usou Speech Dispatcher com eSpeak NG. Os resultados foram aferidos pela saída textual de fala do Orca e pelo início da síntese registrado no Speech Dispatcher. A verificação cobre essa combinação de leitor e navegador nos fluxos listados.

- [Matriz de estados interativos](homologacao-estados.json)
- [Anúncios e etapas verificados no Orca](homologacao-orca.json)

- [Revisão estrutural em desktop](structural-review.md) e [em celular](mobile-review.md)
- [Cenários de diálogos](homologacao-dialogos.json) e [auditoria automatizada de 470 combinações](accessibility-full.json)
- [Protótipo aprovado](../reference/modelo-banpara-hero-original.html)

## Marca

O Manual de Identidade Visual e Aplicação da Marca de 2019 está no portal de Publicidade do Banpará. A página 9 prioriza a versão plena horizontal e apresenta a relação fixa entre símbolo e logotipo. A aplicação para fundo escuro foi obtida do **Formulário de Referência 2026** publicado pelo Banpará. A página 1 contém a marca horizontal com símbolo vermelho e lettering branco. O arquivo distribuído reproduz o objeto de imagem 15 e sua máscara de transparência no PDF, sem alteração de proporção ou cores. O tema claro usa a marca do protótipo. Foram conferidos carregamento, texto alternativo e posicionamento em desktop e no menu aberto em celular, nos dois temas.

[Formulário de Referência 2026, página 1](https://api.mziq.com/mzfilemanager/v2/d/ad376861-25c2-483f-915c-157a43ebd1eb/ca7cca5e-ba47-36d0-6161-5be30f7a248d?origin=2#page=1) · [Arquivo distribuído](../media/marca-banpara-escura.png)

[Portal de Publicidade](https://www.banpara.b.br/banpara/publicidade/) · [Manual oficial, página 9](https://www.banpara.b.br/PortalImagens/etnpylcm/manual_de_marca_banpar__-_2019.pdf?mode=pad&rnd=134338698793670000#page=9)

## Configuração e localização

As seções 38 e 40 do pedido original definem português do Brasil como idioma inicial e inglês como alternativa. O escopo inclui textos de interface e formatação de datas, números, moeda e percentuais. A direção LTR ou RTL e a densidade serão opções do configurador, com persistência local e restauração dos padrões aprovados. A ordem de leitura e foco deve continuar coerente em ambas as direções. A densidade inicial e a apresentação da marca seguem o protótipo aprovado. A implementação completa dessas preferências fica para a etapa correspondente.

[Pedido original](../reference/requisitos-originais.md)

Para reproduzir, execute `npm run build`, `python scripts/verify-cross-cutting.py`, `python scripts/verify-visual-states.py DIRETORIO_DE_CAPTURAS`, `npm run test:accessibility:full`, `npm test` e `npm run build:andamento`. Defina `BANPARA_REVIEW_CAPTURES` para guardar as capturas dos diálogos em um diretório de revisão.

## Percentuais restantes

O painel calcula a parcela restante com os denominadores próprios de cada item. Os itens 1 e 2 usam critérios de módulos e páginas, respectivamente. O item 3 usa os oito critérios desta homologação. Para o item 4, o painel adota quatro marcos de peso igual. A publicação separada da biblioteca e do painel está concluída. Acesso aos destinos Business previstos, deploy e verificação nesses destinos e Lighthouse em produção continuam em aberto. O percentual mede esses marcos operacionais.
