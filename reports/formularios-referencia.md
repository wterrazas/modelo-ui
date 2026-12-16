# Menu Formulários

As 17 páginas da referência autorizada Falcon 3.26.0 estão no menu **Módulos → Formulários**, com navegação do Modelo UI, componentes e sequência de demonstrações da referência, tradução para português e exemplos fictícios. A comparação estrutural confirmou 60 pares de **Prévia** e **Código**, além de 16 etapas nos quatro assistentes. A aba **Código** exibe o HTML dos exemplos com destaque de sintaxe.

| Grupo | Páginas |
| --- | --- |
| Básicos | Controles de formulário, grupos de entrada, seleção simples, checkboxes e rádios, controle de faixa, layout de formulário |
| Avançados | Seleção com busca, seleção de datas, editor com formatação, seletor de emojis, seleção de arquivos, máscaras de entrada, intervalo com dois limites, avaliação por estrelas |
| Formatos e estados | Rótulos flutuantes, assistente e validação de formulário |

O Assistente de Formulários usa `#/assistente-formularios`. O Assistente de Autenticação mantém a rota `#/wizard`. Os laboratórios anteriores que tinham rota própria permanecem disponíveis com prefixo `#/local-`.

A suíte `scripts/forms_reference_checks.py` registra os exemplos exercitados. A verificação de equivalência integral de cada estado, a revisão com leitores de tela, dispositivos físicos e outros navegadores permanecem abertas. Os critérios históricos do painel conservam a evidência das implementações anteriores.

## Fluxos exercitados em Chromium

Foram executadas 68 combinações de rota, tamanho e tema. Cada uma das 17 rotas foi exercitada em 1440 × 900 e 390 × 844, nos temas claro e escuro.

- Básicos: preenchimento de campos e grupos de entrada, troca de **Prévia** para **Código** com Enter, seleção nativa, passagem de indeterminado a marcado com Espaço, ajuste de faixa com seta e escolha de rádio.
- Avançados: seleção em Choices, seleção de data e atalho **Hoje**, preenchimento do editor, abertura do seletor de emoji com Enter e escolha, seleção de um anexo fictício com Enter, digitação de data com máscara, mudança do limite inferior e ajuste de estrelas com seta e End.
- Estados: preenchimento com rótulo flutuante, avanço e retorno nos quatro assistentes, bloqueio do exemplo validado, confirmação e reinício. Os dois formulários de validação receberam tentativa inválida, foco no primeiro erro, correção e confirmação local.
