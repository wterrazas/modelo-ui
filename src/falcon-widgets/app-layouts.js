'use strict';

const shell = document.querySelector('.layout-shell');
const variant = shell.dataset.layoutVariant;
const sidebar = shell.querySelector('.layout-side');
const topbar = shell.querySelector('.layout-top');
const toggleMenu = shell.querySelector('.layout-toggle');
const desktopLayout = matchMedia('(min-width: 992px)');
const hasSide = variant==='vertical' || variant==='combinado';
const hasTop = variant!=='vertical';
let expanded=desktopLayout.matches && hasSide;

function arrangeNavigation() {
  const onDesktop=desktopLayout.matches;
  sidebar.hidden=!hasSide || !expanded;
  topbar.hidden=!hasTop || (variant==='combinado' && !onDesktop) ||
    (!onDesktop && !expanded);
  const target=hasSide ? sidebar : topbar;
  toggleMenu.setAttribute('aria-controls',target.id);
  toggleMenu.setAttribute('aria-expanded',String(!target.hidden));
  toggleMenu.hidden=onDesktop && !hasSide;
}

function makeLink(item) {
  const link=document.createElement('a');
  link.textContent=item.label;
  link.href='../'+(item.route || '#/catalogo');
  link.target='_parent';
  if (item.route==='#/layout-'+variant) link.setAttribute('aria-current','page');
  return link;
}

function buildNavigation(items) {
  const list=document.createElement('ul');
  for (const item of items) {
    const row=document.createElement('li');
    if (item.items) {
      const details=document.createElement('details');
      const summary=document.createElement('summary');
      summary.textContent=item.label;
      details.append(summary,buildNavigation(item.items));
      row.append(details);
    } else row.append(makeLink(item));
    list.append(row);
  }
  return list;
}

toggleMenu.addEventListener('click',()=>{
  expanded=!expanded;
  arrangeNavigation();
});
desktopLayout.addEventListener('change',()=>{
  expanded=desktopLayout.matches && hasSide;
  arrangeNavigation();
});
for (const button of shell.querySelectorAll('[data-layout-theme]')) {
  button.addEventListener('click',()=>{
    window.parent.postMessage({modeloUiTheme:button.dataset.layoutTheme},location.origin);
    button.closest('details').open=false;
  });
}
document.addEventListener('keydown',event=>{
  if (event.key!=='Escape') return;
  const details=document.activeElement?.closest('details[open]');
  if (details) {
    details.open=false;
    details.querySelector('summary').focus();
  } else if (!desktopLayout.matches && expanded) {
    expanded=false;
    arrangeNavigation();
    toggleMenu.focus();
  }
});

arrangeNavigation();
fetch('../sidebar-menu.json').then(response=>{
  if (!response.ok) throw new Error('Menu indisponível');
  return response.json();
}).then(menu=>{
  const groups=menu.flatMap(group=>group.label ? [group] : group.items);
  if (hasSide) {
    for (const group of groups) {
      if (group.key!=='dashboard') {
        const label=document.createElement('p');
        label.className='layout-side-heading';
        label.textContent=group.label;
        sidebar.append(label,buildNavigation(group.items));
      } else sidebar.append(buildNavigation([group]));
    }
  }
  if (hasTop) topbar.append(buildNavigation(groups));
}).catch(()=>{
  const target=hasSide ? sidebar : topbar;
  target.append(makeLink({label:'Abrir catálogo',route:'#/catalogo'}));
}).finally(()=>{
  shell.dataset.layoutReady='';
  shell.dataset.appReady='';
});
