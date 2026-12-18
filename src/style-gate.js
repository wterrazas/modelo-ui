'use strict';

(() => {
  const failures = new WeakSet();
  const loaded = new WeakSet();
  const isStylesheet = element => element instanceof HTMLLinkElement && element.relList.contains('stylesheet');
  const track = (event, collection) => {
    if (isStylesheet(event.target)) collection.add(event.target);
  };
  document.addEventListener('load', event => track(event, loaded), true);
  document.addEventListener('error', event => track(event, failures), true);

  function stylesheetReady(link) {
    return new Promise((resolve, reject) => {
      if (failures.has(link)) reject();
      else if (loaded.has(link)) resolve();
      else {
        link.addEventListener('load', resolve, {once:true});
        link.addEventListener('error', reject, {once:true});
        // A folha pode estar disponível mesmo quando o evento do link não foi observado.
        const finish = () => {
          if (link.sheet && !failures.has(link)) resolve();
          else reject();
        };
        if (document.readyState === 'complete') finish();
        else window.addEventListener('load', finish, {once:true});
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const root = document.documentElement;
    const active = [...document.querySelectorAll('link[rel~="stylesheet"]')]
      .filter(link => !link.disabled && (!link.media || matchMedia(link.media).matches));
    try {
      await Promise.all(active.map(stylesheetReady));
      root.dataset.styles = 'ready';
    } catch {
      const message = document.createElement('p');
      message.setAttribute('role','alert');
      message.style.cssText = 'color:#344050;font:16px Segoe UI,Arial,sans-serif;padding:16px';
      message.textContent = 'Não foi possível carregar o estilo da página. Recarregue para tentar novamente.';
      document.body.replaceChildren(message);
      root.dataset.styles = 'error';
    }
  }, {once:true});
})();
