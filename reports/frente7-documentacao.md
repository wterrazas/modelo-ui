# Frente 7 — Documentação

As oito páginas da frente foram mapeadas em 40 critérios, cinco por página. O levantamento cruza as referências do Falcon 3.26.0 com os guias e comandos locais do Modelo Banpará UI. Os 40 critérios foram verificados. As evidências por página aparecem abaixo.

| Página | Rota | Recorte a verificar |
| --- | --- | --- |
| Configuração | `#/guia-configuracao` | Registro de rotas, opções, renderizador, trecho copiável e resultado no catálogo. |
| Tema escuro | `#/guia-tema-escuro` | Tokens, modos de tema, persistência, foco e vínculo com Preferências. |
| Plugins | `#/guia-plugins` | Dependências, carregamento, integração, licenças e teste no catálogo. |
| Estilos | `#/guia-estilos` | Tokens e CSS, composição de cards, aplicação do exemplo e leitura responsiva. |
| Arquivo de design | `#/guia-design` | Protótipo aprovado, registros e capturas, correspondência dos tokens e acesso aos arquivos. |
| Perguntas frequentes | `#/faq` | Cobertura das perguntas técnicas, operação por teclado, instruções e links. |
| Primeiros passos | `#/documentacao` | Preparação, execução em cópia limpa, navegação pelas instruções e links. |
| Build | `#/guia-build` | Tarefas npm correspondentes ao fluxo de compilação, saídas, prévia e publicação. |

O painel registra 40/40 critérios verificados com a referência e a rota local de cada página. As classificações de equivalência integral continuam parciais.

[Abrir os critérios da frente 7](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-7)

## Verificação de Primeiros passos e Build

- Em um clone limpo do Git com Node.js 24.22.3 e Python 3.12.14, executei `npm ci` e `npm run dev`. Confirmei a abertura da página inicial e da documentação. A sessão exigiu um cache npm gravável em `/tmp`.
- Executei separadamente `npm run build` e `npm run build:andamento`. A biblioteca foi servida na porta 3000 pelo script de prévia. O painel foi servido na porta 3001 com o servidor HTTP documentado. Verifiquei o arquivo estático do Leaflet e o JSON do painel via HTTP.
- Em Chromium a 390 × 844 e 1440 × 900, nos dois temas, abri as seções por teclado, segui os vínculos para Aparência, Design Tokens e Playground e voltei pelo histórico. Copiei o trecho do guia de build, comparei o conteúdo da área de transferência e naveguei entre os dois guias.
- Atualizei os comandos e separei as saídas de build e os destinos de implantação. A execução local cobre 10/40 critérios da frente 7. O status de equivalência integral continua parcial.

## Fechamento dos 30 critérios restantes

A rodada verificou as seis rotas em Chromium, em 390 × 844 e 1440 × 900, nos temas claro e escuro. O roteiro usou teclado para abrir as respostas do FAQ, copiar os trechos dos guias, acionar vínculos e retornar pelo histórico. Não houve rolagem horizontal nas larguras verificadas.

| Guia | Evidência |
| --- | --- |
| Configuração | Em clone descartável, acrescentei a rota `#/auditoria-guia` ao registro de páginas, associei um ícone Bootstrap, executei o trecho copiável e conferi a abertura direta e o vínculo no catálogo. O navegador sem preferência iniciou no tema claro. |
| Tema escuro | Comparei as cores de fundo, texto e borda com os tokens, copiei o CSS e verifiquei foco nos controles. Alternei Claro, Escuro e Automático, recarreguei a página e emulei mudanças da preferência do sistema. |
| Plugins | Comparei o trecho copiado com a ordem dos scripts na saída, conferi o artefato da dependência Leaflet e a licença, abri Controles de formulário e percorri os campos por teclado. |
| Estilos | Comparei a ordem de prototype.css e library.css, copiei o card e conferi a prévia. Em clone descartável, adicionei uma borda de 4 px ao card e medi o resultado nos dois temas. |
| Arquivo de design | Conferi a existência dos caminhos copiados, comparei os tokens do HTML aprovado com o registro e medi uma superfície de card na biblioteca. Abri Design Tokens e voltei ao guia. |
| FAQ | A rota principal agora abre perguntas sobre navegação, dados, aparência, configuração e compilação. Conferi as respostas, os comandos e a abertura, o fechamento e o acesso a links por teclado. |

Os exemplos descartáveis serviram apenas para validar os procedimentos. A publicação da biblioteca e do painel no Sites Business segue pendente de acesso de escrita.
