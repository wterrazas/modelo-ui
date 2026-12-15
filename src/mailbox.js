function banparaMailbox(view,page,{card,escape,read,save,normalize}) {
  const key='mailbox-v1';
  const contacts=['Equipe Modelo Banpará','Equipe de Operações','Equipe de Atendimento'];
  const folders={inbox:'Caixa de entrada',starred:'Favoritos',sent:'Enviadas',draft:'Rascunhos',archive:'Arquivo',trash:'Lixeira'};
  const defaultMessage={id:'welcome',subject:'Equipe Modelo Banpará',body:'Este espaço utiliza dados demonstrativos.',
    contact:contacts[0],folder:'inbox',seen:false,star:false};
  function messages() {
    const stored=read(key,null);
    if (Array.isArray(stored)) return stored;
    const previous=read('messages-email',null);
    if (!Array.isArray(previous)) return [{...defaultMessage}];
    return previous.flatMap((entry,index)=>entry && typeof entry.subject==='string' && typeof entry.content==='string'?
      [{...defaultMessage,id:'legacy-'+index,subject:entry.subject,body:entry.content,seen:true}]:[]);
  }
  const session=(name,value)=>{
    try {
      if (value!==undefined) sessionStorage.setItem('banpara-mail-'+name,value);
      else return sessionStorage.getItem('banpara-mail-'+name) || '';
    } catch {return '';}
  };
  let rows=messages();
  let folder=Object.hasOwn(folders,session('folder'))?session('folder'):'inbox';
  let closed=false;
  const selected=new Set();
  const button=(label,attributes='')=>`<button type="button" class="btn secondary" ${attributes}>${label}</button>`;
  const nav=`<nav class="mail-navigation library-row" aria-label="Caixa postal">
    <a href="#/email-local" id="mail-home">Pastas</a><a href="#/redigir-local" id="mail-new">Redigir mensagem</a></nav>`;
  view.insertAdjacentHTML('beforeend', `<div class="mailbox">${nav}<p id="mail-status" role="status"></p><div id="mail-panel"></div></div>`);
  const root=view.querySelector('.mailbox');
  const $=selector=>root.querySelector(selector);
  const panel=$('#mail-panel');
  const announce=message=>{$('#mail-status').textContent=message;};
  const find=id=>rows.find(message=>message.id===id);
  const subject=message=>message.subject || '(Sem assunto)';
  const destination=message=>message.folder==='sent' || message.folder==='draft' || message.outgoing?'Para':'De';
  $('#mail-new').onclick=()=>{session('draft','');session('reply','');};
  window.addEventListener('hashchange',()=>{closed=true;},{once:true});
  async function update(change) {
    const commit=()=>{
      const next=change(messages());
      if (!next || !save(key,next)) return false;
      rows=next;
      return true;
    };
    try {return navigator.locks ? await navigator.locks.request(key,commit) : commit();}
    catch {return false;}
  }
  function relocate(message,next) {
    if (next==='archive') return {...message,folder:next,origin:message.folder};
    if (next==='trash') return {...message,folder:next,trashOrigin:message.folder};
    if (message.folder==='trash') return {...message,folder:message.trashOrigin || 'inbox',trashOrigin:null};
    return {...message,folder:message.origin || 'inbox',origin:null};
  }
  function allowed(message,action){
    if(action==='restore') return message.folder==='archive' || message.folder==='trash';
    if(action==='archive') return ['inbox','sent'].includes(message.folder);
    return action==='trash' && message.folder!=='trash';
  }
  async function move(ids,to) {
    const ok=await update(current=>current.map(message=>ids.has(message.id) && allowed(message,to)?relocate(message,to):message));
    if(!ok && !closed)announce('Não foi possível guardar a alteração.');
    return ok;
  }
  const setAttributes=(id,changes)=>update(current=>current.map(message=>message.id===id?{...message,...changes}:message));

  function mailbox() {
    panel.innerHTML=card('Caixa postal local',`
      <div class="library-row mail-folders" role="group" aria-label="Pastas da caixa postal">
        ${Object.entries(folders).map(([id,label])=>button(label,`data-mail-folder="${id}" aria-pressed="false"`)).join('')}</div>
      <div class="library-row mail-tools"><label>Pesquisar mensagens <input type="search" id="mail-query"></label>
        <label><input type="checkbox" id="mail-unread"> Somente não lidas</label></div>
      <div class="library-row mail-tools"><label><input type="checkbox" id="mail-select-visible"> Selecionar resultados</label>
        ${button('Arquivar seleção','data-mail-bulk="archive"')}${button('Mover seleção para a lixeira','data-mail-bulk="trash"')}
        ${button('Restaurar seleção','data-mail-bulk="restore"')}<span id="mail-selected" role="status"></span></div>
      <h3 id="mail-active-folder"></h3><ul id="mail-items" class="mail-items" aria-labelledby="mail-active-folder"></ul>`);
    const list=$('#mail-items');
    const search=$('#mail-query'), unread=$('#mail-unread'), master=$('#mail-select-visible');
    const folderButtons=[...panel.querySelectorAll('[data-mail-folder]')];
    const bulkButtons=[...panel.querySelectorAll('[data-mail-bulk]')];
    let results=[];
    function selection(){
      const chosen=results.filter(message=>selected.has(message.id));
      master.disabled=!results.length;
      master.checked=Boolean(results.length && chosen.length===results.length);
      master.indeterminate=chosen.length>0 && chosen.length<results.length;
      $('#mail-selected').textContent=chosen.length+' selecionada(s)';
      for(const control of bulkButtons)control.disabled=!chosen.some(message=>allowed(message,control.dataset.mailBulk));
    }
    function draw(){
      const term=normalize(search.value);
      results=[...rows].reverse().filter(message=>
        (folder==='starred'?message.star&&message.folder!=='trash':message.folder===folder) &&
        (!unread.checked || !message.seen) && normalize([subject(message),message.contact,message.body].join(' ')).includes(term));
      const visibleIds=new Set(results.map(message=>message.id));
      for(const id of selected)if(!visibleIds.has(id))selected.delete(id);
      for(const control of folderButtons)control.setAttribute('aria-pressed',String(control.dataset.mailFolder===folder));
      $('#mail-active-folder').textContent=folders[folder];
      list.innerHTML=results.map(message=>{
        const id=escape(message.id), title=escape(subject(message));
        return `<li class="mail-row ${message.seen?'':'mail-unread'}">
          <input type="checkbox" data-mail-select="${id}" aria-label="Selecionar ${title}" ${selected.has(message.id)?'checked':''}>
          <div>
            <a href="${message.folder==='draft'?'#/redigir-local':'#/mensagem-local'}" data-mail-open="${id}">${title}</a>
            <span class="mail-meta">${destination(message)} ${escape(message.contact || 'Sem destinatário')} · ${message.seen?'Lida':'Não lida'}</span>
            <p class="mail-preview">${escape(message.body || 'Sem conteúdo')}</p>
          </div>${button(message.star?'★':'☆',`data-mail-star="${id}" aria-label="Favoritar ${title}" aria-pressed="${Boolean(message.star)}"`)}
        </li>`;
      }).join('') || '<li class="mail-empty">Nenhuma mensagem nesta visualização.</li>';
      selection();
    }
    for(const control of folderButtons) control.onclick=()=>{
      folder=control.dataset.mailFolder;
      session('folder',folder);
      selected.clear();
      search.value='';
      unread.checked=false;
      draw();
    };
    search.oninput=unread.onchange=draw;
    master.onchange=()=>{selected.clear();if(master.checked)for(const message of results)selected.add(message.id);draw();};
    list.onchange=event=>{
      const control=event.target.closest('[data-mail-select]');
      if(!control)return;
      if(control.checked)selected.add(control.dataset.mailSelect);
      else selected.delete(control.dataset.mailSelect);
      selection();
    };
    list.onclick=async event=>{
      const link=event.target.closest('[data-mail-open]');
      if(link) {
        const message=find(link.dataset.mailOpen);
        if(message?.folder==='draft'){session('draft',message.id);session('reply','');}
        else session('open',link.dataset.mailOpen);
        return;
      }
      const star=event.target.closest('[data-mail-star]');
      if(!star)return;
      const id=star.dataset.mailStar;
      star.disabled=true;
      const ok=await update(current=>current.map(message=>message.id===id?{...message,star:!message.star}:message));
      if(closed)return;
      if(!ok){star.disabled=false;announce('Não foi possível guardar o favorito.');return;}
      draw();
      ([...list.querySelectorAll('[data-mail-star]')].find(control=>control.dataset.mailStar===id) || search).focus();
      announce(find(id)?.star?'Mensagem adicionada aos favoritos.':'Mensagem removida dos favoritos.');
    };
    for(const control of bulkButtons)control.onclick=async()=>{
      const ids=new Set(results.filter(message=>selected.has(message.id)&&allowed(message,control.dataset.mailBulk)).map(message=>message.id));
      control.disabled=true;
      const ok=await move(ids,control.dataset.mailBulk);
      if(closed)return;
      if(!ok){selection();return;}
      selected.clear();
      draw();
      search.focus();
      announce(ids.size+' mensagem(ns) atualizada(s).');
    };
    draw();
  }

  async function detail() {
    const formerIndex=read('mail-focus',0);
    const id=session('open') || (find('legacy-'+formerIndex)?.id) || rows.find(message=>message.folder!=='draft')?.id;
    const message=find(id);
    if(!message){panel.innerHTML=card('Caixa vazia','<p>Nenhuma mensagem local disponível.</p>');return;}
    if(!message.seen && message.folder==='inbox') await setAttributes(id,{seen:true});
    if(closed)return;
    const current=find(id) || message;
    panel.innerHTML=card(subject(current),`<p>${destination(current)} ${escape(current.contact)} · ${folders[current.folder]}</p>
      <p class="message-detail-text">${escape(current.body)}</p><div class="library-row mail-tools">
      ${button(current.star?'Remover favorito':'Favoritar','id="mail-detail-star"')}
      ${current.folder==='inbox'?button('Marcar como não lida','id="mail-detail-unread"'):''}
      ${allowed(current,'archive')?button('Arquivar mensagem','id="mail-detail-archive"'):''}
      ${allowed(current,'trash')?button('Mover para lixeira','id="mail-detail-trash"'):''}
      ${allowed(current,'restore')?button('Restaurar mensagem','id="mail-detail-restore"'):''}
      ${current.folder==='inbox'?'<a href="#/redigir-local" id="mail-reply">Responder</a>':''}
      </div>`);
    const star=$('#mail-detail-star');
    star.onclick=async()=>{
      star.disabled=true;
      const ok=await update(items=>items.map(item=>item.id===id?{...item,star:!item.star}:item));
      if(closed)return;
      star.disabled=false;
      if(ok){star.textContent=find(id)?.star?'Remover favorito':'Favoritar';announce('Favorito atualizado.');}
      else announce('Não foi possível atualizar o favorito.');
    };
    for(const action of ['archive','trash','restore']){
      const control=$('#mail-detail-'+action);
      if(control)control.onclick=async()=>{
        control.disabled=true;
        if(await move(new Set([id]),action)){if(!closed)location.hash='#/email-local';}
        else if(!closed)control.disabled=false;
      };
    }
    const unread=$('#mail-detail-unread');
    if(unread)unread.onclick=async()=>{
      if(await setAttributes(id,{seen:false})){if(!closed)location.hash='#/email-local';}
      else if(!closed)announce('Não foi possível mudar o estado de leitura.');
    };
    const reply=$('#mail-reply');
    if(reply)reply.onclick=()=>{session('reply',id);session('draft','');};
  }

  function compose() {
    const draft=find(session('draft'));
    const reply=find(session('reply'));
    const initialContact=draft?.contact || reply?.contact || '';
    const id=draft?.folder==='draft'?draft.id:crypto.randomUUID();
    let revision=draft?.revision || '';
    panel.innerHTML=card('Mensagem de demonstração',`<p>A mensagem fica neste navegador.</p>
      <form id="mail-compose" class="lab-form">
        <label class="lab-field"><span>Destinatário fictício</span><select name="contact" required>
          <option value="">Selecione uma equipe</option>${contacts.map(contact=>`<option ${contact===initialContact?'selected':''}>${contact}</option>`).join('')}
        </select></label>
        <label class="lab-field"><span>Assunto</span><input name="subject" maxlength="80" required></label>
        <label class="lab-field"><span>Mensagem</span><textarea name="body" maxlength="2000" required></textarea></label>
        <div class="library-row"><button class="btn">Simular envio</button>${button('Salvar rascunho','id="mail-save-draft"')}</div>
      </form>`);
    const form=$('#mail-compose');
    form.elements.subject.value=draft?.subject || (reply?'Re: '+subject(reply):'');
    form.elements.body.value=draft?.body || '';
    async function persist(next){
      const data=Object.fromEntries(new FormData(form));
      for(const key of Object.keys(data))data[key]=data[key].trim();
      if(next==='sent'&&Object.values(data).some(value=>!value)){announce('Preencha destinatário, assunto e mensagem.');return;}
      const controls=[...form.querySelectorAll('button')];
      for(const control of controls)control.disabled=true;
      let finished=false;
      const result=await update(items=>{
        const stored=items.find(item=>item.id===id);
        if((stored && stored.folder!=='draft') || (stored?.revision || '')!==revision)return null;
        const message={...stored,...data,id,folder:next,seen:true,outgoing:true,star:stored?.star || false,revision:crypto.randomUUID()};
        finished=true;
        return stored?items.map(item=>item.id===id?message:item):[...items,message];
      });
      if(closed)return;
      for(const control of controls)control.disabled=false;
      if(!result){announce(finished?'Não foi possível guardar a mensagem.':'O rascunho mudou em outra aba. Volte às pastas para atualizá-lo.');return;}
      if(next==='draft'){
        revision=find(id).revision;
        session('draft',id);
        announce('Rascunho salvo.');
      }else{
        session('draft','');session('reply','');session('folder','sent');
        location.hash='#/email-local';
      }
    }
    form.onsubmit=event=>{event.preventDefault();persist('sent');};
    $('#mail-save-draft').onclick=()=>persist('draft');
  }
  if(page.id==='mensagem') detail();
  else if(page.id==='email-redigir') compose();
  else mailbox();
}
