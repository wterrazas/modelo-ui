# Frente 7 — Documentação

As oito páginas da frente foram mapeadas em 40 critérios, cinco por página. O levantamento cruza as referências do Falcon 3.26.0 com os guias e comandos locais do Modelo Banpará UI. A próxima rodada deve executar os procedimentos, conferir os exemplos e registrar os resultados por página.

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

O painel mostra os 40 critérios em aberto com a referência e a rota local de cada página. O mapeamento foi concluído e as oito páginas seguem com equivalência parcial.

[Abrir os critérios da frente 7](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/#criterios-frente-7)

## Verificação de Primeiros passos e Build

- Em um clone limpo do Git com Node.js 24.22.3 e Python 3.12.14, executei `npm ci` e `npm run dev`. Confirmei a abertura da página inicial e da documentação. A sessão exigiu um cache npm gravável em `/tmp`.
- Executei separadamente `npm run build` e `npm run build:andamento`. A biblioteca foi servida na porta 3000 pelo script de prévia. O painel foi servido na porta 3001 com o servidor HTTP documentado. Verifiquei o arquivo estático do Leaflet e o JSON do painel via HTTP.
- Em Chromium a 390 × 844 e 1440 × 900, nos dois temas, abri as seções por teclado, segui os vínculos para Aparência, Design Tokens e Playground e voltei pelo histórico. Copiei o trecho do guia de build, comparei o conteúdo da área de transferência e naveguei entre os dois guias.
- Atualizei os comandos e separei as saídas de build e os destinos de implantação. A execução local cobre 10/40 critérios da frente 7. O status de equivalência integral continua parcial.
