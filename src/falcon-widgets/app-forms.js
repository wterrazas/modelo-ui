'use strict';

function setupFormWizard(wizard) {
  const steps = [...wizard.querySelectorAll('[data-wizard-step]')];
  const panels = steps.map(step => document.querySelector(step.dataset.bsTarget || step.getAttribute('href')));
  const next = wizard.querySelector('.next button');
  const previous = wizard.querySelector('.previous button');
  const footer = wizard.querySelector('.card-footer');
  const bar = wizard.querySelector('.progress-bar');
  let current = 0;
  let reached = 0;

  function validate(index) {
    const forms = [...panels[index].querySelectorAll('.needs-validation')];
    return forms.every(form => {
      const password = form.querySelector('[data-wizard-password]');
      const confirmation = form.querySelector('[data-wizard-confirm-password]');
      if (password && confirmation) {
        confirmation.setCustomValidity(confirmation.value === password.value ? '' : 'As senhas devem coincidir.');
      }
      form.classList.add('was-validated');
      const invalid = form.querySelector(':invalid');
      if (invalid) invalid.focus();
      return !invalid;
    });
  }

  function show(index) {
    if (steps[index]) bootstrap.Tab.getOrCreateInstance(steps[index]).show();
  }

  function render() {
    steps.forEach((step, index) => {
      step.classList.toggle('done', index < current);
      step.classList.toggle('complete', index < current - 1);
    });
    previous.parentElement.classList.toggle('d-none', current === 0);
    footer.classList.toggle('d-none', current === steps.length - 1);
    if (bar) {
      const percent = (current + 1) * 100 / steps.length;
      bar.style.width = percent + '%';
      bar.parentElement.setAttribute('aria-valuenow', String(percent));
    }
  }

  steps.forEach((step, index) => {
    const label = step.textContent.trim();
    step.setAttribute('aria-label', label);
    step.addEventListener('show.bs.tab', event => {
      if (index > reached + 1 || (index > current && !validate(current))) event.preventDefault();
    });
    step.addEventListener('shown.bs.tab', () => {
      current = index;
      reached = Math.max(reached, current);
      render();
      if (current === steps.length - 1) {
        for (const field of wizard.querySelectorAll('input[type=password]')) field.value = '';
      }
    });
  });

  next.type = 'button';
  next.addEventListener('click', () => show(current + 1));
  previous.addEventListener('click', () => show(current - 1));
  wizard.addEventListener('submit', event => {
    event.preventDefault();
    show(current + 1);
  });
  for (const link of panels.at(-1).querySelectorAll('a.btn')) {
    link.href = '#!';
    link.textContent = 'Recomeçar';
    link.addEventListener('click', event => {
      event.preventDefault();
      for (const form of wizard.querySelectorAll('form')) {
        form.reset();
        form.classList.remove('was-validated');
        for (const control of form.elements) control.setCustomValidity?.('');
        for (const area of form.querySelectorAll('[data-dropzone]')) area.dropzone?.removeAllFiles(true);
      }
      reached = 0;
      show(0);
      steps[0].focus();
    });
  }
  render();
}

function setupStars(element) {
  const options = utils.getData(element, 'rater');
  const max = options.max ?? 5;
  const precision = options.step ?? 0.5;
  let rating = options.rating ?? 0;
  const update = value => {
    rating = value;
    element.setAttribute('aria-valuenow', String(value));
    element.setAttribute('aria-valuetext', String(value).replace('.', ',') + ' de ' + max + ' estrelas');
  };
  const instance = window.raterJs({
    element, ...options, rateCallback(value, done) {
      this.setRating(value);
      update(value);
      done();
    }
  });
  element.tabIndex = 0;
  element.setAttribute('role', 'slider');
  element.setAttribute('aria-label', 'Avaliação por estrelas');
  element.setAttribute('aria-valuemin', '0');
  element.setAttribute('aria-valuemax', String(max));
  update(rating);
  element.addEventListener('keydown', event => {
    const values = {ArrowLeft:rating-precision, ArrowDown:rating-precision, ArrowRight:rating+precision,
      ArrowUp:rating+precision, Home:0, End:max};
    if (!(event.key in values)) return;
    event.preventDefault();
    const value = Math.min(max, Math.max(0, values[event.key]));
    instance.setRating(value);
    update(value);
  });
}

