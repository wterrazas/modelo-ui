function banparaNavigationLab(view,page,{card},horizontalLinks) {
  const groups={
    Operações:[['Painel operacional','operacoes'],['Fila de chamados','chamados-cards'],['Consulta de registros','consulta']],
    Biblioteca:[['Catálogo','catalogo'],['Formulários','campos'],['Gráficos','grafico-linhas']],
    Administração:[['Preferências','preferencias'],['Documentação','documentacao'],['Templates','cadastro']]
  };
  const links=Object.keys(groups);
  const types={
    'nav-combinada':'combined','nav-dupla':'double','nav-horizontal':'horizontal',
    'nav-pilhas':'stack','nav-superior':'top','nav-vertical':'vertical'
  };
  const type=horizontalLinks ? 'top' : page.type || types[page.id];
  const sidebar=['combined','vertical','card','inverted','accent','stack'].includes(type);
  const top=['combined','double','horizontal','top'].includes(type);
  const configurable=Object.hasOwn(types,page.id);
  const demo=!configurable;
  const auditedBar=configurable && type!=='stack';
  const scrollShade=auditedBar && ['top','double'].includes(type);
  const supportsSearch=type==='double' || (configurable && ['top','horizontal'].includes(type));
  const state=history.state?.navigationDemo;
  let selected=state?.page===page.id ? state : null;
  const destinationLinks=rows=>rows.map(([label,target])=>`<a href="#/${target}">${label}</a>`).join('');
  const subgroups=(position)=>demo ? `<div class="lab-demo-groups">${links.map((group,index)=>`
    <details ${selected?.group===index?'open':''} data-demo-group="${index}">
      <summary>Atalhos de ${group}</summary>
      <nav aria-label="Atalhos de ${group} ${position}">${destinationLinks(groups[group])}</nav>
    </details>`).join('')}</div>` : '';
  const searchField='<label>Filtrar destinos <input id="lab-nav-search" type="search"></label>';
  const choices=(name)=>`<div class="lab-nav-choices" role="group" aria-label="${name}">${links.map((label,index)=>
    `<button type="button" class="btn secondary" data-nav-select="${index}" aria-pressed="${index===0}">${label}</button>`).join('')}</div>`;
  view.insertAdjacentHTML('beforeend',card('Prévia navegável',`
    ${configurable?`<div class="library-row lab-nav-settings">
      <label>Aparência <select id="lab-nav-style">
        <option value="default">Padrão</option><option value="inverted">Invertida</option>
        <option value="accent">Vibrante</option>${sidebar?'<option value="card">Cartão</option>':''}</select></label>
      ${sidebar?'<label><input type="checkbox" id="lab-nav-compact"> Espaçamento compacto</label>':''}
      ${supportsSearch?searchField:''}
      ${auditedBar?`<label>Comportamento responsivo <select id="lab-nav-breakpoint">
        <option value="manual">Abertura manual</option><option value="always">Sempre recolhida ao abrir</option>
        ${[576,768,992,1200,1400].map(width=>`<option value="${width}" ${type==='combined' && width===768?'selected':''}>A partir de ${width} px</option>`).join('')}</select></label>`:''}
      ${scrollShade?'<label><input type="checkbox" id="lab-nav-shade"> Escurecer ao rolar</label>':''}
      </div>`:''}
    <div id="lab-navigation" class="lab-navigation lab-navigation-${type}">
      <button type="button" class="btn secondary" id="lab-nav-toggle" aria-expanded="true" aria-controls="lab-nav-preview">Recolher navegação</button>
      <div id="lab-nav-preview">
      ${top?`<header class="lab-nav-top"><strong>Área de trabalho</strong>
        ${horizontalLinks ? `<nav class="library-row" aria-label="Exemplo de navegação horizontal">${destinationLinks(horizontalLinks)}</nav>` : choices('Escolher seção superior')}
        ${demo && supportsSearch?searchField:''}
        ${type==='horizontal'?'<details id="lab-nav-extra"><summary>Mais destinos</summary><nav aria-label="Mais destinos"><a href="#/catalogo">Explorar catálogo</a><a href="#/documentacao">Ler documentação</a></nav></details>':''}
        ${type!=='double'?subgroups('na barra superior'):''}
      </header>`:''}
      ${type==='double'?'<div class="lab-nav-sub" id="lab-nav-sub"></div>':''}
      <div class="lab-nav-body ${sidebar?'lab-nav-has-sidebar':''}">
        ${sidebar?`<div class="lab-nav-aside"><strong>Áreas</strong>${choices('Escolher seção lateral')}${subgroups('na barra lateral')}</div>`:''}
        <section class="lab-nav-content"><h3 id="lab-nav-section"></h3><div id="lab-nav-links"></div></section>
      </div>
      ${scrollShade?'<div id="lab-nav-scroll-body" hidden><h3>Área de atendimento</h3><p>Percorra esta área para ver a cor da barra mudar.</p></div>':''}
    </div></div>${type==='stack'?`<p><label><input id="lab-nav-stack" type="checkbox" checked> Empilhar links</label>
      <label>Disposição <select id="lab-nav-link-layout"><option value="plain">Links</option><option value="pills">Cápsulas</option>
      <option value="fill">Preencher</option><option value="justify">Larguras iguais</option></select></label></p>`:''}
    <p id="lab-nav-notice" role="status"></p>
    ${configurable?'<details><summary>Ver HTML da prévia</summary><pre id="lab-nav-markup"></pre></details>':''}`));
  const root=view.querySelector('#lab-navigation');
  const controls=[...root.querySelectorAll('[data-nav-select]')];
  const section=root.querySelector('#lab-nav-section');
  const linkBox=root.querySelector('#lab-nav-links');
  const preview=root.querySelector('#lab-nav-preview');
  const style=view.querySelector('#lab-nav-style'), toggle=view.querySelector('#lab-nav-toggle');
  const search=view.querySelector('#lab-nav-search'), markup=view.querySelector('#lab-nav-markup');
  const notice=view.querySelector('#lab-nav-notice');
  let current=selected?.group ?? 0;
  let panelContext;
  if (demo) {
    view.insertAdjacentHTML('beforeend',card('Painel da demonstração',`
      <p id="lab-demo-context"></p><a href="#/operacoes">Abrir painel de operações</a>
      <div id="lab-demo-indicators" class="library-stack"></div>`));
    panelContext=view.querySelector('#lab-demo-context');
    banparaRevenueWidget(view.querySelector('#lab-demo-indicators'),{card});
  }
  function snapshot(){
    if(markup) markup.textContent=preview.outerHTML;
  }
  function draw(index) {
    current=index;
    for (const button of controls) button.setAttribute('aria-pressed',String(Number(button.dataset.navSelect)===index));
    const group=links[index];
    section.textContent=horizontalLinks ? 'Visão do dia' : group;
    if(panelContext)panelContext.textContent='Seção selecionada: '+group+'.';
    const term=search?.value.trim().toLocaleLowerCase('pt-BR') || '';
    const rows=groups[group].filter(([label])=>label.toLocaleLowerCase('pt-BR').includes(term));
    const contents=destinationLinks(rows) || '<p>Nenhum destino encontrado.</p>';
    if(type==='double') {
      root.querySelector('#lab-nav-sub').innerHTML=`<nav class="library-row" aria-label="Links da seção">${contents}</nav>`;
      linkBox.textContent='Escolha um destino na segunda barra.';
    } else if (horizontalLinks) {
      linkBox.innerHTML='<p>Indicadores de atendimento e pendências.</p><a href="#/operacoes">Abrir visão do dia</a>';
    } else {
      linkBox.innerHTML=`<nav class="library-row" aria-label="Links de ${group}">${contents}${['stack','horizontal'].includes(type)?'<span class="lab-nav-disabled" role="link" aria-disabled="true">Indisponível</span>':''}</nav>`;
    }
    for (const link of root.querySelectorAll('nav a')) {
      if(link.hash===selected?.destination || (configurable && !selected?.destination && link===linkBox.querySelector('nav a')))link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(notice) notice.textContent=`${group}: ${rows.length} destino(s).`;
    snapshot();
  }
  for (const button of controls) button.onclick=()=>{
    if(search)search.value='';
    if(configurable)selected=null;
    draw(Number(button.dataset.navSelect));
  };
  if(search) {
    search.value=selected?.query ?? '';
    search.oninput=()=>draw(current);
  }
  if(style)style.onchange=()=>{preview.dataset.style=style.value;snapshot();};
  function showNavigation(open) {
    preview.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=open?'Recolher navegação':'Expandir navegação';
    snapshot();
  }
  toggle.onclick=()=>showNavigation(preview.hidden);
  if(auditedBar) {
    const breakpoint=view.querySelector('#lab-nav-breakpoint');
    const topGroup=type==='combined'?preview.querySelector('.lab-nav-top .lab-nav-choices'):null;
    const topBar=preview.querySelector('.lab-nav-top');
    const aside=preview.querySelector('.lab-nav-aside');
    const lateralGroup=topGroup?aside.querySelector('.lab-nav-choices'):null;
    const syncLayout=()=>{
      const mode=breakpoint.value;
      const narrow=Number(mode)>0 && innerWidth<Number(mode);
      if(topGroup) {
        (narrow?aside:topBar).append(topGroup);
        lateralGroup.hidden=narrow;
      }
      showNavigation(mode!=='always' && !narrow);
    };
    const events=new AbortController();
    breakpoint.onchange=syncLayout;
    window.addEventListener('resize',()=>{
      if(breakpoint.value!=='manual')syncLayout();
    },{signal:events.signal});
    window.addEventListener('hashchange',()=>events.abort(),{once:true});
    syncLayout();
    if(scrollShade) {
      const shade=view.querySelector('#lab-nav-shade');
      const extra=view.querySelector('#lab-nav-scroll-body');
      shade.onchange=()=>{
        preview.classList.toggle('lab-nav-scroll-shade',shade.checked);
        extra.hidden=!shade.checked;
        preview.scrollTop=0;
        preview.classList.remove('lab-nav-shaded');
        if(shade.checked) {
          preview.tabIndex=0;
          preview.setAttribute('role','region');
          preview.setAttribute('aria-label','Prévia de navegação com rolagem');
        } else {
          preview.removeAttribute('tabindex');
          preview.removeAttribute('role');
          preview.removeAttribute('aria-label');
        }
        snapshot();
      };
      preview.onscroll=()=>preview.classList.toggle('lab-nav-shaded',shade.checked && preview.scrollTop>24);
    }
  }
  if(configurable) {
    root.onkeydown=event=>{
      if(event.key!=='Escape' || preview.hidden)return;
      const details=event.target.closest('details[open]');
      if(details) {
        details.open=false;
        details.querySelector('summary').focus();
      } else {
        showNavigation(false);
        toggle.focus();
      }
      event.preventDefault();
    };
    root.addEventListener('click',event=>{
      const link=event.target.closest('nav a[href]');
      if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      history.replaceState({...history.state,navigationDemo:{
        page:page.id,group:current,destination:link.hash,query:search?.value ?? ''
      }},'');
    });
  }
  if(demo) {
    const narrow=matchMedia('(max-width: 650px)');
    const syncLayout=()=>showNavigation(!narrow.matches);
    // A rota substitui a prévia quando o usuário sai da demonstração.
    narrow.addEventListener('change',syncLayout);
    window.addEventListener('hashchange',()=>narrow.removeEventListener('change',syncLayout),{once:true});
    showNavigation(!narrow.matches);
    root.addEventListener('keydown',event=>{
      if(event.key!=='Escape' || preview.hidden)return;
      event.preventDefault();
      event.stopPropagation();
      showNavigation(false);
      toggle.focus();
    });
    root.querySelectorAll('[data-demo-group] > summary').forEach(summary=>{
      summary.onclick=()=>{if(!summary.parentElement.open)draw(Number(summary.parentElement.dataset.demoGroup));};
    });
    root.addEventListener('click',event=>{
      const link=event.target.closest('[data-demo-group] a, #lab-nav-sub a');
      if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      const subgroup=link.closest('[data-demo-group]');
      selected={
        page:page.id,
        group:subgroup ? Number(subgroup.dataset.demoGroup) : current,
        destination:link.hash,
        query:search?.value ?? ''
      };
      history.replaceState({...history.state,navigationDemo:selected},'');
    });
  }
  const compact=view.querySelector('#lab-nav-compact');
  if(compact)compact.onchange=()=>{preview.classList.toggle('lab-nav-compact',compact.checked);snapshot();};
  const layout=view.querySelector('#lab-nav-link-layout');
  if(layout)layout.onchange=()=>{root.dataset.linkLayout=layout.value;};
  const stack=view.querySelector('#lab-nav-stack');
  if(stack) stack.onchange=()=>root.classList.toggle('lab-nav-stacked',stack.checked);
  if(stack) root.classList.add('lab-nav-stacked');
  draw(current);
}
