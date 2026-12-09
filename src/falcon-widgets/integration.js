'use strict';

const widgets = document.getElementById('widgets');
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
  const themeObserver = new MutationObserver(syncTheme);
  const heightObserver = new ResizeObserver(syncHeight);
  const releaseObservers = () => {
    themeObserver.disconnect();
    heightObserver.disconnect();
    routeObserver.disconnect();
  };
  const routeObserver = new MutationObserver(() => {
    if (!frame.isConnected) releaseObservers();
  });
  syncTheme();
  syncHeight();
  themeObserver.observe(parentDocument.body, {attributes: true, attributeFilter: ['class']});
  heightObserver.observe(widgets);
  routeObserver.observe(frame.parentElement, {childList: true});
  window.addEventListener('pagehide', releaseObservers, {once: true});
}

for (const control of widgets.querySelectorAll('select, button')) {
  if (control.textContent.trim() && control.tagName === 'BUTTON') continue;
  const group = control.closest('.card');
  const name = group?.querySelector('h5, h6, h4')?.textContent.trim() || 'Widget';
  if (control.tagName === 'SELECT') control.setAttribute('aria-label', name + ' options');
  else if (control.dataset.zoom) control.setAttribute('aria-label', control.dataset.zoom === 'in' ? 'Zoom in' : 'Zoom out');
  else if (control.dataset.bsToggle === 'dropdown') control.setAttribute('aria-label', name + ' menu');
  else if (control.matches('.sort')) control.setAttribute('aria-label', 'Sort ' + name);
  else control.setAttribute('aria-label', 'Refresh ' + name);
}

for (const image of widgets.querySelectorAll('img:not([alt])')) image.alt = '';
const weeklySalesHint = widgets.querySelector('[data-bs-toggle="tooltip"]');
weeklySalesHint.setAttribute('role', 'img');
for (const link of widgets.querySelectorAll('a[href="#!"]')) {
  link.addEventListener('click', event => event.preventDefault());
}
