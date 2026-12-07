# Próximos passos

1. **Cobertura funcional.** Identifique fluxos, estados e rotas que surgem durante a interação na referência. Priorize as lacunas por funcionalidade. Use o inventário e as evidências para definir critérios verificáveis para cada demonstração. Mantenha o status de correspondência parcial até concluir os critérios da página.
2. **Acessibilidade em uso.** Valide manualmente com leitores de tela, foco e teclado nos fluxos principais. Amplie a cobertura de estados abertos, alertas, erros, carregamento e operações de arraste. O ambiente pessoal usado no desenvolvimento não tinha leitor de tela disponível.
3. **Consistência visual.** Revise cada família de componentes e estados com o protótipo aprovado. Desktop e celular já têm revisão estrutural da abertura. A auditoria de acabamento e estados interativos é um trabalho distinto. Preserve hierarquia e acesso às ações.
4. **Lacunas específicas.** Revise as capacidades pendentes de formulários, gráficos, filtros, edição, navegação e aplicações. Exemplos atuais incluem cobertura das coleções de gráficos e dos estados interativos dos formulários. Consulte [limitações](../LIMITACOES.md).
5. **Marca e localização.** Homologue o uso da marca quando houver o manual de 2019 e a variante oficial para tema escuro. Planeje seleção de idioma, RTL e densidade.
6. **Performance.** Meça o build publicado com Lighthouse em rotas representativas. Compare com a meta de 90 nas categorias aplicáveis e documente medidas antes e depois.

A ordem prioriza os critérios acordados na conversa. Alterações devem continuar seguindo o padrão visual aprovado.

A [revisão dos formulários](../reports/formularios-estados.md) identifica os critérios ainda abertos em validação, datas e máscaras para a próxima rodada de equivalência.

