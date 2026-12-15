'use strict';

const mailRoot = document.querySelector('main');
const by = selector => mailRoot.querySelector(selector);
const go = slug => { window.parent.location.hash = '#/'+slug; };
const mailboxKey = 'library-mailbox-v1';
const sampleKey = 'library-mail-reference-state';
const readJson = (storage,key,fallback) => {
  try {return JSON.parse(storage.getItem(key)) ?? fallback;} catch {return fallback;}
};
const localMessages = () => {
  const saved=readJson(localStorage,mailboxKey,null);
  if (Array.isArray(saved)) return saved;
  const older=readJson(localStorage,'library-messages-email',[]);
  return Array.isArray(older) ? older.filter(item=>item && typeof item.subject==='string').map((item,index)=>({
    id:'legacy-'+index,subject:item.subject,body:item.content,contact:'Modelo UI',folder:'inbox',seen:true
  })) : [];
};
const sampleState = () => readJson(localStorage,sampleKey,{});
const announce = document.createElement('p');
announce.className='visually-hidden';
announce.setAttribute('role','status');
mailRoot.append(announce);
const selectedMessage = () => readJson(sessionStorage,'modelo-email-selected',null);
const folderFor = action => ({archive:'archive',trash:'trash',later:'snoozed'}[action]);
const actionFor = control => ({
  'Arquivar':'archive','Excluir':'trash','Adiar':'later','Marcar como lida':'read','Marcar como não lida':'unread'
}[control.getAttribute('aria-label')]);

async function updateMessages(records,action) {
  const run = () => {
    const ids = new Set(records.map(record=>record.id));
    const update = record => {
      const folder=folderFor(action);
      return {...record,...(folder ? {folder} : {seen:action==='read'})};
    };
    const edits=sampleState();
    for (const record of records.filter(record=>record.sample)) edits[record.id]=update(record);
    if (records.some(record=>record.sample)) localStorage.setItem(sampleKey,JSON.stringify(edits));
    if (records.some(record=>!record.sample)) {
      localStorage.setItem(mailboxKey,JSON.stringify(localMessages().map(record=>ids.has(record.id)?update(record):record)));
    }
  };
  try {
    if (navigator.locks) await navigator.locks.request('mailbox-v1',run);
    else run();
    announce.textContent='Caixa postal atualizada.';
    return true;
  } catch {
    announce.textContent='Não foi possível salvar a alteração.';
    return false;
  }
}

