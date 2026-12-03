function banparaPlayground(view,{card,escape,copy,download,tokens}) {
  const symbols={none:'',check:'✓',arrow:'↗',download:'↓',plus:'+'};
  const examples={
    button:['Botão','Confirmar'],input:['Campo','Nome'],select:['Seleção','Equipe'],
    card:['Card','Atendimento'],badge:['Badge','Em análise'],notice:['Alerta','Prazo atualizado'],
    modal:['Modal','Detalhes da solicitação'],table:['Tabela','Solicitações'],
    progress:['Progresso','Tarefas concluídas'],avatar:['Avatar','Equipe de atendimento'],
    tabs:['Abas','Resumo'],details:['Acordeão','Orientações']
  };
  function connect(root) {
    root.addEventListener('click',event=>{
      const control=event.target.closest('button[data-pg-action]');
      if(!control || !root.contains(control))return;
      if(control.dataset.pgAction==='modal')root.querySelector('dialog').showModal();
      if(control.dataset.pgAction==='confirm')root.querySelector('[data-pg-status]').textContent='Ação confirmada.';
      if(control.dataset.pgAction==='tab')selectTab(root,control);
    });
    root.addEventListener('keydown',event=>{
      const current=event.target.closest('[role=tab]');
      if(!current || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      const tabs=[...root.querySelectorAll('[role=tab]')], index=tabs.indexOf(current);
      const next={ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      event.preventDefault();
      selectTab(root,tabs[next]);
      tabs[next].focus();
    });
    function selectTab(root,current) {
      for(const tab of root.querySelectorAll('[role=tab]')){
        const chosen=tab===current;
        tab.setAttribute('aria-selected',String(chosen));
        tab.tabIndex=chosen?0:-1;
        for(const panel of root.querySelectorAll('[role=tabpanel]')) if(panel.id===tab.getAttribute('aria-controls'))panel.hidden=!chosen;
      }
    }
  }
  const script=`(${connect.toString()})(document.querySelector('[data-pg-example]'));`;
  const css=`
.pg-example{--pg-bg:${tokens.light.card};--pg-ink:${tokens.light.text};--pg-border:${tokens.light.line};--pg-accent:${tokens.light.primary};--pg-on-accent:#fff;--pg-elev:${tokens.light.bg};color:var(--pg-ink);background:var(--pg-bg);color-scheme:light;font:1rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere;padding:.85rem}
.pg-example[data-theme=dark]{--pg-bg:${tokens.dark.card};--pg-ink:${tokens.dark.text};--pg-border:${tokens.dark.line};--pg-accent:${tokens.dark.primary};--pg-on-accent:${tokens.dark.card};--pg-elev:${tokens.dark.bg};color-scheme:dark}
.pg-example[data-tone=positive]{--pg-accent:#086848;--pg-on-accent:#fff}
.pg-example[data-tone=critical]{--pg-accent:#a52435;--pg-on-accent:#fff}
.pg-example[data-theme=dark][data-tone=positive]{--pg-accent:#8be1b7;--pg-on-accent:#10241e}
.pg-example[data-theme=dark][data-tone=critical]{--pg-accent:#ffafba;--pg-on-accent:#371319}
.pg-example[data-pg-example][data-theme] :is(p,caption){color:var(--pg-ink)}
.pg-example :focus-visible{outline:2px solid var(--pg-accent);outline-offset:3px}
.pg-example .pg-button{font:inherit;display:inline-flex;align-items:center;justify-content:center;gap:.4rem;border:1px solid var(--pg-accent);border-radius:.4rem;background:var(--pg-accent);color:var(--pg-on-accent);padding:.5rem .8rem;cursor:pointer}
.pg-example .pg-button[data-variant=secondary]{background:var(--pg-elev);color:var(--pg-ink);border-color:var(--pg-border)}
.pg-example .pg-button[data-variant=outline]{background:transparent;color:var(--pg-ink)}
.pg-example .pg-button[data-size=small]{padding:.3rem .55rem;font-size:.87rem}
.pg-example .pg-button[data-size=large]{padding:.7rem 1rem;font-size:1.1rem}
.pg-example .pg-button[data-wide=true]{width:100%}
.pg-example .pg-button:disabled{opacity:.7;cursor:default}
.pg-example .pg-field{display:grid;gap:.35rem;max-width:28rem}
.pg-example :is(input,select){font:inherit;width:100%;min-width:0;color:var(--pg-ink);background:var(--pg-bg);border:1px solid var(--pg-border);border-radius:.35rem;padding:.45rem;box-sizing:border-box}
.pg-example .pg-panel,.pg-example dialog{padding:.75rem;border:1px solid var(--pg-border);border-radius:.55rem;color:var(--pg-ink);background:var(--pg-elev)}
.pg-example .pg-badge{display:inline-block;padding:.2rem .55rem;border:1px solid var(--pg-accent);border-radius:10rem}
.pg-example .pg-notice{border-inline-start:4px solid var(--pg-accent)}
.pg-example .pg-avatar{display:inline-grid;place-items:center;width:3rem;height:3rem;border-radius:50%;background:var(--pg-accent);color:var(--pg-on-accent);font-weight:700}
.pg-example .pg-table{overflow:auto}.pg-example table{width:100%;border-collapse:collapse;color:var(--pg-ink)}
.pg-example th,.pg-example td{padding:.4rem;text-align:start;color:var(--pg-ink);background:var(--pg-bg);border-bottom:1px solid var(--pg-border)}
.pg-example dialog{max-width:min(90vw,25rem)}
.pg-example [data-pg-status]:empty{display:none}
.pg-example .pg-progress{accent-color:var(--pg-accent);max-width:100%}
.pg-example [role=tablist]{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.55rem}
.pg-example [role=tab][aria-selected=false]{background:var(--pg-elev);color:var(--pg-ink)}
.pg-example .pg-hint{display:inline-block;max-width:100%}
.pg-example .pg-hint[data-wide=true]{display:block}
.pg-example .pg-tip{display:block;width:fit-content;margin-top:.3rem;padding:.2rem .45rem;border-radius:.25rem;background:var(--pg-elev);color:var(--pg-ink);visibility:hidden}
.pg-example .pg-hint:is(:hover,:focus-within) .pg-tip{visibility:visible}
.pg-example .pg-spin{inline-size:1em;block-size:1em;border:.12em solid currentColor;border-inline-end-color:transparent;border-radius:50%;animation:pg-spin .7s linear infinite}
@keyframes pg-spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.pg-example .pg-spin{animation:none}}
`;
  const options=(values)=>Object.entries(values).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
  const select=(label,id,values)=>`<label for="${id}">${label}</label><select id="${id}">${options(values)}</select>`;
  const checkbox=(label,id)=>`<label><input type="checkbox" id="${id}"> ${label}</label>`;
  const button=(label,id)=>`<button type="button" class="btn secondary" id="${id}">${label}</button>`;
  view.insertAdjacentHTML('beforeend',`<div class="laboratory-playground library-stack"><style>${css}</style>
    <div class="library-grid pg-editor-grid">${card('Propriedades',`<div class="lab"><form id="pg-form" class="lab-form">
    ${select('Componente','pg-kind',Object.fromEntries(Object.entries(examples).map(([id,[label]])=>[id,label])))}
    <label for="lib-pg-text">Texto</label><input id="lib-pg-text" maxlength="120">
    <div data-pg-field="variant">${select('Variante','pg-variant',{primary:'Primária',secondary:'Secundária',outline:'Contorno'})}</div>
    <div data-pg-field="tone">${select('Cor semântica','pg-tone',{primary:'Institucional',positive:'Positiva',critical:'Crítica'})}</div>
    <div data-pg-field="size">${select('Tamanho','pg-size',{medium:'Médio',small:'Pequeno',large:'Grande'})}</div>
    <div data-pg-field="icon">${select('Ícone','pg-icon',{none:'Sem ícone',check:'Confirmação',arrow:'Seta',download:'Baixar',plus:'Adicionar'})}</div>
    <div data-pg-field="icon-position">${select('Posição do ícone','pg-icon-position',{before:'Antes do texto',after:'Depois do texto'})}</div>
    <div data-pg-field="tooltip"><label for="pg-tooltip">Dica do botão</label><input id="pg-tooltip" maxlength="100"></div>
    <div data-pg-field="number"><label for="pg-number">Percentual</label><input id="pg-number" type="range" min="0" max="100" value="65"><output id="pg-number-display">65%</output></div>
    <div data-pg-field="disabled">${checkbox('Desabilitado','pg-disabled')}</div>
    <div data-pg-field="loading">${checkbox('Carregando','pg-loading')}</div>
    <div data-pg-field="wide">${checkbox('Largura total','pg-wide')}</div>
    <div><button class="btn secondary" type="reset">Restaurar propriedades</button></div></form></div>`)}
    ${card('Prévia',`<div class="library-row pg-preview-options">${select('Tema da prévia','pg-theme',{light:'Claro',dark:'Escuro'})}
    ${select('Largura da prévia','pg-width',{auto:'Disponível','390':'Celular (390 px)','768':'Tablet (768 px)'})}</div>
    <div class="pg-preview-stage" tabindex="0" role="region" aria-label="Prévia do componente"><div id="pg-preview"></div></div>
    <p><a href="#playground">Abrir editor original de botão</a></p>`)}</div>
    ${card('Código',`<div class="library-row">${select('Arquivo','pg-source',{html:'HTML',css:'CSS',js:'JavaScript'})}
      ${button('Copiar código','pg-copy')}${button('Baixar arquivo selecionado','pg-download')}${button('Baixar exemplo completo','pg-complete')}</div>
      <pre id="pg-code"></pre>`)}</div>`);
  const root=view.querySelector('.laboratory-playground'), $=selector=>root.querySelector(selector);
  const form=$('#pg-form'), preview=$('#pg-preview'), code=$('#pg-code');
  const kinds=$('#pg-kind'), text=$('#lib-pg-text'), source=$('#pg-source'), width=$('#pg-width');
  const theme=$('#pg-theme');
  width.value='auto';
  theme.value=document.body.classList.contains('dark')?'dark':'light';
  let html='';
  const ids=key=>'pg-demo-'+key;
  const allButtonFields=['variant','size','icon','icon-position','tooltip','disabled','loading','wide','tone'];
  const available={button:allButtonFields,input:['disabled'],select:['disabled'],badge:['tone'],notice:['tone'],progress:['number','tone'],avatar:['tone']};
  function render(){
    const kind=kinds.value, label=escape(text.value.trim() || examples[kind][1]);
    for(const field of root.querySelectorAll('[data-pg-field]'))field.hidden=!(available[kind] || []).includes(field.dataset.pgField);
    const disabled=$('#pg-disabled').checked?' disabled':'';
    const loading=$('#pg-loading').checked;
    const icon=symbols[$('#pg-icon').value];
    const pictogram=icon?`<span aria-hidden="true">${icon}</span>`:'';
    const leading=$('#pg-icon-position').value==='before';
    const tooltip=$('#pg-tooltip').value.trim();
    const tone=(available[kind] || []).includes('tone')?$('#pg-tone').value:'primary';
    const amount=Number($('#pg-number').value);
    $('#pg-number-display').value=amount+'%';
    const variants={
      button:()=>`<div class="pg-hint" data-wide="${$('#pg-wide').checked}"><button type="button" class="pg-button" data-pg-action="confirm" data-variant="${$('#pg-variant').value}" data-size="${$('#pg-size').value}" data-wide="${$('#pg-wide').checked}"${loading?' disabled aria-busy="true"':disabled}${tooltip?` aria-describedby="${ids('tip')}"`:''}>
        ${loading?'<span class="pg-spin" aria-hidden="true"></span>':leading?pictogram:''}${label}${loading?'…':leading?'':pictogram}</button>${tooltip?`<span class="pg-tip" id="${ids('tip')}" role="tooltip">${escape(tooltip)}</span>`:''}</div>`,
      input:()=>`<label class="pg-field">${label}<input type="text" placeholder="Ex.: João"${disabled}></label>`,
      select:()=>`<label class="pg-field">${label}<select${disabled}><option>Operações</option><option>Atendimento</option></select></label>`,
      card:()=>`<article class="pg-panel"><h3>${label}</h3><p>Resumo de informações da equipe.</p></article>`,
      badge:()=>`<span class="pg-badge">${label}</span>`,
      notice:()=>`<div class="pg-panel pg-notice" role="status">${label}</div>`,
      modal:()=>`<button class="pg-button" type="button" data-pg-action="modal">Abrir modal</button><dialog aria-labelledby="${ids('modal')}">
        <h3 id="${ids('modal')}">${label}</h3><p>Revise os dados antes de continuar.</p><form method="dialog"><button class="pg-button">Fechar</button></form></dialog>`,
      table:()=>`<div class="pg-table"><table><caption>${label}</caption><thead><tr><th scope="col">Equipe</th><th scope="col">Quantidade</th></tr></thead>
        <tbody><tr><th scope="row">Operações</th><td>12</td></tr><tr><th scope="row">Atendimento</th><td>7</td></tr></tbody></table></div>`,
      progress:()=>`<label>${label} <progress class="pg-progress" value="${amount}" max="100">${amount}%</progress> ${amount}%</label>`,
      avatar:()=>`<span class="pg-avatar" role="img" aria-label="${label}">${escape((text.value.trim() || 'Equipe').split(/\s+/).slice(0,2).map(word=>[...word][0]).join('').toUpperCase())}</span>`,
      tabs:()=>`<div role="tablist" aria-label="Seções do exemplo">${[label,'Histórico'].map((title,i)=>`<button type="button" class="pg-button" id="${ids('tab-'+i)}" data-pg-action="tab" role="tab" aria-controls="${ids('pane-'+i)}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${title}</button>`).join('')}</div>
        ${['Informações de acompanhamento.','Alteração registrada em ambiente demonstrativo.'].map((content,i)=>`<section class="pg-panel" role="tabpanel" id="${ids('pane-'+i)}" aria-labelledby="${ids('tab-'+i)}" tabindex="0" ${i?'hidden':''}>${content}</section>`).join('')}`,
      details:()=>`<details class="pg-panel"><summary>${label}</summary><p>Consulte as orientações da equipe antes de iniciar.</p></details>`
    };
    html=`<section class="pg-example" data-pg-example data-theme="${theme.value}" data-tone="${tone}">${variants[kind]()}<p data-pg-status role="status"></p></section>`;
    preview.innerHTML=html;
    preview.style.width=width.value==='auto'?'100%':width.value+'px';
    renderCode();
  }
  const files=()=>({html,css:css.trim(),js:script});
  function renderCode(){code.textContent=files()[source.value];}
  connect(preview);
  form.oninput=render;
  form.onsubmit=event=>event.preventDefault();
  kinds.onchange=()=>{text.value='';render();};
  form.onreset=()=>setTimeout(()=>{
    if(!root.isConnected)return;
    theme.value=document.body.classList.contains('dark')?'dark':'light';
    width.value='auto';source.value='html';render();
  },0);
  theme.onchange=width.onchange=render;
  source.onchange=renderCode;
  $('#pg-copy').onclick=()=>copy(files()[source.value]);
  $('#pg-download').onclick=()=>{
    const ext=source.value;
    download('componente.'+ext,files()[ext],{html:'text/html',css:'text/css',js:'text/javascript'}[ext]+';charset=utf-8');
  };
  $('#pg-complete').onclick=()=>download('componente-completo.html',`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Exemplo Modelo Banpará</title>
<style>${css}</style></head><body>${html}<script>${script}</script></body></html>`,'text/html;charset=utf-8');
  render();
}
