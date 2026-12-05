# Revisão final dos critérios da frente 1

Os exemplos foram comparados com o Falcon 3.26.0. As verificações focadas de interação e axe usaram Chromium, em 1440 × 900 e 390 × 844, nos temas claro e escuro. Os dados de cadastro e de unidades são fictícios.

| Rota | Fluxo exercitado |
| --- | --- |
| `#/calendario-componente` | Mudança de mês e semana, troca entre grade e agenda, abertura de detalhes de um compromisso, link para a agenda e retorno de foco por Escape. |
| `#/carrossel-toque` | Sequência sem setas nem indicadores, avanço pela imagem ou pelo teclado e início ou interrupção da rotação. |
| `#/avatar` | Avatares sobrepostos no agrupamento compacto, com os nomes das equipes mantidos para tecnologia assistiva. A sobreposição foi medida no navegador. |
| `#/esqueleto` | Carregamento com espaço reservado para imagem e texto, seguido de cartão preenchido. |
| `#/busca-componente` | Filtro de múltiplos termos sem distinção de acentos, busca vazia, foco no primeiro resultado por Enter e limpeza com foco de volta ao campo. |
| `#/video-incorporado` | Quadro 16:9, metadados e faixa de legendas disponíveis, reprodução e pausa do vídeo local por Espaço, incluindo a largura de celular. |
| `#/mapa-regional` | Mapa vetorial navegável, deslocamento, restauração da vista e zoom por teclado. O mapa usa Leaflet e pontos fictícios. |
| `#/campos` | No Chromium com janela, digitar p abriu a lista nativa. Seta para baixo e Enter selecionaram Portal. O modo sem janela também confirmou a entrada de texto livre. |
| `#/layout-formulario` | Formulário básico independente, bloqueio do envio vazio, foco no campo obrigatório e confirmação com dados fictícios. |
| `#/editor` | Quatro alinhamentos da prévia, inserção de link HTTP(S) na seleção, foco restaurado e descarte de protocolos fora da regra. |
| `#/validacao` | Nome, sobrenome, usuário, município, estado, CEP e aceite. A execução abriu o resumo com sete erros, corrigiu os campos, isolou o CEP inválido e confirmou após a correção. |
| `#/data` | A suíte cobre seleção única, hora, data e hora, intervalo, atalhos, validação e localização. O calendário de intervalo foi comparado com os sete exemplos da referência. Os atalhos e a edição por teclado usam o fuso local. |
| `#/mascara` | A suíte cobre colagem e edição dos formatos mapeados. Foram comparados os dois tipos de hora, data, telefones, moeda, cartão, URL, CEP e IP. O campo local em reais usa separador decimal brasileiro e a URL preserva a caixa do caminho. |

## Critérios ainda pendentes

- Reproduzir e operar o vídeo dentro dos players externos de YouTube e Vimeo. Em `#/video-controles`, os dois quadros carregaram após ativação explícita, e o fechamento devolveu o foco nas quatro combinações de tela e tema. A reprodução não foi confirmada. No YouTube, houve falha de conexão no carregamento de mídia auxiliar. No Vimeo, o vídeo permaneceu pausado durante o teste.
- Verificar o panorama de Street View. A rota regional permite navegar no mapa vetorial, e o panorama do Google Maps depende de integração própria.
- Exercitar os seletores de data e o teclado virtual em aparelho físico.
- Revisar comandos do editor e fluxos de máscara e validação com leitor de tela.

### Integração e reteste dos critérios finais

Em `#/mapa-regional`, foi adicionada a abertura do panorama do exemplo no Google Maps e a opção de carregá-lo dentro da página quando o build receber uma chave de navegador da Maps Embed API. O teste focado conferiu a ausência de iframe na abertura da rota, o link público, o endereço solicitado no carregamento, o fechamento e o foco do botão. A resposta do Google foi simulada nessa verificação. A validação do panorama incorporado ainda requer uma chave restrita às origens de publicação e uma sessão com acesso ao serviço.

O inventário da barra do editor Falcon inclui estilos, negrito, itálico, link, listas com marcadores e numeradas, imagem, citação, tabela, mídia, desfazer e refazer. No celular, a configuração expõe desfazer e negrito. A versão local cobre título, negrito, itálico, links HTTP(S), listas e citação, além do alinhamento da prévia. Imagem, tabela e mídia seguem sem ferramentas dedicadas. A edição usa o mecanismo nativo de texto do navegador para desfazer e refazer. Falta testar os comandos com leitor de tela. [Configuração do editor na referência](https://prium.github.io/falcon/v3.26.0/assets/js/theme.js)

Para registrar os testes manuais de Formulários, anote o modelo do aparelho, sistema operacional, navegador e leitor de tela. Em `#/data`, abra os seletores nativos, escolha os valores e confirme. Em `#/mascara`, verifique o teclado aberto, a edição junto ao separador e a leitura de erro e correção. Em `#/validacao`, percorra o resumo, os rótulos, as mensagens associadas e o estado de confirmação. Em `#/editor`, selecione texto, aplique formatação, insira um link e confira foco e leitura da prévia.

No reteste externo, o player do Vimeo saiu de pausado em uma execução, mas permaneceu pausado na execução que exigia avanço de tempo e confirmação de pausa. No YouTube, houve falha no carregamento de recursos e o botão de reprodução não ficou disponível para o teste por teclado. Os dois critérios seguem abertos.