A localização em `#/data` está disponível nos três idiomas do calendário. A página também tem um exemplo independente de agendamento com limites inclusivos. Em `#/arquivos`, as duas seleções locais foram implementadas. A seleção única inclui progresso, falha e nova tentativa. A seleção múltipla também oferece envio simulado em lote. As duas modalidades permitem cancelar uma tentativa em andamento. Confira o seletor nativo em aparelho físico e revise os estados restantes do File Uploader. [Revisão dos formulários](../reports/formularios-estados.md#seleção-única-de-arquivos). A validação de controles nativos em dispositivos físicos segue aberta.

Em `#/mascara`, o telefone brasileiro aceita colagem integral com `+55` e mantém dígitos excedentes para correção. CEP e data preservam os dígitos excedentes para correção. Os horários de 12 e 24 horas também preservam dígitos excedentes. A colagem monetária aceita milhares e mantém a posição do cursor. A URL valida portas e o IPv4 aceita espaços externos na colagem. A colagem de cartão fictício preserva letras para correção e a de telefone dos EUA reconhece o prefixo 1 em números completos. A revisão do calendário de intervalo cobre navegação anual, retorno a hoje, cancelamento e remoção de atalhos. O agendamento possui calendário de seleção única com limites inclusivos. A seleção combinada permite aplicar dia e hora com segundos e descartar edições pendentes. O seletor de hora oferece ajustes em passos de cinco minutos e edição reversível. A apresentação de data e hora acompanha a localidade de cada seletor. A edição direta tem limpeza independente e correção pelo resumo. A abertura dos seletores preserva a primeira edição. A verificação em aparelhos físicos continua pendente.

Em `#/data`, já estão disponíveis a correção da ordem do período, o atalho para um dia, a limpeza, a duração inclusiva e a navegação até o limite final de agendamento. A próxima revisão pode voltar à equivalência de feedback em `#/validacao`.

Em `#/validacao`, a limpeza por formulário já reinicia a validação e devolve o foco ao primeiro campo. A próxima revisão compara o feedback visual dos grupos de campos, incluindo o prefixo do identificador e a seleção com aceite.

O feedback visual do identificador e do aceite em `#/validacao` foi revisado. Os resumos têm nomes distintos e passaram na regra `landmark-unique` com os dois cards inválidos abertos ao mesmo tempo.

O intervalo em `#/faixa-dupla` tem faixa visual sincronizada e restauração dos valores iniciais. A trilha agora tem dois pontos de ajuste e marcações de 25 em 25. A faixa simples cobre exemplos com prioridade de 1 a 5, escala numerada e três cores. O editor já cobre títulos, listas e atalhos de teclado. Próximo recorte: comparar alinhamento, links e ferramentas de edição. A conferência do toque em aparelho físico segue pendente.

## Ordem de mapeamento e verificação

Por decisão do usuário, a frente 2 pode avançar com sete critérios em aberto na frente 1. Registre os testes por página e mantenha o indicador de equivalência integral conforme a auditoria de cada página. A sequência do painel é Widgets, Dashboards, Aplicações, Páginas, Demonstrações, Documentação, Índice e Histórico.

Use o inventário e os exemplos da referência Falcon 3.26.0 para cadastrar critérios verificáveis por página e publique a base no painel. Nessa etapa, registre pendências de verificação. Execute as verificações das frentes 2 a 9 conforme o usuário solicitar.

Aplicações concluiu os critérios mapeados. Em Páginas, continue o mapeamento pelas variantes de autenticação e depois pelos demais modelos da frente no inventário. A confirmação de e-mail em card já tem três verificações. [Evidências](../reports/frente5-paginas.md)

Com o mapeamento da frente 5 concluído, a etapa seguinte é verificar os critérios por família. Comece pelas variantes de autenticação e siga pelos grupos listados no painel. [Frente 5](../reports/frente5-paginas.md)

Páginas concluiu a verificação dos critérios mapeados. A próxima frente em ordem é Demonstrações. [Frente 5](../reports/frente5-paginas.md#fechamento-dos-75-critérios)

Em Demonstrações, faltam 21 critérios. Priorize subgrupos, navegação recolhida e integração das variantes com os controles do painel de referência. [Frente 6](../reports/frente6-demonstracoes.md)

Demonstrações concluiu os critérios mapeados. Documentação está mapeada e pronta para a rodada de verificação. [Documentação](../reports/frente7-documentacao.md)

Na frente 7, Primeiros passos e Build somam 10 critérios verificados de 40. Os próximos guias são Configuração e Tema escuro. Consulte [as evidências](../reports/frente7-documentacao.md#verificação-de-primeiros-passos-e-build).

## Sequência proposta após o fechamento da Documentação

1. Fechar os sete critérios de Módulos da biblioteca. Começar por YouTube e Vimeo, em seguida preparar a credencial restrita do Street View. Na mesma rodada, testar data e máscaras em aparelhos físicos, e editor, máscaras e validação com leitor de tela.
2. Fechar as lacunas de equivalência por família. Priorizar os componentes mais reutilizados e seus estados de erro, carregamento, vazio e teclado. Depois revisar gráficos, widgets, tabelas e fluxos de aplicações. Atualizar cada classificação após a auditoria da página correspondente.
3. Fazer a homologação transversal. Comparar estados interativos com o protótipo aprovado em desktop e celular nos dois temas, concluir a revisão de acessibilidade e obter o Manual de Identidade Visual e a marca escura. Confirmar o escopo de internacionalização, densidade e RTL antes de implementar.
4. Homologar a distribuição no Business com os dois projetos separados. Restaurar acesso de escrita desde o início desta sequência, publicar os dois builds e repetir a verificação por URL. Medir Lighthouse nas rotas representativas e registrar os resultados.

O lote do item 2 cobre 104/208 páginas. Para continuar, use primeiro a matriz para localizar as lacunas de cada página auditada e fechar a equivalência integral por família. Depois aplique a matriz às outras 104 referências. O item 1 está adiado por solicitação do usuário.

O item 2 está em 156/208 referências auditadas. Restam 46 sem dependência do item 1, distribuídas entre Páginas, Documentação, Índice e Histórico, e seis vinculadas às pendências adiadas. Continue a validar as variantes que faltam nas páginas auditadas antes de confirmar equivalência integral.

O item 2 está em 202/208 referências auditadas. As seis restantes dependem do item 1 adiado. As variantes ainda em aberto devem ser verificadas por página antes de confirmar equivalência integral.

A equivalência integral está em 8/208 páginas. A meta de 60% corresponde a 125 páginas. Os próximos grupos de utilitários ainda exigem as variantes responsivas e de impressão e as combinações de dimensionamento e posicionamento documentadas.

A segunda rodada levou a equivalência integral a 13/208 páginas. Ainda faltam 195 para fechar o item. Entre os utilitários, Dimensionamento, Cores de links e Barra de rolagem têm variantes ou integrações em aberto.

A terceira rodada levou a equivalência integral a 33/208 páginas. Permanecem 175 referências parciais, incluindo o mapa e o guia de ECharts. [Relatório](../reports/equivalencia-integral-rodada-3.md)

A quarta rodada levou a equivalência integral a 48/208 páginas. O inventário registra 160 referências parciais. [Relatório](../reports/equivalencia-integral-rodada-4.md)

A quinta rodada levou a equivalência integral a 65/208 páginas. O inventário registra 143 referências parciais. [Relatório](../reports/equivalencia-integral-rodada-5.md)

A sexta rodada levou a equivalência integral a 78/208 páginas. O inventário registra 130 referências parciais, incluindo as variantes de autenticação fora do recorte desta entrega. [Relatório](../reports/equivalencia-integral-rodada-6.md)

O objetivo de 125 páginas integralmente confirmadas está a 27 páginas. O inventário registra 98 confirmações e 110 referências parciais após a sétima rodada. [Relatório](../reports/equivalencia-integral-rodada-7.md)

A oitava rodada fechou 108/208 referências. Faltam 17 confirmações para a meta de 125 páginas e 100 para fechar o inventário. [Relatório](../reports/equivalencia-integral-rodada-8.md)

A nona rodada chegou a 120 confirmações. Faltam cinco para a meta de 125 páginas e 88 para completar o inventário. [Relatório](../reports/equivalencia-integral-rodada-9.md)

A décima rodada ultrapassou a meta intermediária de 125 páginas e chegou a 148 confirmações. Faltam 60 para completar o inventário. [Relatório](../reports/equivalencia-integral-rodada-10.md)

A décima primeira rodada chegou a 164 confirmações. Faltam 44 páginas para fechar o inventário. [Relatório](../reports/equivalencia-integral-rodada-11.md)

Após a décima segunda rodada, restam 25 páginas com equivalência parcial. Priorize as referências pendentes na matriz e registre testes de interação antes de atualizar o indicador. [Relatório](../reports/equivalencia-integral-rodada-12.md)

Restam cinco referências para fechar a equivalência integral. A confirmação depende de testar os seletores nativos e as máscaras em aparelho físico, a navegação com leitor de tela, as opções de edição de imagem, tabela e mídia do editor e o panorama real no Street View. [Relatório](../reports/equivalencia-integral-rodada-13.md)

No item 3, a seção de homologação do painel mostra 62,5% (5/8). Para fechar, amplie a revisão visual dos estados interativos, execute a navegação com leitor de tela e valide a aplicação de uma variante oficial da marca em tema escuro. [Relatório](../reports/homologacao-transversal.md)

O item 3 está fechado no escopo transversal. Os percentuais restantes dos quatro itens estão no painel. No item 4, a publicação separada já foi concluída. Faltam acesso de escrita nos destinos Business previstos, deploy e validação nesses destinos e Lighthouse em produção. [Relatório](../reports/homologacao-transversal.md)

Os itens 1 e 2 estão encerrados por aceite. O item 3 foi homologado e o item 4 concentra as pendências operacionais do projeto. [Registro do aceite](../reports/aceite-itens-1-2.json)

O item 4 está em 50%. Faltam acesso de escrita aos dois projetos Business originais e publicação com validação nos respectivos URLs. [Relatório](../reports/distribuicao-business.md)

O item 4 de distribuição está concluído nos destinos Business originais. A manutenção segue os destinos editáveis da sessão ativa, com publicações separadas. [Relatório](../reports/distribuicao-business.md)
