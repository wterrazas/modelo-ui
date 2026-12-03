function banparaComponentLab(view, page, {card, copy}) {
  const button = (title, attrs = '') => `<button type="button" class="btn" ${attrs}>${title}</button>`;
  const status = '<p role="status" id="demo-status"></p>';
  const units = ['Atendimento','Operações','Tecnologia'];
  const groups = ['Solicitação recebida','Dados conferidos','Parecer publicado','Entrega confirmada'];
  const demos = {
    alertas: () => `<div class="alert info lab-notice" id="demo-notice"><p>O catálogo de demonstrações foi atualizado.</p>${button('Dispensar','id="demo-dismiss"')}</div>
      ${button('Mostrar aviso','id="demo-restore" hidden')}${status}`,
    badges: () => `<label class="lab-field">Situação <select id="demo-select"><option value="pending">Pendente</option><option value="review">Em análise</option>
      <option value="done">Concluído</option></select></label><p>Solicitação fictícia <span class="badge warn" id="demo-badge">Pendente</span></p>${status}`,
    cards: () => `<div class="library-grid">${units.map((unit,index) => card(unit,
      `<p class="library-stat">${[14,21,6][index]}</p><p>Solicitações fictícias em aberto.</p><a href="#/consulta">Abrir consulta</a>`)).join('')}</div>`,
    recolhimento: () => `${button('Mostrar critérios','id="demo-toggle" aria-expanded="false" aria-controls="demo-panel"')}
      <div id="demo-panel" class="lab-preview" hidden><p>Conferência do formulário e análise dos dados fictícios.</p><a href="#/validacao">Experimentar validação</a></div>`,
    menus: () => `<details id="demo-dropdown"><summary>Ações da solicitação</summary><div class="lab-menu">
      ${button('Copiar protocolo','data-action="copy"')}${button('Marcar para revisão','data-action="review"')}
      <a href="#/consulta">Abrir consulta</a></div></details>${status}`,
    abas: () => `<div class="library-row lab-tabs" role="tablist" aria-label="Dados da solicitação">
      ${['Resumo','Histórico','Orientações'].map((item,index)=>`<button type="button" class="btn secondary" role="tab" id="demo-tab-${index}"
      aria-selected="${index===0}" aria-controls="demo-tabpanel-${index}" tabindex="${index===0?0:-1}">${item}</button>`).join('')}</div>
      ${['Solicitação de demonstração em análise.','Dados recebidos e conferidos.','Use o formulário em etapas para criar uma solicitação fictícia.'].map((body,index)=>
        `<div class="lab-preview" role="tabpanel" id="demo-tabpanel-${index}" aria-labelledby="demo-tab-${index}" tabindex="0" ${index?'hidden':''}><p>${body}</p></div>`).join('')}`,
    gaveta: () => `${button('Abrir detalhes','id="demo-drawer-open"')}
      <dialog class="lab-drawer" id="demo-drawer" aria-labelledby="demo-drawer-title"><h2 id="demo-drawer-title">Solicitação fictícia</h2>
      <p>Protocolo DEMO-0042. Fila de atendimento.</p><a href="#/consulta" id="demo-drawer-link">Abrir consulta</a>
      <form method="dialog"><button class="btn secondary" autofocus>Fechar painel</button></form></dialog>`,
    paginacao: () => `<ol id="demo-items" aria-label="Solicitações"></ol><div class="library-row" role="navigation" aria-label="Paginação de solicitações">
      ${button('Anterior','id="demo-prev"')}<span id="demo-page" role="status"></span>${button('Próxima','id="demo-next"')}</div>`,
    progresso: () => `<label for="demo-progress">Andamento do checklist</label>
      <progress id="demo-progress" max="4" value="0"></progress>
      <fieldset><legend>Etapas concluídas</legend>${groups.map(item=>`<label><input type="checkbox"> ${item}</label>`).join('')}</fieldset>${status}`,
    carregamento: () => `${button('Simular carregamento','id="demo-load"')} ${button('Cancelar','id="demo-stop" disabled')}
      <div id="demo-loading" aria-hidden="true" hidden class="lab-spinner"></div>${status}`,
    'linha-tempo': () => `<label class="lab-field">Filtrar <select id="demo-timeline-filter"><option value="all">Todas as etapas</option>
      <option value="done">Concluídas</option><option value="pending">Pendentes</option></select></label>
      <ol class="lab-timeline">${groups.map((item,index)=>`<li data-state="${index<2?'done':'pending'}"><strong>${item}</strong>
      <p>${index<2?'Concluída em <time datetime="2026-12-02">2 de dezembro de 2026</time>':'Pendente'}</p></li>`).join('')}</ol>${status}`,
    arvore: () => `<div class="library-row">${button('Expandir tudo','id="demo-expand"')}${button('Recolher tudo','id="demo-contract"')}</div>
      <ul class="lab-tree"><li><details><summary>Biblioteca</summary><ul><li><details><summary>Formulários</summary><ul>
      <li><a href="#/campos">Controles de formulário</a></li><li><a href="#/wizard">Formulário em etapas</a></li>
      </ul></details></li><li><a href="#/tabelas">Data Grid</a></li></ul></details></li>
      <li><details><summary>Aplicações</summary><ul><li><a href="#/kanban">Kanban</a></li><li><a href="#/calendario">Calendário</a></li></ul></details></li></ul>`
  };
  view.insertAdjacentHTML('beforeend',`<section class="card pad"><div class="lab component-lab">${demos[page.id]()}</div></section>`);
  const lab = view.querySelector('.component-lab');
  const $ = selector => lab.querySelector(selector);
  const all = selector => [...lab.querySelectorAll(selector)];
  const announce = message => {$('#demo-status').textContent=message;};

  const interactions = {
    alertas() {
      const notice=$('#demo-notice'), restore=$('#demo-restore'), dismiss=$('#demo-dismiss');
      dismiss.onclick=()=>{restore.hidden=false;notice.hidden=true;restore.focus();announce('Aviso dispensado.');};
      restore.onclick=()=>{notice.hidden=false;restore.hidden=true;dismiss.focus();announce('Aviso restaurado.');};
    },
    badges() {
      const select=$('#demo-select'), badge=$('#demo-badge');
      select.onchange=()=>{
        badge.textContent=select.selectedOptions[0].textContent;
        badge.className='badge '+{pending:'warn',review:'blue',done:''}[select.value];
        announce('Situação atualizada para '+badge.textContent+'.');
      };
    },
    recolhimento() {
      const control=$('#demo-toggle'), panel=$('#demo-panel');
      control.onclick=()=>{
        panel.hidden=!panel.hidden;
        control.textContent=panel.hidden?'Mostrar critérios':'Ocultar critérios';
        control.setAttribute('aria-expanded',String(!panel.hidden));
      };
    },
    menus() {
      const details=$('#demo-dropdown'), trigger=details.querySelector('summary');
      const close=()=>{details.open=false;trigger.focus();};
      details.onkeydown=event=>{if(event.key==='Escape' && details.open){event.preventDefault();close();}};
      for (const action of all('[data-action]')) action.onclick=()=>{
        if(action.dataset.action==='copy') copy('DEMO-0042');
        else announce('Solicitação marcada para revisão.');
        close();
      };
    },
    abas() {
      const tabs=all('[role=tab]');
      function select(index, focus) {
        for (const [position,tab] of tabs.entries()) {
          const active=position===index;
          tab.setAttribute('aria-selected',String(active));
          tab.tabIndex=active?0:-1;
          $('#'+tab.getAttribute('aria-controls')).hidden=!active;
        }
        if (focus) tabs[index].focus();
      }
      for (const [index,tab] of tabs.entries()) {
        tab.onclick=()=>select(index,false);
        tab.onkeydown=event=>{
          const next={ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
          if (next===undefined) return;
          event.preventDefault();
          select(next,true);
        };
      }
    },
    gaveta() {
      const dialog=$('#demo-drawer'), trigger=$('#demo-drawer-open');
      trigger.onclick=()=>dialog.showModal();
      $('#demo-drawer-link').onclick=()=>dialog.close();
      dialog.onclose=()=>{if(trigger.isConnected) trigger.focus();};
    },
    paginacao() {
      let page=0;
      const pageCount=4, pageSize=3;
      const previous=$('#demo-prev'), next=$('#demo-next'), items=$('#demo-items');
      function draw() {
        items.start=page*pageSize+1;
        items.replaceChildren(...Array.from({length:pageSize},(_,offset)=>{
          const item=document.createElement('li');
          item.textContent='Solicitação fictícia '+(items.start+offset);
          return item;
        }));
        $('#demo-page').textContent=`Página ${page+1} de ${pageCount}`;
        previous.disabled=page===0;
        next.disabled=page+1===pageCount;
      }
      previous.onclick=()=>{page--;draw();if(previous.disabled)next.focus();};
      next.onclick=()=>{page++;draw();if(next.disabled)previous.focus();};
      draw();
    },
    progresso() {
      const checks=all('input[type=checkbox]');
      const draw=()=>{
        const complete=checks.filter(check=>check.checked).length;
        $('#demo-progress').value=complete;
        announce(`${complete} de ${checks.length} etapas concluídas.`);
      };
      checks.forEach(check=>{check.onchange=draw;});
      draw();
    },
    carregamento() {
      let timer;
      const load=$('#demo-load'), stop=$('#demo-stop'), spinner=$('#demo-loading');
      function finish(message) {
        clearTimeout(timer);
        if (!lab.isConnected) return;
        spinner.hidden=true;
        load.disabled=false;
        if (document.activeElement===stop) load.focus();
        stop.disabled=true;
        announce(message);
      }
      load.onclick=()=>{
        spinner.hidden=false;
        stop.disabled=false;
        stop.focus();
        load.disabled=true;
        announce('Carregando dados fictícios.');
        timer=setTimeout(()=>finish('Carregamento concluído.'),1400);
      };
      stop.onclick=()=>finish('Carregamento cancelado.');
    },
    'linha-tempo'() {
      const filter=$('#demo-timeline-filter'), items=all('[data-state]');
      filter.onchange=()=>{
        for (const item of items) item.hidden=filter.value!=='all' && item.dataset.state!==filter.value;
        announce(items.filter(item=>!item.hidden).length+' etapa(s) exibida(s).');
      };
    },
    arvore() {
      for (const [selector,open] of [['#demo-expand',true],['#demo-contract',false]]) $(selector).onclick=()=>{
        for (const branch of all('details')) branch.open=open;
      };
    }
  };
  interactions[page.id]?.();
}
