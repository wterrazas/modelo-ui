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
  const choices=(name)=>`<div class="lab-nav-choices" role="group" aria-label="${name}">${links.map((label,index)=>
    `<button type="button" class="btn secondary" data-nav-select="${index}" aria-pressed="${index===0}">${label}</button>`).join('')}</div>`;
  view.insertAdjacentHTML('beforeend',card('Prévia navegável',`
    <div id="lab-navigation" class="lab-navigation lab-navigation-${type}">
      ${top?`<header class="lab-nav-top"><strong>Área de trabalho</strong>${choices('Escolher seção superior')}</header>`:''}
      ${type==='double'?'<div class="lab-nav-sub" id="lab-nav-sub"></div>':''}
      <div class="lab-nav-body ${sidebar?'lab-nav-has-sidebar':''}">
        ${sidebar?`<div class="lab-nav-aside"><strong>Áreas</strong>${choices('Escolher seção lateral')}</div>`:''}
        <section class="lab-nav-content"><h3 id="lab-nav-section"></h3><div id="lab-nav-links"></div></section>
      </div>
    </div>${type==='stack'?'<p><label><input id="lab-nav-stack" type="checkbox" checked> Empilhar links</label></p>':''}`));
  const root=view.querySelector('#lab-navigation');
  const controls=[...root.querySelectorAll('[data-nav-select]')];
  const section=root.querySelector('#lab-nav-section');
  const linkBox=root.querySelector('#lab-nav-links');
  function draw(index) {
    for (const button of controls) button.setAttribute('aria-pressed',String(Number(button.dataset.navSelect)===index));
    const group=links[index];
    section.textContent=group;
    const contents=groups[group].map(([label,target])=>`<a href="#/${target}">${label}</a>`).join('');
    if(type==='double') {
      root.querySelector('#lab-nav-sub').innerHTML=`<nav class="library-row" aria-label="Links da seção">${contents}</nav>`;
      linkBox.textContent='Escolha um destino na segunda barra.';
    } else linkBox.innerHTML=`<nav class="library-row" aria-label="Links de ${group}">${contents}</nav>`;
  }
  for (const button of controls) button.onclick=()=>draw(Number(button.dataset.navSelect));
  const stack=view.querySelector('#lab-nav-stack');
  if(stack) stack.onchange=()=>root.classList.toggle('lab-nav-stacked',stack.checked);
  if(stack) root.classList.add('lab-nav-stacked');
  draw(0);
}