function setupEmoji(trigger) {
  const wrapper = trigger.parentElement;
  const result = document.createElement('output');
  result.className = 'ms-2';
  result.setAttribute('aria-live', 'polite');
  trigger.after(result);
  trigger.setAttribute('aria-expanded', 'false');
  let picker;
  let dataPromise;
  function close() {
    if (picker) picker.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  }
  trigger.addEventListener('click', async () => {
    if (picker && !picker.hidden) {
      close();
      return;
    }
    if (!picker) {
      trigger.disabled = true;
      try {
        dataPromise ??= Promise.all(['emoji-data.json', 'emoji-pt.json'].map(async name => {
          const response = await fetch('forms-vendor/' + name);
          if (!response.ok) throw new Error('Dados do seletor indisponíveis');
          return response.json();
        }));
        const [data, i18n] = await dataPromise;
        picker = new window.EmojiMart.Picker({
          data, i18n, locale:'pt', theme:document.documentElement.dataset.bsTheme, dynamicWidth:true, autoFocus:true,
          onEmojiSelect(emoji) {
            result.value = emoji.native;
            close();
            trigger.focus();
          }
        });
        wrapper.append(picker);
      } catch {
        dataPromise = undefined;
        result.value = 'Não foi possível abrir o seletor. Tente novamente.';
        return;
      } finally {
        trigger.disabled = false;
      }
    }
    picker.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', event => {
    if (!event.composedPath().includes(wrapper)) close();
  });
  wrapper.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      close();
      trigger.focus();
    }
  });
}

const formReference = document.querySelector('.forms-reference');
const formRoute = formReference.dataset.appRoute;
const dates = {
  today:'Hoje', this_month:'Este mês', last_month:'Mês passado',
  last_7_days:'Últimos 7 dias', last_30_days:'Últimos 30 dias'
};
for (const range of defaultPredefinedRanges) range.label = dates[range.id];

if (formRoute === 'data') {
  for (const input of formReference.querySelectorAll('.datetimepicker')) {
    const source = JSON.parse(input.dataset.formOptions);
    const localized = JSON.parse(input.dataset.options);
    input.dataset.options = JSON.stringify({...source,
      locale:source.locale || {...localized.locale, rangeSeparator:' a ', time_24hr:true}});
  }
}

document.addEventListener('DOMContentLoaded', () => {
  switch (formRoute) {
    case 'campos':
      for (const field of formReference.querySelectorAll('.fields-file-input')) {
        const name = document.getElementById(field.getAttribute('aria-describedby'));
        field.addEventListener('change', () => {
          name.textContent = Array.from(field.files, file => file.name).join(', ') || 'Nenhum arquivo escolhido';
        });
      }
      break;
    case 'mascara': inputmaskInit(); break;
    case 'faixa-dupla':
      nouisliderInit();
      for (const handle of formReference.querySelectorAll('.noUi-handle')) {
        handle.setAttribute('aria-label', handle.classList.contains('noUi-handle-upper') ? 'Limite superior' : 'Valor ou limite inferior');
      }
      break;
    case 'avaliacao':
      for (const element of formReference.querySelectorAll('[data-rater]')) setupStars(element);
      break;
    case 'emoji': setupEmoji(formReference.querySelector('[data-emoji-mart]')); break;
    case 'assistente-formularios':
      for (const wizard of formReference.querySelectorAll('.theme-wizard')) setupFormWizard(wizard);
      if (window.lottie) {
        for (const animation of formReference.querySelectorAll('.lottie')) {
          const {path} = utils.getData(animation, 'options');
          window.lottie.loadAnimation({container:animation, path, renderer:'svg',
            loop:false, autoplay:!matchMedia('(prefers-reduced-motion: reduce)').matches});
        }
      }
      break;
    case 'marcacao':
      for (const input of formReference.querySelectorAll('input[id*="ndeterminate"]')) input.indeterminate = true;
      break;
    case 'data':
    case 'validacao':
      formValidationInit();
      for (const form of formReference.querySelectorAll('.needs-validation')) {
        const success = document.createElement('p');
        success.className = 'text-success mt-3 mb-0';
        success.setAttribute('role','status');
        form.after(success);
        form.addEventListener('submit', () => {
          if (form.matches(':valid')) success.textContent = 'Formulário validado com sucesso.';
          else {
            success.textContent = '';
            form.querySelector(':invalid')?.focus();
          }
        });
        form.addEventListener('input', () => { success.textContent = ''; });
      }
      break;
  }
  for (const area of formReference.querySelectorAll('[data-dropzone]')) {
    const target = area.querySelector('.dz-message');
    if (!target || !area.dropzone) continue;
    target.tabIndex = 0;
    target.setAttribute('role','button');
    target.setAttribute('aria-label','Selecionar arquivos');
    target.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      target.click();
    });
  }
  formReference.dataset.formReady = '';
});
