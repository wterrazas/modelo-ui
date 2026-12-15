'use strict';

const bannerWord = find('[data-presentation-words]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (!reducedMotion.matches) {
  const words = JSON.parse(bannerWord.dataset.presentationWords);
  let current = 0;
  const interval = setInterval(() => {
    current = (current + 1) % words.length;
    bannerWord.textContent = words[current];
  }, 2500);
  window.addEventListener('pagehide', () => clearInterval(interval), {once:true});
}

application.addEventListener('submit', event => {
  const form = event.target;
  const confirm = form.querySelector('input[autocomplete="new-password"][name="confirmation"]');
  const password = form.querySelector('input[type="password"]');
  if (confirm && confirm.value !== password.value) {
    confirm.setCustomValidity('As senhas precisam ser iguais.');
    confirm.reportValidity();
    return;
  }
  form.reset();
  let result = form.querySelector('[role="status"]');
  if (!result) {
    result = document.createElement('p');
    result.className = 'alert alert-success mb-0';
    result.setAttribute('role','status');
    form.append(result);
  }
  result.textContent = confirm ? 'Cadastro demonstrativo concluído.' : 'Entrada demonstrativa concluída.';
});
for (const confirmation of application.querySelectorAll('input[name="confirmation"]')) {
  confirmation.form.addEventListener('input', () => confirmation.setCustomValidity(''));
}
for (const button of application.querySelectorAll('[data-theme-control="theme"]')) {
  button.addEventListener('click', () => {
    window.parent.postMessage({modeloUiTheme:button.value==='auto' ? 'automatic' : button.value}, location.origin);
  });
}
for (const link of application.querySelectorAll('[data-presentation-preview]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    liveMessage('Esta opção faz parte da demonstração.',link);
  });
}