function inbox() {
  const rows = [...mailRoot.querySelectorAll('[data-email-row]')];
  const seed = rows.map((row,index)=>{
    const title = row.querySelector('a.d-block.inbox-link');
    const sender = row.querySelector('a.stretched-link.inbox-link');
    return {id:row.dataset.emailRow,sample:true,subject:title.firstElementChild.textContent.trim(),
      body:title.lastElementChild.textContent.trim(),contact:sender.textContent.trim(),
      avatar:row.querySelector('.avatar img')?.getAttribute('src'),attachment:!!row.querySelector('[data-gallery]'),
      star:!!row.querySelector('.fa-star.text-warning,[data-icon="star"].text-warning'),
      seen:index>=3,folder:'inbox'};
  });
  const records = new Map(seed.map(record=>[record.id,record]));
  const list = by('#emails');
  const template = rows[0].cloneNode(true);
  const checkbox = by('[data-bulk-select]');
  const batch = by('#emails-actions');
  const filters = [...mailRoot.querySelectorAll('[data-mail-filter]')];
  const footer = by('.card-footer');
  const [prev,next] = footer.querySelectorAll('button');
  const counter = footer.querySelector('div > small');
  const headings = [...list.querySelectorAll(':scope > h5')];
  const pageSize=12;
  let filter=sessionStorage.getItem('modelo-email-folder') || 'all';
  let index=0;
  const chosen = () => [...list.querySelectorAll('[data-email-row]:not([hidden]) input:checked')];
  function selection() {
    const visible = [...list.querySelectorAll('[data-email-row]:not([hidden]) input')];
    checkbox.checked = !!visible.length && visible.every(input=>input.checked);
    checkbox.indeterminate = chosen().length>0 && !checkbox.checked;
    batch.classList.toggle('d-none',!chosen().length);
  }
  function draw() {
    const changed=sampleState();
    for (const record of seed) records.set(record.id,{...record,...changed[record.id]});
    list.querySelectorAll('[data-local-email]').forEach(node=>node.remove());
    for (const record of localMessages()) {
      records.set(record.id,record);
      const row=template.cloneNode(true);
      row.dataset.emailRow=record.id;
      row.dataset.localEmail='';
      row.querySelectorAll('.avatar,.badge,.fa-star,[data-icon="star"]').forEach(node=>node.remove());
      const sender=row.querySelector('a.stretched-link.inbox-link');
      const title=row.querySelector('a.d-block.inbox-link');
      sender.textContent=record.contact || 'Modelo UI';
      title.firstElementChild.textContent=record.subject || '(Sem assunto)';
      title.lastElementChild.textContent=record.body || '';
      row.querySelector(':scope > div:last-child > span').textContent='';
      const pick=row.querySelector('input');
      pick.removeAttribute('id');
      pick.setAttribute('aria-label','Selecionar '+(record.subject || 'mensagem'));
      list.insertBefore(row,headings.at(-1).nextSibling);
    }
    const active=[...list.querySelectorAll('[data-email-row]')].filter(row=>{
      const record=records.get(row.dataset.emailRow);
      if (['sent','archive','trash','snoozed'].includes(filter)) return record.folder===filter;
      if (record.folder!=='inbox') return false;
      return ({unread:!record.seen,starred:record.star,mentions:/@/.test(record.body || ''),
        'to-me':true,attachments:record.attachment || record.attachments?.length})[filter] ?? (filter==='all');
    });
    const pageRows=active.slice(index*pageSize,(index+1)*pageSize);
    for (const row of list.querySelectorAll('[data-email-row]')) {
      row.hidden=!pageRows.includes(row);
      row.querySelector('input').checked=false;
    }
    headings[0].hidden=!pageRows.some(row=>Number(row.dataset.emailRow.replace('referencia-',''))<=3);
    headings[1].hidden=!pageRows.some(row=>row.dataset.localEmail!==undefined || Number(row.dataset.emailRow.replace('referencia-',''))>3);
    counter.textContent=active.length ? `${index*pageSize+1}–${index*pageSize+pageRows.length} de ${active.length}` : 'Nenhuma mensagem';
    prev.disabled=index===0;
    next.disabled=(index+1)*pageSize>=active.length;
    selection();
  }
  const menu = filters[0].parentElement;
  for (const [value,label] of [['sent','Enviadas'],['archive','Arquivo'],['trash','Lixeira'],['snoozed','Adiadas']]) {
    const item=document.createElement('button');
    item.type='button';
    item.className='dropdown-item';
    item.dataset.mailFilter=value;
    item.textContent=label;
    menu.append(item);
    filters.push(item);
  }
  for (const option of filters) option.addEventListener('click',()=>{
    filter=option.dataset.mailFilter;
    sessionStorage.setItem('modelo-email-folder',filter);
    index=0;
    draw();
  });
  prev.setAttribute('aria-label','Página anterior');
  next.setAttribute('aria-label','Próxima página');
  prev.onclick=()=>{index--;draw();};
  next.onclick=()=>{index++;draw();};
  checkbox.removeAttribute('data-bulk-select');
  checkbox.addEventListener('change',()=>{
    list.querySelectorAll('[data-email-row]:not([hidden]) input').forEach(input=>input.checked=checkbox.checked);
    selection();
  });
  list.addEventListener('change',selection);
  list.addEventListener('click',async event=>{
    const row=event.target.closest('[data-email-row]');
    if (!row) return;
    const record=records.get(row.dataset.emailRow);
    if (event.target.closest('a.inbox-link')) {
      event.preventDefault();
      sessionStorage.setItem('modelo-email-selected',JSON.stringify(record));
      if (!record.seen) await updateMessages([record],'read');
      go('mensagem');
      return;
    }
    const control=event.target.closest('button');
    const action=control && actionFor(control);
    if (action && await updateMessages([record],action)) draw();
  });
  batch.addEventListener('click',async event=>{
    const control=event.target.closest('button');
    const action=control && actionFor(control);
    if (action && await updateMessages(chosen().map(input=>records.get(input.closest('[data-email-row]').dataset.emailRow)),action)) draw();
  });
  draw();
  GLightbox({selector:'#modelo-email-inbox a[data-gallery]'});
}

