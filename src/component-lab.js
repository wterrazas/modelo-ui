function banparaComponentLab(view, page, {card, copy}) {
  const button = (title, attrs = '') => `<button type="button" class="btn" ${attrs}>${title}</button>`;
  const tones = [
    ['primary','Primário'],['secondary','Secundário'],['success','Sucesso'],['danger','Perigo'],
    ['warning','Aviso'],['info','Informação'],['light','Claro'],['dark','Escuro']
  ];
  const toneOptions = (allowed=tones)=>allowed.map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
  const status = '<p role="status" id="demo-status"></p>';
  const units = ['Atendimento','Operações','Tecnologia'];
  const groups = ['Solicitação recebida','Dados conferidos','Parecer publicado','Entrega confirmada'];
  const menuChoices = [
    ['example','Menu padrão'], ['link','Gatilho como link'], ['variant','Botão secundário'],
    ['split','Botão dividido'], ['size','Botão compacto'], ['direction','Direções'],
    ['items','Itens do menu'], ['active','Link ativo'], ['disabled','Link desabilitado'],
    ['align','Alinhamento ao fim'], ['header','Cabeçalho'], ['divider','Divisor'], ['form','Formulário']
  ];
  const menuExamples = () => `<fieldset class="lab-menu-examples"><legend>Variantes de menu</legend>
    <label class="lab-field">Variante<select id="demo-menu-variant">${menuChoices.map(([value,title]) =>
      `<option value="${value}">${title}</option>`).join('')}</select></label>
    <label class="lab-field" id="demo-menu-direction-control" hidden>Direção
      <select id="demo-menu-direction"><option value="down">Abaixo</option><option value="up">Acima</option>
      <option value="start">Início</option><option value="end">Fim</option></select>
    </label><div class="lab-menu-stage" id="demo-menu-stage"></div></fieldset>`;
  const demos = {
    alertas: () => `<div class="alert info lab-notice" id="demo-notice"><p><span aria-hidden="true" class="lab-alert-symbol">ℹ</span> O catálogo de demonstrações foi atualizado.</p>${button('Dispensar','id="demo-dismiss"')}</div>
      ${button('Mostrar aviso','id="demo-restore" hidden')}${status}
      <label class="lab-field">Tom do aviso <select id="demo-alert-tone">${toneOptions()}</select></label>
      <label><input type="checkbox" id="demo-alert-icon"> Mostrar ícone</label>
      <div class="lab-tone-sample" id="demo-alert-preview" data-tone="primary"><p><span aria-hidden="true" id="demo-alert-symbol" hidden></span> Confira os dados antes de concluir.</p></div>
      <div class="library-stack lab-alert-examples">
        <p class="alert info">Informação. Consulte a fila de atendimento.</p>
        <p class="alert success">Sucesso. A conferência foi concluída.</p>
        <p class="alert warn">Atenção. O prazo vence hoje.</p>
        <p class="alert danger">Erro. O registro precisa de correção.</p>
        <section class="alert info" aria-labelledby="lab-alert-detail-title">
          <h2 id="lab-alert-detail-title">Preparar uma solicitação</h2>
          <p>Confira os dados fictícios antes de enviar.</p><a href="#/validacao">Abrir formulário de validação</a>
        </section>
      </div>`,
    badges: () => `<label class="lab-field">Situação <select id="demo-select"><option value="pending">Pendente</option><option value="review">Em análise</option>
      <option value="done">Concluído</option></select></label>
      <label class="lab-field">Acabamento <select id="demo-badge-style"><option value="soft">Sutil</option><option value="solid">Sólido</option></select></label>
      <label class="lab-field">Tom do badge <select id="demo-badge-tone"><option value="auto">Da situação</option>${toneOptions()}</select></label>
      <label><input id="demo-badge-round" type="checkbox"> Formato em cápsula</label><p>Solicitação fictícia <span class="badge warn" id="demo-badge">Pendente</span></p>${status}`,
    cards: () => `<div class="library-grid" id="demo-cards">${units.map((unit,index) => card(unit,
      `<p class="library-stat">${[14,21,6][index]}</p><p>Solicitações fictícias em aberto.</p><a href="#/consulta">Abrir consulta</a>`)).join('')}</div>`,
    recolhimento: () => `<a class="btn secondary" id="demo-toggle-link" href="#demo-panel" role="button" aria-expanded="false" aria-controls="demo-panel">Alternar critérios pelo link</a> ${button('Mostrar critérios','id="demo-toggle" aria-expanded="false" aria-controls="demo-panel"')}
      <div id="demo-panel" class="lab-preview" hidden><p>Conferência do formulário e análise dos dados fictícios.</p><a href="#/validacao">Experimentar validação</a></div>
      <div class="library-row">
        ${button('Alternar orientações','data-collapse="demo-guidelines" aria-expanded="false" aria-controls="demo-guidelines"')}
        ${button('Alternar prazos','data-collapse="demo-deadlines" aria-expanded="false" aria-controls="demo-deadlines"')}
        ${button('Alternar os dois painéis','id="demo-collapse-all" aria-controls="demo-guidelines demo-deadlines"')}
      </div>
      <p id="demo-guidelines" hidden>Revise a documentação antes de enviar.</p>
      <p id="demo-deadlines" hidden>O prazo fictício é de dois dias úteis.</p>
      ${status}`,
    menus: () => `<details id="demo-dropdown"><summary>Ações da solicitação</summary><div class="lab-menu">
      ${button('Copiar protocolo','data-action="copy"')}${button('Marcar para revisão','data-action="review"')}
      <a href="#/consulta">Abrir consulta</a></div></details>${menuExamples()}${status}`,
    abas: () => `<label class="lab-field">Estilo das abas <select id="demo-tab-style"><option value="basic">Básicas</option><option value="pills">Cápsulas</option></select></label>
      <div class="library-row lab-tabs" role="tablist" aria-label="Dados da solicitação">
      ${['Resumo','Histórico','Orientações'].map((item,index)=>`<button type="button" class="btn secondary" role="tab" id="demo-tab-${index}"
      aria-selected="${index===0}" aria-controls="demo-tabpanel-${index}" tabindex="${index===0?0:-1}">${item}</button>`).join('')}</div>
      ${['Solicitação de demonstração em análise.','Dados recebidos e conferidos.','Use o formulário em etapas para criar uma solicitação fictícia.'].map((body,index)=>
        `<div class="lab-preview" role="tabpanel" id="demo-tabpanel-${index}" aria-labelledby="demo-tab-${index}" tabindex="0" ${index?'hidden':''}><p>${body}</p></div>`).join('')}`,
    gaveta: () => `<label>Posição da gaveta <select id="demo-drawer-placement">
      <option value="right">Direita</option><option value="left">Esquerda</option><option value="top">Topo</option><option value="bottom">Base</option></select></label>
      <label><input id="demo-drawer-static" type="checkbox"> Fundo estático</label>
      <label class="lab-field">Fundo e rolagem <select id="demo-drawer-backdrop">
      <option value="modal">Com fundo e rolagem bloqueada</option><option value="scroll">Com fundo e rolagem da página</option>
      <option value="plain">Sem fundo e com rolagem da página</option></select></label>
      ${button('Abrir detalhes','id="demo-drawer-open" aria-haspopup="dialog"')}
      <dialog class="lab-drawer" id="demo-drawer" aria-labelledby="demo-drawer-title"><h2 id="demo-drawer-title">Solicitação fictícia</h2>
      <p>Protocolo DEMO-0042. Fila de atendimento.</p><a href="#/consulta" id="demo-drawer-link">Abrir consulta</a>
      <form method="dialog"><button class="btn secondary" autofocus>Fechar painel</button></form></dialog>`,
    paginacao: () => `<div class="library-row">
      <label>Aparência <select id="demo-page-style"><option value="text">Texto</option><option value="icon">Ícones</option></select></label>
      <label>Tamanho <select id="demo-page-size"><option value="normal">Normal</option><option value="small">Compacto</option><option value="large">Grande</option></select></label>
      <label>Alinhamento <select id="demo-page-align"><option value="start">Início</option><option value="center">Centro</option><option value="end">Fim</option></select></label></div>
      <ol id="demo-items" aria-label="Solicitações"></ol><div class="library-row lab-pagination" role="navigation" aria-label="Paginação de solicitações">
      ${button('Anterior','id="demo-prev"')}${[1,2,3,4].map(number=>
      button(String(number), `data-page-number="${number}" aria-label="Página ${number}"`)).join('')}
      ${button('Próxima','id="demo-next"')}</div><p id="demo-page" role="status"></p>`,
    progresso: () => `<label for="demo-progress">Andamento do checklist</label>
      <progress id="demo-progress" max="4" value="0"></progress>
      <label class="lab-field">Variação da barra <select id="demo-progress-variant">
        <option value="basic">Básica</option><option value="label">Rótulo no preenchimento</option>
        <option value="height">Altura ampliada</option><option value="colored">Cor de sucesso</option>
        <option value="multiple">Duas séries na mesma barra</option><option value="striped">Listrada</option>
        <option value="animated">Listrada em movimento</option></select></label>
      <label class="lab-field">Cor do preenchimento <select id="demo-progress-tone">${toneOptions(tones.filter(([name])=>!['secondary','light','dark'].includes(name)))}</select></label>
      <div class="lab-progress-example" role="progressbar" aria-label="Exemplo de andamento" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span class="lab-progress-fill"></span><span class="lab-progress-secondary" hidden></span>
      </div>
      <fieldset><legend>Etapas concluídas</legend>${groups.map(item=>`<label><input type="checkbox"> ${item}</label>`).join('')}</fieldset>${status}`,
    carregamento: () => `<label class="lab-field">Indicador <select id="demo-spinner-kind">
      <option value="ring">Circular</option><option value="grow">Expansão</option></select></label>
      <label class="lab-field">Cor do indicador <select id="demo-spinner-color">${toneOptions()}</select></label>
      <label><input type="checkbox" id="demo-spinner-small"> Indicador compacto</label>
      <div class="library-row">
        <button type="button" class="btn" id="demo-load"><span class="lab-spinner lab-spinner-button" hidden aria-hidden="true"></span><span>Simular carregamento</span></button>
        ${button('Cancelar','id="demo-stop" disabled')}
      </div><div id="demo-loading" aria-hidden="true" hidden class="lab-spinner"></div>${status}`,
     'linha-tempo': () => `<label class="lab-field">Disposição <select id="demo-timeline-layout">
      <option value="vertical">Vertical</option><option value="zigzag">Alternada com mídia</option></select></label><label><input type="checkbox" id="demo-timeline-media"> Mostrar imagem da conferência</label><label class="lab-field">Filtrar <select id="demo-timeline-filter"><option value="all">Todas as etapas</option>
      <option value="done">Concluídas</option><option value="pending">Pendentes</option></select></label>
      <ol class="lab-timeline" data-layout="vertical">${groups.map((item,index)=>`<li data-state="${index<2?'done':'pending'}"><strong>${item}</strong>
      <p>${index<2?'Concluída em <time datetime="2026-12-02">2 de dezembro de 2026</time>': 'Pendente'}</p>${index===1?'<figure id="demo-timeline-image" class="ui-figure" hidden><img src="media/formularios.png" alt="Resumo do formulário de conferência"><figcaption>Dados da solicitação revisados.</figcaption></figure>':''}</li>`).join('')}</ol>${status}`,
    arvore: () => `<label class="lab-field">Variante da árvore <select id="demo-tree-mode">
      <option value="basic">Básica</option><option value="stripe">Listrada</option>
      <option value="select">Com seleção</option><option value="combined">Listrada com seleção</option>
      </select></label><div class="library-row">${button('Expandir tudo','id="demo-expand"')}${button('Recolher tudo','id="demo-contract"')}</div>
      <ul class="lab-tree" data-mode="basic"><li><details><summary>Biblioteca</summary><ul><li><details><summary>Formulários</summary><ul>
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
      const tone=$('#demo-alert-tone'), icon=$('#demo-alert-icon'), symbol=$('#demo-alert-symbol');
      const draw=()=>{
        $('#demo-alert-preview').dataset.tone=tone.value;
        symbol.textContent={success:'✓',danger:'×',warning:'!',info:'ℹ'}[tone.value] || '●';
        symbol.hidden=!icon.checked;
      };
      tone.onchange=icon.onchange=draw;
      draw();
    },
    badges() {
      const select=$('#demo-select'), badge=$('#demo-badge');
      const style=$('#demo-badge-style'), round=$('#demo-badge-round'), tone=$('#demo-badge-tone');
      function draw(){
        badge.textContent=select.selectedOptions[0].textContent;
        badge.className='badge '+{pending:'warn',review:'blue',done:''}[select.value];
        badge.dataset.style=style.value;
        badge.dataset.tone=tone.value;
        badge.dataset.round=String(round.checked);
        announce('Situação atualizada para '+badge.textContent+'.');
      }
      select.onchange=style.onchange=round.onchange=tone.onchange=draw;
      draw();
    },
    recolhimento() {
      const control=$('#demo-toggle'), panel=$('#demo-panel');
      const linkControl=$('#demo-toggle-link');
      control.onclick=linkControl.onclick=event=>{
        event.preventDefault();
        panel.hidden=!panel.hidden;
        control.textContent=panel.hidden?'Mostrar critérios':'Ocultar critérios';
        control.setAttribute('aria-expanded',String(!panel.hidden));
        linkControl.setAttribute('aria-expanded',String(!panel.hidden));
      };
      linkControl.onkeydown=event=>{
        if(event.key===' '){event.preventDefault();linkControl.click();}
      };
      const actions=all('[data-collapse]');
      const targets=actions.map(action=>$('#'+action.dataset.collapse));
      function updateTarget(index,open){
        targets[index].hidden=!open;
        actions[index].setAttribute('aria-expanded',String(open));
      }
      actions.forEach((action,index)=>{action.onclick=()=>{
        updateTarget(index,targets[index].hidden);
        announce(targets[index].hidden?'Painel recolhido.':'Painel aberto.');
      };});
      $('#demo-collapse-all').onclick=()=>{
        const open=targets.some(target=>target.hidden);
        targets.forEach((_,index)=>updateTarget(index,open));
        announce(open?'Dois painéis abertos.':'Dois painéis recolhidos.');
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
      const variant = $('#demo-menu-variant');
      const direction = $('#demo-menu-direction');
      const stage = $('#demo-menu-stage');
      function draw() {
        const kind = variant.value;
        $('#demo-menu-direction-control').hidden = kind !== 'direction';
        const title = kind==='split'?'Abrir opções':'Ações de exemplo';
        const trigger = kind==='link'
          ? `<a href="#demo-menu-preview" aria-controls="demo-menu-preview" aria-expanded="false">${title}</a>`
          : button(title, `aria-controls="demo-menu-preview" aria-expanded="false"`);
        stage.dataset.variant = kind;
        stage.dataset.direction = kind==='direction'?direction.value:'down';
        stage.innerHTML = `<div class="lab-menu-trigger">${kind==='split'?button('Revisar agora','data-menu-primary'):''}${trigger}</div>
          <div id="demo-menu-preview" class="lab-menu-preview" hidden>
            ${kind==='header'?'<strong>Solicitação fictícia</strong>':''}
            <a href="#/consulta"${kind==='active'?' aria-current="true"':''}>Abrir consulta</a>
            ${kind==='divider'?'<hr>':''}
            ${kind==='disabled'?'<a role="link" aria-disabled="true">Exportação indisponível</a>':''}
            ${button('Marcar para revisão','data-menu-review')}
            ${kind==='form'?'<form><label class="lab-field">Código fictício<input required></label><button class="btn">Aplicar código</button></form>':''}
          </div>`;
        const control = stage.querySelector('[aria-controls]');
        const panel = $('#demo-menu-preview');
        function set(open) {
          panel.hidden = !open;
          control.setAttribute('aria-expanded', String(open));
          if (!open) control.focus();
        }
        control.onclick = event => { event.preventDefault(); set(panel.hidden); };
        stage.onkeydown = event => {
          if (event.key==='Escape' && !panel.hidden) { event.preventDefault(); set(false); }
          else menuKeys(event);
        };
        function menuKeys(event) {
          if(panel.hidden || !['ArrowDown','ArrowUp'].includes(event.key) || event.target.closest('form')) return;
          const actions=[...panel.querySelectorAll('a[href], button[data-menu-review]')];
          const current=actions.indexOf(document.activeElement);
          const step=event.key==='ArrowDown'?1:-1;
          const next=current===-1?(step===1?0:actions.length-1):(current+step+actions.length)%actions.length;
          event.preventDefault();
          actions[next].focus();
        }
        const review = () => { announce('Solicitação marcada para revisão.'); set(false); };
        stage.querySelector('[data-menu-review]').onclick = review;
        const primary = stage.querySelector('[data-menu-primary]');
        if (primary) primary.onclick = () => announce('Solicitação marcada para revisão.');
        const form = stage.querySelector('form');
        if (form) form.onsubmit = event => {
          event.preventDefault();
          announce('Código fictício aplicado.');
          set(false);
        };
      }
      variant.onchange = direction.onchange = draw;
      draw();
    },
    abas() {
      const tabs=all('[role=tab]');
      const style=$('#demo-tab-style');
      style.onchange=()=>{$('.lab-tabs').dataset.style=style.value;};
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
      const placement=$('#demo-drawer-placement'), fixed=$('#demo-drawer-static'), backdrop=$('#demo-drawer-backdrop');
      trigger.onclick=()=>{
        dialog.dataset.placement=placement.value;
        dialog.dataset.backdrop=backdrop.value;
        dialog.setAttribute('closedby',fixed.checked?'none':backdrop.value==='plain'?'closerequest':'any');
        if(backdrop.value==='plain') {
          dialog.show();
          dialog.querySelector('[autofocus]').focus();
        } else dialog.showModal();
      };
      dialog.addEventListener('cancel',event=>{if(fixed.checked)event.preventDefault();});
      $('#demo-drawer-link').onclick=()=>dialog.close();
      dialog.onclose=()=>{if(trigger.isConnected) trigger.focus();};
    },
    paginacao() {
      let page=0;
      const pageCount=4, pageSize=3;
      const previous=$('#demo-prev'), next=$('#demo-next'), items=$('#demo-items');
      const style=$('#demo-page-style'), size=$('#demo-page-size'), align=$('#demo-page-align');
      const controls=$('.lab-pagination'), numbers=all('[data-page-number]');
      function configure(){
        previous.textContent=style.value==='icon'?'‹':'Anterior';
        next.textContent=style.value==='icon'?'›':'Próxima';
        previous.setAttribute('aria-label','Anterior');
        next.setAttribute('aria-label','Próxima');
        controls.dataset.size=size.value;
        controls.dataset.align=align.value;
      }
      style.onchange=size.onchange=align.onchange=configure;
      configure();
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
        for (const [index,control] of numbers.entries()) {
          if(index===page) control.setAttribute('aria-current','page');
          else control.removeAttribute('aria-current');
        }
      }
      previous.onclick=()=>{page--;draw();if(previous.disabled)next.focus();};
      next.onclick=()=>{page++;draw();if(next.disabled)previous.focus();};
      for (const [index,control] of numbers.entries()) control.onclick=()=>{page=index;draw();};
      draw();
    },
    progresso() {
      const checks=all('input[type=checkbox]');
      const variant=$('#demo-progress-variant'), example=$('.lab-progress-example');
      const fill=$('.lab-progress-fill'), secondary=$('.lab-progress-secondary'), tone=$('#demo-progress-tone');
      const draw=()=>{
        const complete=checks.filter(check=>check.checked).length;
        $('#demo-progress').value=complete;
        const percent=complete*25, multiple=variant.value==='multiple';
        example.dataset.variant=variant.value;
        example.dataset.tone=tone.value;
        example.setAttribute('aria-valuenow',String(percent));
        if(multiple)example.setAttribute('aria-valuetext',`${percent}% concluído: ${Math.min(50,percent)}% da primeira série e ${Math.max(0,percent-50)}% da segunda`);
        else example.removeAttribute('aria-valuetext');
        fill.style.width=(multiple?Math.min(50,percent):percent)+'%';
        secondary.hidden=!multiple;
        secondary.style.width=Math.max(0,percent-50)+'%';
        fill.textContent=variant.value==='label' && percent ? percent+'%' : '';
        announce(`${complete} de ${checks.length} etapas concluídas.`);
      };
      checks.forEach(check=>{check.onchange=draw;});
      variant.onchange=()=>{
        if(variant.value==='colored')tone.value='success';
        draw();
      };
      tone.onchange=draw;
      draw();
    },
    carregamento() {
      let timer;
      const load=$('#demo-load'), stop=$('#demo-stop'), spinner=$('#demo-loading');
      const buttonSpinner=load.querySelector('.lab-spinner');
      const kind=$('#demo-spinner-kind'), color=$('#demo-spinner-color'), small=$('#demo-spinner-small');
      function draw(){
        spinner.dataset.kind=kind.value;
        spinner.dataset.color=color.value;
        spinner.dataset.tone=color.value;
        spinner.dataset.small=String(small.checked);
      }
      kind.onchange=color.onchange=small.onchange=draw;
      draw();
      function finish(message) {
        clearTimeout(timer);
        if (!lab.isConnected) return;
        spinner.hidden=buttonSpinner.hidden=true;
        load.removeAttribute('aria-busy');
        load.disabled=false;
        if (document.activeElement===stop) load.focus();
        stop.disabled=true;
        announce(message);
      }
      load.onclick=()=>{
        spinner.hidden=buttonSpinner.hidden=false;
        load.setAttribute('aria-busy','true');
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
      const layout=$('#demo-timeline-layout'), media=$('#demo-timeline-media');
      layout.onchange=()=>{
        $('.lab-timeline').dataset.layout=layout.value;
        media.checked=layout.value==='zigzag';
        media.dispatchEvent(new Event('change'));
      };
      media.onchange = event => { $('#demo-timeline-image').hidden = !event.target.checked; };
      filter.onchange=()=>{
        for (const item of items) item.hidden=filter.value!=='all' && item.dataset.state!==filter.value;
        announce(items.filter(item=>!item.hidden).length+' etapa(s) exibida(s).');
      };
    },
    arvore() {
      const tree = $('.lab-tree');
      const mode = $('#demo-tree-mode');
      const nodes=all('.lab-tree li');
      for (const node of nodes) {
        const heading = node.querySelector(':scope > a,:scope > details > summary');
        const choice = document.createElement('label');
        choice.className = 'lab-tree-choice';
        const check = document.createElement('input');
        check.type = 'checkbox';
        choice.append(check, ' Selecionar ' + heading.textContent);
        node.prepend(choice);
      }
      const checkbox = node => node.querySelector(':scope > .lab-tree-choice input');
      const descendants = node => [...node.querySelectorAll('li > .lab-tree-choice input')].filter(input=>input!==checkbox(node));
      tree.onchange=event=>{
        const input=event.target;
        const node=input.closest('li');
        if(!node || input.type!=='checkbox') return;
        for(const child of descendants(node)){child.checked=input.checked;child.indeterminate=false;}
        for(let parent=node.parentElement.closest('li');parent;parent=parent.parentElement.closest('li')){
          const check=checkbox(parent);
          const children=descendants(parent);
          check.checked=children.every(child=>child.checked);
          check.indeterminate=!check.checked && children.some(child=>child.checked || child.indeterminate);
        }
      };
      mode.onchange = () => { tree.dataset.mode = mode.value; };

      for (const [selector,open] of [['#demo-expand',true],['#demo-contract',false]]) $(selector).onclick=()=>{
        for (const branch of all('details')) branch.open=open;
      };
    }
  };
  interactions[page.id]?.();
}
