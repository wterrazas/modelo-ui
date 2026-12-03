function banparaAgenda(view,page,{card,field,button,escape,read,save,normalize}) {
  const key='calendar-'+page.id;
  const categories=['Reunião','Atendimento','Prazo'];
  const dayOffsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
  const modes={month:'Mensal',week:'Semanal',day:'Diária',list:'Lista'};
  const monthFormat=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'});
  const dayFormat=new Intl.DateTimeFormat('pt-BR',{dateStyle:'full'});
  const short=new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'short'});
  const dateKey=date=>[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
  const iso=date=>date.split('-').map((part,index)=>part.padStart(index===0?4:2,'0')).join('-');
  const asDate=value=>{const [y,m,d]=value.split('-').map(Number);return new Date(y,m-1,d);};
  const addDays=(date,count)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+count);
  const startMonth=date=>new Date(date.getFullYear(),date.getMonth(),1);
  const asEntry=row=>typeof row==='string'?{title:row}:row;
  let focused=new Date(), mode='month', events=read(key,{}), drag=null, returnFocus=null;
  const focus=page.id==='eventos'?read('event-focus',{}):{};
  const initialDate=focus.id?Object.keys(events).find(day=>events[day].some(event=>event?.id===focus.id)):focus.date;
  if(initialDate&&events[initialDate]?.length)focused=asDate(initialDate);
  const categoryOptions=categories.map(value=>`<option>${value}</option>`).join('');
  view.insertAdjacentHTML('beforeend',card('Agenda',`
    ${page.id==='eventos'?'<p><a href="#/evento-novo">Criar evento com detalhes</a></p>':''}
    <div class="library-row agenda-controls"><label for="agenda-mode">Visualização</label>
    <select id="agenda-mode">${Object.entries(modes).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select>
    <label for="agenda-filter">Categoria</label><select id="agenda-filter"><option value="">Todas</option>${categoryOptions}</select>
    <label for="agenda-query">Buscar compromissos</label><input id="agenda-query" type="search"></div>
    <div class="library-row">${button('Mês anterior','id="month-prev"')}<strong id="month-label" role="status"></strong>${button('Próximo mês','id="month-next"')} ${button('Hoje','id="agenda-today"')}</div>
    <div class="library-calendar" id="calendar" role="group" aria-label="Dias da agenda. Use as setas para mudar o dia."></div><h3 id="date-label"></h3><ul id="event-list"></ul>
    <form id="event-form">${field('Compromisso','event','text','required maxlength="120"')}<button class="btn">Adicionar à agenda</button></form>
    <p id="agenda-status" role="status"></p>
    <dialog id="agenda-dialog" aria-labelledby="agenda-dialog-title"><div class="head"><h2 id="agenda-dialog-title">Detalhes do compromisso</h2></div>
    <div class="pad"><form id="agenda-edit" class="lab-form">
      <label class="lab-field">Título do compromisso <input name="title" required maxlength="120"></label>
      <div class="library-row"><label>Data do compromisso <input name="date" type="date" min="2000-01-01" max="2100-12-31" required></label>
      <label>Início <input name="time" type="time"></label><label>Término <input name="end" type="time"></label></div>
      <div class="library-row" role="group" aria-label="Ajustar duração do compromisso">
        ${button('Reduzir 15 min','data-duration="-15"')}
        ${button('Adicionar 15 min','data-duration="15"')}
      </div>
      <label>Categoria do compromisso <select name="category"><option value="">Sem categoria</option>${categoryOptions}</select></label>
      <label class="lab-field">Descrição <textarea name="description" maxlength="400"></textarea></label>
      <p id="agenda-edit-status" role="status"></p><div class="library-row"><button class="btn">Salvar compromisso</button>
      ${button('Excluir compromisso','id="agenda-delete"')}${button('Fechar','id="agenda-close"')}</div></form></div></dialog>`));
  const $=selector=>view.querySelector(selector);
  const grid=$('#calendar'), list=$('#event-list'), dialog=$('#agenda-dialog'), form=$('#agenda-edit');
  const announce=text=>{$('#agenda-status').textContent=text;};
  const filters=item=>(!$('#agenda-filter').value || item.category===$('#agenda-filter').value) &&
    normalize([item.title,item.description].filter(Boolean).join(' ')).includes(normalize($('#agenda-query').value));
  const entries=date=>(events[date] || []).flatMap((row,index)=>filters(asEntry(row))?[{item:asEntry(row),index}]:[])
    .sort((a,b)=>(a.item.time || '').localeCompare(b.item.time || ''));
  const weekStart=()=>addDays(focused,-focused.getDay());
  function periodDays(){
    if(mode==='day')return [focused];
    if(mode==='week')return Array.from({length:7},(_,i)=>addDays(weekStart(),i));
    const first=startMonth(focused);
    const days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
    return Array.from({length:days},(_,i)=>addDays(first,i));
  }
  function draw(){
    const days=periodDays(), selected=dateKey(focused);
    $('#month-label').textContent=mode==='week'?short.format(days[0])+' a '+short.format(days.at(-1)):
      mode==='day'?short.format(focused):monthFormat.format(focused);
    const captions={month:['Mês anterior','Próximo mês'],week:['Semana anterior','Próxima semana'],day:['Dia anterior','Próximo dia'],list:['Mês anterior','Próximo mês']};
    [$('#month-prev').textContent,$('#month-next').textContent]=captions[mode];
    grid.hidden=mode==='list'||mode==='day';
    grid.dataset.agendaView=mode;
    const headers=mode==='month'?['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(day=>`<span>${day}</span>`).join(''):'';
    grid.innerHTML=headers+(mode==='month'?'<span></span>'.repeat(days[0].getDay()):'')+days.map(date=>{
      const id=dateKey(date), scheduled=entries(id), count=scheduled.length;
      const dayText=mode==='week'?short.format(date):date.getDate();
      const titles=scheduled.slice(0,2).map(({item})=>(item.time?item.time+' · ':'')+item.title);
      const more=count>2?'+'+(count-2):'';
      const visibleName=[dayText,count || '',...titles,more].filter(Boolean).join(' ');
      const label=visibleName+' — '+dayFormat.format(date);
      return `<button class="btn agenda-day" type="button" data-day="${id}" tabindex="${id===selected?0:-1}" aria-pressed="${id===selected}" aria-label="${escape(label)}">
        <span class="agenda-day-label">${mode==='week'?short.format(date):date.getDate()}
        ${count?`<small class="agenda-day-count" aria-hidden="true">${count}</small>`:''}</span>
        <span class="agenda-day-items" aria-hidden="true">${scheduled.slice(0,2).map(({item})=>
          `<span class="agenda-day-item" title="${escape(item.title)}">${item.time?escape(item.time)+' · ':''}${escape(item.title)}</span>`).join('')}
          ${count>2?`<small>+${count-2}</small>`:''}</span></button>`;
    }).join('');
    const listDays=mode==='list'||mode==='week'?days:[focused];
    $('#date-label').textContent=mode==='list'||mode==='week'?'Compromissos do período':dayFormat.format(focused);
    list.innerHTML=listDays.flatMap(date=>entries(dateKey(date)).map(({item,index})=>{
      const id=dateKey(date);
      const range=item.time?item.time+(item.end?'–'+item.end:''):'';
      return `<li draggable="true" data-event-row="${id}:${index}">
        ${button(item.title,`data-event-open="${id}:${index}"`)}
        <span>${listDays.length>1?short.format(date)+' · ':''}${escape([range,item.category].filter(Boolean).join(' · '))}</span>
        ${page.id==='eventos'?`<a href="#/evento" data-event-link="${id}:${index}">Inscrição e resumo</a>`:''}</li>`;
    })).join('') || '<li>Sem compromissos.</li>';
  }
  async function modify(transform){
    const commit=()=>{
      const latest=read(key,{});
      const next=transform(latest);
      if(!next || !save(key,next))return false;
      events=next;
      return true;
    };
    let ok=false;
    try{ok=navigator.locks?await navigator.locks.request(key,commit):commit();}catch{}
    if(!list.isConnected)return false;
    if(!ok)announce('Não foi possível guardar a alteração. Reabra a agenda para atualizar os dados.');
    return ok;
  }
  function replace(latest,date,index,expected,next,target){
    const existing=latest[date] || [];
    if(JSON.stringify(existing[index])!==expected)return null;
    if(target===date && next)return {...latest,[date]:existing.map((item,i)=>i===index?next:item)};
    const result={...latest,[date]:existing.filter((_,i)=>i!==index)};
    if(next)result[target]=[...(result[target] || []),next];
    return result;
  }
  function edit(date,index,trigger){
    const row=events[date]?.[index];
    if(!row)return;
    const item=asEntry(row), expected=JSON.stringify(row);
    returnFocus=trigger;
    for(const key of ['title','time','end','description','category'])form.elements[key].value=item[key] || '';
    form.elements.date.value=iso(date);
    $('#agenda-edit-status').textContent='';
    dialog.showModal();
    async function apply(next,target){
      if(await modify(latest=>replace(latest,date,index,expected,next,target))){
        if(next)focused=asDate(target);
        draw();
        const rowIndex=next?events[target].findIndex(item=>item.id===next.id):-1;
        returnFocus=list.querySelector(`[data-event-open="${target}:${rowIndex}"]`) ||
          grid.querySelector('[aria-pressed=true]:not([hidden])');
        if(grid.hidden && grid.contains(returnFocus))returnFocus=null;
        dialog.close();
        announce(next?'Compromisso atualizado.':'Compromisso excluído.');
      } else if(dialog.open)$('#agenda-edit-status').textContent='Não foi possível salvar. O compromisso pode ter mudado em outra aba.';
    }
    form.onsubmit=event=>{
      event.preventDefault();
      const data=Object.fromEntries(new FormData(form));
      if(!data.title.trim()){form.elements.title.focus();return;}
      if(data.end&&(!data.time||data.end<=data.time)){
        $('#agenda-edit-status').textContent='Informe um início e um término posterior.';
        form.elements.end.focus();return;
      }
      const {date:target,...values}=data;
      apply({id:crypto.randomUUID(),...item,...values,title:values.title.trim()},dateKey(asDate(target)));
    };
    $('#agenda-delete').onclick=()=>{if(window.confirm('Excluir este compromisso local?'))apply(null,date);};
  }
  const toMinutes=value=>{
    const [hours,minutes]=value.split(':').map(Number);
    return hours*60+minutes;
  };
  form.querySelectorAll('[data-duration]').forEach(control=>{
    control.onclick=()=>{
      const start=form.elements.time, end=form.elements.end;
      const status=$('#agenda-edit-status');
      if(!start.value){
        status.textContent='Informe o horário de início antes de ajustar a duração.';
        start.focus();
        return;
      }
      const first=toMinutes(start.value);
      const last=end.value?toMinutes(end.value):first;
      const adjusted=last+Number(control.dataset.duration);
      if(adjusted<=first || adjusted>=24*60){
        status.textContent='O término deve ficar após o início e dentro do mesmo dia.';
        return;
      }
      const hours=String(Math.floor(adjusted/60)).padStart(2,'0');
      const minutes=String(adjusted%60).padStart(2,'0');
      end.value=hours+':'+minutes;
      status.textContent='Término ajustado para '+end.value+'.';
    };
  });
  $('#agenda-close').onclick=()=>dialog.close();
  dialog.onclose=()=>{(returnFocus?.isConnected?returnFocus:$('#agenda-mode')).focus();};
  list.onclick=event=>{
    const control=event.target.closest('[data-event-open],[data-event-link]');
    if(!control)return;
    const [date,index]= (control.dataset.eventOpen || control.dataset.eventLink).split(':');
    if(control.dataset.eventLink){
      const item=events[date]?.[Number(index)];
      if(!save('event-focus',{date,index:Number(index),id:item?.id}))event.preventDefault();
    }else edit(date,Number(index),control);
  };
  grid.onclick=event=>{
    const control=event.target.closest('[data-day]');
    if(!control)return;
    focused=asDate(control.dataset.day);draw();
    grid.querySelector('[aria-pressed=true]')?.focus();
  };
  grid.onkeydown=event=>{
    if(!event.target.matches('[data-day]') || !Object.hasOwn(dayOffsets,event.key) ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
    event.preventDefault();
    const next=addDays(asDate(event.target.dataset.day),dayOffsets[event.key]);
    if(next.getFullYear()<2000 || next.getFullYear()>2100)return;
    focused=next;
    draw();
    grid.querySelector('[aria-pressed=true]')?.focus();
  };
  list.ondragstart=event=>{
    const row=event.target.closest('[data-event-row]');
    if(!row)return;
    drag=row.dataset.eventRow;
    event.dataTransfer.setData('text/plain',drag);
    event.dataTransfer.effectAllowed='move';
  };
  list.ondragend=()=>{drag=null;};
  grid.ondragover=event=>{if(drag&&event.target.closest('[data-day]'))event.preventDefault();};
  grid.ondrop=async event=>{
    const target=event.target.closest('[data-day]');
    if(!drag||!target)return;
    event.preventDefault();
    const [date,index]=drag.split(':');drag=null;
    const row=events[date]?.[index];
    if(row&&date!==target.dataset.day&&await modify(latest=>replace(latest,date,Number(index),JSON.stringify(row),row,target.dataset.day))){
      focused=asDate(target.dataset.day);draw();announce('Compromisso movido.');
    }
  };
  function movePeriod(step){
    focused=mode==='week'?addDays(focused,7*step):mode==='day'?addDays(focused,step):new Date(focused.getFullYear(),focused.getMonth()+step,1);
    draw();
  }
  $('#month-prev').onclick=()=>movePeriod(-1);
  $('#month-next').onclick=()=>movePeriod(1);
  $('#agenda-today').onclick=()=>{focused=new Date();draw();};
  $('#agenda-mode').onchange=event=>{mode=event.target.value;draw();};
  $('#agenda-query').oninput=$('#agenda-filter').onchange=draw;
  $('#event-form').onsubmit=async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const title=$('#lib-event').value.trim(), date=dateKey(focused);
    if(title&&await modify(latest=>({...latest,[date]:[...(latest[date] || []),{id:crypto.randomUUID(),title}]}))){form.reset();draw();announce('Compromisso adicionado.');}
  };
  draw();
}
