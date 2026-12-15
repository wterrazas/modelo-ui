'use strict';

const application = document.querySelector('.catalog-app');
const routeName = application.dataset.appRoute;
const goTo = slug => {window.parent.location.hash='#/'+slug;};
const find = selector => application.querySelector(selector);
const scrollOptions = {behavior:'smooth',block:'nearest'};

function liveMessage(text, near) {
  let status = application.querySelector('[data-app-status]');
  if (!status) {
    status=document.createElement('p');
    status.dataset.appStatus='';
    status.className='alert alert-info my-2';
    status.setAttribute('role','status');
  }
  (near?.closest('.card') || application).append(status);
  status.textContent=text;
  status.scrollIntoView(scrollOptions);
}

const storageKey = name => 'library-reference-'+name;
function loadLocal(name,fallback) {
  try {return JSON.parse(localStorage.getItem(storageKey(name))) ?? fallback;}
  catch {return fallback;}
}
function storeLocal(name,value,control) {
  try {localStorage.setItem(storageKey(name),JSON.stringify(value));return true;}
  catch {liveMessage('O navegador não permitiu salvar os dados locais.',control);return false;}
}

for (const input of application.querySelectorAll('.js-choice')) {
  const options = utils.getData(input,'options') || {};
  input.dataset.options=JSON.stringify({...options,searchPlaceholderValue:'Buscar…',noResultsText:'Nenhum resultado',
    noChoicesText:'Nenhuma opção disponível',itemSelectText:'Pressione Enter para selecionar'});
}
for (const input of application.querySelectorAll('.datetimepicker')) {
  const options=utils.getData(input,'options') || {};
  input.dataset.options=JSON.stringify({...options,time_24hr:true,
    locale:{weekdays:{shorthand:['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],longhand:['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']},
      months:{shorthand:['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
        longhand:['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']}}});
}
for (const area of application.querySelectorAll('[data-dropzone]')) {
  const options=utils.getData(area,'options') || {};
  area.dataset.options=JSON.stringify({...options,autoProcessQueue:false,
    dictDefaultMessage:'Solte seus arquivos aqui',dictFileTooBig:'O arquivo excede o limite permitido.'});
}

if (window.Choices) choicesInit();
if (window.Swiper) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const slider of application.querySelectorAll("[data-swiper]")) {
      slider.dataset.swiper=JSON.stringify({...utils.getData(slider,"swiper"),autoplay:false,speed:0});
    }
  }
  swiperInit();
}
if (find('[data-quantity]')) quantityInit();

application.addEventListener('submit',event=>event.preventDefault());
for (const action of application.querySelectorAll('[data-href]')) {
  const link=action.querySelector('a[target="_parent"]');
  if (link) action.addEventListener('click',event=>{
    if (!event.target.closest('a,button,input,label,select')) window.parent.location.hash=link.hash;
  });
}

