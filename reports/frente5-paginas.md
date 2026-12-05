# Frente 5 — Páginas

O inventário reúne 36 páginas. A revisão começou pela variante em card da confirmação de e-mail, em `#/confirmacao-email-card`. A referência orienta a conferência do e-mail e oferece retorno ao login. O exemplo Banpará apresenta a orientação, simula a confirmação e volta ao acesso na mesma variante. [Referência Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/pages/authentication/card/confirm-mail.html)

| Critério | Evidência |
| --- | --- |
| Entrada e orientação | O teste abre o card e confere a orientação sobre o e-mail fictício. |
| Confirmação e foco | Enter aciona a confirmação, o foco passa para a mensagem de sucesso e o botão fica desabilitado. |
| Retorno ao acesso | Enter no link de retorno abre `#/login-card`. |

O roteiro `scripts/verify-applications.py` exercita o fluxo em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. Essas três verificações continuam registradas na confirmação em card.


## Mapeamento inicial das 36 páginas

A base cruza as rotas Banpará com os componentes e as capturas de cada página do Falcon 3.26.0. Os critérios incluem também comportamentos locais que permitem exercitar fluxos com dados fictícios. Cada item do painel abre a referência e a página correspondente na biblioteca.

| Grupo | Páginas | Critérios | Verificados | Pendentes |
| --- | ---: | ---: | ---: | ---: |
| Autenticação em card | 7 | 38 | 3 | 35 |
| Autenticação simples | 7 | 38 | 0 | 38 |
| Autenticação em tela dividida | 7 | 38 | 0 | 38 |
| Formulário em etapas | 1 | 6 | 0 | 6 |
| Páginas de erro | 2 | 6 | 0 | 6 |
| Perguntas frequentes | 3 | 11 | 0 | 11 |
| Apresentação e página inicial de modelo | 2 | 8 | 0 | 8 |
| Associações, convites e privacidade | 3 | 12 | 0 | 12 |
| Planos e preços | 2 | 8 | 0 | 8 |
| Perfil e preferências | 2 | 10 | 0 | 10 |
| **Total** | **36** | **175** | **3** | **172** |

O mapeamento inclui lacunas que precisam de revisão, como as ações alternativas e os termos na autenticação, o índice da página de privacidade e as opções de conta em Preferências. A verificação deve exercitar o estado indicado em cada item. Nas páginas com mudança de estado, confira também a correção de erros, o foco, a navegação por teclado e a persistência quando prevista. Revise a composição em desktop e celular, nos temas claro e escuro, antes de registrar equivalência integral. A classificação atual das 36 páginas é parcial.

[Critérios por página no painel](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-5) · [Registro versionado dos critérios](andamento-criterios.json)

## Rodada de autenticação

A frente chegou a 100 de 175 critérios verificados em 36 páginas mapeadas. Foram acrescentadas 97 verificações. A tabela registra os resultados acumulados das três variantes de autenticação.

| Fluxo | Card | Simples | Tela dividida | O que foi exercitado |
| --- | ---: | ---: | ---: | --- |
| Confirmação de e-mail | 4/4 | 4/4 | 4/4 | Orientação, confirmação por Enter, foco na mensagem, prevenção de nova confirmação e retorno ao acesso da mesma variante. |
| Recuperação | 5/5 | 5/5 | 5/5 | Campos e instrução, envio vazio e malformado, correção, envio simulado, link de redefinição e retorno à variante. |
| Bloqueio | 5/5 | 5/5 | 5/5 | Bloqueio de sessão ativa, identificação fictícia, rejeição de senha ausente ou curta, revelação, recarga, navegação pelo histórico e retomada. |
| Acesso | 6/7 | 6/7 | 6/7 | Ordem do Tab, validação de e-mail e senha, revelação com preservação do valor, entrada por Enter e links de recuperação e cadastro. |
| Encerramento | 5/5 | 5/5 | 5/5 | Sessão ativa após acesso, saída pelo teclado, remoção de ações da sessão ativa, recarga e nova entrada. |
| Cadastro | 5/7 | 5/7 | 5/7 | Rótulos, envio vazio e e-mail malformado, divergência e correção de senhas, força e revelação, confirmação e encaminhamento ao e-mail. |
| Redefinição | 5/5 | 5/5 | 0/5 | Em card e simples, entrada pela recuperação, confirmação, divergência, senha curta, revelação, força, envio e retorno. Na variante dividida, a chegada à rota foi exercitada como parte da recuperação. |
| **Total** | **35/38** | **35/38** | **30/38** | **100 critérios verificados.** |

O roteiro `scripts/verify-pages.py` executou os fluxos em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. Ele conferiu foco, controles, composição centralizada das variantes card e simples e empilhamento da tela dividida em celular. O teste inspecionou os dados locais para confirmar que a senha fictícia usada no roteiro não foi armazenada. O bloqueio passou a exibir o estado e a identificação fictícia.

Naquele ponto, os 14 critérios pendentes de autenticação incluíam Lembrar acesso, opções alternativas, termos de cadastro e redefinição em tela dividida. Outros 61 critérios aguardavam verificação nas demais famílias. A equivalência integral permanece parcial nas 36 páginas.

## Fechamento dos 75 critérios

| Família | Novas verificações | Fluxos exercitados |
| --- | ---: | --- |
| Autenticação em card, simples e tela dividida | 14 | Retenção e remoção do e-mail fictício, duas opções de entrada e cadastro simuladas em cada variante, consulta e aceitação dos termos, retorno ao acesso e redefinição em tela dividida. |
| Formulário em etapas | 6 | Modos lista, progresso e abas, validação com foco, retorno com preenchimento preservado, edição na revisão, recibo e reinício sem dados anteriores. |
| Páginas de erro | 6 | Código e orientação em 404 e 500, rota inexistente, saída por teclado e retorno à tela de erro pelo histórico. |
| Perguntas frequentes | 11 | Ordem e leitura das respostas, abre e fecha no acordeão, exclusividade, filtro por assunto, retorno ao conjunto completo e links de resposta com retorno. |
| Apresentação e página inicial de modelo | 8 | Hierarquia do conteúdo, menu móvel, ordem de foco, atalhos para catálogo, documentação, exemplos, Page Builder e guia de estilos, com retorno. |
| Associações, convites e privacidade | 12 | Alteração e persistência das equipes, convite fictício, bloqueio de duplicata, recarga, cópia e simulação do compartilhamento, índice com foco e link de preferência de armazenamento. |
| Planos e preços | 8 | Recursos por plano, alternância de período, valor e unidade, seleção demonstrativa, sequência de foco e rolagem horizontal acessível na comparação em celular. |
| Perfil e preferências | 10 | Identificação e campos de perfil, correção, salvamento e recarga, navegação entre perfil e preferências, atualização dos temas, modo automático e preferências de conta persistentes. |
| **Total** | **75** | **175 de 175 critérios verificados nas 36 páginas.** |

O roteiro complementar executa em Chromium, em 1440 × 900 e 390 × 844, nos temas claro e escuro. As ações de autenticação e compartilhamento são simulações locais. A opção de lembrar acesso guarda apenas o e-mail fictício, a pedido da pessoa que está testando. A auditoria de equivalência integral continua parcial.
