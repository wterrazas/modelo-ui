'use strict';

const chatRoot = document.getElementById('modelo-chat');
const editor = chatRoot.querySelector('.emojiarea-editor');
const compose = chatRoot.querySelector('.chat-editor-area');
const attachment = chatRoot.querySelector('#chat-file-upload');
const contactSearch = chatRoot.querySelector('.chat-contacts-search');
const emojiButton = chatRoot.querySelector('.emoji-icon');
const threads = [...chatRoot.querySelectorAll('.chat-contact')];
const announcements = document.createElement('span');
announcements.className='visually-hidden';
announcements.setAttribute('role','status');
compose.append(announcements);

function fitChat() {
  chatRoot.style.setProperty('--modelo-chat-height', Math.max(440,window.parent.innerHeight-100)+'px');
}
fitChat();
window.parent.addEventListener('resize',fitChat);
window.addEventListener('pagehide',()=>window.parent.removeEventListener('resize',fitChat),{once:true});
chatInit();
editor.setAttribute('placeholder','Escreva sua mensagem');

for (const tab of threads) {
  tab.tabIndex = 0;
  tab.addEventListener('keydown',event=>{
    if (event.target===tab && (event.key==='Enter' || event.key===' ')) {
      event.preventDefault();
      tab.click();
    }
  });
}
const normalize = text=>text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
contactSearch.setAttribute('aria-label','Buscar contatos');
contactSearch.placeholder='Buscar contatos';
contactSearch.addEventListener('input',()=>{
  const query=normalize(contactSearch.value.trim());
  for (const tab of threads) {
    tab.hidden=!normalize(tab.querySelector('.chat-contact-title').textContent).includes(query);
  }
});
const key='library-chat-modelo-ui';
function loadMessages() {
  try {
    const value=JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {return [];}
}
function appendMessage(record) {
  const pane=document.getElementById(record.thread);
  const scroller=pane?.querySelector('.chat-content-scroll-area');
  if (!scroller) return;
  const row=document.createElement('div');
  const bubble=document.createElement('div');
  row.className='d-flex justify-content-end mb-3';
  row.dataset.localMessage='';
  bubble.className='bg-primary text-white p-2 rounded-2 chat-message chat-message-txt';
  bubble.textContent=[record.text,record.attachment].filter(Boolean).join('\n');
  row.append(bubble);
  scroller.append(row);
  const contact=threads.find(tab=>tab.getAttribute('aria-controls')===record.thread);
  if (contact) contact.querySelector('.chat-contact-content').textContent='Você: '+(record.text || record.attachment);
  scroller.scrollTop=scroller.scrollHeight;
}
loadMessages().forEach(appendMessage);
compose.addEventListener('submit',event=>{
  event.preventDefault();
  const text=editor.innerText.trim().slice(0,2000);
  const file=attachment.files[0];
  const thread=chatRoot.querySelector('.card-chat-pane.active')?.id;
  if (!thread || !text && !file) return;
  const record={thread,text,attachment:file ? 'Anexo: '+file.name : ''};
  try {
    localStorage.setItem(key,JSON.stringify([...loadMessages(),record]));
  } catch {
    announcements.textContent='Não foi possível salvar a mensagem neste navegador.';
    return;
  }
  appendMessage(record);
  editor.textContent='';
  compose.reset();
  compose.querySelector('.btn-send').classList.remove('text-primary');
  announcements.textContent='Mensagem adicionada à conversa.';
  editor.focus();
});
editor.addEventListener('keydown',event=>{
  if (event.key==='Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    compose.requestSubmit();
  }
});

const emojis=document.createElement('div');
emojis.className='emoji-options card shadow p-2';
emojis.hidden=true;
emojis.setAttribute('aria-label','Emojis');
for (const emoji of ['😀','😊','😂','👍','🎉','❤️','✅','👋','🙏','😮','🤔','✨']) {
  const button=document.createElement('button');
  button.type='button';
  button.className='btn btn-sm btn-link p-1';
  button.textContent=emoji;
  button.addEventListener('click',()=>{
    editor.textContent+=emoji;
    emojis.hidden=true;
    emojiButton.setAttribute('aria-expanded','false');
    editor.focus();
  });
  emojis.append(button);
}
emojiButton.after(emojis);
emojiButton.setAttribute('aria-expanded','false');
emojiButton.addEventListener('click',()=>{
  emojis.hidden=!emojis.hidden;
  emojiButton.setAttribute('aria-expanded',String(!emojis.hidden));
  if (!emojis.hidden) emojis.querySelector('button').focus();
});
emojis.addEventListener('keydown',event=>{
  if(event.key==='Escape') {
    emojis.hidden=true;
    emojiButton.setAttribute('aria-expanded','false');
    emojiButton.focus();
  }
});
GLightbox({selector:'#modelo-chat a[data-gallery]'});
