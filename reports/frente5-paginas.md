# Frente 5 — Páginas

O inventário reúne 36 páginas. A revisão começou pela variante em card da confirmação de e-mail, em `#/confirmacao-email-card`. A referência orienta a conferência do e-mail e oferece retorno ao login. O exemplo Banpará apresenta a orientação, simula a confirmação e volta ao acesso na mesma variante. [Referência Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/pages/authentication/card/confirm-mail.html)

| Critério | Evidência |
| --- | --- |
| Entrada e orientação | O teste abre o card e confere a orientação sobre o e-mail fictício. |
| Confirmação e foco | Enter aciona a confirmação, o foco passa para a mensagem de sucesso e o botão fica desabilitado. |
| Retorno ao acesso | Enter no link de retorno abre `#/login-card`. |

O roteiro `scripts/verify-applications.py` exercita o fluxo em Chromium em 1440 × 900 e 390 × 844, nos temas claro e escuro. A frente tem uma página mapeada, três critérios verificados e 35 páginas cujo mapeamento ainda está em aberto. A classificação de equivalência integral da página permanece parcial.
