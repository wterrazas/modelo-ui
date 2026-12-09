'use strict';

const widgets = document.getElementById('widgets');
Chart.defaults.font.family = 'Segoe UI, Arial, sans-serif';
const embedded = window.parent !== window;

if (embedded) {
  const parentDocument = window.parent.document;
  const frame = window.frameElement;
  const syncTheme = () => {
    const theme = parentDocument.body.classList.contains('dark') ? 'dark' : 'light';
    if (document.documentElement.dataset.bsTheme === theme) return;
    document.documentElement.dataset.bsTheme = theme;
    document.body.dispatchEvent(new CustomEvent('clickControl', {detail: {control: 'theme'}}));
  };
  const syncHeight = () => {
    const height = Math.ceil(widgets.getBoundingClientRect().bottom);
    if (height > 0 && frame.height !== String(height)) frame.height = height;
  };
  const syncViewport = () => {
    const view = window.parent;
    const offset = Math.max(0, -frame.getBoundingClientRect().top);
    document.body.style.setProperty('--widget-viewport-top', offset + 'px');
    document.body.style.setProperty('--widget-viewport-height', view.innerHeight + 'px');
  };
  const themeObserver = new MutationObserver(syncTheme);
  const heightObserver = new ResizeObserver(syncHeight);
  const releaseObservers = () => {
    themeObserver.disconnect();
    heightObserver.disconnect();
    routeObserver.disconnect();
    window.parent.removeEventListener('scroll', syncViewport);
    window.parent.removeEventListener('resize', syncViewport);
  };
  const routeObserver = new MutationObserver(() => {
    if (!frame.isConnected) releaseObservers();
  });
  syncTheme();
  syncHeight();
  syncViewport();
  window.parent.addEventListener('scroll', syncViewport, {passive: true});
  window.parent.addEventListener('resize', syncViewport);
  themeObserver.observe(parentDocument.body, {attributes: true, attributeFilter: ['class']});
  heightObserver.observe(widgets);
  routeObserver.observe(frame.parentElement, {childList: true});
  window.addEventListener('pagehide', releaseObservers, {once: true});
}

for (const control of widgets.querySelectorAll('select, button')) {
  if (control.textContent.trim() && control.tagName === 'BUTTON') continue;
  const group = control.closest('.card');
  const name = group?.querySelector('h5, h6, h4')?.textContent.trim() || 'Widget';
  if (control.tagName === 'SELECT') control.setAttribute('aria-label', name + ' — opções');
  else if (control.dataset.zoom) control.setAttribute('aria-label', control.dataset.zoom === 'in' ? 'Ampliar' : 'Reduzir');
  else if (control.dataset.bsToggle === 'dropdown') control.setAttribute('aria-label', name + ' — menu');
  else if (control.matches('.sort')) control.setAttribute('aria-label', 'Ordenar ' + name);
  else control.setAttribute('aria-label', 'Atualizar ' + name);
}

for (const image of widgets.querySelectorAll('img:not([alt])')) image.alt = '';
const weeklySalesHint = widgets.querySelector('[data-bs-toggle="tooltip"]');
weeklySalesHint.setAttribute('role', 'img');
for (const link of widgets.querySelectorAll('a[href="#!"]')) {
  link.addEventListener('click', event => event.preventDefault());
}

// Demo submissions stay within the current page.
widgets.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  if (form.matches('[data-dropzone], #addEventForm') || !event.submitter) return;
  const passwords = Array.from(form.querySelectorAll('input[type="password"]'));
  if (passwords.length > 1 && passwords.some(input => input.value !== passwords[0].value)) {
    passwords[1].setCustomValidity('As senhas precisam coincidir.');
    passwords[1].reportValidity();
    passwords[1].setCustomValidity('');
    return;
  }
  passwords.forEach(input => { input.value = ''; });
  let status = form.querySelector('[data-widget-status]');
  if (!status) {
    status = document.createElement('p');
    status.dataset.widgetStatus = '';
    status.className = 'fs-10 mt-2 mb-0 text-700';
    status.setAttribute('role', 'status');
    form.append(status);
  }
  status.textContent = 'Concluído nesta demonstração.';
});