const published = {
  'evento-novo': {collection:'eventos', field:'#event-name', action:'Publicar evento', item:'Evento'},
  'produto-novo': {collection:'produtos',field:'#product-name',action:'Cadastrar produto',item:'Produto'},
  'curso-novo': {collection:'lista-cursos',field:'#course-name',action:'Publicar',item:'Curso'}
};
const config = published[routeName];
if (config) {
  const {collection,field,action,item} = config;
  const title=find(field);
  for (const control of application.querySelectorAll('button, a')) {
    const label=control.textContent.trim();
    if (![action,'Salvar','Salvar rascunho'].includes(label)) continue;
    control.addEventListener('click',event=>{
      event.preventDefault();
      if (!title.value.trim()) {
        liveMessage('Preencha o título antes de continuar.',control);
        title.focus();
        return;
      }
      const records=loadLocal(collection,[]);
      const record={title:title.value.trim(),draft:label!==action};
      if (storeLocal(collection,[...records,record],control)) {
        liveMessage(record.draft?'Rascunho salvo neste navegador.':item+' publicado na demonstração local.',control);
      }
    });
  }
}
if (Object.values(published).some(entry=>entry.collection===routeName)) {
  const records=loadLocal(routeName,[]).filter(record=>!record.draft);
  if (records.length) {
    const card=document.createElement('div');
    card.className='card mb-3 p-3';
    const heading=document.createElement('h2');
    heading.className='h6';
    heading.textContent='Itens adicionados nesta sessão';
    const list=document.createElement('ul');
    list.className='mb-0';
    for (const record of records) {
      const title=document.createElement('li');
      title.textContent=record.title;
      list.append(title);
    }
    card.append(heading,list);
    application.prepend(card);
  }
}
if (routeName==='evento') {
  const register=[...application.querySelectorAll('button, a')].find(node=>node.textContent.trim()==='Inscrever-se');
  if (register) {
    const key='inscricao-evento';
    const update=()=>{register.textContent=loadLocal(key,false)?'Cancelar inscrição':'Inscrever-se';};
    register.onclick=event=>{
      event.preventDefault();
      const value=!loadLocal(key,false);
      if (storeLocal(key,value,register)) {
        update();
        liveMessage(value?'Inscrição fictícia confirmada.':'Inscrição fictícia cancelada.',register);
      }
    };
    update();
  }
}
for (const button of application.querySelectorAll('button, a')) {
  if (button.textContent.trim()!=='Adicionar ao carrinho' && button.getAttribute('title')!=='Adicionar ao carrinho') continue;
  button.addEventListener('click',event=>{
    if (!['produtos','loja','produto','cursos','lista-cursos','curso','instrutor'].includes(routeName)) return;
    event.preventDefault();
    const container=button.closest('.card');
    const item=container?.querySelector('h4,h5,h6')?.textContent.trim() || find('h1,h2,h3,h4')?.textContent.trim();
    if (!item) {goTo('carrinho');return;}
    const cart=loadLocal('carrinho',[]);
    const previous=cart.find(entry=>entry.title===item);
    if (previous) previous.quantity++;
    else cart.push({title:item,quantity:1});
    if (storeLocal('carrinho',cart,button)) liveMessage('Item adicionado ao carrinho de demonstração.',button);
  });
}
if (routeName==='carrinho') {
  const controls=[...application.querySelectorAll('[data-quantity]')];
  const sampleRows=controls.map((control,index)=>{
    const row=control.closest('.col-4').parentElement;
    const price=row.querySelector('.order-md-1');
    const input=control.querySelector('input');
    const unit=Number(price.textContent.trim().replace(/[^0-9.]/g,''));
    input.setAttribute('aria-label','Quantidade do produto '+(index+1));
    return {control,row,price,input,unit};
  });
  const total=find('.row.fw-bold .col-12.text-end');
  const count=find('.row.fw-bold .text-center');
  const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'USD'});
  const update=()=>{
    let amount=0, quantity=0;
    for (const item of sampleRows.filter(item=>!item.row.hidden)) {
      const units=Math.max(1,Number.parseInt(item.input.value,10)||1);
      quantity+=units;
      amount+=item.unit*units;
      item.price.textContent=money.format(item.unit*units);
    }
    if (total) total.textContent=money.format(amount);
    if (count) count.textContent=quantity+' itens';
  };
  for (const {control,input,row} of sampleRows) {
    control.addEventListener('click',update);
    input.addEventListener('input',update);
    row.querySelector('a.text-danger')?.addEventListener('click',()=>{row.hidden=true;update();});
  }
  const items=loadLocal('carrinho',[]);
  if (items.length) {
    const panel=document.createElement('section');
    panel.className='card p-3 mb-3';
    const heading=document.createElement('h2');
    heading.className='h6';
    heading.textContent='Itens adicionados';
    panel.append(heading);
    for (const item of items) {
      const row=document.createElement('div');
      row.className='d-flex justify-content-between align-items-center';
      const description=document.createElement('span');
      description.textContent=item.title+' × '+item.quantity;
      const remove=document.createElement('button');
      remove.className='btn btn-link btn-sm';
      remove.type='button';
      remove.textContent='Remover';
      remove.onclick=()=>{
        const remaining=loadLocal('carrinho',[]).filter(entry=>entry.title!==item.title);
        if (storeLocal('carrinho',remaining,remove)) row.remove();
      };
      row.append(description,remove);panel.append(row);
    }
    application.prepend(panel);
  }
}
if (routeName==='finalizar-pedido') {
  const pay=find('button[type="submit"]');
  if (pay) pay.addEventListener('click',event=>{
    event.preventDefault();
    if (storeLocal('pedido-simulado',{createdAt:new Date().toISOString()},pay)) goTo('pedido');
  });
}
if (routeName==='pedido' && loadLocal('pedido-simulado',null)) {
  liveMessage('Pedido demonstrativo registrado. Nenhum pagamento foi processado.',find('.card'));
}
if (routeName==='fatura-loja') {
  for (const button of application.querySelectorAll('button, a')) {
    if (['Imprimir','Baixar PDF'].includes(button.textContent.trim())) button.onclick=event=>{
      event.preventDefault();
      window.print();
    };
  }
}

