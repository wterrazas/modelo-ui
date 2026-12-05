# Controles de formulário

A rota `#/campos` mantém o formulário demonstrativo e acrescenta exemplos independentes de tamanhos, leitura, arquivos e sugestões. [Falcon 3.26.0](https://prium.github.io/falcon/v3.26.0/modules/forms/basic/form-control.html)

| Critério | Verificação em Chromium |
| --- | --- |
| Example | Envio vazio por Enter, foco no primeiro campo, e-mail inválido, correção, texto longo e confirmação. |
| Sizing | Alturas distintas para os campos compacto, padrão e amplo. |
| Readonly plain text | Tentativa de escrita mantém o valor. Tab leva ao campo de senha, que aceita entrada. |
| File Input | Seleção de arquivo único e múltiplo com dados fictícios. Tab ignora o campo desabilitado. |
| File Input Sizing | Alturas distintas e seleção exercitada nas variantes compacta e ampla. |
| Datalist | Lista associada ao campo e texto livre exercitados. Falta conferir a seleção no menu nativo por teclado. |

A revisão cobriu 1440 × 900 e 390 × 844, com temas claro e escuro. O axe não apontou violações na demonstração. A seleção de arquivos foi exercitada por automação do campo nativo. A verificação do diálogo do sistema em aparelho físico permanece em aberto. A classificação da página segue parcial.