for (const input of widgets.querySelectorAll('input:not([type="hidden"]), textarea')) {
  if (input.labels?.length || input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby')) continue;
  const cell = input.closest('td, th');
  const label = input.placeholder || input.title || input.name ||
    (cell && input.type === 'checkbox' ? (cell.matches('th') ? 'Selecionar todas as linhas' : 'Selecionar linha') : '');
  input.setAttribute('aria-label', label || input.type || 'Texto');
}

for (const control of widgets.querySelectorAll('.dz-message')) {
  control.tabIndex = 0;
  control.setAttribute('role', 'button');
  control.addEventListener('keydown', event => {
    if (!['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    const dropzone = control.closest('[data-dropzone]').dropzone;
    dropzone?.hiddenFileInput.click();
  });
}

const video = widgets.querySelector('[data-plyr-provider="youtube"]');
const preview = document.createElement('div');
preview.className = 'widget-video-preview';
const play = document.createElement('button');
play.type = 'button';
play.className = 'btn btn-danger';
play.setAttribute('aria-label', 'Reproduzir View From a Blue Moon');
play.innerHTML = '<span class="fas fa-play" aria-hidden="true"></span>';
const posterObserver = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  posterObserver.disconnect();
  const poster = document.createElement('img');
  poster.alt = '';
  poster.decoding = 'async';
  poster.addEventListener('load', () => { previewTitle.hidden = true; }, {once: true});
  poster.addEventListener('error', () => poster.remove(), {once: true});
  poster.src = 'https://i.ytimg.com/vi/' + video.dataset.plyrEmbedId + '/maxresdefault.jpg';
  preview.prepend(poster);
});
posterObserver.observe(preview);
const previewTitle = document.createElement('p');
previewTitle.className = 'video-preview-title';
previewTitle.textContent = 'View From a Blue Moon';
preview.append(play, previewTitle);
video.replaceWith(preview);
play.addEventListener('click', () => {
  posterObserver.disconnect();
  preview.replaceWith(video);
  new Plyr(video, {...JSON.parse(video.dataset.options), autoplay: true});
}, {once: true});

const cart = widgets.querySelector('[data-quantity]').closest('.card');
const items = new Map();
for (const quantity of cart.querySelectorAll('[data-quantity]')) {
  const row = quantity.closest('.border-bottom');
  const input = quantity.querySelector('input');
  const amount = row.querySelector('.order-md-1');
  const price = Number(amount.textContent.replace(/[^\d.]/g, ''));
  items.set(row, {input, amount, price});
  input.setAttribute('aria-label', 'Quantidade de ' + row.querySelector('h5').textContent);
  input.max = '999';
  for (const button of quantity.querySelectorAll('[data-type]')) {
    button.setAttribute('aria-label', button.dataset.type === 'plus' ? 'Aumentar quantidade' : 'Diminuir quantidade');
  }
  row.querySelector('a.text-danger').addEventListener('click', event => {
    event.preventDefault();
    items.delete(row);
    row.remove();
    renderCart();
  });
}
function renderCart() {
  let count = 0;
  let total = 0;
  for (const {input, amount, price} of items.values()) {
    const quantity = Math.max(1, Math.min(999, Math.trunc(input.valueAsNumber) || 1));
    const subtotal = quantity * price;
    input.value = quantity;
    count += quantity;
    total += subtotal;
    amount.textContent = '$' + subtotal;
  }
  cart.querySelector('h5').textContent = 'Carrinho de compras (' + count + ' itens)';
  cart.querySelector('.row.fw-bold .text-center').textContent = count + ' (itens)';
  cart.querySelector('.row.fw-bold .text-nowrap').textContent = '$' + total;
}
for (const {input} of items.values()) {
  input.addEventListener('change', renderCart);
  for (const button of input.parentElement.querySelectorAll('[data-type]')) {
    button.addEventListener('click', () => {
      input.valueAsNumber = (input.valueAsNumber || 1) + (button.dataset.type === 'plus' ? 1 : -1);
      renderCart();
    });
  }
}

for (const progress of widgets.querySelectorAll('[role="progressbar"]:not([aria-label])')) {
  const row = progress.closest('tr');
  const label = row?.querySelector('.title, .projects, h5, h6')?.textContent.trim();
  progress.setAttribute('aria-label', label ? label + ' — progresso' : 'Progresso');
}
for (const icon of widgets.querySelectorAll('span[aria-label]:not([role])')) icon.setAttribute('role', 'img');
for (const label of widgets.querySelectorAll('label[for="email-attachment"], label[for="email-image"]')) {
  const button = document.createElement('button');
  button.className = label.className;
  button.type = 'button';
  button.innerHTML = label.innerHTML;
  button.setAttribute('aria-label', label.htmlFor === 'email-image' ? 'Anexar imagem' : 'Anexar arquivo');
  button.addEventListener('click', () => document.getElementById(label.htmlFor).click());
  label.replaceWith(button);
}
for (const link of widgets.querySelectorAll('a[href]')) {
  if (link.textContent.trim() || link.hasAttribute('aria-label') || link.querySelector('img[alt]:not([alt=""])')) continue;
  const target = link.getAttribute('href');
  const image = link.querySelector('img');
  const heading = link.parentElement.querySelector('h5, h6')?.textContent.trim();
  link.setAttribute('aria-label', link.title || heading ||
    (link.dataset.gallery ? 'Abrir foto da galeria' : image ? 'Abrir imagem' : 'Abrir detalhes'));
  if (!image && target.endsWith('/carrinho')) link.setAttribute('aria-label', 'Editar carrinho');
}
for (const region of widgets.querySelectorAll('.recent-activity-body-height, #management-calendar-events')) {
  region.tabIndex = 0;
}
