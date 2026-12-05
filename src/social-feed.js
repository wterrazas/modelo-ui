function banparaSocialFeed(view,{card,escape,read,save,normalize}) {
  const key='messages-social';
  const seed=[{subject:'Equipe Modelo Banpará',content:'Este espaço utiliza dados demonstrativos.'}];
  const load=()=>read(key,seed).map((entry,index)=>({
    ...entry,id:entry.id || 'publicacao-'+index,comments:entry.comments || [],reacted:Boolean(entry.reacted)
  }));
  let posts=load();
  const open=new Set();
  const commentDrafts=new Map();
  view.insertAdjacentHTML('beforeend',`<div class="social-feed">
    <nav class="library-row commerce-nav" aria-label="Mural"><a href="#/atividade-social">Atividade</a>
    <a href="#/seguidores">Seguidores</a><a href="#/notificacoes-sociais">Notificações</a></nav>
    <p id="social-post-status" role="status"></p>
    ${card('Publicar no mural',`<form class="lab-form" id="social-publish">
      <label class="lab-field"><span>Título</span><input name="subject" required maxlength="80"></label>
      <label class="lab-field"><span>Publicação</span><textarea name="content" required maxlength="2000"></textarea></label>
      <div><button class="btn">Publicar localmente</button></div>
    </form>`)}
    ${card('Publicações da equipe',`<label>Buscar publicações <input id="social-post-query" type="search"></label>
    <div id="social-feed-entries"></div>`)}</div>`);
  const root=view.querySelector('.social-feed');
  const $=selector=>root.querySelector(selector);
  const list=$('#social-feed-entries');
  const search=$('#social-post-query');
  const announce=text=>{$('#social-post-status').textContent=text;};
  async function update(change) {
    const commit=()=>{
      const next=change(load());
      if(!save(key,next))return false;
      posts=next;
      return true;
    };
    try {return navigator.locks?await navigator.locks.request(key,commit):commit();}
    catch{return false;}
  }
  const updatePost=(id,change)=>update(current=>current.map(item=>item.id===id?change(item):item));
  function draw(){
    const query=normalize(search.value);
    list.innerHTML=[...posts].reverse().filter(item=>normalize(item.subject+' '+item.content).includes(query)).map(item=>{
      const id=escape(item.id);
      return `<article class="social-post" data-social-post="${id}"><h3 tabindex="-1">${escape(item.subject)}</h3>
        <p class="message-detail-text">${escape(item.content)}</p>
        <div class="library-row"><button type="button" class="btn secondary" data-social-like aria-pressed="${item.reacted}">Curtir · ${item.reacted?1:0}</button>
        <button type="button" class="btn secondary" data-social-comments aria-controls="social-comments-${id}" aria-expanded="${open.has(item.id)}">Comentários · ${item.comments.length}</button></div>
        <section id="social-comments-${id}" ${open.has(item.id)?'':'hidden'}>
          <ul class="social-comments">${item.comments.map(comment=>`<li class="message-detail-text">${escape(comment)}</li>`).join('') || '<li>Nenhum comentário.</li>'}</ul>
          <form class="lab-form" data-social-comment><label class="lab-field"><span>Comentário</span><textarea name="comment" maxlength="480" required></textarea></label>
          <div><button class="btn">Comentar</button></div></form>
        </section></article>`;
    }).join('') || '<p>Nenhuma publicação encontrada.</p>';
  }
  function controlFor(id,selector){
    return [...list.querySelectorAll('[data-social-post]')].find(article=>article.dataset.socialPost===id)?.querySelector(selector) || search;
  }
  function preserveComments(){
    for(const form of list.querySelectorAll('[data-social-comment]')) {
      const id=form.closest('article').dataset.socialPost;
      if(form.elements.comment.value)commentDrafts.set(id,form.elements.comment.value);
      else commentDrafts.delete(id);
    }
    draw();
    for(const [id,content] of commentDrafts){
      const field=controlFor(id,'[data-social-comment] textarea');
      if(field!==search)field.value=content;
    }
  }
  $('#social-publish').onsubmit=async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const subject=form.elements.subject.value.trim(), content=form.elements.content.value.trim();
    if(!subject || !content){announce('Informe título e publicação.');return;}
    const submit=form.querySelector('button');
    submit.disabled=true;
    const ok=await update(current=>[...current,{id:crypto.randomUUID(),subject,content,comments:[],reacted:false}]);
    if(!root.isConnected)return;
    submit.disabled=false;
    if(!ok){announce('Não foi possível guardar a publicação.');return;}
    form.reset();
    search.value='';
    preserveComments();
    announce('Publicação salva no mural.');
  };
  list.onclick=async event=>{
    const control=event.target.closest('[data-social-like],[data-social-comments]');
    if(!control)return;
    const article=control.closest('article'), id=article.dataset.socialPost;
    if(control.hasAttribute('data-social-comments')){
      const section=document.getElementById(control.getAttribute('aria-controls'));
      section.hidden=!section.hidden;
      control.setAttribute('aria-expanded',String(!section.hidden));
      if(section.hidden)open.delete(id);else open.add(id);
      return;
    }
    control.disabled=true;
    const ok=await updatePost(id,item=>({...item,reacted:!item.reacted}));
    if(!root.isConnected)return;
    if(!ok){control.disabled=false;announce('Não foi possível atualizar a reação.');return;}
    preserveComments();
    controlFor(id,'[data-social-like]').focus();
    announce('Reação atualizada.');
  };
  list.onsubmit=async event=>{
    const form=event.target.closest('[data-social-comment]');
    if(!form)return;
    event.preventDefault();
    const field=form.elements.comment, content=field.value.trim(), id=form.closest('article').dataset.socialPost;
    if(!content){field.focus();announce('Escreva um comentário.');return;}
    const submit=form.querySelector('button');
    submit.disabled=true;
    const ok=await updatePost(id,item=>({...item,comments:[...item.comments,content]}));
    if(!root.isConnected)return;
    if(!ok){submit.disabled=false;announce('Não foi possível guardar o comentário.');return;}
    field.value='';
    commentDrafts.delete(id);
    const currentField=controlFor(id,'[data-social-comment] textarea');
    if(currentField!==search && currentField.value===content)currentField.value='';
    preserveComments();
    controlFor(id,'[data-social-comment] textarea').focus();
    announce('Comentário publicado.');
  };
  search.oninput=preserveComments;
  draw();
  if(activityPostToOpen){
    const heading=controlFor(activityPostToOpen,'h3');
    activityPostToOpen=undefined;
    queueMicrotask(()=>heading.focus());
  }
}
