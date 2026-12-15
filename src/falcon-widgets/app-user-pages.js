'use strict';

const profileKey = 'user-profile';
const privacyKey = 'user-visibility';
const storedProfile = loadLocal(profileKey,{});
const profileSections = [
  {id:'company',key:'experience',fields:['company','position','city','exp-description','experience-form2','experience-to']},
  {id:'school',key:'education',fields:['school','degree','field','edu-form3','edu-to']}
];

function renderLedger(list, entries) {
  list.replaceChildren(...entries.map(entry=>{
    const item=document.createElement('li');
    item.className='list-group-item';
    item.textContent=entry.join(' · ');
    return item;
  }));
}

function showLocalStatus(container, text) {
  let status=container.querySelector(':scope > [data-user-pages-status]');
  if (!status) {
    status=document.createElement('p');
    status.className='alert alert-info mt-3 mb-0';
    status.dataset.userPagesStatus='';
    status.setAttribute('role','status');
    container.append(status);
  }
  status.textContent=text;
}

if (routeName==='perfil') {
  const name=find('[data-profile-field="name"]');
  const heading=find('[data-profile-field="heading"]');
  const intro=find('#profile-intro');
  if (storedProfile.first || storedProfile.last) name.firstChild.textContent=[storedProfile.first,storedProfile.last].filter(Boolean).join(' ');
  if (storedProfile.heading) heading.textContent=storedProfile.heading;
  if (storedProfile.intro) intro.closest('.card-body').querySelector('p').textContent=storedProfile.intro;
  const follow=find('[data-profile-follow]');
  let following=loadLocal('user-following',true);
  const update=()=>{
    follow.textContent=following ? 'Seguindo' : 'Seguir';
    follow.setAttribute('aria-pressed',String(following));
  };
  update();
  follow.addEventListener('click',()=>{
    if (storeLocal('user-following',!following,follow)) {
      following=!following;
      update();
    }
  });
  find('[data-profile-message]').addEventListener('click',()=>goTo('chat'));
  for (const {key} of profileSections) {
    const records=loadLocal('user-'+key,[]);
    const section=find('[data-profile-records="'+key+'"]');
    if (records.length && section) {
      const list=document.createElement('ul');
      list.className='list-group list-group-flush';
      renderLedger(list,records);
      section.append(list);
    }
  }
}

if (routeName==='preferencias') {
  const profileFields={first:'#first-name',last:'#last-name',email:'#email1',phone:'#email2',heading:'#email3',intro:'#intro'};
  const form=find('#first-name').form;
  for (const [key,selector] of Object.entries(profileFields)) {
    if (Object.hasOwn(storedProfile,key)) find(selector).value=storedProfile[key];
  }
  form.addEventListener('submit',()=>{
    const values=Object.fromEntries(Object.entries(profileFields).map(([key,selector])=>[key,find(selector).value.trim()]));
    if (storeLocal(profileKey,values,form)) showLocalStatus(form,'Perfil demonstrativo atualizado neste navegador.');
  });
  const privacy=[...application.querySelectorAll('input[type="radio"],input[type="checkbox"]:not(#experience-current)')];
  const preferences=loadLocal(privacyKey,{});
  for (const control of privacy) {
    if (Object.hasOwn(preferences,control.id)) control.checked=preferences[control.id];
    control.addEventListener('change',()=>{
      const values=Object.fromEntries(privacy.map(input=>[input.id,input.checked]));
      if (storeLocal(privacyKey,values,control)) showLocalStatus(control.closest('.card-body'),'Preferências de visibilidade salvas.');
    });
  }
  const password=find('#new-password');
  const confirmation=find('#confirm-password');
  password.form.addEventListener('input',()=>confirmation.setCustomValidity(''));
  password.form.addEventListener('submit',()=>{
    confirmation.setCustomValidity(password.value===confirmation.value ? '' : 'As senhas devem coincidir.');
    if (!confirmation.reportValidity()) return;
    password.form.reset();
    showLocalStatus(password.form,'Alteração demonstrativa concluída.');
  });

  for (const section of profileSections) {
    const editor=find('#'+section.id).form;
    const card=editor.closest('.card-body');
    const entries=loadLocal('user-'+section.key,[]);
    const list=document.createElement('ul');
    list.className='list-group list-group-flush';
    editor.closest('.collapse').after(list);
    renderLedger(list,entries);
    editor.addEventListener('submit',()=>{
      const values=section.fields.map(id=>find('#'+id)).filter(field=>!field.disabled).map(field=>field.value.trim()).filter(Boolean);
      if (storeLocal('user-'+section.key,[...entries,values],editor)) {
        entries.push(values);
        editor.reset();
        renderLedger(list,entries);
        showLocalStatus(card,'Registro de demonstração salvo.');
      }
    });
  }
  let coverUrl, avatarUrl;
  find('#upload-cover-image').addEventListener('change',event=>{
    const photo=event.target.files[0];
    if (!photo?.type.startsWith('image/')) return;
    if (coverUrl) URL.revokeObjectURL(coverUrl);
    coverUrl=URL.createObjectURL(photo);
    find('.bg-holder').style.backgroundImage='url('+coverUrl+')';
  });
  find('#profile-image').addEventListener('change',event=>{
    const photo=event.target.files[0];
    if (!photo?.type.startsWith('image/')) return;
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    avatarUrl=URL.createObjectURL(photo);
    find('.avatar-profile img').src=avatarUrl;
  });
  find('#experience-current').addEventListener('change',event=>{
    find('#experience-to').disabled=event.target.checked;
  });
  find('#experience-to').disabled=find('#experience-current').checked;
  for (const action of application.querySelectorAll('[data-account-demo]')) {
    action.addEventListener('click',event=>{
      event.preventDefault();
      showLocalStatus(action.closest('.card-body'),'Ação de conta disponível como demonstração.');
    });
  }
}

const interval = find('#customSwitch1');
if (interval) {
  const format = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
  const refresh = ()=>{
    for (const amount of application.querySelectorAll('[data-plan-annual]')) {
      amount.textContent=format.format(Number(interval.checked ? amount.dataset.planAnnual : amount.dataset.planMonthly));
    }
    for (const period of application.querySelectorAll('[data-plan-period]')) period.textContent=interval.checked ? '/ ano' : '/ mês';
    const heading=find('h5.d-inline-block');
    if (routeName==='precos' && heading) heading.textContent=interval.checked ? 'Cobrança anual' : 'Cobrança mensal';
    const discount=find('.badge-subtle-success');
    if (routeName==='precos' && discount) discount.hidden=!interval.checked;
  };
  interval.addEventListener('change',refresh);
  refresh();
  for (const action of application.querySelectorAll('[data-plan-action]')) {
    action.addEventListener('click',()=>showLocalStatus(action.parentElement,'Plano selecionado para demonstração. Nenhuma cobrança foi efetuada.'));
  }
}

const question = find('#exampleModal form');
if (question) question.addEventListener('submit',()=>{
  question.reset();
  showLocalStatus(question,'Pergunta recebida na demonstração.');
});
for (const vote of application.querySelectorAll('[data-faq-vote]')) {
  vote.addEventListener('click',()=>{
    const container=vote.parentElement;
    for (const option of container.querySelectorAll('[data-faq-vote]')) option.setAttribute('aria-pressed',String(option===vote));
    showLocalStatus(container,'Obrigado pela avaliação.');
  });
}

application.dataset.userPagesReady='';
