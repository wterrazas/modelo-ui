'use strict';

const root = document.getElementById('modelo-calendar');
const form = root.querySelector('#addEventForm');
const addDialog = root.querySelector('#addEventModal');
const detailsDialog = root.querySelector('#eventDetailsModal');
const addModal = bootstrap.Modal.getOrCreateInstance(addDialog);
const detailsModal = bootstrap.Modal.getOrCreateInstance(detailsDialog);
const dateFormat = new Intl.DateTimeFormat('pt-BR', {dateStyle: 'long', timeStyle: 'short'});
const dayFormat = new Intl.DateTimeFormat('pt-BR', {dateStyle: 'long'});
const key = 'library-calendar-modelo-ui';
const readSaved = () => {
  try {
    const values = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(values) ? values : [];
  } catch {
    return [];
  }
};
const now = new Date();
const dateAt = (day, hour = 0, offset = 0) =>
  new Date(now.getFullYear(), now.getMonth() + offset, day, hour);
const today = now.getDate();
const seed = [
  {title:'Treinamento intensivo', start:dateAt(1,10), end:dateAt(3,16), classNames:['bg-success-subtle']},
  {title:'Encontro de negócios', start:dateAt(11), allDay:true, classNames:['bg-primary-subtle']},
  {title:'Conferência', start:dateAt(today), allDay:true, classNames:['bg-success-subtle']},
  {title:'Apresentação', start:dateAt(today,11), classNames:['event-bg-success-subtle']},
  {title:'Almoço', start:dateAt(today,14), classNames:['event-bg-success-subtle']},
  {title:'Concurso', start:dateAt(today,16), classNames:['event-bg-success-subtle']},
  {title:'Jantar', start:dateAt(today,22), classNames:['event-bg-success-subtle']},
  {title:'Feira de tecnologia — lançamento', start:dateAt(16,10), end:dateAt(18,16), classNames:['bg-warning-subtle']},
  {title:'Reunião', start:dateAt(7,10)},
  {title:'Concurso de programação', start:dateAt(14,10)},
  {title:'Evento com link', start:dateAt(23), allDay:true, url:'../#/eventos', classNames:['bg-success-subtle']},
  {title:'Competição', start:dateAt(26), allDay:true, classNames:['bg-danger-subtle']},
  {title:'Festa de aniversário', start:dateAt(5,0,1), allDay:true, classNames:['bg-primary-subtle']},
  {title:'Prêmio de escrita', start:dateAt(10,0,-1), allDay:true, classNames:['bg-primary-subtle']}
].map(event=>({...event, description:'Compromisso demonstrativo do Modelo UI.'}));

const status = document.createElement('p');
status.setAttribute('role', 'status');
form.querySelector('.modal-body').append(status);
function showDetails(event) {
  const content = detailsDialog.querySelector('.modal-content');
  content.innerHTML = '<div class="modal-header bg-body-tertiary px-card border-0"><h5 class="modal-title mb-0"></h5><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Fechar"></button></div><div class="modal-body px-card"><h6>Data e horário</h6><p data-date></p><p data-description></p></div>';
  content.querySelector('h5').textContent = event.title;
  const formatter = event.allDay ? dayFormat : dateFormat;
  content.querySelector('[data-date]').textContent = formatter.format(event.start) +
    (event.end ? ' – ' + formatter.format(event.allDay ? new Date(event.end.getTime() - 1) : event.end) : '');
  content.querySelector('[data-description]').textContent = event.extendedProps.description || '';
  detailsModal.show();
}

function fitCalendar() {
  root.style.setProperty('--modelo-calendar-height',Math.max(420,window.parent.innerHeight-198)+'px');
}
fitCalendar();

const calendar = renderCalendar(root.querySelector('#appCalendar'), {
  headerToolbar:false,
  locales:[{
    code:'pt-br', buttonText:{today:'Hoje', month:'Mês', week:'Semana', day:'Dia', list:'Lista'},
    allDayText:'Dia inteiro', moreLinkText:'mais', noEventsText:'Nenhum compromisso'
  }],
  eventTimeFormat:{hour:'2-digit',minute:'2-digit',hour12:false},
  dayMaxEvents:2, height:'100%', stickyHeaderDates:false,
  events:seed, eventSources:[{id:'saved',events:(_info,success)=>success(readSaved())}],
  datesSet:({view})=>{root.querySelector('.calendar-title').textContent=view.title;},
  dateClick:({dateStr,allDay})=>{
    form.elements.startDate.value=allDay ? dateStr+'T09:00' : dateStr.slice(0,16);
    form.elements.allDay.checked=allDay;
    addModal.show();
  },
  eventClick:({event,jsEvent})=>{
    jsEvent.preventDefault();
    if (event.url) window.parent.location.hash=new URL(event.url,location.href).hash;
    else showDetails(event);
  }
});

function resizeCalendar() {
  fitCalendar();
  calendar.updateSize();
}
window.parent.addEventListener('resize',resizeCalendar);
window.addEventListener('pagehide',()=>window.parent.removeEventListener('resize',resizeCalendar),{once:true});

for (const control of root.querySelectorAll('[data-event]')) {
  control.addEventListener('click',()=>calendar[control.dataset.event]());
}
for (const option of root.querySelectorAll('[data-fc-view]')) {
  option.addEventListener('click',()=>{
    root.querySelector('[data-fc-view].active').classList.remove('active');
    option.classList.add('active');
    root.querySelector('[data-view-title]').textContent=option.textContent.trim();
    calendar.changeView(option.dataset.fcView);
  });
}
function saveEvent(record) {
  const saved=readSaved();
  const index=saved.findIndex(entry=>entry.id===record.id);
  if (index<0) saved.push(record);
  else saved[index]={...saved[index],...record};
  localStorage.setItem(key,JSON.stringify(saved));
}
function updateEvent({event,revert}) {
  if (!event.id) return;
  try {saveEvent({id:event.id,start:event.startStr,end:event.endStr || null,allDay:event.allDay});}
  catch {revert();}
}
calendar.on('eventDrop',updateEvent);
calendar.on('eventResize',updateEvent);
addDialog.addEventListener('shown.bs.modal',()=>form.elements.title.focus());
form.addEventListener('submit',event=>{
  event.preventDefault();
  const {title,startDate,endDate,allDay,description,label}=form.elements;
  const start = allDay.checked ? startDate.value.slice(0,10) : startDate.value;
  let end = allDay.checked ? endDate.value.slice(0,10) : endDate.value;
  if (!title.value.trim() || !start || end && (allDay.checked ? end<start : end<=start)) {
    status.textContent='Informe um título e um período válido.';
    return;
  }
  if (allDay.checked && end) {
    const lastDay = new Date(end+'T00:00:00Z');
    lastDay.setUTCDate(lastDay.getUTCDate()+1);
    end=lastDay.toISOString().slice(0,10);
  }
  try {
    saveEvent({id:crypto.randomUUID(),title:title.value.trim(),start,end:end||null,
      allDay:allDay.checked,description:description.value.trim(),
      classNames:label.value ? ['bg-'+label.value+'-subtle'] : []});
  } catch {
    status.textContent='Não foi possível salvar o compromisso neste navegador.';
    return;
  }
  calendar.getEventSourceById('saved').refetch();
  calendar.gotoDate(start);
  form.reset();
  status.textContent='';
  addModal.hide();
});
