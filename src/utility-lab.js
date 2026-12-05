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
  const scenarios = {
    background: ['Superfície', '<p>Conteúdo de exemplo</p>', [
      ['Padrão','background:var(--card)'],
      ['Destaque sutil','background:var(--soft)'],
      ['Página','background:var(--bg)'],
      ['Cinza claro','background:#eef1f5;color:#172842'],
      ['Cinza escuro','background:#344054;color:#fff'],
      ['Gradiente','background:linear-gradient(120deg,var(--card),var(--soft));color:var(--text)'],
      ['Cor e texto combinados','background:var(--text);color:var(--card)']]],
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
      ['Cor neutra','border:2px solid var(--text)']]],
    clearfix: ['Contenção', '<span class="util-float-chip util-float-start">Agência</span><span class="util-float-chip">Equipe</span>', [
      ['Sem contenção','display:block'],['Conter flutuação','display:flow-root']]],
    'colored-links': ['Tom',link,[
      ['Primário','--sample-link:var(--primary)'],
      ['Cinza do tema','--sample-link:color-mix(in srgb,var(--text) 65%,var(--muted))'],
      ['Cor do texto','--sample-link:var(--text)'],
      ['Sublinhado deslocado','--sample-link:var(--primary);--sample-link-offset:.28em;--sample-link-thickness:.15em']]],
    colors: ['Tom e opacidade','<p>Mensagem sobre o protocolo de exemplo.</p>',[
      ['Padrão','color:var(--text)'],['Secundário','color:var(--muted)'],['Primário','color:var(--primary)'],['Texto a 85%','color:color-mix(in srgb,var(--text) 85%,transparent)']]],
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
      ['Distribuir espaço entre as linhas','display:flex;flex-wrap:wrap;width:min(100%,19rem);min-height:11rem;align-content:space-between;--demo-item-flex:0 0 48%']]],
    float: ['Lado','<span class="util-float-chip">Equipe</span>'+note,[
      ['Esquerda','display:flow-root;--sample-float:left'],['Direita','display:flow-root;--sample-float:right'],
      ['Nenhum','display:flow-root;--sample-float:none'], ...floatVariants]],
    'focus-ring': ['Contorno','<button type="button" class="btn secondary util-focus">Testar foco</button>',[
      ['Padrão','--sample-ring:2px'],['Reforçado','--sample-ring:4px'],
      ...focusColors.map(([label, color]) => [label, '--sample-ring:2px;--sample-ring-color:' + color])]],
    grid: ['Colunas',boxes,[
      ['Uma','display:grid;grid-template-columns:minmax(0,1fr)'],['Duas','display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'],
      ['Adaptar à largura','display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.25rem),1fr))']]],
    'icon-link': ['Posição','<a href="#/consulta" class="util-icon-link"><span aria-hidden="true">↗</span>Abrir consulta</a>',[
      ['Antes','--sample-flow:row'],['Depois','--sample-flow:row-reverse'],
      ['Deslocar ao apontar','--sample-flow:row-reverse;--sample-icon-transform:translateX(.25rem)']]],
    overlayscrollbar: ['Altura',`<ol>${Array.from({length:12},(_,i)=>`<li>Registro demonstrativo ${i+1}</li>`).join('')}</ol>`,[
      ['Compacta','height:7rem;overflow:auto'],['Ampliada','height:13rem;overflow:auto']]],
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
      ['25%','--sample-size:25%'],['50%','--sample-size:50%'],['100%','--sample-size:100%'],
      ['Metade da altura do painel','--sample-height:50%;--sample-parent-height:12rem'],
      ['Um quarto da largura da janela','--sample-size:25vw'],
      ['Um quarto da altura da janela','--sample-height:25vh']]],
    spacing: ['Espaçamento',boxes,[
      ['Compacto','display:flex;flex-wrap:wrap;gap:.25rem;padding:.35rem'],['Regular','display:flex;flex-wrap:wrap;gap:.65rem;padding:1rem'],
      ['Amplo','display:flex;flex-wrap:wrap;gap:1rem;padding:1.5rem'],
      ['Margem entre itens','display:flex;flex-wrap:wrap;--sample-item-margin:.75rem']]],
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
      ['Letra capitular','--sample-cap-size:2.4em;--sample-cap-float:left']]],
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
  view.insertAdjacentHTML('beforeend',card('Demonstração',`
    <label for="utility-choice">${label}</label>
    <select id="utility-choice">${options.map(([name],index)=>`<option value="${index}">${name}</option>`).join('')}</select>
    <div class="utility-sample util-${page.type}" id="utility-sample" ${page.type==='overlayscrollbar'?'tabindex="0" role="region" aria-label="Registros com rolagem"':''}>${markup}</div>
    <details><summary>Ver propriedades CSS</summary><pre id="utility-code"></pre>
    <button class="btn secondary" id="utility-copy" type="button">Copiar CSS</button></details>`));
  const choice=view.querySelector('#utility-choice');
  const sample=view.querySelector('#utility-sample');
  const code=view.querySelector('#utility-code');
  function draw() {
    const [,style]=options[Number(choice.value)];
    sample.style.cssText=style;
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
    code.textContent='.util-'+page.type+' {\n  '+lines.join('\n  ')+'\n}'+(extraExample ? '\n'+extraExample : '');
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
  view.querySelector('#utility-copy').onclick=()=>copy(code.textContent);
  const labelTest=sample.querySelector('.util-label-test');
  if(labelTest) labelTest.onclick=()=>{sample.querySelector('#util-announcement').textContent='O botão Consultar registros foi acionado.';};
  draw();
}
