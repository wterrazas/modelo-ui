(() => {
  const view = document.querySelector('#library-view');
  const home = document.querySelector('#approved-home');
  const search = document.querySelector('#search');
  const results = document.querySelector('#results');
  const asset = async filename => {
    const response = await fetch(filename);
    if (!response.ok) throw new Error(filename + ' indisponível');
    return response.json();
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);
  function readStored(key) {
    return JSON.parse(localStorage.getItem('library-' + key));
  }
  const read = (key, fallback) => {
    try { return readStored(key) ?? fallback; }
    catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem('library-' + key, JSON.stringify(value)); return true; }
    catch { toast('Armazenamento local indisponível'); return false; }
  };
  const button = (title, attributes = '') => `<button type="button" class="btn" ${attributes}>${escape(title)}</button>`;
  const link = page => `<a href="${page.route}">${escape(page.title)}</a>`;
  const card = (title, inner, tools = '') => `<section class="card"><div class="head"><h2>${escape(title)}</h2>${tools}</div><div class="pad">${inner}</div></section>`;
  const field = (label, key, type = 'text', extra = 'required') =>
    `<div class="field"><label for="lib-${key}">${label}</label><input id="lib-${key}" name="${key}" type="${type}" ${extra}></div>`;
  const download = (filename, body, type) => {
    const url = URL.createObjectURL(new Blob([body], {type}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const csvField = value => {
    const content = String(value);
    const safe = /^[\s]*[=+@-]/.test(content) ? "'" + content : content;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const queries = selector => [...view.querySelectorAll(selector)];
  const one = selector => view.querySelector(selector);
  let pages, tokens, components, coverageData;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const themeControl = document.querySelector('#theme');
  const brand = document.querySelector('#sidebar .logo');
  const lightBrand = brand.getAttribute('src');
  const themeMode = () => read('theme-mode', load('mb-theme') === 'dark' ? 'dark' : 'light');
  function applyTheme(mode) {
    theme(mode === 'dark' || (mode === 'automatic' && systemDark.matches));
    const dark = document.body.classList.contains('dark');
    const brandSource = dark ? 'media/marca-banpara-escura.png' : lightBrand;
    if (brand.getAttribute('src') !== brandSource) brand.setAttribute('src', brandSource);
    themeControl.setAttribute('aria-pressed', String(dark));
    document.dispatchEvent(new CustomEvent('banpara:themechange',{detail:{mode,dark}}));
  }
  function setTheme(mode) {
    save('theme-mode', mode);
    applyTheme(mode);
    const select = one('#theme-mode');
    if (select) select.value = mode;
  }
  themeControl.onclick = () => setTheme(document.body.classList.contains('dark') ? 'light' : 'dark');
  window.addEventListener('message', event => {
    const themedFrame = one('.app-apresentacao-app');
    const mode = event.data?.modeloUiTheme;
    if (themedFrame && event.source === themedFrame.contentWindow && event.origin === location.origin &&
        ['light','dark','automatic'].includes(mode)) setTheme(mode);
  });
  systemDark.addEventListener('change', () => {
    if (themeMode() === 'automatic') applyTheme('automatic');
  });
  applyTheme(themeMode());

  const descriptions = {
    dashboard:'Acompanhe séries e indicadores com dados simulados.',
    records:'Pesquise, filtre, ordene e exporte registros demonstrativos.',
    form:'Preencha os campos e salve o exemplo neste navegador.',
    kanban:'Organize itens de trabalho entre etapas.',
    calendar:'Navegue entre meses e crie compromissos locais.',
    builder:'Monte uma página com blocos e exporte HTML.',
    auth:'Use dados fictícios para experimentar a validação do formulário.'
  };
  const sampleRecords = [
    'Conciliação diária','Atualização cadastral','Solicitação de acesso','Revisão de controles','Validação de relatório',
    'Suporte a agência','Atualização de inventário','Revisão de permissões','Solicitação de equipamento','Conferência de lançamentos',
    'Aprovação de cadastro','Relatório mensal','Análise de incidente','Treinamento interno','Verificação de dispositivos'
  ].map((name, index) => ({id:index+1,name,area:['Operações','Atendimento','Tecnologia'][index%3],
    status:['Pendente','Em análise','Concluído'][index%3]}));
  const statuses = ['Pendente','Em análise','Concluído'];

  function records(page) {
    const key = 'records-' + page.id;
    const validRows = rows=>Array.isArray(rows) && rows.every(row=>
      row && Number.isInteger(row.id) && ['name','area','status'].every(field=>typeof row[field]==='string'));
    const seed = ()=>sampleRecords.map(row=>({...row}));
    let source = read(key,null);
    if(!validRows(source))source=seed();
    const labels = {id:'Código',name:'Registro',area:'Área',status:'Situação'};
    const moveable = ['name','area','status'];
    const enhanced = Boolean(page.enhanced);
    const tickets = page.id==='chamados';
    const selected = new Set();
    const statusOptions = statuses.map(status=>`<option>${status}</option>`).join('');
    const areas = ['Operações','Atendimento','Tecnologia'];
    const preferences = enhanced ? read(key+'-preferences',{}) : {};
    const visibleColumns = {
      area: preferences.area !== false,
      status: preferences.status !== false
    };
    const preferredOrder = Array.isArray(preferences.columns)?preferences.columns.filter(column=>moveable.includes(column)):[];
    let columnOrder = [...new Set([...preferredOrder,...moveable])];
    const widths = Object.fromEntries(moveable.map(column=>{
      const width = Number(preferences.widths?.[column]);
      return [column,[144,208,272].includes(width)?width:column==='name'?208:144];
    }));
    let group = ['area','status'].includes(preferences.group)?preferences.group:'';
    let expanded = null;
    const fields = ()=>['id',...columnOrder.filter(column=>visibleColumns[column]!==false)];
    view.insertAdjacentHTML('beforeend', card('Registros demonstrativos', `
      <div class="library-row record-toolbar">
        <label>Pesquisar <input id="record-query" type="search"></label>
        <label>Situação <select id="record-status"><option value="">Todas</option>${statuses.map(s=>`<option>${s}</option>`).join('')}</select></label>
        ${button('Novo registro','id="record-new"')}
        <button type="button" class="btn secondary" id="record-export">Exportar CSV</button>
        ${enhanced || tickets?`<label>Área <select id="record-filter-area"><option value="">Todas</option>${areas.map(area=>`<option>${area}</option>`).join('')}</select></label>`:''}
        ${enhanced?`<label>Registros por página <select id="record-size"><option>5</option><option>10</option><option>15</option></select></label>
        `:''}
      </div>
      ${enhanced?`<details class="record-columns"><summary>Opções da tabela</summary>
      <div class="library-row record-exports">
        ${button('Exportar JSON','id="record-json"')}
        ${button('Imprimir resultados','id="record-print"')}
        ${button('Recarregar registros','id="record-refresh"')}
      </div>
      <div class="library-row">${[['area','Área'],['status','Situação']].map(([key,label])=>
        `<label><input type="checkbox" data-record-column="${key}" ${visibleColumns[key]?'checked':''}> ${label}</label>`).join('')}</div>
      <div class="library-row">
        <label>Coluna para configurar <select id="record-column-picker">${moveable.map(column=>`<option value="${column}">${labels[column]}</option>`).join('')}</select></label>
        ${button('Mover coluna para a esquerda','id="record-column-left"')}
        ${button('Mover coluna para a direita','id="record-column-right"')}
        <label>Largura da coluna <select id="record-column-width"><option value="144">Compacta</option><option value="208">Média</option><option value="272">Ampla</option></select></label>
        <label>Agrupar por <select id="record-group"><option value="">Sem agrupamento</option><option value="area">Área</option><option value="status">Situação</option></select></label>
      </div><p id="record-column-feedback" role="status"></p></details>
      <dialog id="record-bulk-dialog" aria-labelledby="record-bulk-title"><h2 id="record-bulk-title">Alterar situação da seleção?</h2>
      <p id="record-bulk-description"></p><form method="dialog" class="library-row">
      <button class="btn secondary" value="cancel" autofocus>Cancelar</button><button class="btn" value="apply">Aplicar alteração</button></form></dialog>`:''}
      <div class="library-table ${enhanced?'record-scroll':''}" ${enhanced || tickets?'tabindex="0" role="region" aria-label="Tabela de registros com rolagem"':''}><table><caption class="muted">Registros da demonstração</caption><thead><tr>
      </tr></thead><tbody id="record-rows"></tbody></table></div>
      <div class="library-row">${button('Anterior','id="record-prev"')}<span id="record-count" role="status"></span>${button('Próxima','id="record-next"')}${page.id==='tabela-avancada'?'<label>Página <select id="record-page-number"></select></label>':''}</div>
      ${tickets?'<p><a href="#/chamados-cards">Ver fila em cards</a></p>':''}
      ${enhanced?`      <div class="library-row record-bulk">
        <span id="record-selected" role="status"></span>
        ${button('Selecionar todos os resultados','id="record-select-all"')}
        ${button('Limpar seleção','id="record-clear"')}
        ${button('Exportar seleção','id="record-export-selection"')}
        <label>Nova situação <select id="record-bulk-status">${statusOptions}</select></label>
        ${button('Revisar alteração','id="record-bulk-open"')}
      </div>`:''}
      ${enhanced?'<p id="record-refresh-status" role="status"></p><p id="record-totals"></p><section class="record-print-only" id="record-print-sheet" aria-label="Resultados para impressão"></section>':''}
      <dialog id="record-dialog" aria-labelledby="record-title">
      <form id="record-form"><h2 id="record-title">Registro</h2>${field('Registro','record-name','text','required maxlength="120"')}
      <div class="field"><label for="record-area">Área</label><select id="record-area"><option>Operações</option><option>Atendimento</option><option>Tecnologia</option></select></div>
      <div class="field"><label for="record-edit-status">Situação</label><select id="record-edit-status">${statuses.map(label=>`<option>${label}</option>`).join('')}</select></div>
      <div class="library-row"><button class="btn">Salvar</button>${button('Cancelar','id="record-cancel"')}
      <button type="button" id="record-delete" class="btn danger">Excluir</button></div>
      </form></dialog>
      <dialog id="record-confirm" aria-labelledby="record-confirm-title"><h2 id="record-confirm-title">Excluir registro?</h2>
      <form method="dialog" class="library-row"><button class="btn secondary" value="cancel" autofocus>Cancelar</button><button class="btn danger" value="delete">Excluir registro</button></form></dialog>`));
    let offset = 0, order = 'id', direction = 1;
    let pageSize = [5,10,15].includes(preferences.pageSize) ? preferences.pageSize : 5;
    let editing = null;
    const editor = one('#record-dialog');
    const confirm = one('#record-confirm');
    const filtered = () => source.filter(row =>
      (!one('#record-status').value || row.status === one('#record-status').value)
      && (!(enhanced || tickets) || !one('#record-filter-area').value || row.area === one('#record-filter-area').value)
      && normalize(row.name + ' ' + row.area).includes(normalize(one('#record-query').value)))
      .sort((a,b) => (group ? a[group].localeCompare(b[group], 'pt-BR') : 0)
        || direction * String(a[order]).localeCompare(String(b[order]), 'pt-BR', {numeric:true}));
    function commit(next) {
      if (!save(key,next)) return false;
      source=next;
      return true;
    }
    function header() {
      const table=one('table:has(#record-rows)');
      table.tHead.rows[0].innerHTML=
        (enhanced?'<th scope="col" class="record-select-head"><input type="checkbox" id="record-select-page" aria-label="Selecionar registros desta página"></th>':'')+
        ['id',...columnOrder].map(column=>`<th scope="col" data-column="${column}" ${visibleColumns[column]===false?'hidden':''}
        ${enhanced && widths[column]?`style="width:${widths[column]}px;min-width:${widths[column]}px"`:''}>
        <button type="button" data-order="${column}">${labels[column]}</button></th>`).join('')+'<th scope="col">Ações</th>';
      const master=one('#record-select-page');
      if(master) master.onchange=()=>{
        for(const input of queries('[data-select-record]')) toggleSelection(Number(input.dataset.selectRecord),master.checked);
        updateSelection();
      };
      for(const control of queries('[data-order]')) control.onclick=()=>{
        direction=control.dataset.order===order?-direction:1;
        order=control.dataset.order;
        offset=0;
        draw();
      };
    }
    function toggleSelection(id,checked) {
      if(checked)selected.add(id);
      else selected.delete(id);
    }
    function updateSelection() {
      if (!enhanced) return;
      const pageChecks = queries('[data-select-record]');
      for (const input of pageChecks) input.checked = selected.has(Number(input.dataset.selectRecord));
      const master = one('#record-select-page');
      const count = pageChecks.filter(input=>input.checked).length;
      master.disabled = pageChecks.length===0;
      master.checked = pageChecks.length>0 && count===pageChecks.length;
      master.indeterminate = count>0 && count<pageChecks.length;
      one('#record-selected').textContent = selected.size+' registro(s) selecionado(s)';
      one('#record-select-all').disabled = filtered().length===0;
      for (const control of queries('#record-clear,#record-export-selection,#record-bulk-open')) control.disabled = !selected.size;
    }
    function detail(row,span) {
      return `<tr id="record-detail-${row.id}" class="record-detail" ${expanded===row.id?'':'hidden'}><td colspan="${span}">
        <form data-inline-form="${row.id}" class="library-row" aria-label="Edição na linha ${row.id}">
        <label>Nome do registro <input name="name" value="${escape(row.name)}" required maxlength="120"></label>
        <label>Área do registro <select name="area">${areas.map(area=>`<option ${area===row.area?'selected':''}>${area}</option>`).join('')}</select></label>
        <label>Situação do registro <select name="status">${statuses.map(status=>`<option ${status===row.status?'selected':''}>${status}</option>`).join('')}</select></label>
        <button class="btn">Salvar na linha</button></form></td></tr>`;
    }
    function draw() {
      const rows=filtered(), columns=fields(), span=columns.length+(enhanced?2:1);
      const visibleRows=rows.slice(offset,offset+pageSize);
      const totals = new Map();
      if(group) for(const row of rows) totals.set(row[group],(totals.get(row[group]) || 0)+1);
      one('#record-rows').innerHTML=visibleRows.map((row,index)=>{
        const groupHeading=group && (index===0 || visibleRows[index-1][group]!==row[group])?
          `<tr class="record-group-heading"><th scope="row" colspan="${span}">${escape(row[group])} · ${totals.get(row[group])}</th></tr>`:'';
        const values=['id',...columnOrder].map(column=>`<td data-column="${column}" ${visibleColumns[column]===false?'hidden':''}>
          ${column==='status'?`<span class="badge ${row.status==='Pendente'?'warn':'blue'}">${escape(row.status)}</span>`:escape(row[column])}</td>`).join('');
        const editButton=button('Editar',`data-record="${row.id}" aria-label="Editar registro ${row.id}"`);
        const actions=enhanced?`<details class="record-row-menu"><summary aria-label="Ações do registro ${row.id}">Ações</summary>
          ${button('Editar na linha',`data-inline="${row.id}" aria-expanded="${expanded===row.id}" aria-controls="record-detail-${row.id}"`)}${editButton}</details>`:editButton;
        return groupHeading+`<tr>${enhanced?`<td><input type="checkbox" data-select-record="${row.id}" aria-label="Selecionar registro ${row.id}"></td>`:''}
          ${values}<td>${tickets?`<a data-ticket="${row.id}" href="#/chamado" aria-label="Abrir chamado ${row.id}">Abrir chamado</a> `:''}${actions}</td></tr>`+(enhanced?detail(row,span):'');
      }).join('') || `<tr><td colspan="${span}">Nenhum registro encontrado.</td></tr>`;
      one('#record-count').textContent = rows.length ? `${offset+1}–${Math.min(offset+pageSize,rows.length)} de ${rows.length}` : '0 registros';
      const pageNumber=one('#record-page-number');
      if(pageNumber){
        const count=Math.max(1,Math.ceil(rows.length/pageSize));
        pageNumber.replaceChildren(...Array.from({length:count},(_,index)=>new Option(String(index+1),String(index))));
        pageNumber.value=String(Math.floor(offset/pageSize));
        pageNumber.disabled=count===1;
      }
      one('#record-prev').disabled = offset === 0;
      one('#record-next').disabled = offset + pageSize >= rows.length;
      if(enhanced) one('#record-totals').textContent=`${rows.length} no filtro · ${rows.filter(row=>row.status==='Concluído').length} concluídos`;
      updateSelection();
      queries('[data-order]').forEach(control => control.closest('th').setAttribute('aria-sort',
        control.dataset.order !== order ? 'none' : direction === 1 ? 'ascending' : 'descending'));
    }
    const recordsBody=one('#record-rows');
    recordsBody.onclick=event=>{
      const ticket=event.target.closest('[data-ticket]');
      if(ticket){
        const focus=read('support-focus',{});
        if(!save('support-focus',{...focus,ticket:Number(ticket.dataset.ticket),queue:'chamados'}))event.preventDefault();
        return;
      }
      const editor=event.target.closest('[data-record]');
      if(editor){edit(source.find(row=>row.id===Number(editor.dataset.record)));return;}
      const toggle=event.target.closest('[data-inline]');
      if(!toggle)return;
      const id=Number(toggle.dataset.inline);
      expanded=expanded===id?null:id;
      for(const control of queries('[data-inline]')){
        const open=Number(control.dataset.inline)===expanded;
        control.setAttribute('aria-expanded',String(open));
        document.getElementById(control.getAttribute('aria-controls')).hidden=!open;
      }
      if(expanded!==null)one('[data-inline-form="'+id+'"] input').focus();
    };
    recordsBody.onsubmit=event=>{
      event.preventDefault();
      const form=event.target, id=Number(form.dataset.inlineForm);
      const values=Object.fromEntries(new FormData(form));
      values.name=values.name.trim();
      if(!values.name){form.elements.name.focus();return;}
      if(!commit(source.map(row=>row.id===id?{...row,...values}:row)))return;
      expanded=null;
      if(offset>=filtered().length)offset=0;
      draw();
      (one('[data-inline="'+id+'"]')?.closest('details').querySelector('summary') || one('#record-query')).focus();
      toast('Registro salvo na linha');
    };
    function edit(row) {
      editing = row;
      one('#record-title').textContent=row?'Editar registro':'Novo registro';
      one('#lib-record-name').value=row?.name || '';
      one('#record-area').value=row?.area || 'Operações';
      one('#record-edit-status').value=row?.status || 'Pendente';
      one('#record-delete').hidden=!row;
      editor.showModal();
      one('#lib-record-name').focus();
    }
    function finish() {
      editor.close();
      if (offset >= filtered().length) offset = 0;
      draw();
      const control=editing && one('[data-record="'+editing.id+'"]');
      (control || one('#record-new')).focus();
    }
    one('#record-new').onclick=()=>edit(null);
    one('#record-cancel').onclick=()=>editor.close();
    one('#record-delete').onclick=()=>{
      confirm.returnValue='';
      confirm.showModal();
    };
    confirm.onclose=()=>{
      if (confirm.returnValue!=='delete' || !editing) return;
      if(!commit(source.filter(row=>row.id!==editing.id)))return;
      selected.delete(editing.id);
      finish();
      toast('Registro excluído');
    };
    one('#record-form').onsubmit=event=>{
      event.preventDefault();
      const name=one('#lib-record-name').value.trim();
      if (!name) {one('#lib-record-name').focus();return;}
      const values={name,area:one('#record-area').value,status:one('#record-edit-status').value};
      const next=editing?source.map(row=>row.id===editing.id?{...row,...values}:row):
        [...source,{id:Math.max(0,...source.map(row=>row.id))+1,...values}];
      if(!commit(next))return;
      finish();
      toast('Registro salvo');
    };
    for (const control of queries('#record-query,#record-status,#record-filter-area')) control.oninput = () => { offset = 0; draw(); };
    one('#record-prev').onclick = () => { offset -= pageSize; draw(); };
    one('#record-next').onclick = () => { offset += pageSize; draw(); };
    const pageNumber=one('#record-page-number');
    if(pageNumber)pageNumber.onchange=()=>{offset=Number(pageNumber.value)*pageSize;draw();};
    const exportCsv = (suffix, rows) => download(page.id + suffix + '.csv', '\ufeff' +
      ['Código;Registro;Área;Situação', ...rows.map(({id,name,area,status})=>[id,name,area,status].map(csvField).join(';'))].join('\n'), 'text/csv;charset=utf-8');
    one('#record-export').onclick = () => exportCsv('',filtered());
    if (enhanced) {
      const bulk=one('#record-bulk-dialog');
      const persistPreferences = ()=>save(key+'-preferences',{pageSize,columns:columnOrder,widths,group,...visibleColumns});
      const picker=one('#record-column-picker');
      const size=one('#record-column-width');
      function columnControls(){
        const index=columnOrder.indexOf(picker.value);
        size.value=String(widths[picker.value]);
        one('#record-column-left').disabled=index===0;
        one('#record-column-right').disabled=index===columnOrder.length-1;
      }
      picker.onchange=columnControls;
      size.onchange=()=>{
        widths[picker.value]=Number(size.value);
        if(persistPreferences())one('#record-column-feedback').textContent='Largura da coluna atualizada.';
        header();
        draw();
      };
      for(const [id,step] of [['#record-column-left',-1],['#record-column-right',1]]) one(id).onclick=()=>{
        const index=columnOrder.indexOf(picker.value), next=index+step;
        [columnOrder[index],columnOrder[next]]=[columnOrder[next],columnOrder[index]];
        if(persistPreferences())one('#record-column-feedback').textContent=`${labels[picker.value]} movida para a posição ${next+2}.`;
        header();
        draw();
        columnControls();
        if(one(id).disabled)picker.focus();
      };
      const refresh=one('#record-refresh');
      refresh.onclick=()=>{
        const region=one('.record-scroll'), notice=one('#record-refresh-status');
        refresh.disabled=true;
        region.setAttribute('aria-busy','true');
        notice.textContent='Carregando registros locais…';
        setTimeout(()=>{
          if(!region.isConnected)return;
          try {
            const latest=readStored(key) ?? seed();
            if(!validRows(latest))throw new Error('formato');
            source=latest;
            offset=0;
            expanded=null;
            const ids=new Set(latest.map(row=>row.id));
            for(const id of selected)if(!ids.has(id))selected.delete(id);
            draw();
            notice.textContent='Registros atualizados.';
          }catch{
            notice.textContent='Não foi possível carregar os registros. Os últimos resultados continuam visíveis.';
          }finally{
            region.removeAttribute('aria-busy');
            refresh.disabled=false;
          }
        },180);
      };
      const grouping=one('#record-group');
      grouping.value=group;
      grouping.onchange=()=>{
        group=grouping.value;
        offset=0;
        persistPreferences();
        draw();
      };
      one('#record-print').onclick=()=>{
        const columns=fields(), rows=filtered(), sheet=one('#record-print-sheet');
        sheet.innerHTML=`<h1>Registros demonstrativos</h1><p>${rows.length} registro(s) nos resultados.</p>
          <table><thead><tr>${columns.map(column=>`<th scope="col">${labels[column]}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(row=>`<tr>${columns.map(column=>`<td>${escape(row[column])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        document.body.classList.add('record-printing');
        try {window.print();} finally {document.body.classList.remove('record-printing');}
      };
      columnControls();
      one('#record-size').value=String(pageSize);
      one('#record-size').onchange = event=>{
        pageSize=Number(event.target.value);
        offset=0;
        persistPreferences();
        draw();
      };
      for (const setting of queries('[data-record-column]')) setting.onchange=()=>{
        const column=setting.dataset.recordColumn;
        visibleColumns[column]=setting.checked;
        if (!setting.checked && order===column) {order='id';direction=1;offset=0;}
        persistPreferences();
        header();
        draw();
      };
      one('#record-json').onclick=()=>download(page.id+'.json',JSON.stringify(filtered(),null,2),'application/json');
      one('#record-select-all').onclick=()=>{
        for (const row of filtered()) selected.add(row.id);
        updateSelection();
      };
      one('#record-rows').onchange = event=>{
        const input=event.target.closest('[data-select-record]');
        if (!input) return;
        toggleSelection(Number(input.dataset.selectRecord),input.checked);
        updateSelection();
      };
      one('#record-clear').onclick = ()=>{selected.clear();updateSelection();one('#record-query').focus();};
      one('#record-export-selection').onclick = ()=>exportCsv('-selecao',source.filter(row=>selected.has(row.id)));
      let nextStatus;
      one('#record-bulk-open').onclick = ()=>{
        nextStatus=one('#record-bulk-status').value;
        one('#record-bulk-description').textContent=selected.size+' registro(s) receberão a situação '+nextStatus+'.';
        bulk.returnValue='';
        bulk.showModal();
      };
      bulk.onclose = ()=>{
        if (bulk.returnValue!=='apply' || !bulk.isConnected) return;
        if(!commit(source.map(row=>selected.has(row.id)?{...row,status:nextStatus}:row)))return;
        selected.clear();
        offset=0;
        draw();
        one('#record-query').focus();
        toast('Situação dos registros atualizada');
      };
    }
    header();
    draw();
  }

  const indicators = {
    operacoes:['Solicitações','Processadas','Pendentes'], analytics:['Visitas','Conversões','Retornos'],
    crm:['Contatos','Oportunidades','Negociações'], comercio:['Pedidos','Pagamentos','Devoluções'],
    lms:['Matrículas','Conclusões','Em curso'], gestao:['Projetos','Entregas','Em revisão'],
    saas:['Contas','Ativas','Em avaliação'], suporte:['Chamados','Resolvidos','Em triagem']
  };
  const dashboardContent = {
    operacoes: ['Fila de operações', ['Conciliação diária','Conferência de lançamentos','Validação de relatório'], '#/consulta', 'Consultar fila'],
    analytics: ['Canais de acesso', ['Portal interno','Busca','Links diretos'], '#/graficos', 'Explorar gráficos'],
    crm: ['Etapas do relacionamento', ['Contato inicial','Proposta enviada','Retorno agendado'], '#/cadastro', 'Abrir cadastro'],
    comercio: ['Operações da loja', ['Pedidos','Itens em seleção','Catálogo'], '#/local-loja', 'Abrir catálogo'],
    lms: ['Cursos disponíveis', ['Acessibilidade digital','Introdução a processos','Design de interfaces'], '#/local-cursos', 'Consultar cursos'],
    gestao: ['Projetos e entregas', ['Relatórios internos','Portal de serviços','Documentação técnica'], '#/processos', 'Abrir processos'],
    saas: ['Planos em uso', ['Essencial','Equipe','Gestão'], '#/precos', 'Consultar planos'],
    suporte: ['Filas de atendimento', ['Acesso e permissões','Ferramentas internas','Equipamentos'], '#/chamados', 'Consultar chamados']
  };
  function dashboardDetail(id) {
    if (!dashboardContent[id]) return '';
    const [title, items, href, action] = dashboardContent[id];
    const link = `<p><a class="btn secondary" href="${href}">${action}</a></p>`;
    if (['operacoes','gestao','suporte'].includes(id)) {
      return card(title,`<div class="library-table" role="region" aria-label="${escape(title)}" tabindex="0"><table><thead><tr><th scope="col">Categoria</th><th scope="col">Pendentes</th><th scope="col">Fechados</th></tr></thead><tbody>
      ${items.map((item,index)=>`<tr><td>${item}</td><td>${7+index*4}</td><td>${20-index*3}</td></tr>`).join('')}</tbody></table></div>`+link);
    }
    if (['analytics','saas'].includes(id)) {
      const shares = [48,32,20];
      const colors = ['var(--primary)','var(--chart-secondary)','var(--dashboard-tertiary)'];
      const slices = shares.map((share,index)=>{
        const start=shares.slice(0,index).reduce((total,value)=>total+value,0);
        return `${colors[index]} ${start}% ${start+share}%`;
      });
      return card(title,`${id==='analytics'?'<div id="dashboard-channel-distribution">':''}<div class="ring" aria-hidden="true" style="background:conic-gradient(${slices.join(',')})">
        <div><strong>${shares[0]}%</strong><span class="muted">${items[0]}</span></div></div>
        ${items.map((item,index)=>`<div class="metricrow"><span><i class="dot" aria-hidden="true" style="background:${colors[index]}"></i>${item}</span><strong>${shares[index]}%</strong></div>`).join('')}${id==='analytics'?'</div><p id="dashboard-channel-status" class="util-sr-only" role="status"></p>':''}`+link);
    }
    return card(title,`<div class="library-row">${items.map((item,index)=>`<span class="badge blue">${item} · ${[24,17,8][index]}</span>`).join('')}</div>`+link);
  }
  const falconDashboards = {
    operacoes: 'default', analytics: 'analytics', crm: 'crm',
    comercio: 'ecommerce', lms: 'lms', gestao: 'management',
    saas: 'saas', suporte: 'support-desk'
  };
  const falconApps = {
    calendario:'calendar', chat:'chat', email:'email-inbox',
    mensagem:'email-email-detail', 'email-redigir':'email-compose'
  };
  function embeddedApp(page) {
    const app = page.referenceApp || falconApps[page.id];
    view.insertAdjacentHTML('beforeend',
      `<iframe class="widget-reference ${app}-app" src="falcon-widgets/${app}.html" title="${escape(page.title)}" height="820"></iframe>`);
  }

  function dashboard(page) {
    const embedded = falconDashboards[page.id];
    if (embedded) {
      view.insertAdjacentHTML('beforeend',
        `<iframe class="widget-reference ${embedded}-dashboard" src="falcon-widgets/${embedded}.html" title="${escape(page.title)} — Dashboard" height="1500"></iframe>`);
      return;
    }
    const labels = indicators[page.id] || ['Registros','Concluídos','Em análise'];
    const seed = Object.keys(indicators).indexOf(page.id) + 2;
    const first = [33,48,42,61,73,81].map((value,index) => value + ((index + seed) % 4) * 3);
    const second = first.map((value,index)=>Math.round(value*(.56+index*.03)));
    const months = ['Jun','Jul','Ago','Set','Out','Nov'];
    const headings = ['Mês',...labels.slice(0,2)];
    view.insertAdjacentHTML('beforeend', `<div class="library-stack">
      <div class="library-grid dashboard-indicators">${labels.map((label,index)=>`<section class="card pad dashboard-indicator"><h2>${escape(label)}</h2><p class="library-stat">${[284,197,87][index]+seed*7}</p><span class="muted">Total simulado</span></section>`).join('')}</div>
      <div class="${['analytics','crm','lms','saas'].includes(page.id)?'library-contextual':'library-stack'}">
      ${card('Evolução mensal',`
        <div class="legend dashboard-legend">${headings.slice(1).map(name=>`<span><i class="dot" aria-hidden="true"></i>${escape(name)}</span>`).join('')}</div>
        <div id="series-values"></div>
        <p class="muted dashboard-note">Dados demonstrativos, sem conexão com sistemas reais.</p>
        <p id="dashboard-period-status" class="util-sr-only" role="status"></p>
        <details class="dashboard-data"><summary>Dados do gráfico</summary>
          <div class="library-table" tabindex="0" role="region" aria-label="Tabela da evolução mensal">
            <table aria-label="Evolução mensal"><thead><tr>${headings.map(name=>`<th scope="col">${escape(name)}</th>`).join('')}</tr></thead>
            <tbody id="dashboard-series-data"></tbody></table></div>
          <button type="button" class="btn secondary" id="dashboard-export">Exportar CSV</button>
        </details>`,
        '<label><span class="util-sr-only">Período</span> <select id="series-period"><option value="6">Últimos 6 meses</option><option value="3">Últimos 3 meses</option></select></label>')}
      ${dashboardDetail(page.id)}</div></div>`);
    const plot=home.querySelector('#graficos .chart').cloneNode(true);
    const gradient=plot.querySelector('#area');
    const fill=plot.querySelector('#fill');
    const primary=plot.querySelector('#line1');
    const secondary=plot.querySelector('#line2');
    const axis=plot.querySelector('#labels');
    const tickLabels=plot.querySelectorAll('#chartgrid text');
    for(const element of plot.querySelectorAll('[id]'))element.removeAttribute('id');
    gradient.id='dashboard-area-gradient';
    gradient.querySelectorAll('stop').forEach(stop=>stop.setAttribute('stop-color','var(--primary)'));
    fill.setAttribute('fill','url(#dashboard-area-gradient)');
    primary.setAttribute('stroke','var(--primary)');
    secondary.setAttribute('stroke','var(--chart-secondary)');
    plot.setAttribute('aria-label','Evolução mensal de '+headings.slice(1).join(' e '));
    plot.classList.add('dashboard-plot');
    one('#series-values').append(plot);
    tickLabels.forEach((label,index)=>{label.textContent=String(90-index*30);});
    let rows=[];
    function draw() {
      const count=Number(one('#series-period').value);
      rows=months.map((month,index)=>[month,first[index],second[index]]).slice(-count);
      const x=index=>45+index*495/(count-1);
      const path=column=>rows.map((row,index)=>(index?'L':'M')+x(index)+' '+(175-row[column]*150/90)).join(' ');
      const mainPath=path(1);
      primary.setAttribute('d',mainPath);
      secondary.setAttribute('d',path(2));
      fill.setAttribute('d',mainPath+' L540 175 L45 175 Z');
      axis.innerHTML=rows.map(([label],index)=>`<text x="${x(index)}" y="200" text-anchor="middle">${label}</text>`).join('');
      one('#dashboard-series-data').innerHTML=rows.map(([month,a,b])=>`<tr><th scope="row">${month}</th><td>${a}</td><td>${b}</td></tr>`).join('');
      one('#dashboard-period-status').textContent=`${rows[0][0]} a ${rows.at(-1)[0]} · ${count} meses exibidos.`;
      if (page.id==='analytics') {
        const shares = count===3?[44,37,19]:[48,32,20];
        const channel = one('#dashboard-channel-distribution');
        const colors = ['var(--primary)','var(--chart-secondary)','var(--dashboard-tertiary)'];
        let start = 0;
        const slices = shares.map((share,index) => {
          const slice = `${colors[index]} ${start}% ${start+share}%`;
          start += share;
          return slice;
        });
        channel.querySelector('.ring').style.background = `conic-gradient(${slices.join(',')})`;
        channel.querySelector('.ring strong').textContent = shares[0]+'%';
        channel.querySelectorAll('.metricrow strong').forEach((item,index)=>{item.textContent=shares[index]+'%';});
        one('#dashboard-channel-status').textContent = `Distribuição em ${count} meses. Portal interno ${shares[0]}%, busca ${shares[1]}%, links diretos ${shares[2]}%.`;
      }
    }
    one('#dashboard-export').onclick=()=>download(page.id+'.csv',
      '\ufeff'+[headings,...rows].map(row=>row.map(csvField).join(';')).join('\n'),'text/csv;charset=utf-8');
    one('#series-period').onchange=draw;
    draw();
    if (page.id==='saas') banparaRevenueWidget(view,{card});
    if (Object.hasOwn(indicators,page.id) && page.id!=='operacoes') banparaWidgetExamples(view,{card,escape},page.id);
  }

  function form(page) {
    const key = 'form-' + page.id;
    view.insertAdjacentHTML('beforeend', card('Dados do registro', `<form id="library-form" class="library-prose">
      ${field('Nome','name','text','required maxlength="120" autocomplete="name"')}
      ${field('E-mail','email','email','required autocomplete="email"')}
      <div class="field"><label for="lib-area">Área</label><select id="lib-area" name="area" required><option value="">Selecione</option><option>Operações</option><option>Tecnologia</option><option>Atendimento</option></select></div>
      <div class="library-row"><button class="btn">Salvar localmente</button><button type="reset" class="btn secondary">Limpar campos</button></div>
      <p id="form-result" role="status"></p></form>`));
    const element = one('#library-form');
    if (page.id==='perfil') {
      const profile=read(key,{});
      view.insertAdjacentHTML('beforeend',card('Resumo do perfil',`
        <dl><dt>Nome</dt><dd id="profile-name">${escape(profile.name || 'Pessoa de demonstração')}</dd>
        <dt>Área</dt><dd id="profile-area">${escape(profile.area || 'Área não informada')}</dd></dl>
        <p><a href="#/preferencias">Abrir preferências</a></p>`));
    }
    for (const [name,value] of Object.entries(read(key, {}))) {
      const control = element.elements.namedItem(name);
      if (control) control.value = value;
    }
    element.onreset = () => { one('#form-result').textContent = ''; };
    element.onsubmit = event => {
      event.preventDefault();
      if (save(key, Object.fromEntries(new FormData(element)))) {
        one('#form-result').textContent = 'Registro salvo neste navegador.';
        if (page.id==='perfil') {
          one('#profile-name').textContent=element.elements.name.value;
          one('#profile-area').textContent=element.elements.area.value;
        }
      }
    };
  }

  const authDeliveries = new Map();

  function authPage(page) {
    const {flow,variant} = page;
    const family = pages.filter(candidate=>candidate.kind==='auth' && candidate.variant===variant && Boolean(candidate.referenceApp)===Boolean(page.referenceApp));
    const item = action => family.find(candidate=>candidate.flow===action);
    const rememberKey = 'auth-remember-'+variant;
    const sessionKey = variant==='simple'?'mb-demo-session':'mb-demo-session-'+variant;
    const session = () => sessionStorage.getItem(sessionKey) === 'active';
    const lock = flow==='lock-screen';
    const reset = flow==='reset-password';
    const registration = flow==='register';
    const recovery = flow==='forgot-password';
    if (lock) sessionStorage.removeItem(sessionKey);

    const authLink = (action, label) => `<a href="${item(action).route}">${label}</a>`;
    const navigation = (links) => `<div class="library-links">${links.join('')}</div>`;
    function display(title, body) {
      const context = variant==='split' ? card('Acesso de demonstração',
        '<p>Use uma conta fictícia para explorar as telas de acesso, recuperação e encerramento de sessão.</p><p><a href="#inicio">Voltar à página inicial</a></p>') : '';
      view.insertAdjacentHTML('beforeend',`<div class="library-auth library-auth-${variant}">${context}${card(title,body)}</div>`);
    }
    if (flow==='logout') {
      display('Sessão local',`<p>${session()?'Sessão ativa neste navegador.':'Sessão demonstrativa encerrada.'}</p>
        ${navigation([authLink('login','Abrir acesso'),...(session()?[authLink('lock-screen','Bloquear sessão')]:[])])}
        ${session()?button('Encerrar sessão','id="auth-signout"'):''}`);
      const control=one('#auth-signout');
      if (control) control.onclick=()=>{
        sessionStorage.removeItem(sessionKey);
        authDeliveries.delete(variant);
        route();
      };
      return;
    }
    if (flow==='confirm-mail') {
      const delivery=authDeliveries.get(variant);
      const recipient=delivery?.email || 'pessoa@example.test';
      display('Confirmar e-mail fictício',`<p>A confirmação é simulada nesta tela. Nenhum e-mail será enviado.</p>
        <p>Confira o destinatário da demonstração: <strong id="auth-recipient">${escape(recipient)}</strong>.</p>
        ${button('Confirmar e-mail','id="auth-confirm"')}<p id="auth-result" role="status"></p>
        ${navigation([authLink('login','Voltar ao acesso'),
          ...(delivery?.flow==='forgot-password'?[authLink('reset-password','Abrir redefinição de senha')]:[])])}`);
      one('#auth-confirm').onclick=()=>{
        one('#auth-result').textContent='Endereço fictício confirmado.';
        one('#auth-confirm').disabled=true;
        one('#auth-result').tabIndex=-1;
        one('#auth-result').focus();
      };
      return;
    }
    const pass = !recovery;
    const confirmation = reset || registration;
    const messages = {
      'forgot-password':'Pedido de recuperação simulado. Nenhum e-mail foi enviado.',
      'reset-password':'Redefinição demonstrativa concluída.',
      register:'Cadastro fictício validado.'
    };
    display(registration?'Dados da conta fictícia':recovery?'Dados para recuperar acesso':reset?'Nova senha fictícia':lock?'Desbloquear sessão demonstrativa':'Dados de acesso',`
      ${lock?'<p class="library-row"><span class="ui-avatar" aria-hidden="true">PD</span><strong>Pessoa de demonstração</strong></p><p>Sessão bloqueada. Informe uma senha fictícia para continuar.</p>':''}
      ${recovery?'<p>Informe o e-mail fictício para simular a criação de um link de recuperação.</p>':''}
      ${reset?'<p>Preencha e confirme uma nova senha fictícia. Ela será descartada ao concluir.</p>':''}
      <form id="auth-form">${registration?field('Nome fictício','auth-name'):''}
      ${reset||lock?'':field('E-mail fictício','auth-email','email','required autocomplete="off"')}
      ${pass?field('Senha fictícia','auth-password','password','required minlength="8" autocomplete="new-password"'):''}
      ${confirmation?field('Repita a senha fictícia','auth-confirm-password','password','required minlength="8" autocomplete="new-password"'):''}
      ${pass?'<p><label><input type="checkbox" id="auth-reveal"> Mostrar senha fictícia</label></p>':''}
      ${flow==='login'?'<p><label><input type="checkbox" id="auth-remember"> Lembrar e-mail fictício neste navegador</label></p>':''}
      ${registration?`<p><label><input type="checkbox" id="auth-terms" required> Aceito os termos da demonstração</label> ·
      <a href="#/privacidade" id="auth-terms-link" aria-haspopup="dialog" aria-controls="auth-terms-dialog">Ler termos da demonstração</a></p>`:''}
      ${registration||reset?'<p id="auth-strength" role="status">Use ao menos oito caracteres.</p>':''}
      <button class="btn">${recovery?'Simular recuperação':reset?'Simular redefinição':registration?'Simular cadastro':'Simular acesso'}</button>
      <p id="auth-result" role="status"></p>
      ${navigation([authLink('login','Acesso'),authLink('register','Cadastro fictício'),authLink('forgot-password','Recuperar acesso'),
        ...(recovery?[authLink('reset-password','Abrir redefinição de senha'),
          '<a href="#/suporte">Preciso de ajuda para recuperar o acesso</a>']:[]),
        ...(registration?[authLink('confirm-mail','Abrir confirmação de e-mail')]:[])])}
      </form>
      ${recovery?`<p id="auth-recovery-notice" hidden>${authLink('confirm-mail','Abrir aviso de recuperação')}</p>`:''}
      ${flow==='login'||registration?`<div class="library-row" aria-label="Opções de conta fictícia" role="group">
        ${['Google','Facebook'].map(provider=>button('Simular com '+provider,`data-auth-provider="${provider}"`)).join('')}
      </div>`:''}
      ${registration?`<dialog id="auth-terms-dialog" aria-labelledby="auth-terms-title">
        <div class="head"><h2 id="auth-terms-title">Termos da demonstração</h2></div>
        <div class="pad"><p>Use dados fictícios. Cadastro e acesso são simulados neste navegador.</p>
        <form method="dialog"><button class="btn">Fechar termos</button></form></div>
      </dialog>`:''}`);
    const remembered=one('#auth-remember');
    const email=one('#lib-auth-email');
    if (remembered) {
      email.value=read(rememberKey,'');
      remembered.checked=Boolean(email.value);
      remembered.onchange=()=>{if(!remembered.checked)save(rememberKey,'');};
    }
    if (registration) one('#auth-terms-link').onclick=event=>{
      event.preventDefault();
      one('#auth-terms-dialog').showModal();
    };
    queries('[data-auth-provider]').forEach(control=>{
      control.onclick=()=>{
        one('#auth-result').textContent=`Opção ${control.dataset.authProvider} simulada localmente.`;
      };
    });
    const password=one('#lib-auth-password');
    const repeated=one('#lib-auth-confirm-password');
    if (pass) one('#auth-reveal').onchange=event=>{
      password.type=event.target.checked?'text':'password';
      if (repeated) repeated.type=password.type;
    };
    function compare() {
      if (repeated) repeated.setCustomValidity(repeated.value && repeated.value!==password.value?'As senhas fictícias precisam coincidir.':'');
    }
    if (repeated) repeated.oninput=compare;
    if (registration || reset) password.oninput=event=>{
      const value=event.target.value;
      one('#auth-strength').textContent=value.length<8?'Use ao menos oito caracteres.':/[0-9]/.test(value)&&/[^a-z0-9]/i.test(value)?'Força demonstrativa alta.':'Força demonstrativa média.';
      compare();
    };
    const form=one('#auth-form');
    if(flow==='login') {
      form.insertAdjacentHTML('afterend',`<div class="library-row">
        ${button('Abrir acesso em diálogo','id="auth-open-dialog" aria-haspopup="dialog" aria-controls="auth-dialog"')}
        </div><dialog id="auth-dialog" aria-labelledby="auth-dialog-title">
          <div class="head"><h2 id="auth-dialog-title">Acesso fictício</h2></div>
          <div class="pad" id="auth-dialog-content"></div>
          <div class="pad">${button('Fechar diálogo','id="auth-close-dialog"')}</div>
        </dialog>`);
      const dialog=one('#auth-dialog'), opener=one('#auth-open-dialog');
      const anchor=opener.parentElement;
      opener.onclick=()=>{
        one('#auth-dialog-content').append(form);
        dialog.showModal();
        one('#lib-auth-email').focus();
      };
      one('#auth-close-dialog').onclick=()=>dialog.close();
      dialog.onclose=()=>{
        // Um fechamento anterior pode ser entregue depois de reabrir o diálogo.
        if(dialog.open || !anchor.isConnected)return;
        anchor.before(form);
        opener.focus();
      };
    }
    form.onsubmit=event=>{
      event.preventDefault();
      if (remembered) save(rememberKey,remembered.checked?email.value:'');
      if (recovery || registration) authDeliveries.set(variant,{email:email.value,flow});
      if (reset) authDeliveries.delete(variant);
      event.currentTarget.reset();
      if (pass) password.type='password';
      if (repeated) {repeated.type='password';repeated.setCustomValidity('');}
      if (registration || reset) one('#auth-strength').textContent='Use ao menos oito caracteres.';
      if (messages[flow]) {
        const result=one('#auth-result');
        result.textContent=messages[flow];
        if (recovery) one('#auth-recovery-notice').hidden=false;
        if (recovery || reset || registration) {
          result.tabIndex=-1;
          result.focus();
        }
      } else {
        sessionStorage.setItem(sessionKey,'active');
        location.hash=item('logout').route;
      }
    };
  }

  function layout(page) {
    const examples=[
      ['Visão do dia','Indicadores de atendimento e pendências.','#/operacoes'],
      ['Tarefas em andamento','Encaminhe atividades entre etapas de trabalho.','#/local-kanban'],
      ['Agenda de atendimento','Acompanhe compromissos e reuniões.','#/calendario']
    ];
    const items=examples.map(([title,text,href])=>card(title,`<p>${text}</p><a href="${href}">Abrir ${title.toLowerCase()}</a>`));
    if (page.id === 'layout-topo') {
      banparaNavigationLab(view,page,{card},examples.map(([title,,href])=>[title,href.slice(2)]));
    } else if (page.id === 'layout-contextual') {
      view.insertAdjacentHTML('beforeend',`<div class="library-contextual">${card('Nesta página', '<div class="library-links">'+button('Visão do dia','data-layout="0"')+' '+button('Tarefas','data-layout="1"')+' '+button('Agenda','data-layout="2"')+'</div>')}<div id="layout-selection">${items[0]}</div></div>`);
      queries('[data-layout]').forEach(control=>{control.onclick=()=>{
        one('#layout-selection').innerHTML=items[Number(control.dataset.layout)];
      };});
    } else view.insertAdjacentHTML('beforeend','<div class="library-grid">'+items.join('')+'</div>');
  }

  function errorPage(page) {
    const [code,detail]={
      'erro-403':['403','O perfil simulado não tem permissão para visualizar este recurso.'],
      'erro-404':['404','O endereço solicitado não está disponível nesta demonstração.'],
      'erro-500':['500','O serviço simulado retornou uma falha.']
    }[page.id];
    view.insertAdjacentHTML('beforeend',card('Estado '+code,`<p>${detail}</p>
      ${code==='404'?'<p>Confira o endereço ou abra o catálogo para localizar a página.</p>':''}
      ${code==='500'?'<p>Abra o catálogo para continuar a navegar enquanto a falha é simulada. Você também pode recarregar e tentar novamente.</p>':''}
      <div class="library-row"><a class="btn" href="#/catalogo">Voltar ao catálogo</a>
      ${code==='500'?button('Tentar novamente','id="error-retry"'):''}
      ${code!=='403'?'<a href="#/suporte">Abrir suporte</a>':''}</div>`));
    if(code==='500') one('#error-retry').onclick=()=>location.reload();
  }

  function pricing() {
    const prices=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
    view.insertAdjacentHTML('beforeend',`<p>Valores fictícios para demonstrar cards de planos.</p><label><input type="checkbox" id="price-annual"> Exibir total anual</label>
      <div class="library-grid" id="pricing-grid"></div><p id="pricing-status" role="status"></p>`);
    const plans=[['Essencial',30,'Catálogo e consulta'],['Equipe',64,'Consultas e edição local'],['Gestão',94,'Consultas, edição e relatórios']];
    function draw() {
      const annual=one('#price-annual').checked;
      one('#pricing-grid').innerHTML=plans.map(([label,price,detail],index)=>card(label,`
        <p class="library-stat">${prices.format(price*(annual?12:1))}</p><p>por ${annual?'ano':'mês'}</p><p>${detail}</p>
        ${button('Selecionar '+label,`data-plan="${index}"`)}`)).join('');
      queries('[data-plan]').forEach(control=>{control.onclick=()=>{one('#pricing-status').textContent='Plano demonstrativo selecionado: '+plans[Number(control.dataset.plan)][0];};});
    }
    one('#price-annual').onchange=draw;
    draw();
    banparaPricingQuestions(view,card);
    view.insertAdjacentHTML('beforeend',card('A comparação foi útil?',`
      <div class="library-row" role="group" aria-label="A comparação foi útil?">
      ${['Sim','Não'].map(label=>button(label,'data-price-answer aria-pressed="false"')).join('')}</div>
      <p id="pricing-feedback" role="status"></p>`));
    const answers=queries('[data-price-answer]');
    for (const answer of answers) answer.onclick=()=>{
      for (const control of answers) control.setAttribute('aria-pressed',String(control===answer));
      one('#pricing-feedback').textContent='Resposta registrada nesta página: '+answer.textContent+'.';
    };
  }


  function serviceMap() {
    const points=[['Belém','Região metropolitana',75,47],['Santarém','Oeste do Pará',30,50],['Marabá','Sudeste do Pará',66,72]];
    view.insertAdjacentHTML('beforeend',card('Pontos demonstrativos no Pará',
      `<p>Mapa esquemático. As posições são aproximadas e servem para demonstrar a seleção de marcadores.</p>
      <div class="library-map" aria-label="Mapa esquemático do Pará">${points.map(([name,,x,y],index)=>
        button(name,`data-location="${index}" style="left:${x}%;top:${y}%" aria-pressed="${index===0}"`)).join('')}</div><p id="map-status" role="status"></p>`));
    function select(index) {
      one('#map-status').textContent=points[index][0]+' · '+points[index][1];
      queries('[data-location]').forEach(control=>control.setAttribute('aria-pressed',Number(control.dataset.location)===index));
    }
    queries('[data-location]').forEach(control=>{control.onclick=()=>select(Number(control.dataset.location));});
    select(0);
  }

  function tokensPage() {
    view.insertAdjacentHTML('beforeend', `<div class="library-stack">${Object.entries(tokens).map(([mode,values])=>card(mode==='light'?'Tema claro':'Tema escuro',
      `<div class="library-grid">${Object.entries(values).map(([name,value])=>`<div><span style="display:block;height:28px;background:${value};border:1px solid var(--line);border-radius:4px"></span>
      <p><code>--${name}</code></p>${button(value,`data-copy="${value}" aria-label="Copiar ${name} ${value}"`)}</div>`).join('')}</div>`)).join('')}</div>`);
    queries('[data-copy]').forEach(control=>{control.onclick=()=>copy(control.dataset.copy);});
  }

  function simple(page) {
    if (page.id==='faq') {
      banparaSupportingPages(view,page,{card,escape,read,save,copy,themeMode,setTheme});
      return;
    }
    const structure = {
      buttons: ['Variantes e seleção', '<div class="library-row">'+button('Primário','data-demo="Primário"')+'<button class="btn secondary" data-demo="Secundário">Secundário</button><button class="btn" disabled>Indisponível</button></div><p><label><input type="checkbox"> Receber atualizações</label></p>'],
      feedback: ['Diálogo e aviso', '<div class="library-row">'+button('Abrir confirmação','id="demo-dialog"')+button('Mostrar aviso','data-demo="Notificação"')+'</div><dialog id="lib-dialog" aria-labelledby="lib-dialog-heading"><h2 id="lib-dialog-heading">Confirmar operação</h2><p>Esta ação é uma demonstração.</p><form method="dialog"><button class="btn secondary" value="cancel">Cancelar</button> <button class="btn" value="ok">Confirmar</button></form></dialog>'],
      navigation: ['Navegação e expansão', '<details><summary>Ver detalhes</summary><p>Conteúdo do disclosure.</p></details><p><a href="#/catalogo">Explorar catálogo</a></p>'],
      settings: ['Aparência', '<p>O tema é salvo neste navegador e compartilhado com a página inicial.</p><p><label>Tema <select id="theme-mode"><option value="light">Claro</option><option value="dark">Escuro</option><option value="automatic">Automático</option></select></label></p>'+button('Alternar tema','id="lib-theme"')],
      docs: ['Guia de uso', `<div class="library-prose">
        <details open><summary>Instalação</summary><p>Use Node.js 22 e Python 3.10 ou mais recente. Na raiz do repositório, execute <code>npm ci</code> e <code>npm run dev</code>. Abra <a href="http://127.0.0.1:3000/">a prévia local na porta 3000</a>.</p></details>
        <details><summary>Build e implantação</summary><p><code>npm run build</code> gera a biblioteca em <code>dist/</code>. <code>npm run build:andamento</code> gera o painel em <code>dist-andamento/</code>. <code>npm run preview</code> serve a biblioteca pela porta 3000. Cada saída é publicada separadamente. Consulte o <a href="#/guia-build">Guia de build</a>.</p></details>
        <details><summary>Referência técnica e testes</summary><p>As rotas vêm de <code>page-registry.json</code>, os exemplos ficam em <code>src/</code> e o HTML aprovado fica em <code>reference/</code>. Instale Playwright para Python e Chromium antes de rodar <code>npm test</code>.</p>
          <ul><li><a href="#/preferencias">Aparência</a></li><li><a href="#/tokens">Design Tokens</a></li><li><a href="#/playground">Playground</a></li></ul></details>
        <details><summary>Acessibilidade</summary><p>Associe campos a rótulos e permita operar as interações com Tab, Enter e Escape.</p></details>
        <details><summary>Como são salvos os dados?</summary><p>As demonstrações usam armazenamento local do navegador.</p></details>
      </div>`],
      icons: ['Símbolos do protótipo', '<label>Pesquisar <input id="icon-query" type="search"></label><div class="library-links" id="icon-items"></div>']
    };
    const [title,inner] = structure[page.kind];
    view.insertAdjacentHTML('beforeend',card(title,inner));
    if (page.kind==='buttons') {
      view.insertAdjacentHTML('beforeend',card('Exemplo de código', `<pre>${escape(components[0].example)}</pre>${button('Copiar exemplo','id="copy-component"')}`));
      one('#copy-component').onclick=()=>copy(components[0].example);
    }
    queries('[data-demo]').forEach(control=>{control.onclick=()=>toast(control.dataset.demo);});
    if (page.kind==='feedback') {
      view.insertAdjacentHTML('beforeend', card('Notificações', `<div class="lab">
        <label class="lab-field">Variante da notificação <select id="demo-toast-mode">
          <option value="basic">Básica</option><option value="stack">Empilhadas</option><option value="live">Ao vivo</option>
          <option value="glass">Translúcida</option><option value="color">Com cor</option><option value="custom">Conteúdo personalizado</option>
        </select></label>
        <label class="lab-field">Posição na prévia <select id="demo-toast-placement">
          ${[['start','Início'],['center','Centro'],['end','Fim']].flatMap(([side,label])=>[
            `<option value="top-${side}">Topo · ${label}</option>`,`<option value="bottom-${side}">Base · ${label}</option>`
          ]).join('')}<option value="middle-center">Centro da prévia</option></select></label>
        ${button('Exibir notificação','id="demo-toast-add"')}
        <p role="status" id="demo-toast-status"></p>
        <div class="lab-toast-stage"><div id="demo-toast-stack" class="library-stack" data-placement="top-start"></div></div>
      </div>`));
      const mode = one('#demo-toast-mode');
      const add = one('#demo-toast-add');
      const stack = one('#demo-toast-stack');
      const message = one('#demo-toast-status');
      const placement = one('#demo-toast-placement');
      placement.onchange = () => { stack.dataset.placement = placement.value; };
      let sequence = 0;
      mode.onchange = () => { stack.replaceChildren(); message.textContent = ''; };
      add.onclick = () => {
        const variant = mode.value;
        const number = ++sequence;
        if (variant !== 'stack') stack.replaceChildren();
        const notice = document.createElement('article');
        notice.className = 'lab-toast-notice';
        notice.dataset.variant = variant;
        notice.setAttribute('aria-label', 'Notificação ' + number);
        const body = variant==='live'?'Uma solicitação acaba de chegar.':'Solicitação fictícia disponível.';
        notice.innerHTML = `<strong>Atendimento</strong><p>${body}</p>
          ${variant==='custom'?'<a href="#/consulta">Conferir solicitação</a>':''}
          ${button('Dispensar','aria-label="Dispensar notificação '+number+'"')}`;
        stack.prepend(notice);
        notice.querySelector('button').onclick = () => {
          notice.remove();
          message.textContent = 'Notificação ' + number + ' dispensada.';
          (stack.querySelector('button') || add).focus();
        };
        message.textContent = 'Notificação ' + number + '. ' + body;
      };
      const dialog=one('#lib-dialog');
      one('#demo-dialog').onclick=()=>{dialog.returnValue='';dialog.showModal();};
      dialog.onclose=()=>{if(dialog.returnValue==='ok')toast('Operação confirmada');};
    }
    if (page.kind==='docs' && page.id==='documentacao') {
      view.insertAdjacentHTML('beforeend',card('Referência técnica',`<div class="library-prose">
        <details open><summary>Início rápido</summary>
          <p>Em um checkout do projeto, instale as dependências e abra a prévia local.</p>
          <pre>npm ci
npm run dev</pre><p>Acesse http://127.0.0.1:3000. Para usar a distribuição pronta, sirva a pasta <code>dist/</code> por HTTP. Consulte o <a href="#/guia-build">Guia de build</a> para gerar a distribuição ou abrir o painel.</p></details>
        <details><summary>Arquitetura</summary><p>A página inicial é gerada a partir do protótipo aprovado. O catálogo e as rotas internas usam HTML, CSS e JavaScript, com exemplos sem backend.</p></details>
        <details><summary>Como criar uma página</summary><p>Adicione a rota no registro, implemente a demonstração e teste o acesso direto. O fragmento indica a página sem precisar de reescrita de URL no servidor.</p></details>
        <details><summary>Temas e tokens</summary><p>Use as propriedades CSS do protótipo para cor, superfícies e bordas. As preferências estão disponíveis em <a href="#/preferencias">Aparência</a>.</p><p><a href="#/tokens">Consultar valores dos tokens</a></p></details>
        <details><summary>Integração</summary><p>O bundle estático pode servir como referência visual em outros frameworks. Use o <a href="#/playground">Playground</a> para copiar exemplos de HTML.</p></details>
        <details><summary>Testes da biblioteca</summary><p>O projeto inclui verificações em Chromium, capturas responsivas e auditoria automatizada por amostragem. Consulte os comandos no README.</p></details>
        <details><summary>Histórico</summary><p>Versão 0.16.0 · revisão estrutural em desktop das 208 páginas de referência.</p></details></div>`));
    }
    if (page.kind==='settings') {
      const select = one('#theme-mode');
      select.value = themeMode();
      select.onchange = () => setTheme(select.value);
      one('#lib-theme').onclick = () => themeControl.click();
      view.insertAdjacentHTML('beforeend',card('Conta fictícia',`<form class="lab-form" id="account-preferences">
        <p><a href="#/perfil">Editar perfil</a></p>
        <label><input type="checkbox" name="notices"> Receber avisos fictícios</label>
        <div><button class="btn">Salvar preferências</button></div>
        <p id="account-status" role="status"></p>
      </form>`));
      const form=one('#account-preferences');
      form.elements.notices.checked=read('account-preferences',false);
      form.onsubmit=event=>{
        event.preventDefault();
        if(save('account-preferences',form.elements.notices.checked))one('#account-status').textContent='Preferências salvas neste navegador.';
      };
    }
    if (page.kind==='icons') {
      const icons=[['Dashboard','◈'],['Menu','☰'],['Busca','⌕'],['Tema claro','☀'],['Tema escuro','☾'],['Componentes','▦'],['Tabelas','▥'],['Documentação','▱']];
      const draw=()=>{
        one('#icon-items').innerHTML=icons.filter(([name])=>normalize(name).includes(normalize(one('#icon-query').value)))
          .map(([name,glyph])=>button(glyph+' '+name,`data-icon="${glyph}"`)).join(' ') || '<p>Nenhum símbolo encontrado.</p>';
        queries('[data-icon]').forEach(control=>{control.onclick=()=>copy(control.dataset.icon);});
      };
      one('#icon-query').oninput=draw;draw();
    }
  }

  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  function catalog() {
    const groups = [...new Set(pages.map(page=>page.group))];
    view.insertAdjacentHTML('beforeend',`<div class="library-grid">${groups.map(group=>card(group,`<div class="library-links">${pages.filter(page=>page.group===group).map(link).join('')}</div>`)).join('')}</div>`);
  }
  function coverage() {
    const counts = coverageData || {};
    view.insertAdjacentHTML('beforeend',`<div class="library-grid">
      ${card('Páginas de referência registradas',`<p class="library-stat">${counts.reference ?? '—'}</p>`)}
      ${card('HTML analisado',`<p class="library-stat">${counts.analyzed ?? '—'}</p>`)}
      ${card('Páginas com capturas pareadas',`<p class="library-stat">${counts.structuralEvidence ?? '—'}</p>`)}
      ${card('Páginas com revisão estrutural',`<p class="library-stat">${counts.structuralReviewed ?? '—'} de ${counts.reference ?? '—'}</p>`)}
      ${card('Páginas revisadas em celular',`<p class="library-stat">${counts.mobileReviewed ?? '—'} de ${counts.reference ?? '—'}</p>`)}
      ${card('Páginas com rota testada',`<p class="library-stat">${counts.routesTested ?? '—'} de ${counts.reference ?? '—'}</p>`)}
      ${card('Equivalência funcional verificada',`<p class="library-stat">${counts.complete ?? '—'} de ${counts.reference ?? '—'}</p>`)}
      </div><p>O inventário acompanha separadamente as capturas, a revisão estrutural, o teste de rota e a equivalência funcional.</p>`);
    view.insertAdjacentHTML('beforeend',card('Inventário da referência', `
      <div class="library-row"><label>Pesquisar <input id="coverage-query" type="search"></label><label>Situação
      <select id="coverage-filter"><option value="">Todas</option><option value="partial">Demonstração parcial</option><option value="pending">Pendente</option></select></label>
      <label>Revisão visual <select id="coverage-visual"><option value="">Todas</option><option value="reviewed-sample">Revisadas</option><option value="evidence-ready">Com capturas para revisão</option><option value="pending">Sem capturas pareadas</option></select></label>
      <a class="btn secondary" href="validation-matrix.csv" download>Baixar matriz CSV</a></div>
      <p id="coverage-total" role="status">Carregando inventário…</p>
      <div class="library-table"><table><thead><tr><th scope="col">Página de referência</th><th scope="col">Implementação</th><th scope="col">Validação</th><th scope="col">Demonstração</th></tr></thead><tbody id="coverage-rows"></tbody></table></div>
      <div class="library-row">${button('Anterior','id="coverage-prev" disabled')}${button('Próxima','id="coverage-next" disabled')}</div>`));
    const tbody=one('#coverage-rows');
    asset('coverage-pages.json').then(rows=>{
      if (!tbody.isConnected) return;
      let offset=0;
      const query=one('#coverage-query'), filter=one('#coverage-filter'), visual=one('#coverage-visual');
      function draw() {
        const term=normalize(query.value);
        const status=filter.value;
        const matches=rows.filter(row=>normalize(row.id+' '+row.title).includes(term) && (!status || row.implementation===status) && (!visual.value || row.visual===visual.value));
        tbody.innerHTML=matches.slice(offset,offset+12).map(row=>`<tr><td><a href="${escape(row.url)}">${escape(row.id)}</a></td>
          <td>${row.analysis==='unavailable'?'Indisponível':row.implementation==='partial'?'Parcial':'Pendente'}</td>
          <td>${row.visual==='reviewed-sample'?'Estrutura revisada':row.visual==='evidence-ready'?'Capturas pareadas':'Sem par de capturas'}
          <small class="coverage-evidence">${row.tests==='local-route-smoke-passed'?'Rota testada':'Teste pendente'} · ${row.accessibility==='axe-two-themes-passed'?'axe em dois temas':row.accessibility==='axe-findings'?'Achados de acessibilidade':'Auditoria pendente'}</small></td>
          <td>${row.route?`<a href="${escape(row.route)}">Abrir demonstração</a>`:'—'}</td></tr>`).join('') ||
          '<tr><td colspan="4">Nenhuma página encontrada.</td></tr>';
        one('#coverage-total').textContent=matches.length?`${offset+1}–${Math.min(offset+12,matches.length)} de ${matches.length}`:'0 páginas';
        one('#coverage-prev').disabled=offset===0;
        one('#coverage-next').disabled=offset+12>=matches.length;
      }
      query.oninput=filter.onchange=visual.onchange=()=>{offset=0;draw();};
      one('#coverage-prev').onclick=()=>{offset-=12;draw();};
      one('#coverage-next').onclick=()=>{offset+=12;draw();};
      draw();
    }).catch(()=>{
      if (tbody.isConnected) one('#coverage-total').textContent='Inventário indisponível.';
    });
  }
  const renderers = {
    'social-feed':page=>banparaSocialFeed(view,{card,escape,read,save,normalize}),
    'external-chart':page=>{
      banparaExternalChart(view,page,{card,copy});
      if (page.id==='mapa-regional') {
        banparaLeafletExample(view,{card});
        banparaStreetViewExample(view,{card});
      }
    },
    'external-icons':page=>banparaExternalIcons(view,page,{card,copy,escape,normalize}),
    supporting:page=>banparaSupportingPages(view,page,{card,escape,read,save,copy,themeMode,setTheme}),
    'interface-lab':page=>banparaInterfaceLab(view,page,{card,escape,read,save,normalize,pages}),
    'layout-lab':page=>banparaNavigationLab(view,page,{card}),
    collaboration:page=>banparaCollaboration(view,page,{card,escape,read,save,normalize,copy}), 'support-flow':page=>banparaSupport(view,page,{card,escape,read,save,normalize,download,csvField,sampleRecords,statuses}), commerce:page=>banparaCommerce(view,page,{card,escape,read,save,normalize,download}), learning:page=>banparaLearning(view,page,{card,escape,read,save,normalize}), 'chart-lab': page => banparaChartLab(view, page, {card, download, csvField}), 'utility-lab':page=>banparaUtilityLab(view,page,{card,copy}), 'component-lab': page => banparaComponentLab(view, page, {card, copy}), 'form-lab': page => banparaFormLab(view, page, {card, copy}), records, form, auth:authPage, layout, pricing, error:errorPage, map:page=>{serviceMap();if(page.id==='mapas')banparaLeafletExample(view,{card});}, dashboard, charts:dashboard, kanban:page=>banparaBoard(view,page,{card,field,button,escape,read,save,normalize,statuses}), calendar:page=>falconApps[page.id] ? embeddedApp(page) : banparaAgenda(view,page,{card,field,button,escape,read,save,normalize}),
    'local-calendar':page=>banparaAgenda(view,{...page,id:'calendario'},{card,field,button,escape,read,save,normalize}),
    messages:embeddedApp,
    'local-messages':()=>banparaChat(view,{card,button,escape,read,save,normalize}), mail:embeddedApp,
    'local-mail':page=>banparaMailbox(view,{...page,id:{
      'email-local':'email','mensagem-local':'mensagem','redigir-local':'email-redigir'
    }[page.id]},{card,escape,read,save,normalize}), builder:()=>banparaPageBuilder(view,{card,escape,read,save,copy,download,tokens}), playground:()=>banparaPlayground(view,{card,escape,copy,download,tokens}), tokens:tokensPage, catalog, coverage};

  const menuPlaceholders = new Map();
  let selectedMenuLink;

  function mountSidebar(navigation, icons, sections) {
    const menuIcon = key => {
      const glyph = icons[key];
      return Number.isInteger(glyph) ? `<span class="navicon sidebar-icon" aria-hidden="true">${String.fromCodePoint(glyph)}</span>` : '';
    };
    const renderItem = item => {
      const badge = item.badge ? `<small class="sidebar-badge">${escape(item.badge)}</small>` : '';
      const label = menuIcon(item.icon) + `<span>${escape(item.label)}</span>` + badge;
      if (item.items) return `<details><summary>${label}</summary>
        <div class="nav-sublinks">${item.items.map(renderItem).join('')}</div></details>`;
      if (item.empty) menuPlaceholders.set(item.route, item.label);
      return `<a href="${escape(item.route)}">${label}</a>`;
    };
    navigation.innerHTML = sections.map(section => {
      return `${section.label ? `<div class="navlabel">${escape(section.label)}</div>` : ''}
        ${section.items.map(renderItem).join('')}`;
    }).join('');
  }

  function mountMegaMenu(navigation, groups) {
    navigation.innerHTML=groups.map(group=>{
      const columns=group.columns.map(column=>`<div class="layout-mega-column">${column.map(item=>{
        if (item.heading) return `<p class="layout-mega-heading">${escape(item.heading)}</p>`;
        const badge=item.badge ? `<small class="sidebar-badge" aria-hidden="true">${escape(item.badge)}</small>` : '';
        return `<a href="${escape(item.route)}">${escape(item.label)}${badge}</a>`;
      }).join('')}</div>`).join('');
      const count=group.columns.length;
      return `<details data-mega-group="${escape(group.label)}"><summary>${escape(group.label)}</summary>
        <div class="nav-sublinks layout-mega" data-columns="${Math.min(count,4)}">${columns}</div></details>`;
    }).join('');
  }

  function updateMenuSelection() {
    const links = [...document.querySelectorAll('#sidebar nav a, #layout-navigation a')];
    const activeHash = location.hash.replace(/^(#\/ancoras)#.*$/,'$1') || '#inicio';
    const active = selectedMenuLink?.isConnected && selectedMenuLink.hash === activeHash ? selectedMenuLink :
      links.find(anchor => anchor.hash === activeHash);
    for (const anchor of links) {
      anchor.classList.toggle('active', anchor === active);
      if (anchor === active) anchor.setAttribute('aria-current','page');
      else anchor.removeAttribute('aria-current');
    }
    for (let group = active?.closest('#sidebar details'); group; group = group.parentElement.closest('details')) {
      group.open = true;
    }
  }

  function route(focusHeading = true) {
    const section=location.hash.match(/^#\/ancoras#(ui-section-[0-9]+)$/);
    const hash=section ? '#/ancoras' : location.hash;
    const expanded=hash.startsWith('#/');
    home.hidden=expanded;
    view.hidden=!expanded;
    updateMenuSelection();
    if (!expanded) {
      document.title='Modelo Banpará - Interactive UI Library';
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    const page=pages.find(candidate=>candidate.route===hash);
    const loginModal = page?.kind === 'auth-modal';
    const emptyTitle = menuPlaceholders.get(hash);
    const title=emptyTitle || page?.displayTitle || page?.title || 'Página não encontrada';
    document.title=title+' | Modelo Banpará';
    view.innerHTML=`<div class="pageheading"><div class="breadcrumbs" role="navigation" aria-label="Localização"><a href="#inicio">Início</a> / <a href="#/catalogo">Catálogo</a>${page?' / '+escape(page.group):''}</div>
      <h1 tabindex="-1">${escape(title)}</h1>${descriptions[page?.kind]?'<p>'+descriptions[page.kind]+'</p>':''}</div>`;
    if (Object.hasOwn(falconDashboards, page?.id) || Object.hasOwn(falconApps, page?.id) || page?.referenceApp || page?.siteLayout) one('.pageheading').classList.add('util-sr-only');
    if (page) {
      if (loginModal) {
        view.insertAdjacentHTML('beforeend',`<button class="btn" type="button" id="auth-open-dialog" aria-haspopup="dialog">Abrir cadastro</button>
          <dialog id="auth-dialog" class="reference-auth-dialog" aria-label="Cadastro demonstrativo"></dialog>`);
        const dialog=one('#auth-dialog');
        const opener=one('#auth-open-dialog');
        const frame=document.createElement('iframe');
        frame.className='widget-reference app-login-modal-app';
        frame.src='falcon-widgets/app-login-modal.html';
        frame.title='Cadastro demonstrativo';
        frame.height='510';
        dialog.append(frame);
        opener.onclick=()=>dialog.showModal();
        dialog.addEventListener('close',()=>opener.focus());
        dialog.showModal();
      } else if (page.siteLayout) dashboard({...page,id:'operacoes'});
      else if (page.referenceApp) embeddedApp(page);
      else (renderers[page.kind] || simple)(page);
      banparaRenderChartExamples(view,page,{card,escape,copy});
      banparaTableExamples(view,page,{card});
      banparaActionExamples(view,page,{card});
      if(page.id==='navegacao'){
        view.insertAdjacentHTML('beforeend',card('Perguntas em acordeão',`
          <div class="lab-accordion">
            <details name="perguntas-atendimento" open><summary>Onde encontro os formulários?</summary><p>No grupo Formulários da biblioteca.</p></details>
            <details name="perguntas-atendimento"><summary>Como volto ao início?</summary><p>Use o link Início no menu lateral.</p></details>
            <details name="perguntas-atendimento"><summary>Os dados são reais?</summary><p>Os exemplos usam dados fictícios.</p></details>
            <details name="perguntas-atendimento"><summary>Como encontro ajuda?</summary><p>Consulte a <a href="#/suporte">central de suporte</a>.</p></details>
          </div>`));
      }
    }
    else if (!emptyTitle) errorPage({id:'erro-404'});
    const destination=section && document.getElementById(section[1]);
    if(destination){
      destination.focus({preventScroll:true});
      destination.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    if (focusHeading && !loginModal) one('h1').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }

  async function start() {
    let sidebarIcons, sidebarMenu, megaMenu;
    [pages,tokens,components,coverageData,sidebarIcons,sidebarMenu,megaMenu]=await Promise.all([
      asset('page-registry.json'),asset('design-tokens.json'),asset('component-registry.json'),
      asset('coverage.json').catch(()=>null),asset('sidebar-icons.json'),asset('sidebar-menu.json'),asset('layout-mega-menu.json')]);
    pages=pages.flatMap(page=>(page.referenceApp || page.siteLayout) && page.kind!=='auth-modal' ? [page,{
      ...page, referenceApp:undefined, siteLayout:undefined, route:'#/local-'+page.id, displayTitle:page.title, title:page.title+' · versão local'
    }] : [page]);
    const navigation=document.querySelector('#sidebar nav');
    const originalLinks=[...navigation.querySelectorAll('a')].map(anchor=>({title:anchor.textContent.trim(),route:anchor.hash}));
    navigation.setAttribute('aria-label','Menu principal');
    const header=document.querySelector('main > header');
    const topNavigation=document.createElement('nav');
    topNavigation.id='layout-navigation';
    topNavigation.setAttribute('aria-label','Navegação superior');
    header.querySelector('.search').before(topNavigation);
    const headerBrand=document.createElement('a');
    headerBrand.className='layout-header-brand';
    headerBrand.href='#inicio';
    headerBrand.setAttribute('aria-label','Banpará · Início');
    const headerLogo=brand.cloneNode();
    headerBrand.append(headerLogo);
    topNavigation.before(headerBrand);
    new MutationObserver(()=>headerLogo.src=brand.src).observe(brand,{attributes:true,attributeFilter:['src']});
    const toolbar=header.querySelector('.tools');
    toolbar.querySelector('#notifications').before(Object.assign(document.createElement('a'),{
      className:'iconbtn layout-cart',href:'#/carrinho',ariaLabel:'Carrinho'
    }));
    toolbar.querySelector('#profile').before(Object.assign(document.createElement('a'),{
      className:'iconbtn layout-apps',href:'#/catalogo',ariaLabel:'Aplicativos da biblioteca'
    }));
    const settings=document.createElement('dialog');
    settings.className='layout-settings';
    settings.setAttribute('aria-labelledby','layout-settings-title');
    settings.innerHTML=`<div class="head"><h2 id="layout-settings-title">Personalizar</h2>
      <form method="dialog"><button class="iconbtn" aria-label="Fechar">×</button></form></div>
      <div class="pad"><h3>Layouts</h3><div class="layout-settings-links">${pages.filter(page=>page.siteLayout)
        .map(page=>`<a href="${escape(page.route)}">${escape(page.title)}</a>`).join('')}</div>
      <button class="btn secondary" type="button" data-layout-theme>Alternar tema</button></div>`;
    const customize=document.createElement('button');
    customize.className='layout-customize';
    customize.type='button';
    customize.textContent='Personalizar';
    customize.setAttribute('aria-haspopup','dialog');
    customize.onclick=()=>settings.showModal();
    settings.querySelector('[data-layout-theme]').onclick=()=>themeControl.click();
    document.body.append(customize,settings);
    const entries=[...originalLinks,...pages];
    const aliases={calendario:'calendar agenda',tabelas:'table grid registros',formularios:'form validation',botoes:'button actions',
      cadastro:'registration',consulta:'search records',preferencias:'settings theme dark claro escuro',
      tokens:'cores typography currency design',builder:'construtor editor',documentacao:'documentation guide instalação deployment',
      chamados:'tickets support',cursos:'training courses',loja:'shop products',precos:'pricing plans',icones:'icons symbols'};
    function closeSearch() {results.style.display='none';}
    search.setAttribute('aria-label','Pesquisar na biblioteca');
    document.querySelector('#profile').setAttribute('aria-label','MB · Perfil');
    search.oninput=()=>{
      const query=normalize(search.value);
      if (!query) {closeSearch();return;}
      const words=query.split(/\s+/);
      const matches=entries.filter(entry=>{
        const text=normalize([entry.title,entry.group,aliases[entry.id]].filter(Boolean).join(' '));
        return words.every(word=>text.includes(word));
      }).slice(0,12);
      results.innerHTML=matches.map(link).join('') || 'Nenhum resultado encontrado.';
      results.style.display='block';
    };
    search.addEventListener('keydown',event=>{
      if (event.key==='ArrowDown') {event.preventDefault();results.querySelector('a')?.focus();}
      if (event.key==='Enter' && results.style.display==='block') {event.preventDefault();results.querySelector('a')?.click();}
    });
    results.addEventListener('keydown',event=>{
      const links=[...results.querySelectorAll('a')];
      const index=links.indexOf(document.activeElement);
      if (event.key==='Escape') {closeSearch();search.focus();}
      if (event.key==='ArrowDown' || event.key==='ArrowUp') {
        event.preventDefault();
        const next=index+(event.key==='ArrowDown'?1:-1);
        (links[next] || search).focus();
      }
    });
    results.addEventListener('click',event=>{if(event.target.closest('a')) {closeSearch();search.value='';}});
    const sidebar=document.querySelector('#sidebar');
    const menu=document.querySelector('#menu');
    const mobile=window.matchMedia('(max-width:800px)');
    const narrowLayout=window.matchMedia('(max-width:991.98px)');
    const options=new Set(pages.map(page=>page.siteLayout).filter(Boolean));
    const requestedLayout=()=>pages.find(page=>page.route===location.hash)?.siteLayout;
    const urlLayout=new URL(location.href).searchParams.get('layout');
    const savedLayout=read('site-layout','');
    let currentLayout;
    function compactMenu() {
      return currentLayout==='vertical' && !document.body.classList.contains('falcon-layout') ? mobile.matches : narrowLayout.matches;
    }
    const upperLayout=()=>currentLayout==='topo' || currentLayout==='topo-duplo';
    function applyLayout(layout) {
      currentLayout=options.has(layout) ? layout : 'vertical';
      const upper=upperLayout();
      const combined=currentLayout==='combinado' && !compactMenu();
      const sideSections=upper ? [] : sidebarMenu;
      const showUpper=upper || combined;
      document.body.dataset.siteLayout=currentLayout;
      document.body.dataset.layoutCompact=String(compactMenu());
      mountSidebar(navigation,sidebarIcons,sideSections);
      mountMegaMenu(topNavigation,showUpper ? megaMenu : []);
      sidebar.hidden=!sideSections.length;
      topNavigation.hidden=!showUpper || (upper && compactMenu());
      menu.setAttribute('aria-controls',upper ? topNavigation.id : sidebar.id);
    }
    function syncLayoutSelection() {
      const selected=requestedLayout();
      if (selected && selected!==currentLayout) applyLayout(selected);
      if (selected) {
        document.body.classList.add('falcon-layout');
        save('site-layout',selected);
      }
      const url=new URL(location.href);
      if (selected && url.searchParams.get('layout')!==selected) {
        url.searchParams.set('layout',selected);
        history.replaceState(history.state,'',url);
      }
    }
    const initialLayout=requestedLayout() || urlLayout || savedLayout;
    document.body.classList.toggle('falcon-layout',options.has(initialLayout));
    applyLayout(initialLayout);
    syncLayoutSelection();
    function setMenu(open, restoreFocus=false) {
      const collapsible=compactMenu() || (document.body.classList.contains('falcon-layout') && !upperLayout());
      const expanded=collapsible && open;
      const controlled=upperLayout() ? topNavigation : sidebar;
      sidebar.classList.toggle('open',expanded && controlled===sidebar);
      if (!compactMenu() && collapsible) document.body.classList.toggle('layout-side-collapsed',expanded);
      sidebar.inert=compactMenu() ? controlled!==sidebar || !expanded : collapsible && expanded;
      if (upperLayout()) topNavigation.hidden=compactMenu() && !expanded;
      const visible=!compactMenu() && collapsible ? !expanded : expanded;
      menu.setAttribute('aria-expanded',String(visible));
      menu.setAttribute('aria-label',visible?'Fechar menu':'Abrir menu');
      if(expanded && compactMenu()) controlled.querySelector(':is(a, summary)')?.focus();
      if(restoreFocus && compactMenu()) menu.focus();
    }
    menu.onclick=()=>{
      const open=menu.getAttribute('aria-expanded')==='true';
      setMenu(compactMenu() ? !open : open,open);
    };
    function positionMegaMenu(group) {
      if (compactMenu()) return;
      const panel=group.querySelector('.layout-mega');
      const left=group.getBoundingClientRect().left;
      const maxLeft=document.documentElement.clientWidth-panel.offsetWidth-16;
      const referenceOffset=currentLayout==='topo' ? 373 : 218;
      const preferredLeft=group.dataset.megaGroup==='Módulos' ? header.getBoundingClientRect().left+referenceOffset : left-16;
      const shift=Math.max(16,Math.min(preferredLeft,maxLeft))-left;
      panel.style.setProperty('--mega-shift',shift+'px');
    }
    topNavigation.addEventListener('pointerover',event=>{
      const summary=event.target.closest('summary');
      if (compactMenu() || event.pointerType==='touch' || summary?.parentElement.parentElement!==topNavigation) return;
      if (topNavigation.querySelector('details[open]')) summary.parentElement.open=true;
    });
    topNavigation.addEventListener('toggle',event=>{
      const group=event.target;
      if (group.parentElement!==topNavigation || !group.open) return;
      positionMegaMenu(group);
      for (const other of topNavigation.querySelectorAll(':scope > details[open]')) {
        if (other!==group) other.open=false;
      }
    },true);
    function adjustNavigation() {
      const restore=sidebar.contains(document.activeElement) || topNavigation.contains(document.activeElement);
      applyLayout(currentLayout);
      setMenu(false,restore);
      updateMenuSelection();
    }
    mobile.addEventListener('change',adjustNavigation);
    narrowLayout.addEventListener('change',adjustNavigation);
    document.addEventListener('keydown',event=>{
      const active = document.activeElement;
      const modal = active?.closest('dialog:modal');
      if (event.key==='Tab' && modal && !event.defaultPrevented) {
        // Native modal inertness protects page controls. Wrap at the ends so
        // sequential focus also stays out of the browser chrome.
        const candidates = [...modal.querySelectorAll(
          'button,input,select,textarea,a[href],summary,[tabindex],[contenteditable="true"]'
        )].filter(node=>node.tabIndex>=0 && !node.matches(':disabled') && node.getClientRects().length
          && getComputedStyle(node).visibility==='visible' && !node.closest('[inert]'));
        const boundary = event.shiftKey ? candidates[0] : candidates.at(-1);
        const destination = event.shiftKey ? candidates.at(-1) : candidates[0];
        if (active===boundary && destination) {
          event.preventDefault();
          destination.focus();
        }
      }
      if (event.key==='Escape' && active?.closest('#layout-navigation details[open]')) {
        const open=active.closest('#layout-navigation details[open]');
        open.open=false;
        open.querySelector('summary').focus();
      }
      if(event.key==='Escape' && !modal && compactMenu() && menu.getAttribute('aria-expanded')==='true') {
        event.preventDefault();
        setMenu(false,true);
      }
    });
    view.addEventListener('click',event=>{
      if (!location.hash.startsWith('#/local-')) return;
      const anchor=event.target.closest('a');
      const entry=pages.find(page=>page.referenceApp && page.route===anchor?.hash);
      if (entry) anchor.href='#/local-'+entry.id;
    },true);
    document.addEventListener('click',event=>{
      const anchor=event.target.closest('a[href]');
      if (!topNavigation.contains(event.target) || anchor) {
        for (const group of topNavigation.querySelectorAll('details[open]')) group.open=false;
      }
      if (!anchor || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const selection=pages.find(page=>page.siteLayout && page.route===anchor.hash);
      if (selection && anchor.origin===location.origin) {
        event.preventDefault();
        save('site-layout',selection.siteLayout);
        const destination=new URL(location.href);
        destination.searchParams.set('layout',selection.siteLayout);
        destination.hash=selection.route;
        if (destination.search===location.search) {
          if (destination.hash!==location.hash) history.pushState(history.state,'',destination);
          location.reload();
        } else location.assign(destination);
        return;
      }
      if (!anchor.closest('#sidebar nav, #layout-navigation')) return;
      selectedMenuLink=anchor;
      if (compactMenu()) setMenu(false,true);
      if (anchor.hash===location.hash) route();
    });
    window.addEventListener('hashchange',()=>{
      syncLayoutSelection();
      setMenu(false);
      route();
    });
    setMenu(false);
    route(false);
    navigation.dataset.libraryReady='';
  }
  start().catch(error=>{console.error(error);toast('Catálogo indisponível.');});
})();
