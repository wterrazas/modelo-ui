'use strict';

if (routeName==='erro-404' || routeName==='erro-500') {
  const size = ()=>application.style.setProperty('--navigation-host-height',window.parent.innerHeight+'px');
  size();
  window.parent.addEventListener('resize',size);
  window.addEventListener('pagehide',()=>window.parent.removeEventListener('resize',size),{once:true});
}
const retry=find('[data-error-retry]');
retry?.addEventListener('click',()=>{
  liveMessage('Nova tentativa registrada. Esta página demonstra uma falha simulada.',retry);
});

if (routeName==='associacoes') {
  const associations = loadLocal('team-associations',[]);
  for (const action of application.querySelectorAll('[data-association]')) {
    const name=action.textContent.trim();
    action.setAttribute('aria-pressed',String(associations.includes(name)));
    action.addEventListener('click',()=>{
      const index=associations.indexOf(name);
      const updated=index<0 ? [...associations,name] : associations.filter((_,i)=>i!==index);
      if (storeLocal('team-associations',updated,action)) {
        associations.splice(0,associations.length,...updated);
        action.setAttribute('aria-pressed',String(index<0));
        liveMessage(index<0 ? 'Associação demonstrativa registrada.' : 'Associação demonstrativa removida.',action);
      }
    });
  }
}

if (routeName==='convites') {
  const form=find('[data-invitation-form]');
  const field=form.querySelector('input');
  const list=find('#convites-registrados');
  const invitationLink=find('[data-invitation-link]');
  const url=new URL('../',location.href);
  url.hash='/convites';
  invitationLink.value=url.href;
  const invitations=loadLocal('team-invitations',[]);
  function renderInvitations() {
    list.replaceChildren(...invitations.map(address=>{
      const row=document.createElement('li');
      row.textContent=address+' · Convite simulado';
      return row;
    }));
  }
  renderInvitations();
  form.addEventListener('submit',()=>{
    const address=field.value.trim().toLowerCase();
    if (invitations.includes(address)) {
      liveMessage('Este convite já está registrado.',form);
      return;
    }
    if (storeLocal('team-invitations',[...invitations,address],form)) {
      invitations.push(address);
      renderInvitations();
      form.reset();
      liveMessage('Convite registrado nesta demonstração.',form);
    }
  });
  for (const action of application.querySelectorAll('[data-invite-provider]')) {
    action.addEventListener('click',()=>liveMessage('Compartilhamento externo disponível apenas como demonstração.',action));
  }
  find('[data-invite-copy]').addEventListener('click',async()=>{
    const container=invitationLink.closest('.modal-body');
    let status=container.querySelector('[role="status"]');
    if (!status) {
      status=document.createElement('p');
      status.className='mb-0 mt-2';
      status.setAttribute('role','status');
      container.append(status);
    }
    try {
      await navigator.clipboard.writeText(invitationLink.value);
      status.textContent='Link copiado.';
    } catch {
      invitationLink.select();
      status.textContent='Link selecionado para copiar.';
    }
  });
}

if (routeName==='privacidade') {
  const toc=find('#terms-sidebar');
  for (const anchor of toc.querySelectorAll('a')) {
    const heading=document.getElementById(anchor.hash.slice(1));
    heading.tabIndex=-1;
    anchor.addEventListener('click',event=>{
      event.preventDefault();
      for (const current of toc.querySelectorAll('[aria-current]')) current.removeAttribute('aria-current');
      anchor.setAttribute('aria-current','location');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start'});
    });
  }
}

application.dataset.navigationPageReady='';
