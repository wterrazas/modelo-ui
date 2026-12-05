function banparaUtilityLab(view, page, {card, copy}) {
  const boxes='<span>Agência</span><span>Operações</span><span>Suporte</span>';
  const note='<p>A central de atendimento recebe solicitações de todas as unidades.</p>';
  const long='Solicitação de atualização cadastral para atendimento regional';
  const link='<a href="#/consulta">Abrir consulta</a>';
  const floatVariants = ['Esquerda', 'Direita', 'Nenhum'].map((label, index) =>
    [label + ' a partir de telas médias', 'display:flow-root;--sample-float:' + (index === 2 ? 'left' : 'none') + ';--sample-float-medium:' + ['left','right','none'][index]]);
  const displayValues = [
    ['Em bloco', 'block'], ['Em linha', 'inline'], ['Oculto', 'none'],
    ['Bloco em linha', 'inline-block'], ['Tabela', 'table'], ['Célula de tabela', 'table-cell'],
    ['Linha de tabela', 'table-row'], ['Flexível', 'flex'], ['Flexível em linha', 'inline-flex']
  ];
  const displayRanges = [
    ['xs', 'telas extra pequenas', '(width < 576px)'],
    ['sm', 'telas pequenas', '(576px <= width < 768px)'],
    ['md', 'telas médias', '(768px <= width < 992px)'],
    ['lg', 'telas grandes', '(992px <= width < 1200px)'],
    ['xl', 'telas extra grandes', '(width >= 1200px)']
  ];
  const focusColors = [
    ['Primário', 'var(--primary)'], ['Secundário', 'var(--muted)'],
    ['Sucesso', '#198754'], ['Perigo', '#d64254'], ['Aviso', '#b46a00'],
    ['Informação', '#027b93'], ['Claro', '#f1f4f8'], ['Escuro', '#202938'],
    ['Ênfase do texto', 'var(--text)']
  ];
  const themeColors = [
    ['Primário', 'var(--primary)'], ['Secundário', 'var(--muted)'],
    ['Sucesso', '#198754'], ['Perigo', '#b42338'], ['Aviso', '#915800'],
    ['Informação', '#087287'], ['Claro', '#eef1f5'], ['Escuro', '#202938']
  ];
  const grayColors = Array.from({length:11}, (_,index)=>[
    'Cinza '+(index+1)*100, `color-mix(in srgb, var(--card), var(--text) ${(index+1)*8}%)`
  ]);
  const subtle = color=>`color-mix(in srgb, ${color} 16%, var(--card))`;
  const emphasis = color=>`color-mix(in srgb, ${color}, var(--text) 50%)`;
  const contrast = color=>`color-mix(in srgb, ${color} 80%, var(--text))`;
  const backgroundStyle = color=>`background-color:${color}`;
  const coloredLink = color=>`--sample-link:${color};--sample-link-surface:var(--card)`;
  const sizes = [25,50,75,100];
  const spacingScale = [0,.25,.5,1,1.5,3,4,5,6,7,8,9];
  const breakpoints = [['sm',576],['md',768],['lg',992],['xl',1200],['xxl',1400]];
  const flexAlign = [
    ['Início','flex-start'],['Fim','flex-end'],['Centro','center'],
    ['Linha de base','baseline'],['Estender','stretch']
  ];
  const flexDistribution = [
    ['Início','flex-start'],['Fim','flex-end'],['Centro','center'],
    ['Entre itens','space-between'],['Ao redor','space-around']
  ];
  const dimensions = ['auto',...sizes.map(size=>size+'%')];
  const spread = 'display:flex;flex-wrap:wrap;width:min(100%,19rem);min-height:11rem;--demo-item-flex:0 0 48%';
  const scenarios = {
    background: ['Superfície', '<p>Conteúdo de exemplo</p>', [
      ['Padrão','background:var(--card)'],
      ...[...themeColors, ...grayColors].map(([label,color])=>[label,backgroundStyle(color)]),
      ...themeColors.map(([label,color])=>[label+' sutil',backgroundStyle(subtle(color))]),
      ...themeColors.map(([label,color])=>[label+' em gradiente',`background:linear-gradient(145deg,${subtle(color)},${color})`]),
      ...themeColors.map(([label,color])=>[label+' com texto de contraste',`background:${color};color:${['Claro','Aviso','Sucesso'].includes(label)?'#111827':'#fff'};--sample-caption-bg:transparent`])
    ]],
    borders: ['Estilo da borda', '<p>Caixa de exemplo</p>', [
      ['Contínua','border:2px solid var(--primary);border-radius:0'],
      ['Tracejada','border:2px dashed var(--primary);border-radius:0'],
      ['Arredondada','border:2px solid var(--primary);border-radius:1rem'],
      ['Somente borda superior','border:0;border-top:2px solid var(--primary)'],
      ['Somente borda direita','border:0;border-right:2px solid var(--primary)'],
      ['Somente borda inferior','border:0;border-bottom:2px solid var(--primary)'],
      ['Somente borda esquerda','border:0;border-left:2px solid var(--primary)'],
      ['Sem borda superior','border:2px solid var(--primary);border-top-width:0'],
      ['Sem borda direita','border:2px solid var(--primary);border-right-width:0'],
      ['Sem borda inferior','border:2px solid var(--primary);border-bottom-width:0'],
      ['Sem borda esquerda','border:2px solid var(--primary);border-left-width:0'],
      ['Sem borda','border:0'],
      ['Cantos superiores arredondados','border:2px solid var(--primary);border-radius:1rem 1rem 0 0'],
      ['Cápsula','border:2px solid var(--primary);border-radius:999px'],
      ['Largura de 1 px','border:1px solid var(--primary)'],
      ['Largura de 3 px','border:3px solid var(--primary)'],
      ['Largura de 5 px','border:5px solid var(--primary)'],
      ['Pontilhada','border:3px dotted var(--primary)'],
      ['Dupla','border:4px double var(--primary)'],
      ['Cor neutra','border:2px solid var(--text)'],
      ...[0,1,2,3,4,5].map(size=>['Raio '+size,`border:2px solid var(--primary);border-radius:${size*.25}rem`]),
      ['Circular','border:2px solid var(--primary);border-radius:50%;width:7rem;height:7rem;display:grid;place-items:center'],
      ...[['Topo','1rem 1rem 0 0'],['Base','0 0 1rem 1rem'],['Início','1rem 0 0 1rem'],['Fim','0 1rem 1rem 0']].map(([label,radius])=>
        ['Raio no '+label.toLowerCase(),`border:2px solid var(--primary);border-radius:${radius}`]),
      ...[2,4].map(size=>['Largura de '+size+' px',`border:${size}px solid var(--primary)`]),
      ...[...themeColors,...grayColors,['Preto','#000'],['Branco','#fff']].map(([label,color])=>[label,`border:2px solid ${color}`]),
      ...themeColors.map(([label,color])=>[label+' sutil',`border:2px solid ${subtle(color)}`])
    ]],
    clearfix: ['Contenção', '<span class="util-float-chip util-float-start">Agência</span><span class="util-float-chip">Equipe</span>', [
      ['Sem contenção','display:block'],['Conter flutuação','display:flow-root']]],
    'colored-links': ['Tom',link,[
      ...[...themeColors, ...grayColors, ['Cor do texto','var(--text)']].map(([label,color])=>[label,coloredLink(color)]),
      ['Sublinhado deslocado e opacidade ao apontar ou focar',coloredLink('var(--primary)')+
        ';--sample-link-offset:.25em;--sample-link-decoration:color-mix(in srgb,currentColor 25%,transparent);--sample-link-decoration-active:currentColor']
    ]],
    colors: ['Tom e opacidade','<p>Mensagem sobre o protocolo de exemplo.</p>',[
      ...[...themeColors, ...grayColors, ['Texto padrão','var(--text)'], ['Texto secundário','var(--muted)'],
        ['Texto terciário','color-mix(in srgb,var(--text) 65%,var(--card))'], ['Texto em destaque','var(--text)'],
        ['Preto','#000'], ['Branco','#fff']].map(([label,color])=>[label,`--sample-tone:${color}`]),
      ...themeColors.map(([label,color])=>[label+' em destaque',`--sample-tone:${emphasis(color)}`]),
      ...[25,50,75].map(opacity=>['Opacidade '+opacity+'%',`--sample-tone:color-mix(in srgb,var(--text) ${opacity}%,transparent)`]),
      ['Preto a 50%','--sample-tone:rgb(0 0 0 / .5)'],['Branco a 50%','--sample-tone:rgb(255 255 255 / .5)']
    ]],
    display: ['Exibição','<span class="util-reveal">Conteúdo complementar</span><span>Próximo conteúdo</span><p class="util-print-only">Visível apenas na impressão</p>',[
      ['Em bloco','--sample-display:block'],['Em linha','--sample-display:inline'],['Oculto','--sample-display:none'],
      ['Oculto em telas estreitas','--sample-display:block;--sample-narrow-display:none'],
      ['Oculto apenas em telas médias','--sample-display:block;--sample-display-md:none'],
      ['Visível apenas em telas médias','--sample-display:none;--sample-display-md:block'],
      ...displayValues.slice(3).map(([label, value]) => [label, '--sample-display:' + value]),
      ...displayRanges.filter(([range]) => range !== 'md').flatMap(([range, label]) => [
        ['Visível apenas em ' + label, '--sample-display:none;--sample-display-' + range + ':block'],
        ['Oculto apenas em ' + label, '--sample-display:block;--sample-display-' + range + ':none']
      ]),
      ['Visível em telas médias e grandes','--sample-display:none;--sample-display-md:block;--sample-display-lg:block'],
      ...displayValues.map(([label, value]) => [
        label + ' na impressão', '--sample-display:block;--sample-print-display:' + value
      ])
    ]],
    flex: ['Propriedade de Flexbox', boxes, [
      ['Em bloco','display:flex;flex-wrap:wrap'],
      ['Em linha','display:inline-flex;max-width:100%;flex-wrap:wrap'],
      ['Linha','display:flex;flex-direction:row'],
      ['Linha invertida','display:flex;flex-direction:row-reverse'],
      ['Coluna','display:flex;flex-direction:column'],
      ['Coluna invertida','display:flex;flex-direction:column-reverse'],
      ['Justificar no centro','display:flex;justify-content:center'],
      ['Distribuir com espaço entre os itens','display:flex;justify-content:space-between'],
      ['Alinhar itens no centro','display:flex;min-height:8rem;align-items:center'],
      ['Alinhar itens no fim','display:flex;min-height:8rem;align-items:flex-end'],
      ['Alinhar só o primeiro item no fim','display:flex;min-height:8rem;align-items:flex-start;--demo-first-align:flex-end'],
      ['Preencher o espaço com todos os itens','display:flex;--demo-item-flex:1 1 0'],
      ['Expandir só o primeiro item','display:flex;--demo-first-flex:1 1 auto'],
      ['Encolher só o primeiro item','display:flex;width:min(100%,22rem);--demo-item-flex:0 0 35%;--demo-first-flex:0 1 60%'],
      ['Empurrar o último item com margem automática','display:flex;--demo-last-margin:auto'],
      ['Quebrar em linhas','display:flex;flex-wrap:wrap;width:min(100%,19rem);--demo-item-flex:0 0 48%'],
      ['Manter em uma linha','display:flex;flex-wrap:nowrap'],
      ['Mostrar o primeiro item por último','display:flex;--demo-first-order:1'],
      ['Alinhar as linhas no centro','display:flex;flex-wrap:wrap;width:min(100%,19rem);min-height:11rem;align-content:center;--demo-item-flex:0 0 48%'],
      ['Distribuir espaço entre as linhas',spread+';align-content:space-between'],
      ...flexDistribution.map(([label,value])=>['Justificar: '+label,'display:flex;justify-content:'+value]),
      ...flexAlign.flatMap(([label,value])=>[
        ['Alinhar itens: '+label,'display:flex;min-height:9rem;align-items:'+value],
        ['Alinhar o primeiro item: '+label,'display:flex;min-height:9rem;--demo-first-align:'+value]
      ]),
      ['Empurrar o primeiro item com margem automática','display:flex;--demo-first-margin:auto'],
      ['Empurrar o primeiro item ao topo','display:flex;flex-direction:column;min-height:10rem;--demo-first-bottom-margin:auto'],
      ['Quebrar linhas em ordem inversa',spread+';flex-wrap:wrap-reverse'],
      ...[['Início','flex-start'],['Fim','flex-end'],['Estender','stretch'],['Ao redor','space-around']].map(([label,value])=>
        ['Alinhar linhas: '+label,spread+';align-content:'+value]),
      ...[1,2,3].map((position,index)=>['Mover item '+position+' para o início',`display:flex;--demo-order-${index+1}:-1`])
    ]],
    float: ['Lado','<span class="util-float-chip">Equipe</span>'+note,[
      ['Esquerda','display:flow-root;--sample-float:left'],['Direita','display:flow-root;--sample-float:right'],
      ['Nenhum','display:flow-root;--sample-float:none'], ...floatVariants]],
    'focus-ring': ['Contorno','<button type="button" class="btn secondary util-focus">Testar foco</button>',[
      ['Padrão','--sample-ring:2px'],['Reforçado','--sample-ring:4px'],
      ...focusColors.map(([label, color]) => [label, '--sample-ring:2px;--sample-ring-color:' + color])]],
    grid: ['Colunas',boxes+'<div class="util-grid-nested"><span>Triagem</span><span>Conferência</span></div>',[
      ['Uma','display:grid;grid-template-columns:minmax(0,1fr)'],['Duas','display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'],
      ['Adaptar à largura','display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.25rem),1fr))'],
      ['Doze colunas com itens de quatro unidades','display:grid;grid-template-columns:repeat(12,minmax(0,1fr));--sample-grid-span:4'],
      ['Larguras diferentes','display:grid;grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,1fr))'],
      ...breakpoints.map(([label,width])=>['Três colunas a partir de '+width+' px',
        `display:grid;grid-template-columns:repeat(var(--sample-grid-${label},1),minmax(0,1fr))`]),
      ['Grade aninhada','display:grid;grid-template-columns:repeat(2,minmax(0,1fr));--sample-nested-grid:grid'],
      ['Inverter a ordem das colunas','display:grid;grid-template-columns:repeat(3,minmax(0,1fr));--sample-grid-order:-1']
    ]],
    'icon-link': ['Posição','<a href="#/consulta" class="util-icon-link"><span aria-hidden="true">↗</span>Abrir consulta</a>',[
      ['Antes','--sample-flow:row'],['Depois','--sample-flow:row-reverse'],
      ['Deslocar ao apontar','--sample-flow:row-reverse;--sample-icon-transform:translateX(.25rem)']]],
    overlayscrollbar: ['Altura',`<ol>${Array.from({length:12},(_,i)=>`<li>Registro demonstrativo ${i+1}</li>`).join('')}</ol>`,[
      ['Compacta','height:7rem;overflow:auto;scrollbar-width:thin'],['Ampliada','height:13rem;overflow:auto;scrollbar-width:thin']]],
    position: ['Posição','<span class="util-marker">Novo</span><p>Painel de atendimento</p>',[
      ['Canto superior','position:relative;--sample-top:.4rem;--sample-bottom:auto'],
      ['Canto inferior','position:relative;--sample-top:auto;--sample-bottom:.4rem'],
      ['No fluxo','position:relative;--sample-marker-position:static'],
      ['Centro do painel','position:relative;min-height:8rem;--sample-top:50%;--sample-marker-left:50%;--sample-marker-right:auto;--sample-marker-transform:translate(-50%,-50%)'],
      ['Relativo à posição inicial','--sample-marker-position:relative;--sample-marker-left:1rem;--sample-marker-right:auto'],
      ['Aderente durante a rolagem','height:7rem;overflow:auto;--sample-marker-position:sticky;--sample-top:0;--sample-position-content:12rem'],
      ['Fixo no topo da prévia','transform:translateZ(0);--sample-marker-position:fixed;--sample-top:0;--sample-marker-left:0;--sample-marker-right:0'],
      ['Fixo na base da prévia','transform:translateZ(0);--sample-marker-position:fixed;--sample-bottom:0;--sample-marker-left:0;--sample-marker-right:0'],
      ['Preencher o painel','--sample-top:0;--sample-bottom:0;--sample-marker-left:0;--sample-marker-right:0'],
      ['Canto superior esquerdo','--sample-top:0;--sample-marker-left:0;--sample-marker-right:auto'],
      ['Canto superior direito','--sample-top:0;--sample-marker-right:0'],
      ['Canto inferior esquerdo','--sample-bottom:0;--sample-marker-left:0;--sample-marker-right:auto'],
      ['Canto inferior direito','--sample-bottom:0;--sample-marker-right:0'],
      ['Topo a partir do centro','min-height:8rem;--sample-top:50%;--sample-marker-left:50%;--sample-marker-right:auto'],
      ['Base e direita até o centro','min-height:8rem;--sample-bottom:50%;--sample-marker-right:50%'],
      ['Meio da borda superior','--sample-top:0;--sample-marker-left:50%;--sample-marker-right:auto;--sample-marker-transform:translateX(-50%)'],
      ['Meio da borda inferior','--sample-bottom:0;--sample-marker-left:50%;--sample-marker-right:auto;--sample-marker-transform:translateX(-50%)'],
      ['Meio da borda esquerda','min-height:8rem;--sample-top:50%;--sample-marker-left:0;--sample-marker-right:auto;--sample-marker-transform:translateY(-50%)'],
      ['Meio da borda direita','min-height:8rem;--sample-top:50%;--sample-marker-right:0;--sample-marker-transform:translateY(-50%)'],
      ['Absoluto a partir de telas médias','--sample-marker-position:static;--sample-marker-position-md:absolute;--sample-top:0;--sample-marker-right:0']]],
    ratio: ['Proporção','<div class="util-ratio">Área de prévia</div>',[
      ['1:1','--sample-ratio:1'],['4:3','--sample-ratio:4/3'],['16:9','--sample-ratio:16/9'],['21:9','--sample-ratio:21/9']]],
    sizing: ['Dimensão','<div class="util-size">Bloco dimensionado</div>',[
      ...dimensions.map(size=>['Largura '+size,'--sample-size:'+size]),
      ...dimensions.map(size=>['Altura '+size,'--sample-parent-height:12rem;--sample-height:'+size]),
      ['Limitar largura ao painel','--sample-size:200%;--sample-max-width:100%'],
      ['Largura da janela','overflow:auto;--sample-size:100vw;--sample-max-width:none'],
      ['Largura mínima da janela','overflow:auto;--sample-min-width:100vw;--sample-max-width:none'],
      ...['height','min-height','max-height'].flatMap(property=>sizes.map(size=>[
        `${{height:'Altura','min-height':'Altura mínima','max-height':'Altura máxima'}[property]} de ${size}% da janela`,
        (property==='max-height'?'--sample-height:120vh;':'')+`--sample-${property}:${size}vh`
      ])),
      ...breakpoints.slice(0,4).flatMap(([label,width])=>['height','min-height','max-height'].flatMap(property=>sizes.map(size=>[
        `${{height:'Altura','min-height':'Altura mínima','max-height':'Altura máxima'}[property]} de ${size}% da janela a partir de ${width} px`,
        (property==='max-height'?'--sample-height:120vh;':'')+
          `--sample-${property}:var(--sample-vh-${label}, ${property==='max-height'?'none':'auto'});--sample-breakpoint-size:${size}vh`
      ])))
    ]],
    spacing: ['Espaçamento',boxes,[
      ...spacingScale.map((size,index)=>['Lacuna '+index,`display:grid;gap:${size}rem`]),
      ...[['Margem','margin'],['Preenchimento','padding']].flatMap(([label,property])=>
        [['Todos os lados',''],['Topo','-block-start'],['Base','-block-end'],['Início','-inline-start'],
          ['Fim','-inline-end'],['Horizontal','-inline'],['Vertical','-block']].flatMap(([side,suffix])=>
          spacingScale.map((size,index)=>[`${label}: ${side.toLowerCase()} ${index}`,
            `display:flex;flex-wrap:wrap;${property}${suffix}:${size}rem`]))),
      ['Centralizar por margem automática','display:flex;width:min(80%,24rem);margin-inline:auto']
    ]],
    'stretched-link': ['Área do link',`<div class="util-link-surface"><p>Consulta de registros</p>${link}</div>`,[
      ['Somente texto','--sample-stretch:none'],
      ['Todo o cartão','position:relative;--sample-stretch:block'],
      ['Somente a região interna','position:relative;--sample-link-position:relative;--sample-stretch:block'],
      ['Posição relativa no link','--sample-link-anchor-position:relative;--sample-stretch:block'],
      ['Transformação na região interna','--sample-link-transform:translateX(0);--sample-stretch:block']]],
    'text-truncation': ['Comportamento',`<p class="util-long">${long}</p><span class="util-long util-long-inline">${long}</span>`,[
      ['Quebrar linhas','--sample-wrap:normal;--sample-overflow:visible'],['Linha única','--sample-wrap:nowrap;--sample-overflow:hidden']]],
    typography: ['Recurso tipográfico', '<h3 class="util-type-heading">Atendimento regional</h3><p class="util-type-text">Consulte os registros da sua unidade.</p>',[
      ['Família sem serifa','font-family:system-ui,sans-serif'],
      ['Família monoespaçada','font-family:monospace'],
      ['Título semântico','--sample-heading-size:1.5rem'],
      ['Aparência de título no parágrafo','--sample-type-size:1.35rem;--sample-type-weight:700'],
      ['Título personalizado','--sample-heading-color:var(--primary);--sample-heading-size:1.8rem'],
      ['Peso do texto','--sample-type-weight:700'],
      ['Título de destaque','--sample-heading-size:2.25rem;--sample-heading-weight:400'],
      ['Cores do texto','--sample-type-color:var(--primary)'],
      ['Tamanho responsivo','--sample-type-size:clamp(1rem,2vw,1.5rem)'],
      ['Transformação em maiúsculas','--sample-type-case:uppercase'],
      ['Parágrafo introdutório','--sample-type-size:1.25rem;--sample-type-weight:400'],
      ['Letra capitular','--sample-cap-size:2.4em;--sample-cap-float:left'],
      ['Família serifada','font-family:Georgia,serif'],
      ...[2.25,2,1.75,1.5,1.25,1].map((size,index)=>[`Aparência de título ${index+1}`,`--sample-type-size:${size}rem;--sample-type-weight:600`]),
      ...[300,400,500,600,700,800,900].map(weight=>['Peso '+weight,'--sample-type-weight:'+weight]),
      ...[3.5,3,2.75,2.5,2.25,2].map((size,index)=>['Título de destaque '+(index+1),`--sample-heading-size:${size}rem;--sample-heading-weight:300`]),
      ...[...themeColors,...grayColors].flatMap(([label,color])=>[
        ['Cor '+label,`--sample-type-color:${contrast(color)}`],
        ['Ênfase '+label,`--sample-type-color:${emphasis(color)}`]
      ]),
      ...[2.5,2,1.75,1.5,1.35,1.25,1.125,1,.95,.875,.8125].map((size,index)=>['Tamanho '+(index+1),'--sample-type-size:'+size+'rem']),
      ...breakpoints.slice(0,4).map(([label,width],index)=>[`Texto ampliado a partir de ${width} px`,
        `--sample-type-size:var(--sample-type-${label},1rem);--sample-breakpoint-font:${1.125+index*.125}rem`]),
      ['Transformação em minúsculas','--sample-type-case:lowercase'],
      ['Inicial maiúscula em cada palavra','--sample-type-case:capitalize']
    ]],
    'vertical-align': ['Alinhamento','Linha de texto <span class="util-inline-block">Ícone</span> com elemento em linha.<table class="util-align-table"><caption>Exemplo em célula</caption><tbody><tr><td>Registro demonstrativo</td></tr></tbody></table>',[
      ['Linha de base','--sample-align:baseline;--sample-cell-align:baseline'],
      ['Centro','--sample-align:middle;--sample-cell-align:middle'],
      ['Topo','--sample-align:top;--sample-cell-align:top'],
      ['Base da célula','--sample-align:bottom;--sample-cell-align:bottom'],
      ['Topo do texto','--sample-align:text-top;--sample-cell-align:text-top'],
      ['Base do texto','--sample-align:text-bottom;--sample-cell-align:text-bottom']]],
    'vertical-rule': ['Divisor','<span>Em fila</span><span aria-hidden="true" class="util-rule"></span><span>Concluídas</span>',[
      ['Sem divisor','display:flex;align-items:center;--sample-rule:transparent'],['Com divisor','display:flex;align-items:center;--sample-rule:var(--primary)'],
      ['Divisor acompanha a altura','display:flex;min-height:8rem;--sample-rule:var(--primary);--sample-rule-align:stretch;--sample-rule-height:auto']]],
    visibility: ['Visibilidade','<span class="util-visibility">Espaço reservado</span><span>Próximo conteúdo</span>',[
      ['Visível','--sample-visible:visible'],['Invisível','--sample-visible:hidden']]],
    'visually-hidden': ['Rótulo do botão','<button type="button" class="btn secondary util-label-test"><span aria-hidden="true">↗</span> <span class="util-accessible-label">Consultar registros</span></button><a class="util-focusable-example" href="#/consulta">Abrir consulta pelo teclado</a><div class="util-focusable-group">Atalhos de atendimento <a href="#/catalogo">Abrir catálogo</a></div><p role="status" id="util-announcement"></p>',[
      ['Texto visível','--sample-label:static'],['Somente leitor de tela','--sample-label:absolute']]]
  };
  const [label,markup,options]=scenarios[page.type];
  if (page.type==='grid') {
    view.insertAdjacentHTML('beforeend',card('Opções da grade',`
      <div class="library-table" tabindex="0" role="region" aria-label="Faixas da grade"><table>
      <thead><tr><th scope="col">Classe</th><th scope="col">Largura da janela</th><th scope="col">Contêiner</th></tr></thead>
      <tbody><tr><th scope="row"><code>.col-</code></th><td>Abaixo de 576 px</td><td>Automático</td></tr>
      ${breakpoints.map(([prefix,width],index)=>`<tr><th scope="row"><code>.col-${prefix}-</code></th><td>A partir de ${width} px</td><td>${[540,720,960,1140,1320][index]} px</td></tr>`).join('')}
      </tbody></table></div><p>A grade tem doze colunas, com intervalos de 30 px na referência. Ela permite aninhar e reordenar colunas.</p>`));
  }
  if (page.type==='overlayscrollbar') {
    view.insertAdjacentHTML('beforeend',card('Rolagem e integração',`
      <p>Use Tab para focar a região de registros e as setas ou Page Down para percorrê-la. A barra acompanha a preferência do navegador.</p>
      <p>O Falcon usa SimpleBar, com folha de estilos e script próprios. A demonstração local usa a rolagem nativa do navegador.</p>`));
  }
  const responsiveSpacing=page.type==='spacing';
  const sampleMarkup=`<div class="utility-sample util-${page.type}" id="utility-sample" ${page.type==='overlayscrollbar'?'tabindex="0" role="region" aria-label="Registros com rolagem"':''}>${markup}</div>`;
  view.insertAdjacentHTML('beforeend',card('Demonstração',`
    <label for="utility-choice">${label}</label>
    <select id="utility-choice">${options.map(([name],index)=>`<option value="${index}">${name}</option>`).join('')}</select>
    ${responsiveSpacing?`<label for="utility-breakpoint">Aplicar a partir de</label><select id="utility-breakpoint">
      <option value="0">Todas as larguras</option>${breakpoints.map(([,width])=>`<option value="${width}">${width} px</option>`).join('')}
      </select><div class="utility-spacing-preview" tabindex="0" role="region" aria-label="Prévia de espaçamento">${sampleMarkup}</div><style></style>`:sampleMarkup}
    <details><summary>Ver propriedades CSS</summary><pre id="utility-code"></pre>
    <button class="btn secondary" id="utility-copy" type="button">Copiar CSS</button></details>`));
  const choice=view.querySelector('#utility-choice');
  const sample=view.querySelector('#utility-sample');
  const code=view.querySelector('#utility-code');
  const breakpoint=view.querySelector('#utility-breakpoint');
  const spacingStyle=responsiveSpacing?view.querySelector('.utility-spacing-preview + style'):null;
  function draw() {
    const [,style]=options[Number(choice.value)];
    const minWidth=Number(breakpoint?.value || 0);
    if (spacingStyle) spacingStyle.textContent=minWidth?`@media (min-width:${minWidth}px) { #utility-sample.util-spacing { ${style} } }`:'';
    sample.style.cssText=minWidth?'':style;
    const lines=style.split(';').map(declaration=>declaration.replace(':',': ')+';');
    const displayExample=page.type==='display' ? [
      '.util-reveal { display: var(--sample-display); }',
      ...displayRanges.map(([range, , query]) =>
        `@media ${query} { .util-reveal { display: var(--sample-display-${range}, ${range === 'xs' ? 'var(--sample-narrow-display, var(--sample-display))' : 'var(--sample-display)'}); } }`),
      '@media (576px <= width <= 600px) { .util-reveal { display: var(--sample-narrow-display, var(--sample-display-sm, var(--sample-display))); } }',
      '.util-print-only { display: none; }',
      '@media print { .util-reveal { display: var(--sample-print-display, var(--sample-display)); } .util-print-only { display: block; } }'
    ].join('\n') : '';
    const floatExample=page.type==='float'
      ? '.util-float-chip { float: var(--sample-float); }\n@media (min-width: 768px) { .util-float-chip { float: var(--sample-float-medium, var(--sample-float)); } }'
      : '';
    const extraExample = displayExample || floatExample;
    const rule='.util-'+page.type+' {\n  '+lines.join('\n  ')+'\n}';
    code.textContent=(minWidth?`@media (min-width: ${minWidth}px) {\n${rule}\n}`:rule)+(extraExample ? '\n'+extraExample : '');
    if (page.type==='overlayscrollbar') sample.scrollTo({top:0,behavior:'instant'});
    if (page.type==='position') {
      sample.scrollTop=0;
      const scrollable=sample.style.overflow==='auto';
      sample.tabIndex=scrollable ? 0 : -1;
      if (scrollable) {
        sample.setAttribute('role', 'region');
        sample.setAttribute('aria-label', 'Prévia com rolagem do posicionamento aderente');
      } else {
        sample.removeAttribute('role');
        sample.removeAttribute('aria-label');
      }
    }
    if (page.type==='visually-hidden') sample.querySelector('.util-accessible-label').classList.toggle('util-sr-only',choice.value==='1');
  }
  choice.onchange=draw;
  if (breakpoint) breakpoint.onchange=draw;
  view.querySelector('#utility-copy').onclick=()=>copy(code.textContent);
  const labelTest=sample.querySelector('.util-label-test');
  if(labelTest) labelTest.onclick=()=>{sample.querySelector('#util-announcement').textContent='O botão Consultar registros foi acionado.';};
  draw();
}
