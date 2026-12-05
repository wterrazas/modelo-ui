function banparaNavigationLab(view,page,{card}) {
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
  const type=page.type || types[page.id];
  const sidebar=['combined','vertical','card','inverted','accent','stack'].includes(type);
  const top=['combined','double','horizontal','top'].includes(type);
  const configurable=Object.hasOwn(types,page.id);
  const supportsSearch=configurable && ['top','double'].includes(type);
  const choices=(name)=>`<div class="lab-nav-choices" role="group" aria-label="${name}">${links.map((label,index)=>
    `<button type="button" class="btn secondary" data-nav-select="${index}" aria-pressed="${index===0}">${label}</button>`).join('')}</div>`;
  view.insertAdjacentHTML('beforeend',card('Prévia navegável',`
    ${configurable?`<div class="library-row lab-nav-settings">
      <label>Aparência <select id="lab-nav-style">
        <option value="default">Padrão</option><option value="inverted">Invertida</option>
        <option value="accent">Vibrante</option>${sidebar?'<option value="card">Cartão</option>':''}</select></label>
      ${sidebar?'<label><input type="checkbox" id="lab-nav-compact"> Espaçamento compacto</label>':''}
      ${supportsSearch?'<label>Filtrar destinos <input id="lab-nav-search" type="search"></label>':''}
      </div>`:''}
    <div id="lab-navigation" class="lab-navigation lab-navigation-${type}">
      ${configurable?'<button type="button" class="btn secondary" id="lab-nav-toggle" aria-expanded="true" aria-controls="lab-nav-preview">Recolher navegação</button>':''}
      <div id="lab-nav-preview">
      ${top?`<header class="lab-nav-top"><strong>Área de trabalho</strong>${choices('Escolher seção superior')}</header>`:''}
      ${type==='double'?'<div class="lab-nav-sub" id="lab-nav-sub"></div>':''}
      <div class="lab-nav-body ${sidebar?'lab-nav-has-sidebar':''}">
        ${sidebar?`<div class="lab-nav-aside"><strong>Áreas</strong>${choices('Escolher seção lateral')}</div>`:''}
        <section class="lab-nav-content"><h3 id="lab-nav-section"></h3><div id="lab-nav-links"></div></section>
      </div>
    </div></div>${type==='stack'?`<p><label><input id="lab-nav-stack" type="checkbox" checked> Empilhar links</label>
      <label>Disposição <select id="lab-nav-link-layout"><option value="plain">Links</option><option value="pills">Cápsulas</option>
      <option value="fill">Preencher</option><option value="justify">Larguras iguais</option></select></label></p>`:''}
    ${configurable?'<p id="lab-nav-notice" role="status"></p><details><summary>Ver HTML da prévia</summary><pre id="lab-nav-markup"></pre></details>':''}`));
  const root=view.querySelector('#lab-navigation');
  const controls=[...root.querySelectorAll('[data-nav-select]')];
  const section=root.querySelector('#lab-nav-section');
  const linkBox=root.querySelector('#lab-nav-links');
  const preview=root.querySelector('#lab-nav-preview');
  const style=view.querySelector('#lab-nav-style'), toggle=view.querySelector('#lab-nav-toggle');
  const search=view.querySelector('#lab-nav-search'), markup=view.querySelector('#lab-nav-markup');
  const notice=view.querySelector('#lab-nav-notice');
  let current=0;
  function snapshot(){
    if(markup) markup.textContent=preview.outerHTML;
  }
  function draw(index) {
    current=index;
    for (const button of controls) button.setAttribute('aria-pressed',String(Number(button.dataset.navSelect)===index));
    const group=links[index];
    section.textContent=group;
    const term=search?.value.trim().toLocaleLowerCase('pt-BR') || '';
    const rows=groups[group].filter(([label])=>label.toLocaleLowerCase('pt-BR').includes(term));
    const contents=rows.map(([label,target])=>`<a href="#/${target}">${label}</a>`).join('') || '<p>Nenhum destino encontrado.</p>';
    if(type==='double') {
      root.querySelector('#lab-nav-sub').innerHTML=`<nav class="library-row" aria-label="Links da seção">${contents}</nav>`;
      linkBox.textContent='Escolha um destino na segunda barra.';
    } else linkBox.innerHTML=`<nav class="library-row" aria-label="Links de ${group}">${contents}</nav>`;
    if(notice) notice.textContent=`${group}: ${rows.length} destino(s).`;
    snapshot();
  }
  for (const button of controls) button.onclick=()=>{
    if(search)search.value='';
    draw(Number(button.dataset.navSelect));
  };
  if(search)search.oninput=()=>draw(current);
  if(style)style.onchange=()=>{preview.dataset.style=style.value;snapshot();};
  if(toggle)toggle.onclick=()=>{
    preview.hidden=!preview.hidden;
    toggle.setAttribute('aria-expanded',String(!preview.hidden));
    toggle.textContent=preview.hidden?'Expandir navegação':'Recolher navegação';
    snapshot();
  };
  const compact=view.querySelector('#lab-nav-compact');
  if(compact)compact.onchange=()=>{preview.classList.toggle('lab-nav-compact',compact.checked);snapshot();};
  const layout=view.querySelector('#lab-nav-link-layout');
  if(layout)layout.onchange=()=>{root.dataset.linkLayout=layout.value;};
  const stack=view.querySelector('#lab-nav-stack');
  if(stack) stack.onchange=()=>root.classList.toggle('lab-nav-stacked',stack.checked);
  if(stack) root.classList.add('lab-nav-stacked');
  draw(0);
}