if (routeName==='kanban') {
  kanbanInit();
  const board=find('.kanban-container');
  const columnNodes=[...application.querySelectorAll('.kanban-column')].filter(column=>column.querySelector('[data-sortable]'));
  const newColumnForm=find('#addListForm form');
  for (const label of loadLocal('kanban-columns',[])) createColumn(label);
  function createColumn(label) {
    const column=document.createElement('section');
    column.className='kanban-column';
    const heading=document.createElement('h2');
    heading.className='kanban-column-header h6';
    heading.textContent=label;
    const zone=document.createElement('div');
    zone.className='kanban-items-container scrollbar';
    zone.dataset.sortable='';
    const form=document.createElement('form');
    form.className='mt-3';
    const input=document.createElement('input');
    input.className='form-control form-control-sm';
    input.dataset.input='add-card';
    input.placeholder='Título do cartão';
    input.setAttribute('aria-label','Título do cartão');
    const save=document.createElement('button');
    save.type='submit';
    save.className='btn btn-primary btn-sm mt-2';
    save.textContent='Adicionar cartão';
    form.append(input,save);
    zone.append(form);
    column.append(heading,zone);
    const last=columnNodes.at(-1);
    last.after(column);
    columnNodes.push(column);
    return zone;
  }
  const original=columnNodes.map(column=>[...column.querySelector('[data-sortable]').children].filter(node=>node.matches('.kanban-item')));
  original.forEach((cards,column)=>cards.forEach((card,index)=>card.dataset.boardItem=`${column}-${index}`));
  const cardsById=new Map(original.flat().map(card=>[card.dataset.boardItem,card]));
  const extra=loadLocal('kanban-cards',[]);
  function createCard(text,id) {
    const row=document.createElement('div');
    row.className='kanban-item';
    row.dataset.boardItem=id;
    const card=document.createElement('div');
    card.className='card kanban-item-card p-3';
    card.textContent=text;
    row.append(card);
    return row;
  }
  for (const card of extra) cardsById.set(card.id,createCard(card.text,card.id));
  const zones=columnNodes.map(column=>column.querySelector('[data-sortable]'));
  const saveOrder=()=>storeLocal('kanban-order',zones.map(zone=>
    [...zone.querySelectorAll(':scope > [data-board-item]')].map(card=>card.dataset.boardItem)),board);
  const order=loadLocal('kanban-order',[]);
  order.forEach((ids,index)=>ids.forEach(id=>{
    const row=cardsById.get(id);
    if (row && zones[index]) zones[index].prepend(row);
  }));
  function initializeZone(zone) {
    const ordered=order[zones.indexOf(zone)] || [];
    for (const id of ordered) {
      const row=cardsById.get(id);
      if (row) zone.insertBefore(row,zone.querySelector('form'));
    }
    Sortable.create(zone,{group:'board',draggable:'[data-board-item]',animation:150,onEnd:saveOrder,
      filter:'button,a,input,textarea',preventOnFilter:false});
    const form=zone.querySelector('form');
    form?.addEventListener('submit',()=>{
      const input=form.querySelector('[data-input="add-card"]');
      const text=input.value.trim();
      if (!text) return;
      const id=crypto.randomUUID();
      extra.push({id,text});
      if (!storeLocal('kanban-cards',extra,form)) {extra.pop();return;}
      zone.insertBefore(createCard(text,id),form);
      saveOrder();
      form.reset();
      zone.closest('.kanban-column').classList.remove('form-added');
    });
  }
  zones.forEach(initializeZone);
  newColumnForm?.addEventListener('submit',()=>{
    const label=newColumnForm.querySelector('[data-input="add-list"]').value.trim();
    if (!label) return;
    const columns=loadLocal('kanban-columns',[]);
    if (!storeLocal('kanban-columns',[...columns,label],newColumnForm)) return;
    const zone=createColumn(label);
    zones.push(zone);
    initializeZone(zone);
    newColumnForm.reset();
    bootstrap.Collapse.getOrCreateInstance(newColumnForm.parentElement,{toggle:false}).hide();
    newColumnForm.parentElement.nextElementSibling?.classList.remove('d-none');
    zone.scrollIntoView(scrollOptions);
  });
}

application.dataset.appReady='';
