# Frente 5 — Páginas

O inventário reúne 36 páginas. A revisão começou pela variante em card da confirmação de e-mail, em `#/confirmacao-email-card`. A referência orienta a conferência do e-mail e oferece retorno ao login. O exemplo Banpará apresenta a orientação, simula a confirmação e volta ao acesso na mesma variante. [Referência Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/pages/authentication/card/confirm-mail.html)

| Critério | Evidência |
| --- | --- |
| Entrada e orientação | O teste abre o card e confere a orientação sobre o e-mail fictício. |
| Confirmação e foco | Enter aciona a confirmação, o foco passa para a mensagem de sucesso e o botão fica desabilitado. |
| Retorno ao acesso | Enter no link de retorno abre `#/login-card`. |

O roteiro `scripts/verify-applications.py` exercita o fluxo em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. Essas três verificações continuam registradas na confirmação em card.


## Mapeamento das 36 páginas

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
