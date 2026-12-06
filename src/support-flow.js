let supportContactFocus;

function banparaSupport(view, page, {card, escape, read, save, normalize, download, csvField, sampleRecords, statuses}) {
  const storage='records-chamados';
  const rows=read(storage,sampleRecords.map(row=>({...row})));
  const contacts=[
    {id:1,name:'Equipe de Operações',area:'Operações',description:'Conciliação, controles e rotinas operacionais.'},
    {id:2,name:'Equipe de Atendimento',area:'Atendimento',description:'Cadastros e orientação às unidades fictícias.'},
    {id:3,name:'Equipe de Tecnologia',area:'Tecnologia',description:'Acessos, inventário e suporte a ferramentas.'}
  ];
  const priorities=['Baixa','Normal','Alta','Urgente'];
  const priority=row=>row.priority || 'Normal';
  const owner=row=>contacts.find(person=>person.id===row.owner) || contacts.find(person=>person.area===row.area);
  const focus=read('support-focus',{});
  const link=(title,target)=>`<a href="#/${target}">${title}</a>`;
  const pick=(title,kind,id,target)=>`<a href="#/${target}" data-support-pick="${kind}" data-id="${id}">${title}</a>`;
  const ticketLink=row=>pick(escape(row.name),'ticket',row.id,'chamado');
  view.insertAdjacentHTML('beforeend',`<div class="support-app"><nav class="library-row commerce-nav" aria-label="Central de suporte">
    ${link('Chamados','chamados')}${link('Visão em cards','chamados-cards')}${link('Contatos','contatos-suporte')}
    ${link('Relatórios','relatorios-suporte')}${link('Atalhos','atalhos-suporte')}</nav>
    <p id="support-status" role="status"></p><div class="support-body"></div></div>`);
  const root=view.querySelector('.support-app');
  const $=selector=>root.querySelector(selector);
  const body=$('.support-body');
  const announce=message=>{$('#support-status').textContent=message;};
  body.addEventListener('click',event=>{
    const item=event.target.closest('[data-support-pick]');
    if (!item) return;
    focus[item.dataset.supportPick]=Number(item.dataset.id);
    if(item.dataset.supportPick==='ticket')focus.queue='chamados-cards';
    if (!save('support-focus',focus)) {event.preventDefault();announce('Não foi possível abrir o registro.');}
  });
  const areas=()=>`<option value="">Todas</option>${contacts.map(contact=>`<option>${contact.area}</option>`).join('')}`;
  const statusOptions=current=>statuses.map(status=>`<option ${current===status?'selected':''}>${status}</option>`).join('');
  const contactLink=contact=>pick(contact.name,'contact',contact.id,'contato-suporte');
  const statusClass=status=>status==='Pendente'?'warn':'blue';
  const screens={
    'chamados-cards'() {
      body.innerHTML=card('Buscar chamados',`<div class="library-row">
        <label>Pesquisar título <input type="search" id="support-search"></label>
        <label>Área <select id="support-area">${areas()}</select></label>
        <label>Situação <select id="support-filter"><option value="">Todas</option>${statusOptions()}</select></label>
        <label>Prioridade <select id="support-priority-filter"><option value="">Todas</option>${priorities.map(item=>`<option>${item}</option>`).join('')}</select></label></div>`)+
        '<div class="library-grid commerce-segment" id="support-cards"></div>';
      const draw=()=>{
        const query=normalize($('#support-search').value);
        const area=$('#support-area').value, status=$('#support-filter').value, selectedPriority=$('#support-priority-filter').value;
        const filtered=rows.filter(row=>normalize(row.name).includes(query) && (!area || row.area===area) &&
          (!status || row.status===status) && (!selectedPriority || priority(row)===selectedPriority));
        $('#support-cards').innerHTML=filtered.map(row=>card(row.area,
          `<h3>${ticketLink(row)}</h3><p><span class="badge ${statusClass(row.status)}">${escape(row.status)}</span> · Prioridade ${escape(priority(row))}</p>`)).join('') ||
          '<p>Nenhum chamado encontrado.</p>';
        announce(filtered.length+' chamado(s).');
      };
      $('#support-search').oninput=draw;
      $('#support-area').onchange=draw;
      $('#support-filter').onchange=draw;
      $('#support-priority-filter').onchange=draw;
      draw();
    },
    chamado() {
      const row=rows.find(row=>row.id===focus.ticket) || rows[0];
      if (!row) {body.innerHTML=card('Sem chamados','<p>Cadastre um registro na tabela de chamados.</p>'+link('Abrir tabela','chamados'));return;}
      const contact=owner(row);
      body.innerHTML=card(row.name,`<p>Chamado nº ${row.id} · ${escape(row.area)}</p>
        <p id="support-team">${contact?`Equipe: ${contactLink(contact)}`:'Sem equipe atribuída.'}</p>
        <form class="lab-form" id="support-update"><label class="lab-field"><span>Situação do chamado</span>
        <select id="support-new-status">${statusOptions(row.status)}</select></label>
        <label class="lab-field"><span>Prioridade do chamado</span><select id="support-new-priority">
        ${priorities.map(item=>`<option ${item===priority(row)?'selected':''}>${item}</option>`).join('')}</select></label>
        <label class="lab-field"><span>Equipe responsável</span><select id="support-owner">
        ${contacts.map(person=>`<option value="${person.id}" ${person.id===contact?.id?'selected':''}>${person.name}</option>`).join('')}</select></label>
        <div><button class="btn">Salvar situação</button></div></form>
        <h3>Histórico de atendimento</h3><ol id="support-history"></ol>
        <h3>Conversas do chamado</h3><ol id="support-messages"></ol>
        <form class="lab-form" id="support-message">
          <label class="lab-field"><span>Tipo de registro</span><select name="kind"><option>Nota interna</option><option>Resposta simulada</option></select></label>
          <label class="lab-field"><span>Mensagem do chamado</span><textarea name="message" required maxlength="600"></textarea></label>
          <div><button class="btn secondary">Registrar mensagem</button></div>
        </form>
        <p>${focus.queue==='chamados'?link('Voltar à tabela de chamados','chamados'):link('Voltar aos cards','chamados-cards')}</p>`);
      function drawHistory(entries) {
        const formatter=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
        $('#support-history').innerHTML=entries.length?[...entries].reverse().map(entry=>
          `<li><time datetime="${escape(entry.at)}">${formatter.format(new Date(entry.at))}</time> · ${escape(entry.status)} ·
          ${escape(entry.priority)} · ${escape(contacts.find(person=>person.id===entry.owner)?.name || 'Sem equipe')}</li>`).join(''):
          '<li>Nenhuma atualização registrada.</li>';
      }
      drawHistory(row.history || []);
      const drawMessages=messages=>{
        $('#support-messages').innerHTML=messages.map(entry=>`<li><strong>${escape(entry.kind)}</strong> · ${escape(entry.message)}</li>`).join('')
          || '<li>Nenhuma mensagem registrada.</li>';
      };
      drawMessages(row.messages || []);
      $('#support-message').onsubmit=event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const values=new FormData(form);
        const message=values.get('message').trim();
        if (!message) {announce('Informe a mensagem do chamado.');return;}
        const latest=read(storage,rows);
        const before=latest.find(ticket=>ticket.id===row.id);
        if (!before) {announce('O chamado foi removido. Volte à lista.');return;}
        const messages=[...(before.messages || []),{kind:values.get('kind'),message}];
        if (save(storage,latest.map(ticket=>ticket.id===row.id?{...ticket,messages}:ticket))) {
          drawMessages(messages);
          form.reset();
          announce('Mensagem registrada neste navegador.');
        }
      };
      $('#support-update').onsubmit=event=>{
        event.preventDefault();
        const latest=read(storage,rows);
        const before=latest.find(ticket=>ticket.id===row.id);
        if (!before) {announce('O chamado foi removido. Volte à lista.');return;}
        const changes={status:$('#support-new-status').value,priority:$('#support-new-priority').value,owner:Number($('#support-owner').value)};
        if (changes.status===before.status && changes.priority===priority(before) && changes.owner===owner(before)?.id) {
          announce('Nenhuma alteração neste chamado.');return;
        }
        const history=[...(before.history || []),{...changes,at:new Date().toISOString()}];
        const updated=latest.map(ticket=>ticket.id===row.id?{...ticket,...changes,history}:ticket);
        if (save(storage,updated)) {
          drawHistory(history);
          const team=contacts.find(person=>person.id===changes.owner);
          $('#support-team').innerHTML=team?`Equipe: ${contactLink(team)}`:'Sem equipe atribuída.';
          announce('Situação atualizada para '+changes.status+'.');
        }
      };
    },
    'contatos-suporte'() {
      body.innerHTML=card('Equipes fictícias',`<label>Buscar contato <input type="search" id="support-contact-query"></label>
        <label>Área de contato <select id="support-contact-area">${areas()}</select></label><ul id="support-contacts"></ul>`);
      const draw=()=>{
        const term=normalize($('#support-contact-query').value);
        const area=$('#support-contact-area').value;
        const results=contacts.filter(contact=>normalize(contact.name).includes(term) && (!area || contact.area===area));
        $('#support-contacts').innerHTML=results.map(contact=>`<li>${contactLink(contact)} · ${contact.area}</li>`).join('') ||
          '<li>Nenhum contato encontrado.</li>';
      };
      $('#support-contact-query').oninput=draw;
      $('#support-contact-area').onchange=draw;
      draw();
      if(supportContactFocus){
        const anchor=$(`[data-support-pick="contact"][data-id="${supportContactFocus}"]`);
        supportContactFocus=undefined;
        queueMicrotask(()=>(anchor || $('#support-contact-query')).focus());
      }
    },
    'contato-suporte'() {
      const contact=contacts.find(person=>person.id===focus.contact) || contacts[0];
      const assigned=rows.filter(row=>owner(row)?.id===contact.id);
      body.innerHTML=card(contact.name,`<p>${contact.description}</p><p>Área: ${contact.area}</p><h3>Chamados atribuídos</h3>
        ${assigned.length?`<ul>${assigned.map(row=>`<li>${ticketLink(row)} · ${escape(row.status)}</li>`).join('')}</ul>`:'<p>Nenhum chamado atribuído.</p>'}
        <p><a href="#/contatos-suporte" id="support-contact-back">Voltar aos contatos</a></p>`);
      $('#support-contact-back').onclick=()=>{supportContactFocus=contact.id;};
    },
    'atalhos-suporte'() {
      body.innerHTML=card('Acessos frequentes',`<h3>Atendimento</h3><ul class="support-shortcuts">
        <li>${link('Registrar ou editar chamado','chamados')}<p>Use a tabela para cadastrar e editar registros.</p></li>
        <li>${link('Localizar uma equipe','contatos-suporte')}<p>Consulte os chamados de cada área.</p></li>
        <li>${link('Acompanhar a fila','chamados-cards')}<p>Filtre por situação e encaminhe atualizações.</p></li>
        </ul><h3>Indicadores</h3><ul class="support-shortcuts"><li>${link('Exportar indicadores','relatorios-suporte')}<p>Consulte as contagens por situação e área.</p></li></ul>`);
    },
    'relatorios-suporte'() {
      body.innerHTML=card('Indicadores de chamados',`<div class="library-row"><label>Área <select id="support-report-area">${areas()}</select></label>
        <label>Agrupar por <select id="support-report-group"><option>Situação</option><option>Prioridade</option></select></label>
        <button class="btn secondary" type="button" id="support-export">Exportar CSV</button></div>
        <div class="library-table"><table><thead><tr><th scope="col" id="support-report-heading">Situação</th><th scope="col">Quantidade</th></tr></thead>
        <tbody id="support-report-rows"></tbody></table></div>`);
      const report=()=>{
        const area=$('#support-report-area').value;
        const byPriority=$('#support-report-group').value==='Prioridade';
        return (byPriority?priorities:statuses).map(label=>[label,rows.filter(row=>
          (byPriority?priority(row):row.status)===label && (!area || row.area===area)).length]);
      };
      const draw=()=>{
        $('#support-report-heading').textContent=$('#support-report-group').value;
        const values=report();
        const total=values.reduce((sum,[,count])=>sum+count,0);
        $('#support-report-rows').innerHTML=values.map(([label,count])=>`<tr><th scope="row">${label}</th><td>${count} <meter min="0" max="${Math.max(1,total)}" value="${count}" aria-hidden="true"></meter></td></tr>`).join('');
        announce(total+' chamado(s) no relatório.');
      };
      $('#support-report-area').onchange=draw;
      $('#support-report-group').onchange=draw;
      $('#support-export').onclick=()=>download('relatorio-suporte.csv','\ufeff'+
        [[$('#support-report-group').value,'Quantidade'],...report()].map(row=>row.map(csvField).join(';')).join('\n'),'text/csv;charset=utf-8');
      draw();
    }
  };
  screens[page.id]();
}
