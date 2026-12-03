function banparaPageBuilder(view,{card,escape,read,save,copy,download,tokens}) {
  const types={h2:'Título',p:'Parágrafo',button:'Botão',card:'Card',alert:'Aviso',list:'Lista',field:'Campo',divider:'Separador'};
  const base={title:'Modelo Banpará',columns:1,gap:16,blocks:[]};
  const key='builder';
  const historyLimit=20, blockLimit=250;
  const button=(text,attrs='')=>`<button type="button" class="btn secondary" ${attrs}>${text}</button>`;
  const options=Object.entries(types).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
  const typeSelect=(name,id)=>`<select name="${name}" id="${id}">${options}</select>`;
  const own=(object,key)=>Object.hasOwn(object,key);
  const routeKey=()=>crypto.randomUUID();
  function normalize(raw,strict=false) {
    const page=Array.isArray(raw)?{...base,blocks:raw}:raw;
    if(!page || !Array.isArray(page.blocks) || page.blocks.length>blockLimit) return null;
    if(strict && !Array.isArray(raw) && (page.version!==2 || typeof page.title!=='string'||page.title.length>80
      || ![1,2,3].includes(page.columns)||![8,16,24,32].includes(page.gap)))return null;
    const ids=new Set();
    const blocks=[];
    for(const block of page.blocks){
      if(!block || !own(types,block.type) || typeof block.text!=='string' || block.text.length>240
        || (block.description!==undefined && (typeof block.description!=='string' || block.description.length>240))
        || (block.span!==undefined && ![1,2,3].includes(block.span)))return null;
      const id=typeof block.id==='string' && /^[a-zA-Z0-9-]{1,40}$/.test(block.id) && !ids.has(block.id)?block.id:routeKey();
      ids.add(id);
      blocks.push({id,type:block.type,text:block.text,description:block.description || '',span:block.span || 1});
    }
    return {version:2,title:typeof page.title==='string'?page.title.slice(0,80):base.title,
      columns:[1,2,3].includes(page.columns)?page.columns:1,gap:[8,16,24,32].includes(page.gap)?page.gap:16,blocks};
  }
  let stored=read(key,null);
  let documentState=normalize(stored?.current || stored) || normalize(base);
  function stack(blocks){
    return Array.isArray(blocks)?blocks.slice(-historyLimit).map(item=>normalize(item)).filter(Boolean):[];
  }
  let history=stack(stored?.history), future=stack(stored?.future);
  let snapshot=JSON.stringify(stored);
  let selected=documentState.blocks[0]?.id, dragId, busy=false;
  let incoming=null;
  try {
    const widget=JSON.parse(sessionStorage.getItem('banpara-builder-widget'));
    if(widget?.type==='card') incoming=normalize([widget])?.blocks[0] || null;
  } catch {}
  const templates = {
    atendimento:{title:'Painel de atendimento',columns:2,gap:16,blocks:[
      {type:'h2',text:'Painel de atendimento',span:2},{type:'card',text:'Solicitações',description:'Consulte a fila de trabalho.'},
      {type:'card',text:'Indicadores',description:'Acompanhe a evolução dos atendimentos.'},{type:'button',text:'Abrir consulta'}]},
    consulta:{title:'Consulta de registros',columns:1,gap:24,blocks:[
      {type:'h2',text:'Consulta de registros'},{type:'field',text:'Identificador do registro',description:'Ex.: BAN-001'},
      {type:'alert',text:'Orientação',description:'Preencha o identificador para revisar os detalhes do exemplo.'},
      {type:'button',text:'Consultar'}]}
  };
  const css=`.builder-document{color:var(--builder-text,${tokens.light.text});container-type:inline-size;max-width:100%;overflow-wrap:anywhere;font:1rem/1.5 system-ui,sans-serif}
.builder-grid{display:grid;gap:var(--builder-gap,16px);grid-template-columns:repeat(var(--builder-columns,1),minmax(0,1fr));align-items:start}
.builder-cell{grid-column:span var(--builder-span,1);min-width:0}
.builder-cell :is(h2,p,ul,hr){margin:.25rem 0}
.builder-tile,.builder-notice{padding:.75rem;border:1px solid var(--builder-line,${tokens.light.line});border-radius:.5rem;background:var(--builder-card,${tokens.light.card})}
.builder-notice{border-inline-start:4px solid var(--builder-primary,${tokens.light.primary})}
.builder-action{font:inherit;color:var(--builder-action-ink,#fff);background:var(--builder-primary,${tokens.light.primary});border:0;border-radius:.35rem;padding:.45rem .75rem;cursor:pointer}
.builder-field{display:grid;gap:.3rem}.builder-field input{width:100%;box-sizing:border-box;font:inherit;padding:.4rem;color:inherit;background:var(--builder-card,${tokens.light.card});border:1px solid var(--builder-line,${tokens.light.line});border-radius:.35rem}
.builder-cell :focus-visible{outline:2px solid var(--builder-primary,${tokens.light.primary});outline-offset:2px}
.builder-action-status:empty{margin:0}
@container (max-width:540px){.builder-grid{grid-template-columns:minmax(0,1fr)}.builder-cell{grid-column:auto}}`;
  const script=`document.querySelectorAll('.builder-document').forEach(documentPreview=>{
  documentPreview.addEventListener('click',event=>{
    const button=event.target.closest('[data-builder-action]');
    if(button)documentPreview.querySelector('.builder-action-status').textContent='Acionado: '+button.textContent;
  });
});`;
  function renderBlock(block){
    const text=escape(block.text);
    const description=escape(block.description);
    const render={
      h2:()=>`<h2>${text}</h2>`,
      p:()=>`<p>${text}</p>`,
      button:()=>`<button type="button" class="builder-action" data-builder-action>${text}</button>`,
      card:()=>`<section class="builder-tile"><h2>${text}</h2><p>${description}</p></section>`,
      alert:()=>`<section class="builder-notice"><strong>${text}</strong><p>${description}</p></section>`,
      list:()=>`<ul>${block.text.split('\n').filter(item=>item.trim()).map(item=>`<li>${escape(item)}</li>`).join('')}</ul>`,
      field:()=>`<label class="builder-field"><span>${text}</span><input type="text" placeholder="${description}"></label>`,
      divider:()=>'<hr>'
    };
    return `<div class="builder-cell" style="--builder-span:${Math.min(block.span,documentState.columns)}">${render[block.type]()}</div>`;
  }
  function markup() {
    if(!documentState.blocks.length)return '';
    const {columns,gap,blocks}=documentState;
    return `<div class="builder-document"><div class="builder-grid" style="--builder-columns:${columns};--builder-gap:${gap}px">
${blocks.map(renderBlock).join('\n')}
</div><p class="builder-action-status" role="status"></p></div>`;
  }
  const numericOptions=values=>values.map(value=>`<option value="${value}">${value}</option>`).join('');
  view.insertAdjacentHTML('beforeend',`<div class="library-stack builder-lab"><style>${css}</style>
    ${card('Configuração da página',`<div class="lab"><form id="builder-layout" class="lab-form">
      <label class="lab-field"><span>Título da página</span><input name="title" maxlength="80" required></label>
      <div class="library-row">
        <label>Colunas <select name="columns" aria-label="Colunas">${numericOptions([1,2,3])}</select></label>
        <label>Espaçamento (px) <select name="gap" aria-label="Espaçamento (px)">${numericOptions([8,16,24,32])}</select></label>
        <button class="btn">Aplicar layout</button>
      </div></form>
      <div class="library-row builder-template"><label>Modelo inicial <select id="builder-template"><option value="atendimento">Painel de atendimento</option>
      <option value="consulta">Consulta de registros</option></select></label>${button('Aplicar modelo','id="builder-apply-template"')}</div>
      <p>Aplicar um modelo substitui a página atual. A operação pode ser desfeita.</p>
      ${incoming?`<p id="builder-widget-offer">Widget preparado: ${escape(incoming.text)}. ${button('Inserir widget','id="builder-insert-widget"')}</p>`:''}</div>`)}
    <div class="builder-workspace">
      ${card('Editar página',`<div class="lab">
        <form id="builder-form" class="lab-form">
          <label class="lab-field"><span>Tipo</span>${typeSelect('type','block-type')}</label>
          <label class="lab-field"><span>Conteúdo</span><textarea id="lib-block" name="text" required maxlength="240" rows="2"></textarea></label>
          <div><button class="btn">Adicionar bloco</button></div>
        </form><ol id="builder-order"></ol>
        <form id="builder-properties" class="lab-form" hidden>
          <h3>Propriedades do bloco</h3>
          <label class="lab-field"><span>Tipo do bloco</span>${typeSelect('type','builder-edit-type')}</label>
          <label class="lab-field"><span>Texto do bloco</span><textarea name="text" required maxlength="240" rows="2"></textarea></label>
          <label class="lab-field" id="builder-description"><span>Descrição ou exemplo do campo</span><input name="description" maxlength="240"></label>
          <label>Colunas ocupadas <select name="span">${numericOptions([1,2,3])}</select></label>
          <div><button class="btn">Salvar propriedades</button></div>
        </form></div>`)}
      ${card('Prévia',`<label>Largura da prévia <select id="builder-viewport">
        <option value="auto">Disponível</option><option value="390">Celular (390 px)</option><option value="768">Tablet (768 px)</option>
      </select></label><div class="builder-preview-stage" tabindex="0" role="region" aria-label="Área de prévia com rolagem"><div id="builder-preview"></div></div>`)}
    </div>
    ${card('Histórico e arquivos',`<div class="library-row">
      ${button('Desfazer','id="builder-undo"')}${button('Refazer','id="builder-redo"')}${button('Recarregar versão salva','id="builder-reload" hidden')}
      ${button('Copiar HTML','id="builder-copy"')}${button('Exportar HTML','id="builder-export"')}
      ${button('Exportar JSON','id="builder-json"')}${button('Exportar CSS','id="builder-css"')}${button('Exportar JavaScript','id="builder-js"')}
    </div><p><label for="builder-import">Importar JSON</label> <input id="builder-import" type="file" accept=".json,application/json"></p>
    <p id="builder-status" role="status"></p>
    <details><summary>Ver código HTML</summary><pre id="builder-code"></pre></details>`)}
  </div>`);
  const root=view.querySelector('.builder-lab'), $=selector=>root.querySelector(selector);
  const layout=$('#builder-layout'), form=$('#builder-form'), properties=$('#builder-properties');
  const preview=$('#builder-preview'), list=$('#builder-order'), undo=$('#builder-undo'), redo=$('#builder-redo');
  const announce=message=>{$('#builder-status').textContent=message;};
  const clip=items=>items.slice(-historyLimit);
  async function store(next,nextHistory,nextFuture,message){
    if(busy)return false;
    busy=true;
    let conflict=false;
    const commit=()=>{
      if(JSON.stringify(read(key,null))!==snapshot){conflict=true;return false;}
      const value={current:next,history:clip(nextHistory),future:clip(nextFuture)};
      if(!save(key,value))return false;
      snapshot=JSON.stringify(value);
      documentState=next;
      history=value.history;
      future=value.future;
      return true;
    };
    let ok=false;
    try {ok=navigator.locks?await navigator.locks.request(key,commit):commit();}
    catch {}
    finally {busy=false;}
    if(!root.isConnected)return false;
    if(!ok){
      announce(conflict?'Há alterações mais recentes em outra aba. Recarregue a versão salva para continuar.':'Não foi possível salvar as alterações.');
      if(conflict)$('#builder-reload').hidden=false;
      return false;
    }
    draw();
    announce(message);
    return true;
  }
  function change(next,message){
    if(JSON.stringify(next)===JSON.stringify(documentState)){announce('Nenhuma alteração para salvar.');return false;}
    return store(next,[...history,documentState],[],message);
  }
  function propertiesView(){
    const block=documentState.blocks.find(item=>item.id===selected);
    properties.hidden=!block;
    if(!block)return;
    for(const name of ['type','text','description','span'])properties.elements[name].value=String(block[name]);
    updatePropertiesFields();
  }
  function updatePropertiesFields(){
    const type=properties.elements.type.value;
    const needsDescription=['card','alert','field'].includes(type);
    $('#builder-description').hidden=!needsDescription;
    properties.elements.text.required=type!=='divider';
  }
  function draw(){
    for(const name of ['title','columns','gap'])layout.elements[name].value=documentState[name];
    const html=markup();
    preview.innerHTML=html || '<p>Adicione um bloco para iniciar.</p>';
    $('#builder-code').textContent=html;
    list.innerHTML=documentState.blocks.map((block,index)=>`<li draggable="true" data-block="${block.id}">
      <div class="builder-block-name">${button(`Editar bloco ${index+1}`,`data-block-action="edit" aria-pressed="${block.id===selected}"`)}
      <span>${types[block.type]}${block.text?': '+escape(block.text.slice(0,80)):''}</span></div>
      <div class="library-row">${button('Subir',`data-block-action="up" ${index?'':'disabled'}`)}
      ${button('Descer',`data-block-action="down" ${index<documentState.blocks.length-1?'':'disabled'}`)}
      ${button('Duplicar','data-block-action="duplicate"')}${button('Remover','data-block-action="remove"')}</div></li>`).join('');
    undo.disabled=!history.length;
    redo.disabled=!future.length;
    propertiesView();
  }
  function focusBlock(id,action='edit'){
    const item=$('[data-block="'+id+'"]');
    (item?.querySelector('[data-block-action="'+action+'"]:not(:disabled)') || item?.querySelector('[data-block-action="edit"]') || $('#lib-block')).focus();
  }
  async function reorder(id,destination){
    const from=documentState.blocks.findIndex(block=>block.id===id);
    if(from<0 || destination<0 || destination>=documentState.blocks.length || from===destination)return false;
    const blocks=[...documentState.blocks];
    const [item]=blocks.splice(from,1);
    blocks.splice(destination,0,item);
    return change({...documentState,blocks},'Bloco movido para a posição '+(destination+1)+'.');
  }
  list.onclick=async event=>{
    const control=event.target.closest('[data-block-action]');
    if(!control)return;
    const id=control.closest('li').dataset.block, action=control.dataset.blockAction;
    const index=documentState.blocks.findIndex(block=>block.id===id);
    if(action==='edit'){
      selected=id;draw();properties.elements.text.focus();return;
    }
    if(action==='up' || action==='down'){
      if(await reorder(id,index+(action==='up'?-1:1)))focusBlock(id,action);
      return;
    }
    const blocks=[...documentState.blocks];
    if(action==='duplicate'){
      if(blocks.length>=blockLimit){announce('A página já tem o limite de '+blockLimit+' blocos.');return;}
      const duplicate={...blocks[index],id:routeKey()};
      blocks.splice(index+1,0,duplicate);
      if(await change({...documentState,blocks},'Bloco duplicado.'))focusBlock(duplicate.id);
    }else{
      blocks.splice(index,1);
      if(await change({...documentState,blocks},'Bloco removido.')) {
        if(selected===id){selected=blocks[index]?.id || blocks.at(-1)?.id;draw();}
        focusBlock(blocks[index]?.id || blocks.at(-1)?.id);
      }
    }
  };
  list.ondragstart=event=>{
    const item=event.target.closest('li[data-block]');
    if(!item)return;
    dragId=item.dataset.block;
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('text/plain',dragId);
  };
  list.ondragover=event=>{
    const item=event.target.closest('li[data-block]');
    if(!dragId || !item)return;
    event.preventDefault();
    event.dataTransfer.dropEffect='move';
  };
  list.ondrop=async event=>{
    const target=event.target.closest('li[data-block]');
    const source=dragId;
    dragId=null;
    if(!source || !target)return;
    event.preventDefault();
    if(await reorder(source,documentState.blocks.findIndex(block=>block.id===target.dataset.block)))focusBlock(source);
  };
  list.ondragend=()=>{dragId=null;};
  form.elements.type.onchange=()=>{form.elements.text.required=form.elements.type.value!=='divider';};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(documentState.blocks.length>=blockLimit){announce('A página já tem o limite de '+blockLimit+' blocos.');return;}
    const type=form.elements.type.value, text=form.elements.text.value.trim();
    if(!text && type!=='divider'){announce('Informe o conteúdo do bloco.');form.elements.text.focus();return;}
    const item={type,text,id:routeKey(),description:'',span:1};
    if(await change({...documentState,blocks:[...documentState.blocks,item]},'Bloco adicionado.')){
      selected=item.id;draw();form.reset();form.elements.text.required=true;form.elements.text.focus();
    }
  };
  properties.elements.type.onchange=updatePropertiesFields;
  properties.onsubmit=async event=>{
    event.preventDefault();
    const type=properties.elements.type.value, text=properties.elements.text.value.trim();
    if(!text && type!=='divider'){announce('Informe o texto do bloco.');properties.elements.text.focus();return;}
    const patch={type,text,description:properties.elements.description.value.trim(),span:Number(properties.elements.span.value)};
    await change({...documentState,blocks:documentState.blocks.map(block=>block.id===selected?{...block,...patch}:block)},'Propriedades salvas.');
  };
  $('#builder-apply-template').onclick=async()=>{
    const next=normalize(templates[$('#builder-template').value]);
    if(await change(next,'Modelo aplicado.')){
      selected=next.blocks[0]?.id;
      draw();
      focusBlock(selected);
    }
  };
  const insertWidget=$('#builder-insert-widget');
  if(insertWidget)insertWidget.onclick=async()=>{
    if(documentState.blocks.length>=blockLimit){announce('A página já tem o limite de '+blockLimit+' blocos.');return;}
    if(await change({...documentState,blocks:[...documentState.blocks,incoming]},'Widget inserido.')){
      try {sessionStorage.removeItem('banpara-builder-widget');}catch {}
      $('#builder-widget-offer').hidden=true;
      selected=incoming.id;
      draw();
      focusBlock(selected);
    }
  };
  layout.onsubmit=async event=>{
    event.preventDefault();
    const title=layout.elements.title.value.trim();
    if(!title){announce('Informe o título da página.');layout.elements.title.focus();return;}
    await change({...documentState,title,columns:Number(layout.elements.columns.value),gap:Number(layout.elements.gap.value)},'Layout atualizado.');
  };
  preview.onclick=event=>{
    const control=event.target.closest('[data-builder-action]');
    if(control)preview.querySelector('.builder-action-status').textContent='Acionado: '+control.textContent;
  };
  $('#builder-viewport').onchange=event=>{
    const width=event.target.value;
    preview.style.width=width==='auto'?'100%':width+'px';
  };
  undo.onclick=async()=>{
    if(history.length && await store(history.at(-1),history.slice(0,-1),[...future,documentState],'Alteração desfeita.')) {
      if(undo.disabled)redo.focus();
    }
  };
  redo.onclick=async()=>{
    if(future.length && await store(future.at(-1),[...history,documentState],future.slice(0,-1),'Alteração refeita.')) {
      if(redo.disabled)undo.focus();
    }
  };
  $('#builder-reload').onclick=()=>{
    stored=read(key,null);
    documentState=normalize(stored?.current || stored) || normalize(base);
    history=stack(stored?.history);future=stack(stored?.future);snapshot=JSON.stringify(stored);
    selected=documentState.blocks[0]?.id;
    $('#builder-reload').hidden=true;draw();
    $('#lib-block').focus();announce('Versão salva carregada.');
  };
  $('#builder-import').onchange=async event=>{
    const control=event.currentTarget,file=control.files[0];
    if(!file)return;
    const before=documentState;
    try {
      if(file.size>600000)throw new Error('tamanho');
      const imported=normalize(JSON.parse(await file.text()),true);
      if(!root.isConnected)return;
      if(!imported)throw new Error('formato');
      if(before!==documentState){announce('A página foi editada durante a leitura do arquivo. Tente importar novamente.');return;}
      if(await change(imported,'Página importada.')){selected=imported.blocks[0]?.id;draw();}
    }catch{
      if(root.isConnected)announce('Não foi possível importar. Use um arquivo JSON válido do Page Builder.');
    }finally{control.value='';}
  };
  $('#builder-copy').onclick=()=>copy(markup());
  $('#builder-json').onclick=()=>download('pagina.json',JSON.stringify(documentState,null,2),'application/json');
  $('#builder-css').onclick=()=>download('pagina.css',css,'text/css;charset=utf-8');
  $('#builder-js').onclick=()=>download('pagina.js',script,'text/javascript;charset=utf-8');
  $('#builder-export').onclick=()=>download('pagina.html',`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(documentState.title)}</title>
<style>body{margin:0;background:${tokens.light.bg}}main{max-width:70rem;margin:0 auto;padding:1.5rem}${css}</style>
</head><body><main>${markup()}</main><script>${script}</script></body></html>`,'text/html;charset=utf-8');
  draw();
}
