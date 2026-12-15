let activityPostToOpen;

function banparaCollaboration(view,page,{card,escape,read,save,normalize,copy}) {
  const link=(title,target)=>`<a href="#/${target}">${title}</a>`;
  const field=(label,control)=>`<label class="lab-field"><span>${label}</span>${control}</label>`;
  const status='<p role="status" id="collaboration-status"></p>';
  const $=selector=>view.querySelector(selector);
  const announce=value=>{$('#collaboration-status').textContent=value;};
  const eventKey='calendar-eventos';
  const colleagues=['Equipe de Interfaces','Equipe de Atendimento','Equipe de Operações'];
  const socialSeed=[{subject:'Equipe Modelo Banpará',content:'Este espaço utiliza dados demonstrativos.'}];
  const screens={
    'evento-novo'() {
      view.insertAdjacentHTML('beforeend',card('Evento fictício',`<form class="lab-form" id="event-detail-form">
        ${field('Nome do evento','<input name="title" required maxlength="100">')}
        ${field('Data do evento','<input name="date" type="date" required min="2000-01-01" max="2100-12-31">')}
        ${field('Horário','<input name="time" type="time">')}
        ${field('Término do evento','<input name="end" type="time">')}
        ${field('Categoria','<select name="category"><option value="">Sem categoria</option><option>Reunião</option><option>Atendimento</option><option>Prazo</option></select>')}
        ${field('Descrição','<textarea name="description" maxlength="400"></textarea>')}
        <fieldset><legend>Local e ingresso</legend>
          ${field('Modalidade do evento','<select name="venueType"><option value="onsite">Presencial</option><option value="online">On-line</option></select>')}
          ${field('Local ou sala fictícia','<input name="venue" maxlength="90">')}
          ${field('Organização','<input name="organizer" maxlength="80">')}
          ${field('Ingresso','<select name="ticket"><option value="free">Gratuito</option><option value="paid">Pago fictício</option><option value="donation">Doação fictícia</option></select>')}
          <div id="event-ticket-amount" hidden>${field('Valor fictício do ingresso','<input name="price" type="number" min="0.01" max="9999" step="0.01" disabled>')}</div>
        </fieldset><div><button class="btn">Salvar evento</button></div></form>${status}<p>${link('Voltar à agenda','eventos')}</p>`));
      const editor=$('#event-detail-form');
      editor.elements.ticket.onchange=()=>{
        const amounts=editor.elements.ticket.value!=='free';
        $('#event-ticket-amount').hidden=!amounts;
        editor.elements.price.disabled=!amounts;
        editor.elements.price.required=amounts;
      };
      editor.onsubmit=event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const fields=Object.fromEntries(new FormData(form));
        const title=fields.title.trim();
        if (!title) {announce('Informe um nome para o evento.');return;}
        if(fields.end&&(!fields.time||fields.end<=fields.time)){announce('Informe um horário de início e um término posterior.');return;}
        const date=fields.date.split('-').map(Number).join('-');
        const events=read(eventKey,{});
        const group=events[date] || [];
        const record={id:crypto.randomUUID(),title,time:fields.time,end:fields.end,category:fields.category,
          description:fields.description.trim(),venueType:fields.venueType,venue:fields.venue.trim(),organizer:fields.organizer.trim(),
          ticket:fields.ticket,price:Math.round(Number(fields.price||0)*100)};
        if (!save(eventKey,{...events,[date]:[...group,record]})) return;
        save('event-focus',{date,index:group.length,id:record.id});
        location.hash='#/local-evento';
      };
    },
    evento() {
      const events=read(eventKey,{});
      const focus=read('event-focus',{});
      const rank=date=>date.split('-').map(Number).reduce((value,part)=>value*100+part,0);
      const latest=Object.keys(events).sort((a,b)=>rank(b)-rank(a)).find(date=>events[date]?.length);
      const findDate=focus.id && Object.keys(events).find(day=>events[day].some(event=>event?.id===focus.id));
      const date=focus.id?findDate:(events[focus.date]?.[focus.index] ? focus.date : latest);
      const index=focus.id?events[date]?.findIndex(event=>event?.id===focus.id):date===focus.date?focus.index:(events[date]?.length || 0)-1;
      let row=events[date]?.[index];
      if (!row) {
        view.insertAdjacentHTML('beforeend',card('Nenhum evento selecionado','<p>Cadastre um evento para visualizar os detalhes.</p>'+link('Criar evento','evento-novo')));
        return;
      }
      const item=typeof row==='string'?{title:row}:row;
      const [year,month,day]=date.split('-').map(Number);
      const dateLabel=new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(Date.UTC(year,month-1,day)));
      const range=item.time?item.time+(item.end?'–'+item.end:''):'';
      const ticketLabels={free:'Gratuito',paid:'Pago fictício',donation:'Doação fictícia'};
      const price=item.price?new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(item.price/100):'';
      view.insertAdjacentHTML('beforeend',card(item.title,`<p>Data: ${dateLabel}${range?' · '+escape(range):''}</p>
        ${item.category?`<p>Categoria: ${escape(item.category)}</p>`:''}
        ${item.description?`<p>${escape(item.description)}</p>`:''}
        ${item.venueType?`<p>Modalidade: ${item.venueType==='online'?'On-line':'Presencial'}${item.venue?' · '+escape(item.venue):''}</p>`:''}
        ${item.organizer?`<p>Organização: ${escape(item.organizer)}</p>`:''}
        ${Object.hasOwn(ticketLabels,item.ticket)?`<p>Ingresso: ${ticketLabels[item.ticket]}${price?' · '+price:''}</p>`:''}
        <div class="library-row"><button type="button" class="btn" id="event-rsvp"></button>
        <button type="button" class="btn secondary" id="event-share">Copiar resumo</button></div>
        <h3>Participantes da demonstração</h3><ul id="event-participants"></ul>${status}
        <p>${link('Voltar à agenda','eventos')}</p>`));
      function drawParticipants() {
        $('#event-rsvp').textContent=item.attending?'Cancelar inscrição fictícia':'Inscrever-me no evento';
        $('#event-participants').innerHTML='<li>Equipe organizadora fictícia</li>'+(item.attending?'<li>Você</li>':'');
      }
      $('#event-rsvp').onclick=()=>{
        const latest=read(eventKey,{});
        const record=latest[date]?.[index];
        if (!record || (item.id && record.id!==item.id) || (!item.id && JSON.stringify(record)!==JSON.stringify(row))) {
          announce('O evento mudou. Volte à agenda e abra os detalhes novamente.');return;
        }
        const latestItem=typeof record==='string'?{title:record}:record;
        const next={...latestItem,attending:!latestItem.attending};
        const updated=latest[date].map((entry,position)=>position===index?next:entry);
        if (!save(eventKey,{...latest,[date]:updated})) return;
        row=next;
        item.attending=next.attending;
        drawParticipants();
        announce(item.attending?'Inscrição fictícia confirmada.':'Inscrição fictícia cancelada.');
      };
      $('#event-share').onclick=()=>copy([item.title,dateLabel,range,item.venue,item.description].filter(Boolean).join(' · '));
      drawParticipants();
    },
    'atividade-social'() {
      const posts=read('messages-social',socialSeed);
      view.insertAdjacentHTML('beforeend',card('Publicações recentes',`
        ${field('Buscar na atividade','<input type="search" id="social-activity-query">')}
        <ol id="social-activity-list"></ol><p id="social-activity-empty" role="status" hidden>Nenhuma publicação encontrada.</p>
        <p>${link('Voltar ao mural','social')}</p>`));
      const list=$('#social-activity-list');
      const draw=()=>{
        const query=normalize($('#social-activity-query').value);
        list.innerHTML=posts.map((item,index)=>({item,id:item.id || 'publicacao-'+index})).reverse()
          .filter(({item})=>normalize(item.subject+' '+item.content).includes(query)).map(({item,id})=>
            `<li><a href="#/social" data-activity-post="${escape(id)}">${escape(item.subject)}</a>
            <p class="message-detail-text">${escape(item.content)}</p>
            <p>Mural da equipe · ${item.reacted?'1 reação':'0 reações'} · ${item.comments?.length || 0} comentário(s)</p></li>`).join('');
        $('#social-activity-empty').hidden=Boolean(list.children.length);
      };
      $('#social-activity-query').oninput=draw;
      list.onclick=event=>{
        const anchor=event.target.closest('[data-activity-post]');
        if (anchor) activityPostToOpen=anchor.dataset.activityPost;
      };
      draw();
    },
    seguidores() {
      const following=read('social-following',[]);
      view.insertAdjacentHTML('beforeend',card('Equipes do mural',`${field('Buscar equipe','<input id="social-team-query" type="search">')}
        <fieldset class="learning-lessons"><legend>Equipes acompanhadas</legend>${colleagues.map((name,index)=>`<label data-team="${index}">
        <input type="checkbox" value="${index}" ${following.includes(index)?'checked':''}> Acompanhar ${name}</label>`).join('')}</fieldset>
        <p id="social-no-teams" role="status" hidden>Nenhuma equipe encontrada.</p>
        ${status}<p>${link('Ver notificações','notificacoes-sociais')} · ${link('Voltar ao mural','social')}</p>`));
      const boxes=[...view.querySelectorAll('[data-team]')];
      $('#social-team-query').oninput=event=>{
        const term=normalize(event.target.value);
        for (const box of boxes) box.hidden=!normalize(colleagues[Number(box.dataset.team)]).includes(term);
        $('#social-no-teams').hidden=boxes.some(box=>!box.hidden);
      };
      boxes.forEach(box=>{
        const check=box.querySelector('input');
        check.onchange=()=>{
          const values=boxes.flatMap(box=>box.querySelector('input').checked?[Number(box.dataset.team)]:[]);
          if (save('social-following',values)) announce('Preferências atualizadas. '+values.length+' equipe(s) acompanhada(s).');
          else check.checked=!check.checked;
        };
      });
    },
    'notificacoes-sociais'() {
      const teams=read('social-following',[]);
      const readTeams=read('social-read',[]);
      view.insertAdjacentHTML('beforeend',card('Avisos das equipes',`
        <label><input id="social-unread" type="checkbox"> Mostrar apenas não lidos</label>
        <ul id="social-alerts"></ul>${status}<p>${link('Gerenciar equipes acompanhadas','seguidores')}</p>`));
      const draw=()=>{
        const pending=$('#social-unread').checked;
        const list=teams.filter(index=>colleagues[index] && (!pending || !readTeams.includes(index)));
        $('#social-alerts').innerHTML=list.map(index=>`<li>${colleagues[index]} · ${readTeams.includes(index)?'Lido':
          `Novo aviso fictício <button class="btn secondary" type="button" data-read-team="${index}">Marcar como lido</button>`}</li>`).join('') ||
          '<li>Nenhum aviso neste filtro.</li>';
      };
      $('#social-unread').onchange=draw;
      $('#social-alerts').onclick=event=>{
        const button=event.target.closest('[data-read-team]');
        if (!button) return;
        readTeams.push(Number(button.dataset.readTeam));
        if (!save('social-read',readTeams)) {readTeams.pop();return;}
        draw();
        ($('#social-alerts button') || $('#social-unread')).focus();
        announce('Aviso marcado como lido.');
      };
      draw();
    }
  };
  screens[page.id]();
}
