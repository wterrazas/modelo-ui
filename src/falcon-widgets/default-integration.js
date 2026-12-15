'use strict';

const dashboard = document.querySelector('#falcon-default, #falcon-analytics, .falcon-dashboard');
const frame = window.frameElement;

if (frame) {
  const parentBody = window.parent.document.body;
  function syncTheme() {
    const theme = parentBody.classList.contains('dark') ? 'dark' : 'light';
    if (document.documentElement.dataset.bsTheme === theme) return;
    document.documentElement.dataset.bsTheme = theme;
    document.body.dispatchEvent(new CustomEvent('clickControl', {detail: {control: 'theme'}}));
  }
  function syncHeight() {
    const height = Math.ceil(dashboard.getBoundingClientRect().bottom);
    if (height > 0 && frame.height !== String(height)) frame.height = height;
  }
  function fitModal(modal) {
    const {top, bottom} = frame.getBoundingClientRect();
    const start = Math.max(0, -top);
    const end = Math.min(bottom, window.parent.innerHeight) - top;
    modal.style.top = start + 'px';
    modal.style.height = Math.max(0, end - start) + 'px';
  }
  let activeModal;
  dashboard.addEventListener('show.bs.modal', event => {
    activeModal = event.target;
    fitModal(activeModal);
  });
  dashboard.addEventListener('hidden.bs.modal', () => { activeModal = undefined; });
  function repositionModal() {
    if (activeModal) fitModal(activeModal);
  }
  window.parent.addEventListener('scroll', repositionModal);
  window.parent.addEventListener('resize', repositionModal);
  const themeObserver = new MutationObserver(syncTheme);
  const heightObserver = new ResizeObserver(syncHeight);
  syncTheme();
  themeObserver.observe(parentBody, {attributes:true, attributeFilter:['class']});
  heightObserver.observe(dashboard);
  window.addEventListener('pagehide', () => {
    themeObserver.disconnect();
    heightObserver.disconnect();
    window.parent.removeEventListener('scroll', repositionModal);
    window.parent.removeEventListener('resize', repositionModal);
  }, {once:true});
}

if (window.Chart) Chart.defaults.font.family = 'Segoe UI, Arial, sans-serif';

if (window.echarts) {
  const initChart = echarts.init;
  echarts.init = (element, theme, options) => initChart(element, theme ?? {
    textStyle: {fontFamily:'Segoe UI, Arial, sans-serif'}
  }, options);
}

dashboard.addEventListener('click', event => {
  if (event.target.closest('a[href="#!"]')) event.preventDefault();
});

for (const control of dashboard.querySelectorAll('select, button')) {
  if (control.hasAttribute('aria-label') || control.tagName === 'BUTTON' && control.textContent.trim()) continue;
  const title = control.closest('.card')?.querySelector('h4, h5, h6')?.textContent.trim() || 'Dashboard';
  control.setAttribute('aria-label', control.tagName === 'SELECT' ? title + ' — opções' : title + ' — menu');
}
