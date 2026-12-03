function banparaChat(view,{card,button,escape,read,save,normalize}) {
  const key='chat-v1';
  const contacts=[
    {id:'atendimento',name:'Equipe de Atendimento',presence:'Disponível',message:'A fila demonstrativa está atualizada.'},
    {id:'operacoes',name:'Equipe de Operações',presence:'Em reunião',message:'Os indicadores podem ser consultados no painel.'},
    {id:'tecnologia',name:'Equipe de Tecnologia',presence:'Ausente',message:'Deixe uma mensagem para revisar mais tarde.'}
  ];
  function load(){
    const saved=read(key,null);
    if(saved && Array.isArray(saved.threads))return saved;
    const old=read('messages-chat',[]);
    const threads=contacts.map(contact=>({...contact,
      messages:[{id:'welcome-'+contact.id,text:contact.message,incoming:true,read:false}]}));
    for(const [index,row] of (Array.isArray(old)?old:[]).entries()) {
      if(!row || typeof row.subject!=='string'||typeof row.content!=='string')continue;
      const thread=threads.find(item=>item.name===row.subject);
      const message={id:'legacy-'+index,text:row.content,incoming:false,read:true};
      if(thread)thread.messages.push(message);
      else threads.push({id:'legacy-'+index,name:row.subject,presence:'Sem status',messages:[message]});
    }
    return {threads};
  }
  let state=load(), active=state.threads[0].id;
  const drafts=new Map();
  view.insertAdjacentHTML('beforeend',`<div class="chat-layout">
    ${card('Equipes e conversas','<label for="chat-search">Buscar equipe ou mensagem</label> <input id="chat-search" type="search"><div id="chat-teams"></div>')}
    ${card('Conversa',`<div id="chat-contact"></div><h3 id="chat-history-title">Histórico</h3><ul id="chat-history" aria-labelledby="chat-history-title"></ul>
      <form id="chat-form" class="lab-form">
      <label class="lab-field">Mensagem <textarea id="chat-message" maxlength="2000" rows="3"></textarea></label>
      <div class="library-row chat-actions">${['🙂','👍','✅'].map(icon=>button(icon,`data-chat-emoji="${icon}" aria-label="Inserir ${icon}"`)).join('')}
      <label>Anexo simulado <input type="file" id="chat-file"></label></div>
      <p>O anexo guarda o nome e o tamanho do arquivo.</p>
      <div class="library-row"><button class="btn">Enviar mensagem local</button>
      ${button('Simular leitura pela equipe','id="chat-read"')}</div></form>
      <p id="chat-status" role="status"></p>`)}</div>`);
  const $=selector=>view.querySelector(selector);
  const teams=$('#chat-teams'), form=$('#chat-form');
  const announce=value=>{$('#chat-status').textContent=value;};
  async function update(transform){
    const commit=()=>{
      const latest=load();
      const next=transform(latest);
      if(!save(key,next))return false;
      state=next;
      return true;
    };
    let ok=false;
    try {ok=navigator.locks?await navigator.locks.request(key,commit):commit();}catch{}
    if(!teams.isConnected)return false;
    if(!ok)announce('Não foi possível guardar a conversa.');
    return ok;
  }
  function editThread(id,change){
    return update(current=>({threads:current.threads.map(thread=>thread.id===id?{...thread,messages:change(thread.messages)}:thread)}));
  }
  const size=value=>value<1024?value+' B':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(value/1024)+' KB';
  function draw(){
    const term=normalize($('#chat-search').value);
    const matches=state.threads.filter(item=>normalize(item.name+' '+item.messages.map(message=>message.text).join(' ')).includes(term));
    teams.innerHTML=matches.map(item=>{
      const unread=item.messages.filter(message=>message.incoming&&!message.read).length;
      return `<div class="chat-team">${button(item.name,`data-chat-team="${escape(item.id)}" aria-pressed="${item.id===active}"`)}
      <span>${escape(item.presence)}${unread?' · '+unread+' não lida(s)':''}</span></div>`;
    }).join('') || '<p>Nenhuma conversa encontrada.</p>';
    const thread=state.threads.find(item=>item.id===active);
    $('#chat-contact').innerHTML=`<h3>${escape(thread.name)}</h3><p>${escape(thread.presence)}</p>`;
    $('#chat-history').innerHTML=thread.messages.map(item=>`<li class="${item.incoming?'chat-incoming':'chat-outgoing'}">
      <strong>${item.incoming?escape(thread.name):'Você'}</strong>
      ${item.text?`<p class="message-detail-text">${escape(item.text)}</p>`:''}
      ${item.attachment?`<p>Anexo fictício: ${escape(item.attachment.name)} · ${size(item.attachment.bytes)}</p>`:''}
      <small>${item.incoming?(item.read?'Lida':'Não lida'):(item.read?'Lida (simulação)':'Enviada localmente')}</small></li>`).join('');
    $('#chat-read').disabled=!thread.messages.some(item=>!item.incoming&&!item.read);
  }
  teams.onclick=async event=>{
    const control=event.target.closest('[data-chat-team]');
    if(!control)return;
    const id=control.dataset.chatTeam;
    if(id!==active){
      drafts.set(active,$('#chat-message').value);
      $('#chat-message').value=drafts.get(id) || '';
      $('#chat-file').value='';
      active=id;
    }
    if(await editThread(id,messages=>messages.map(item=>item.incoming?{...item,read:true}:item))){
      draw();teams.querySelector('[aria-pressed=true]')?.focus();
    }
  };
  $('#chat-search').oninput=draw;
  for(const control of form.querySelectorAll('[data-chat-emoji]'))control.onclick=()=>{
    const input=$('#chat-message');
    const start=input.selectionStart,end=input.selectionEnd,emoji=control.dataset.chatEmoji;
    if(input.value.length-(end-start)+emoji.length<=input.maxLength)input.setRangeText(emoji,start,end,'end');
    input.focus();
  };
  $('#chat-read').onclick=async()=>{
    if(await editThread(active,messages=>messages.map(item=>item.incoming?item:{...item,read:true}))){
      draw();$('#chat-message').focus();announce('Leitura simulada registrada.');
    }
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const text=$('#chat-message').value.trim(), file=$('#chat-file').files[0];
    if(!text&&!file){announce('Escreva uma mensagem ou selecione um anexo.');return;}
    if(file?.size>5*1024*1024){announce('Escolha um arquivo de até 5 MB para a simulação.');return;}
    const submit=form.querySelector('button[type=submit],button:not([type])');
    submit.disabled=true;
    const item={id:crypto.randomUUID(),text,incoming:false,read:false,
      ...(file?{attachment:{name:file.name,bytes:file.size}}:{})};
    const thread=active;
    const ok=await editThread(thread,messages=>[...messages,item]);
    if(!form.isConnected)return;
    submit.disabled=false;
    if(ok){
      drafts.delete(thread);
      if(active===thread)form.reset();
      draw();
      announce('Mensagem registrada neste navegador.');
    }
  };
  draw();
}
