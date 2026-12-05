function banparaActionExamples(view,page,{card}) {
  if(!['botoes','cards','feedback'].includes(page.id))return;
  const action=(label,attrs='',style='')=>`<button class="btn ${style}" type="button" ${attrs}>${label}</button>`;
  const command=(label,style='')=>action(label,`data-example-command="${label}"`,style);
  const dropdown=`<details><summary>Mais ações</summary>${command('Consultar')}</details>`;
  const tools=(body,classes='')=>`<div class="action-toolbar ${classes}" role="group" aria-label="Ações da demonstração">${body}</div>`;
  const close=(style,label)=>action('<span aria-hidden="true">×</span>',`data-example-dismiss aria-label="${label}"`,style);
  const buttons=[
    ['Botões do modelo',command('Confirmar')+command('Voltar','secondary')],
    ['Sólidos',command('Enviar')+command('Registrar','action-success')],
    ['Contorno',command('Conferir','action-outline')+command('Revisar','action-outline')],
    ['Fechar',`<div class="action-close-surface">Aviso fictício ${close('secondary','Fechar aviso')}</div>`],
    ['Fechar em fundo escuro',`<div class="action-close-surface action-close-dark">Aviso fictício ${close('action-close-white','Fechar aviso escuro')}</div>`],
    ['Fechar no padrão do modelo',`<div class="action-close-surface">Painel fictício ${close('action-close-brand','Fechar painel fictício')}</div>`],
    ['Tamanhos',command('Pequeno','action-small')+command('Normal')+command('Grande','action-large')],
    ['Com ícone',action('<span aria-hidden="true">✓</span> Confirmar','data-example-command="Confirmar"')],
    ['Cápsula',command('Selecionar','action-pill')],
    ['Grupo básico',tools(command('Anterior','secondary')+command('Próximo','secondary'))],
    ['Barra de ferramentas',tools(command('Criar')+command('Duplicar','secondary')+command('Exportar','secondary'))],
    ['Barra com campo',tools('<label>Protocolo <input id="action-protocol" maxlength="30"></label>'+action('Buscar','data-example-search'))],
    ['Tamanho do grupo',tools(command('Editar','secondary')+command('Duplicar','secondary'),'action-small')],
    ['Grupo vertical',tools(command('Ativar')+command('Desativar','secondary'),'action-vertical')],
    ['Grupo vertical com menu',tools(command('Editar')+dropdown,'action-vertical')],
    ['Estado indisponível',action('Bloqueado','disabled','secondary')+command('Disponível')],
    ['Botão de largura total',command('Continuar','action-block')]
  ];
  const picture='<img class="action-card-image" src="media/formularios.png" alt="Prévia de formulário em etapas">';
  const note='<p>Exemplo com dados fictícios da unidade de atendimento.</p>';
  const tile=(title,body=note,classes='')=>`<article class="card pad action-tile ${classes}"><h3>${title}</h3>${body}</article>`;
  const cards=[
    ['Cartão básico',tile('Atendimento')],
    ['Cartão com imagem',tile('Formulários',picture+note)],
    ['Imagem de fundo',tile('Acompanhar solicitações',note,'action-image-background')],
    ['Notificação',tile('Aviso fictício',note+close('secondary','Dispensar notificação'))],
    ['Cor de fundo',tile('Destaque',note,'action-soft')],
    ['Grupo de cartões',`<div class="library-grid action-card-group">${['Atendimento','Operações','Tecnologia'].map(title=>tile(title)).join('')}</div>`],
    ['Estilos de cartão',`<div class="library-grid">${tile('Básico')}${tile('Destaque',note,'action-soft')}</div>`],
    ['Borda do cartão',tile('Registro em revisão',note,'action-bordered')]
  ];

  if(page.id!=='feedback'){
    const isCards=page.id==='cards';
    const examples=isCards?cards:buttons;
    const cardTones=[
      ['primary','Primário'],['secondary','Secundário'],['success','Sucesso'],['danger','Perigo'],
      ['warning','Aviso'],['info','Informação'],['light','Claro'],['dark','Escuro']
    ];
    view.insertAdjacentHTML('beforeend',card(page.id==='botoes'?'Variantes de botões':'Variantes de cartões',`
      <section class="action-examples" aria-label="Variantes de componentes">
        <label>Exemplo <select id="action-example-choice">${examples.map(([label],i)=>`<option value="${i}">${label}</option>`).join('')}</select></label>
        ${isCards?`<label id="action-card-tone-field" hidden>Cor do cartão <select id="action-card-tone">${cardTones.map(([value,label])=>
          `<option value="${value}">${label}</option>`).join('')}</select></label>`:''}
        <div class="action-example-preview"></div>
        <p role="status" class="action-example-status"></p>
      </section>`));
    const root=view.querySelector('.action-examples');
    const choice=root.querySelector('select');
    const stage=root.querySelector('.action-example-preview');
    const status=root.querySelector('[role="status"]');
    const field=root.querySelector('#action-card-tone-field');
    const tone=root.querySelector('#action-card-tone');
    if(tone)tone.onchange=()=>{stage.dataset.tone=tone.value;};
    function draw(){
      const [label,markup]=examples[Number(choice.value)];
      stage.innerHTML=markup;
      if(tone) {
        field.hidden=!['Cor de fundo','Borda do cartão'].includes(label);
        stage.dataset.tone=field.hidden?'':tone.value;
      }
      status.textContent='';
    }
    choice.onchange=draw;
    stage.onclick=event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-example-dismiss')){
        button.closest('.action-close-surface, .action-tile').hidden=true;
        choice.focus();
        status.textContent='Exemplo dispensado.';
      }else if(button.hasAttribute('data-example-search')){
        const value=stage.querySelector('input').value.trim();
        status.textContent=value?'Protocolo fictício: '+value+'.':'Informe o protocolo.';
      }else if(button.dataset.exampleCommand){
        status.textContent='Ação fictícia: '+button.dataset.exampleCommand+'.';
      }
    };
    draw();
    return;
  }

  view.insertAdjacentHTML('beforeend',card('Variações do diálogo',`
    <section class="action-dialog-examples" aria-label="Variações do diálogo">
      <label>Comportamento <select id="action-dialog-mode">
        <option value="normal">Fechamento padrão</option><option value="static">Fundo estático</option>
        <option value="context">Dica e popover</option><option value="long">Conteúdo longo</option>
      </select></label>
      ${action('Abrir diálogo de exemplo','id="action-dialog-open"')}
      <dialog id="action-dialog" aria-labelledby="action-dialog-title">
        <h2 id="action-dialog-title">Conferir demonstração</h2>
        <div class="action-dialog-content"></div>
        <form method="dialog"><button class="btn secondary" autofocus>Fechar demonstração</button></form>
      </dialog>
    </section>`));
  const root=view.querySelector('.action-dialog-examples');
  const trigger=root.querySelector('#action-dialog-open');
  const mode=root.querySelector('select');
  const dialog=root.querySelector('dialog');
  const content=dialog.querySelector('.action-dialog-content');
  trigger.onclick=()=>{
    const value=mode.value;
    const contextual=`<div class="ui-tooltip-host">${action('Conferir dica','aria-describedby="action-dialog-tip"')}
      <span id="action-dialog-tip" role="tooltip" class="ui-tooltip">Dados de demonstração.</span></div>
      ${action('Abrir contexto','popovertarget="action-dialog-popover"')}
      <div popover id="action-dialog-popover"><p>Confira as informações antes de confirmar.</p></div>`;
    content.innerHTML=value==='context'?contextual:value==='long'
      ?Array.from({length:16},(_,i)=>`<p>Etapa ${i+1} da conferência fictícia.</p>`).join('')
      :'<p>Confira os dados antes de fechar o diálogo.</p>';
    content.toggleAttribute('tabindex',value==='long');
    if(value==='long'){
      content.tabIndex=0;
      content.setAttribute('role','region');
      content.setAttribute('aria-label','Etapas da conferência');
    }else{
      content.removeAttribute('role');
      content.removeAttribute('aria-label');
    }
    const tooltip=content.querySelector('.ui-tooltip-host');
    if(tooltip){
      tooltip.onkeydown=event=>{
        if(event.key==='Escape' && !tooltip.classList.contains('ui-tip-dismissed')){
          event.preventDefault();
          tooltip.classList.add('ui-tip-dismissed');
        }
      };
      tooltip.onfocusout=tooltip.onpointerleave=()=>tooltip.classList.remove('ui-tip-dismissed');
    }
    dialog.setAttribute('closedby',value==='static'?'none':'any');
    dialog.showModal();
    content.scrollTop=0;
  };
  dialog.addEventListener('cancel',event=>{if(mode.value==='static')event.preventDefault();});
  dialog.addEventListener('close',()=>{if(trigger.isConnected)trigger.focus();});
}
