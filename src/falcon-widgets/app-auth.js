'use strict';

const {authFlow: flow, authVariant: variant} = application.dataset;
const suffix = {simple:'',card:'-card',split:'-split',modal:''}[variant];
const sessionKey = 'modelo-auth-demo-active-' + variant;
const rememberKey = 'modelo-auth-demo-remember-' + variant;

function sizeAuthPage() {
  application.style.setProperty('--auth-host-height',window.parent.innerHeight + 'px');
}
sizeAuthPage();
window.parent.addEventListener('resize',sizeAuthPage);
window.addEventListener('pagehide',()=>window.parent.removeEventListener('resize',sizeAuthPage),{once:true});

function authStatus(container, text, links = []) {
  let status = container.querySelector('[data-auth-status]');
  if (!status) {
    status=document.createElement('div');
    status.dataset.authStatus='';
    status.setAttribute('role','status');
    status.className='alert alert-info mt-3 mb-0';
    status.tabIndex=-1;
    container.append(status);
  }
  const message=document.createElement('p');
  message.className='mb-0';
  message.textContent=text;
  status.replaceChildren(message);
  for (const [label,slug] of links) {
    const link=document.createElement('a');
    link.className='alert-link d-block mt-2';
    link.textContent=label;
    link.href='../#/'+slug+suffix;
    link.target='_parent';
    status.append(link);
  }
  status.focus();
}

function passwordsMatch(form) {
  const confirm=form.querySelector('[data-auth-confirm]');
  if (!confirm) return true;
  const password=form.querySelector('input[type="password"]');
  confirm.setCustomValidity(confirm.value===password.value ? '' : 'As senhas devem coincidir.');
  return confirm.reportValidity();
}

for (const confirmation of application.querySelectorAll('[data-auth-confirm]')) {
  confirmation.form.addEventListener('input',()=>confirmation.setCustomValidity(''));
}

const sessionActions=[['Bloquear sessão','bloqueio'],['Encerrar sessão','sessao']];
if (flow==='logout' || flow==='lock-screen') sessionStorage.removeItem(sessionKey);

if (flow==='confirm-mail') {
  const body=find('.card-body .text-center') || find('.card-body');
  const action=document.createElement('button');
  action.className='btn btn-primary me-2';
  action.type='button';
  action.textContent='Confirmar e-mail';
  const returnLink=[...body.querySelectorAll('a')].find(a=>a.textContent.includes('Voltar para entrar'));
  if (returnLink) returnLink.before(action);
  else body.append(action);
  action.addEventListener('click',()=>authStatus(body,'Endereço fictício confirmado.'));
}

if (flow!=='wizard') {
  const form=find('form');
  const remember = flow==='login' ? form.querySelector('input[type="checkbox"]') : null;
  if (remember) remember.checked=sessionStorage.getItem(rememberKey)==='yes';
  if (flow==='login' && sessionStorage.getItem(sessionKey)==='active') {
    authStatus(form,'Sessão demonstrativa ativa.',sessionActions);
  }
  form?.addEventListener('submit',()=>{
    if (!passwordsMatch(form)) return;
    if (remember) {
      sessionStorage.setItem(rememberKey,remember.checked ? 'yes' : 'no');
      remember.defaultChecked=remember.checked;
    }
    form.reset();
    if (flow==='login' || flow==='lock-screen') {
      sessionStorage.setItem(sessionKey,'active');
      authStatus(form,'Sessão demonstrativa ativa.',sessionActions);
    } else if (flow==='register') {
      authStatus(form,'Cadastro demonstrativo concluído.',[['Confirmar e-mail','confirmacao-email']]);
    } else if (flow==='forgot-password') {
      authStatus(form,'Pedido de recuperação simulado.',[['Abrir redefinição de senha','redefinicao']]);
    } else if (flow==='reset-password') {
      sessionStorage.removeItem(sessionKey);
      authStatus(form,'Redefinição demonstrativa concluída.',[['Voltar para entrar','login']]);
    }
  });
}

for (const control of application.querySelectorAll('[data-auth-social]')) {
  control.addEventListener('click',()=>{
    authStatus(control.closest('.card-body'),'Acesso externo disponível apenas como demonstração.');
  });
}

if (variant==='modal') {
  const close=()=>window.frameElement?.closest('dialog')?.close();
  find('[data-auth-close]').addEventListener('click',close);
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape') {
      event.preventDefault();
      close();
    }
  });
}

if (flow==='wizard') {
  const steps=[...application.querySelectorAll('[data-wizard-step]')];
  const panes=steps.map((_,i)=>find('#bootstrap-wizard-tab'+(i+1)));
  const forms=panes.slice(0,-1).map(pane=>pane.querySelector('form'));
  const footer=find('#wizard .card-footer');
  const back=footer.querySelector('.previous button');
  const next=footer.querySelector('.next button');
  const restart=find('a[href="../#/wizard"]');
  const image=find('input[type="file"]');
  let step=0;
  let completed=0;

  function showStep(index, focus = true) {
    step=index;
    for (const [i,button] of steps.entries()) {
      button.classList.toggle('active',i===step);
      button.classList.toggle('done',i<completed);
      button.setAttribute('aria-current',i===step ? 'step' : 'false');
      button.setAttribute('aria-disabled',String(i>completed));
      panes[i].hidden=i!==step;
      panes[i].classList.toggle('active',i===step);
      panes[i].classList.toggle('show',i===step);
    }
    back.disabled=step===0;
    footer.hidden=step===steps.length-1;
    if (focus) steps[step].focus();
  }

  function advance() {
    const form=forms[step];
    if (!form || !form.reportValidity() || !passwordsMatch(form)) return;
    completed=Math.max(completed,step+1);
    if (step===forms.length-1) {
      for (const entry of forms) entry.reset();
      image.setCustomValidity('');
    }
    showStep(step+1);
  }

  for (const [i,button] of steps.entries()) button.addEventListener('click',()=>{
    if (i<=completed) showStep(i);
  });
  for (const form of forms) form.addEventListener('submit',advance);
  back.addEventListener('click',()=>showStep(step-1));
  next.addEventListener('click',advance);
  restart.addEventListener('click',event=>{
    event.preventDefault();
    for (const form of forms) form.reset();
    image.setCustomValidity('');
    completed=0;
    showStep(0);
  });
  image.addEventListener('change',()=>{
    const file=image.files[0];
    image.setCustomValidity(!file || (file.type==='image/jpeg' && file.size<=400*1024) ? '' : 'Selecione um JPG de até 400 KB.');
    image.reportValidity();
  });
  showStep(0,false);
}

application.dataset.authReady='';