function detail() {
  const message=selectedMessage();
  if (message) {
    by('[data-mail-subject]').textContent=message.subject || '(Sem assunto)';
    by('[data-mail-contact]').textContent=message.contact || 'Modelo UI';
    by('[data-mail-address]').textContent='';
    const avatar=by('[data-mail-detail] .avatar img');
    if (/^assets\/img\/[\w./-]+$/.test(message.avatar || '') && !message.avatar.includes('..')) avatar.src=message.avatar;
    const body=by('[data-mail-body]');
    const text=document.createElement('p');
    text.className='mx-auto my-4 px-3 mail-message-content';
    text.textContent=message.body || 'Sem conteúdo.';
    body.replaceChildren(text);
    if (message.attachments?.length) {
      const files=document.createElement('p');
      files.className='mx-auto px-3 mail-message-content';
      files.textContent='Anexos: '+message.attachments.join(', ');
      body.append(files);
    }
  }
  const footerLinks=[...mailRoot.querySelectorAll('[data-mail-detail] .card-footer a')];
  footerLinks.forEach((link,index)=>{
    link.setAttribute('aria-label',index ? 'Encaminhar' : 'Responder');
    link.addEventListener('click',()=>{
      const source=message || {subject:by('[data-mail-subject]').textContent.trim(),contact:'emma@example.test'};
      const isReply=index===0;
      sessionStorage.setItem('modelo-email-reply',JSON.stringify({
        to:isReply && source.contact.includes('@') ? source.contact : '',
        subject:(isReply?'Re: ':'Enc: ')+source.subject,
        body:index ? source.body || '' : ''
      }));
    });
  });
  mailRoot.querySelector('.card').addEventListener('click',async event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if (button.getAttribute('aria-label')==='Imprimir') return window.print();
    const action=actionFor(button);
    if (action && message && await updateMessages([message],action)) go('email');
  });
}

function compose() {
  const form=by('form');
  const text=by('#email-content');
  const to=by('#email-to');
  const subject=by('#email-subject');
  const files=by('.d-inline-flex.flex-column');
  const initial=readJson(sessionStorage,'modelo-email-reply',{});
  sessionStorage.removeItem('modelo-email-reply');
  to.value=initial.to || '';
  subject.value=initial.subject || '';
  text.value=initial.body || '';
  for (const label of form.querySelectorAll('label[for]')) {
    const input=by('#'+label.htmlFor);
    label.tabIndex=0;
    label.setAttribute('role','button');
    label.addEventListener('keydown',event=>{
      if (['Enter',' '].includes(event.key)) {event.preventDefault();input.click();}
    });
    input.setAttribute('aria-label',label.getAttribute('aria-label'));
    input.addEventListener('change',()=>{
      for (const file of input.files) {
        const row=document.createElement('div');
        row.className='border px-2 rounded-3 d-flex align-items-center gap-3 my-1 fs-10';
        const name=document.createElement('span');
        const remove=document.createElement('button');
        name.textContent=file.name;
        remove.type='button';
        remove.className='btn btn-sm btn-link';
        remove.textContent='Remover';
        remove.onclick=()=>row.remove();
        row.append(name,remove);
        files.append(row);
      }
      input.value='';
    });
  }
  files.addEventListener('click',event=>event.target.closest('a')?.parentElement.remove());
  const themeStyle=()=>{
    const style=getComputedStyle(document.documentElement);
    return `body{background:${style.getPropertyValue('--falcon-emphasis-bg')};color:${style.getPropertyValue('--falcon-body-color')};font:14px "Segoe UI",Arial,sans-serif}`;
  };
  tinymce.init({
    target:text, license_key:'gpl', language:'pt_BR', menubar:false, height:350, statusbar:false,
    plugins:'link image lists table media', toolbar:'styles | bold italic link bullist numlist image blockquote table media undo redo',
    content_style:themeStyle(), content_security_policy:"default-src 'none'; style-src 'unsafe-inline'; img-src data: blob: 'self'",
    setup:editor=>editor.on('init',()=>{
      editor.iframeElement.title='Corpo da mensagem';
      document.body.addEventListener('clickControl',()=>editor.dom.addStyle(themeStyle()));
    })
  });
  form.querySelector('[aria-label="Excluir"]').onclick=()=>go('email');
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const editor=tinymce.get(text.id);
    const body=(editor ? editor.getContent({format:'text'}) : text.value).trim();
    if (!subject.value.trim() || !body) {
      announce.classList.remove('visually-hidden');
      announce.textContent='Preencha o assunto e o corpo da mensagem.';
      return;
    }
    const send=form.querySelector('[type="submit"]');
    send.disabled=true;
    const commit=()=>localStorage.setItem(mailboxKey,JSON.stringify([...localMessages(),{
      id:crypto.randomUUID(),subject:subject.value.trim(),body,contact:to.value,folder:'sent',
      seen:true,outgoing:true,attachments:[...files.children].map(node=>node.querySelector('span:not([class*="fa-"])')?.textContent.trim()).filter(Boolean)
    }]));
    try {
      if (navigator.locks) await navigator.locks.request('mailbox-v1',commit);
      else commit();
      sessionStorage.setItem('modelo-email-folder','sent');
      go('email');
    } catch {
      announce.classList.remove('visually-hidden');
      announce.textContent='Não foi possível salvar a mensagem.';
      send.disabled=false;
    }
  });
}

if (by('#emails')) inbox();
else if (by('[data-mail-detail]')) detail();
else compose();
