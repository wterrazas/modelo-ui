'use strict';

const dashboard = document.querySelector('#falcon-default, #falcon-analytics, #falcon-crm');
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
  const themeObserver = new MutationObserver(syncTheme);
  const heightObserver = new ResizeObserver(syncHeight);
  syncTheme();
  themeObserver.observe(parentBody, {attributes:true, attributeFilter:['class']});
  heightObserver.observe(dashboard);
  window.addEventListener('pagehide', () => {
    themeObserver.disconnect();
    heightObserver.disconnect();
  }, {once:true});
}

if (window.Chart) Chart.defaults.font.family = 'Segoe UI, Arial, sans-serif';

const initChart = echarts.init;
echarts.init = (element, theme, options) => initChart(element, theme ?? {
  textStyle: {fontFamily:'Segoe UI, Arial, sans-serif'}
}, options);

dashboard.addEventListener('click', event => {
  if (event.target.closest('a[href="#!"]')) event.preventDefault();
});

for (const control of dashboard.querySelectorAll('select, button')) {
  if (control.hasAttribute('aria-label') || control.tagName === 'BUTTON' && control.textContent.trim()) continue;
  const title = control.closest('.card')?.querySelector('h4, h5, h6')?.textContent.trim() || 'Dashboard';
  control.setAttribute('aria-label', control.tagName === 'SELECT' ? title + ' — opções' : title + ' — menu');
}
