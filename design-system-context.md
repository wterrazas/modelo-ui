# Contexto do design system

A identidade parte do protótipo fornecido. Use a cor primária `#2F368E`, o fundo escuro `#081F60` e o vermelho da marca `#EA1C24`. Os tokens de superfícies, texto e estado derivam da folha de estilos aprovada em `dist/prototype.css`. `src/library.css` aplica ajustes de contraste por cima dessa base. Alterações institucionais dependem da referência de marca correspondente.

Uma página interna usa a mesma barra superior, menu lateral e tema da página inicial. Estruture o conteúdo com localização, título e cards. Para tabelas, associe ordenação aos cabeçalhos, anuncie a contagem e disponibilize paginação e estados vazios. Para confirmação, use um diálogo nativo e devolva o foco ao controle de origem. Para fluxos com arrastar e soltar, ofereça um seletor de destino.

O ponto de entrada de registro é `scripts/registry.mjs`. `src/library.js` resolve as rotas e executa montadores por tipo. Antes de mapear uma URL original no inventário, compare o fluxo com a demonstração local. Marque correspondências incompletas como parciais.

O Manual de Identidade Visual de 2019, páginas 9 e 14, documenta a versão plena horizontal e a paleta da marca. A versão para tema escuro é a assinatura horizontal usada no Formulário de Referência 2026 do Banpará e está em `media/marca-banpara-escura.png`. [Manual oficial](https://www.banpara.b.br/PortalImagens/etnpylcm/manual_de_marca_banpar__-_2019.pdf?mode=pad&rnd=134338698793670000)
