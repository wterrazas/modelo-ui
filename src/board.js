function banparaBoard(view,page,{card,field,button,escape,read,save,normalize,statuses}) {
  const key='board-'+page.id;
  const seed=[{id:'1',title:'Revisar solicitação',stage:0},{id:'2',title:'Validar documentação',stage:1},{id:'3',title:'Confirmar entrega',stage:2}];
  const priorities=['Normal','Alta','Urgente'];
  const people=['Atendimento','Operações','Tecnologia'];
  const load=()=>read(key,seed);
  let items=load(), editing=null, drag=null;
  const options=(values,current)=>values.map(value=>`<option ${current===value?'selected':''}>${value}</option>`).join('');
  view.insertAdjacentHTML('beforeend',`<div class="library-stack kanban-board">
    ${card('Quadro de tarefas',`<form id="board-form" class="library-row">${field('Título','task','text','required maxlength="120"')}<button class="btn">Adicionar</button></form>
    <div class="library-row board-filters"><label>Buscar cartão <input type="search" id="board-query"></label>
    <label>Prioridade <select id="board-priority"><option value="">Todas</option>${options(priorities)}</select></label>
    <label>Responsável <select id="board-owner"><option value="">Todos</option>${options(people)}</select></label></div>
    <p role="status" id="board-status"></p>`)}
    <div class="library-board" id="board"></div>
    <dialog id="board-detail" aria-labelledby="board-detail-title">
      <div class="head"><h2 id="board-detail-title">Editar cartão</h2></div>
      <div class="pad" id="board-detail-content"></div>
    </dialog></div>`);
  const root=view.querySelector('.kanban-board'), $=selector=>root.querySelector(selector);
  const board=$('#board'), dialog=$('#board-detail');
  const announce=text=>{$('#board-status').textContent=text;};
  const matches=item=>normalize([item.title,item.label,item.owner].filter(Boolean).join(' ')).includes(normalize($('#board-query').value)) &&
    (!$('#board-priority').value || (item.priority || 'Normal')===$('#board-priority').value) &&
    (!$('#board-owner').value || item.owner===$('#board-owner').value);
  const find=id=>items.find(item=>item.id===id);
  const fromControl=(control,kind)=>[...board.querySelectorAll('[data-'+kind+']')].find(element=>element.dataset[kind]===control);
  const formattedDate=value=>/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value || '')?value.split('-').reverse().join('/'):'';
  async function update(transform) {
    const commit=()=>{
      const next=transform(load());
      if(!next || !save(key,next))return false;
      items=next;
      return true;
    };
    let ok=false;
    try {ok=navigator.locks?await navigator.locks.request(key,commit):commit();}
    catch {}
    if(!root.isConnected)return false;
    if(!ok)announce('Não foi possível guardar a alteração.');
    return ok;
  }
  function draw() {
    const visible=items.filter(matches);
    board.innerHTML=statuses.map((name,index)=>{
      const rows=visible.filter(item=>item.stage===index);
      return card(name,`<div class="board-column" data-stage="${index}">
        <p class="board-count">${rows.length} ${rows.length===1?'cartão':'cartões'}</p>
        ${rows.map((item,position)=>{
          const id=escape(item.id), title=escape(item.title);
          const checklist=item.checklist || [];
          return `<article class="library-task" draggable="true" data-task="${id}">
            <p>${title}</p><div class="board-card-meta">
              <span class="badge ${item.priority==='Urgente'?'warn':'blue'}">${escape(item.priority || 'Normal')}</span>
              ${item.label?`<span class="badge">${escape(item.label)}</span>`:''}
              ${item.owner?`<span>${escape(item.owner)}</span>`:''}
              ${formattedDate(item.due)?`<time datetime="${escape(item.due)}">${formattedDate(item.due)}</time>`:''}
              ${checklist.length?`<span>Checklist ${checklist.filter(step=>step.done).length}/${checklist.length}</span>`:''}
              ${item.comments?.length?`<span>Comentários ${item.comments.length}</span>`:''}
            </div><label>Mover para <select data-move="${id}">${statuses.map((status,i)=>`<option value="${i}" ${i===index?'selected':''}>${status}</option>`).join('')}</select></label>
            <div class="library-row board-actions">${button('Editar',`data-edit="${id}" aria-label="Editar cartão: ${title}"`)}
            ${button('Subir',`data-before="${id}" aria-label="Subir cartão: ${title}" ${position?'':'disabled'}`)}
            ${button('Descer',`data-after="${id}" aria-label="Descer cartão: ${title}" ${position===rows.length-1?'disabled':''}`)}</div>
          </article>`;
        }).join('') || '<p>Sem cartões.</p>'}</div>`);
    }).join('');
  }
  async function move(id,stage,sibling=null,after=false,focus='move') {
    if(!Number.isInteger(stage) || !statuses[stage] || id===sibling)return;
    const ok=await update(current=>{
      const item=current.find(candidate=>candidate.id===id);
      if(!item)return null;
      const next=current.filter(candidate=>candidate.id!==id);
      let position=sibling?next.findIndex(candidate=>candidate.id===sibling && candidate.stage===stage):-1;
      if(position>=0 && after)position++;
      if(position<0)position=next.length;
      next.splice(position,0,{...item,stage});
      return next;
    });
    if(!ok)return;
    draw();
    const control=fromControl(id,focus) || fromControl(id,'edit');
    if(control && !control.disabled)control.focus();
    else fromControl(id,'edit')?.focus();
    announce((find(id)?.title || 'Cartão')+' movido para '+statuses[stage]+'.');
  }
  function edit(id) {
    const item=find(id);
    if(!item)return;
    editing=id;
    const notes=item.comments || [], checklist=item.checklist || [];
    $('#board-detail-content').innerHTML=`<form id="board-edit" class="lab-form">
      <label class="lab-field">Título do cartão <input name="title" value="${escape(item.title)}" required maxlength="120"></label>
      <div class="library-row"><label>Prioridade do cartão <select name="priority">${options(priorities,item.priority || 'Normal')}</select></label>
      <label>Responsável pelo cartão <select name="owner"><option value="">Sem responsável</option>${options(people,item.owner)}</select></label></div>
      <div class="library-row"><label>Etiqueta <input name="label" maxlength="32" value="${escape(item.label || '')}"></label>
      <label>Prazo <input type="date" name="due" value="${escape(item.due || '')}"></label></div>
      <fieldset><legend>Checklist</legend>
      ${checklist.map((step,i)=>`<label><input type="checkbox" name="done" value="${i}" ${step.done?'checked':''}> ${escape(step.text)}</label>`).join('')}
      <label>Novo item <input name="checklist" maxlength="120"></label></fieldset>
      <h3>Comentários</h3><ul class="board-comments">${notes.map(note=>`<li class="message-detail-text">${escape(note)}</li>`).join('') || '<li>Sem comentários.</li>'}</ul>
      <label class="lab-field">Novo comentário <textarea name="comment" maxlength="500" rows="2"></textarea></label>
      <p id="board-edit-status" role="status"></p><div class="library-row"><button class="btn">Salvar cartão</button>
      ${button('Cancelar','id="board-edit-cancel"')}</div></form>`;
    dialog.showModal();
    const form=$('#board-edit');
    $('#board-edit-cancel').onclick=()=>dialog.close();
    form.onsubmit=async event=>{
      event.preventDefault();
      const data=new FormData(form);
      const title=data.get('title').trim();
      if(!title){form.elements.title.focus();return;}
      const extra=data.get('checklist').trim(), comment=data.get('comment').trim();
      const checked=new Set(data.getAll('done').map(Number));
      const submit=form.querySelector('button');
      submit.disabled=true;
      const ok=await update(current=>{
        if(!current.some(row=>row.id===id))return null;
        return current.map(row=>{
          if(row.id!==id)return row;
          const existing=row.checklist || [];
          const nextChecklist=existing.map((step,i)=>i<checklist.length?{...step,done:checked.has(i)}:step);
          if(extra)nextChecklist.push({text:extra,done:false});
          return {...row,title,priority:data.get('priority'),owner:data.get('owner'),label:data.get('label').trim(),due:data.get('due'),
            checklist:nextChecklist,comments:comment?[...(row.comments || []),comment]:row.comments || []};
        });
      });
      if(!root.isConnected)return;
      if(!ok){submit.disabled=false;$('#board-edit-status').textContent='Não foi possível salvar o cartão.';return;}
      draw();dialog.close();announce('Cartão atualizado.');
    };
  }
  dialog.onclose=()=>{
    const focus=fromControl(editing,'edit') || $('#board-query');
    focus.focus();
    editing=null;
  };
  board.onchange=event=>{
    const control=event.target.closest('[data-move]');
    if(control)move(control.dataset.move,Number(control.value));
  };
  board.onclick=event=>{
    const control=event.target.closest('[data-edit],[data-before],[data-after]');
    if(!control)return;
    if(control.dataset.edit){edit(control.dataset.edit);return;}
    const id=control.dataset.before || control.dataset.after;
    const stage=find(id)?.stage;
    const siblings=items.filter(item=>item.stage===stage && matches(item));
    const index=siblings.findIndex(item=>item.id===id);
    const after=Boolean(control.dataset.after);
    const neighbor=siblings[index+(after?1:-1)];
    if(neighbor)move(id,stage,neighbor.id,after,after?'after':'before');
  };
  board.ondragstart=event=>{
    const item=event.target.closest('[data-task]');
    if(!item)return;
    drag=item.dataset.task;
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('text/plain',drag);
  };
  board.ondragover=event=>{
    if(drag && event.target.closest('[data-stage]'))event.preventDefault();
  };
  board.ondrop=event=>{
    const column=event.target.closest('[data-stage]');
    if(!column||!drag)return;
    event.preventDefault();
    const target=event.target.closest('[data-task]');
    const rect=target?.getBoundingClientRect();
    move(drag,Number(column.dataset.stage),target?.dataset.task,Boolean(rect && event.clientY>rect.top+rect.height/2));
    drag=null;
  };
  board.ondragend=()=>{drag=null;};
  $('#board-form').onsubmit=async event=>{
    event.preventDefault();
    const form=event.currentTarget, title=$('#lib-task').value.trim();
    if(!title)return;
    const ok=await update(current=>[...current,{id:crypto.randomUUID(),title,stage:0}]);
    if(ok){form.reset();draw();announce('Cartão adicionado.');}
  };
  $('#board-query').oninput=$('#board-priority').onchange=$('#board-owner').onchange=draw;
  draw();
}
