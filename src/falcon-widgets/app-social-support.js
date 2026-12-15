'use strict';

docReady(() => {
  if (window.feather) feather.replace();
  if (window.Plyr) plyrInit();
  if (routeName==='relatorios-suporte') {
    echartsDistributionOfPerformanceInit();
    echartsSatisfactionSurveyInit();
    echartsReceivedTicketsInit();
    ticketVolumeChartInit();
    topCustomersChartInit();
  }

  const post = routeName==='social' ? find('form:has(textarea)') : null;
  const reply = routeName==='chamado' ? find('.email-compose-textarea') : null;
  const field = post?.querySelector('textarea') || reply?.querySelector('textarea');
  const submit = post?.querySelector('[type="submit"]') || reply?.closest('.card')?.querySelector('button[type="submit"]');
  if (field && submit) {
    const key = post ? 'publicacoes-sociais' : 'respostas-suporte';
    const entryList = document.createElement('div');
    entryList.setAttribute('role','log');
    const surface = (post || reply).closest('.card');
    surface.after(entryList);
    const showEntries = () => {
      entryList.replaceChildren();
      for (const value of loadLocal(key,[]).slice().reverse()) {
        const entry = document.createElement('article');
        entry.className='card mb-3 p-3';
        const author = document.createElement('h2');
        author.className='h6';
        author.textContent=post ? 'Sua publicação' : 'Sua resposta';
        const text = document.createElement('p');
        text.className='mb-0 text-break';
        text.textContent=value;
        entry.append(author,text);
        entryList.append(entry);
      }
    };
    showEntries();
    const addEntry = event => {
      event.preventDefault();
      const editor = window.tinymce?.get(field.id);
      const value = (editor ? editor.getContent({format:'text'}) : field.value).trim();
      if (!value) {
        liveMessage(post ? 'Escreva uma publicação.' : 'Escreva uma resposta.',submit);
        if (editor) editor.focus();
        else field.focus();
        return;
      }
      if (storeLocal(key,[...loadLocal(key,[]),value],submit)) {
        if (editor) editor.setContent('');
        field.value='';
        showEntries();
        liveMessage(post ? 'Publicação adicionada neste navegador.' : 'Resposta registrada neste navegador.',submit);
      }
    };
    if (post) post.addEventListener('submit',addEntry);
    else submit.addEventListener('click',addEntry);
  }

  if (routeName==='seguidores') {
    const search = find('form input');
    const cards = [...application.querySelectorAll('.card-body .row > div')];
    const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-BR');
    search.setAttribute('aria-label','Buscar seguidores');
    search.addEventListener('input',()=>{
      const query = normalize(search.value.trim());
      for (const card of cards) card.hidden = !normalize(card.textContent).includes(query);
    });
  }

  if (routeName==='notificacoes-sociais') {
    const mark = find('a.font-sans-serif[href="#!"]');
    const clear = () => {
      for (const item of application.querySelectorAll('.notification-unread')) item.classList.remove('notification-unread');
    };
    if (loadLocal('notificacoes-lidas',false)) clear();
    mark?.addEventListener('click',event=>{
      event.preventDefault();
      if (storeLocal('notificacoes-lidas',true,mark)) {
        clear();
        liveMessage('Todas as notificações foram marcadas como lidas.',mark);
      }
    });
  }

  application.dataset.socialReady='';
});
