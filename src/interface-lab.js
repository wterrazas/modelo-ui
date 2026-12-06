function banparaInterfaceLab(view,page,{card,escape,read,save,normalize,pages}) {
  if (page.id.startsWith('nav-')) {
    banparaNavigationLab(view,page,{card});
    return;
  }
  const media=[
    {name:'Série mensal',file:'graficos.png',alt:'Gráfico de linhas com filtro de período e de série',route:'grafico-linhas'},
    {name:'Revisão de formulário',file:'formularios.png',alt:'Resumo do formulário em etapas no celular',route:'wizard'},
    {name:'Revisão de pedido',file:'pedidos.png',alt:'Tabela de itens e total de um pedido demonstrativo',route:'finalizar-pedido'}
  ];
  const sections=[['Visão geral','Consulte os fluxos e componentes disponíveis no catálogo.','catalogo'],
    ['Operações','Acompanhe a fila de trabalho e o andamento dos chamados.','chamados-cards'],
    ['Indicadores','Inspecione os valores mensais e exporte os dados do gráfico.','grafico-linhas']];
  const teams=[['AT','Atendimento'],['OP','Operações'],['TE','Tecnologia']];
  const button=(label,attributes='')=>`<button class="btn" type="button" ${attributes}>${label}</button>`;
  const field=(label,control)=>`<label class="lab-field"><span>${label}</span>${control}</label>`;
  const link=(label,id)=>`<a href="#/${id}">${label}</a>`;
  const image=item=>`<img src="media/${item.file}" alt="${item.alt}" decoding="async">`;
  const figure=item=>`<figure class="ui-figure">${image(item)}<figcaption>${item.name} · ${link('Abrir demonstração',item.route)}</figcaption></figure>`;
  const badges=teams.map(([initials,name])=>`<span class="ui-avatar" aria-hidden="true">${initials}</span><span>${name}</span>`);
  const variants = (title, entries) => field(title, `<select data-ui-variant>${entries.map(([value, label]) =>
    `<option value="${value}">${label}</option>`).join('')}</select>`);
  const avatarSamples = [
    ['circular','Circular','AT'], ['square','Quadrado','OP'], ['soft','Suave','TE'],
    ['content','Foto',''], ['name','Iniciais do nome','MG'], ['emoji','Emoji','🙂'],
    ['status','Status online','OP']
  ];
  const outlineSections=page.id==='indice-rolagem' ? [
    ...sections,['Preferências','Personalize as opções da demonstração.','preferencias']
  ] : sections;
  const placements=[['top','Acima'],['right','À direita'],['bottom','Abaixo'],['left','À esquerda']];
  const outlineContent=()=>outlineSections.map(([title,desc,route],i)=>`<section id="ui-section-${i}" tabindex="-1">
    <h3>${title}</h3>${page.id==='ancoras'? `<a href="#/ancoras#ui-section-${i}">Link para ${title}</a>`:''}<p>${desc}</p>${link('Abrir '+title.toLowerCase(),route)}</section>`).join('');
  const outlineLinks=()=>outlineSections.map(([title],i)=>button(title,`data-ui-scroll="${i}"`)).join('');
  const video=`<video class="ui-video" controls playsinline preload="metadata" poster="media/graficos.png">
    <source src="media/catalogo.webm" type="video/webm"><track src="media/catalogo.vtt" kind="captions" srclang="pt-BR" label="Português" default>`
    +'<a href="media/catalogo.webm">Baixar vídeo de demonstração</a></video>';
  const providers = {
    youtube: {label:'YouTube', embed:'https://www.youtube-nocookie.com/embed/bTqVqk7FSmY', watch:'https://www.youtube.com/watch?v=bTqVqk7FSmY'},
    vimeo: {label:'Vimeo', embed:'https://player.vimeo.com/video/76979871?dnt=1', watch:'https://vimeo.com/76979871'}
  };
  const providerControls=ids=>`<fieldset><legend>Players externos</legend>
    <div class="library-row">${ids.map(id=>button('Carregar '+providers[id].label,`data-ui-video-provider="${id}" aria-controls="ui-provider-frame"`)).join('')}</div>
    <div id="ui-provider-frame" hidden></div></fieldset>`;
  const status='<p id="ui-status" role="status"></p>';
  const carousel=(touch)=>`${variants('Variante do carrossel', touch
    ? [['thumb','Com miniaturas'],['default','Sem miniaturas'],['dots','Sem setas'],['swipe','Somente gestos e teclado'],['continuous','Sequência sem controles de posição']]
    : [['default','Básico'],['styled','Com indicadores'],['caption','Com legendas'],['fade','Com transição gradual']])}
    <section class="ui-carousel" aria-label="Demonstrações em destaque" aria-roledescription="carrossel" data-touch="${touch}">
    <div class="library-row">${button('Anterior','id="ui-carousel-prev"')}${button('Próximo','id="ui-carousel-next"')}</div>
    ${button('Iniciar rotação',`id="ui-carousel-rotate" ${touch?'hidden':''}`)}
    <div id="ui-slide" tabindex="0" role="group" aria-label="Slide atual"></div>
    <div id="ui-carousel-positions" class="library-row" role="group" aria-label="Ir para um slide" hidden></div>${status}</section>`;
  const screens={
    ancoras:()=>`<div class="library-row">${sections.map(([title],i)=>
      `<a href="#/ancoras#ui-section-${i}" data-ui-scroll="${i}">${title}</a>`).join('')}</div><div class="ui-outline">${outlineContent()}</div>`,
    'indice-rolagem':()=>`<div class="library-row" role="group" aria-label="Seções da prévia">${outlineLinks()}</div>
      <div class="ui-outline ui-scrollspy" tabindex="0" role="region" aria-label="Conteúdo com rolagem">${outlineContent()}</div>`,
    'icones-animados':()=>`${variants('Animação do ícone',[['standard','Rotação'],['loading','Carregamento'],['featured','Destaque']])}
      <div class="library-row"><label>Cor do ícone <select id="ui-motion-tone"><option value="standard">Primária</option><option value="success">Sucesso</option><option value="danger">Perigo</option></select></label>
      <label>Duração <select id="ui-motion-duration"><option value="default">Da variante</option><option value="500">Meio segundo</option><option value="2000">Dois segundos</option></select></label></div><div class="library-row"><span class="ui-animation" id="ui-animation" data-ui-variant-target="standard" aria-hidden="true">↻</span>
      ${button('Animar ícone','id="ui-animate"')}${button('Parar animação','id="ui-stop" disabled')}</div>${status}`,
    'fundos-componentes':()=>`${field('Fundo','<select id="ui-surface"><option value="plain">Superfície padrão</option><option value="soft">Tonalidade suave</option><option value="gradient">Gradiente</option><option value="image">Imagem</option><option value="video">Vídeo</option></select>')}
      <div class="ui-surface" id="ui-surface-preview"><h3>Canal de atendimento</h3><p>Revise o conteúdo da seção antes de publicá-la.</p>
      <video id="ui-background-video" src="media/catalogo.webm" muted playsinline loop preload="none" hidden aria-hidden="true"></video>
      ${button('Reproduzir vídeo de fundo','id="ui-background-play" hidden')}${link('Abrir central de suporte','chamados-cards')}</div>`,
     'barra-inferior':()=>`${variants('Exibição da barra',[['basic','Sempre disponível'],['triggered','Acionada por botão'],['scroll','Acionada pela rolagem']])}
      <div class="library-row">${button('Mostrar atalhos','id="ui-bottom-toggle" aria-expanded="false" aria-controls="ui-bottom-bar" hidden')}
      <label><input type="checkbox" id="ui-bottom-compact"> Somente em tela estreita</label></div>
      <div class="library-row" id="ui-bottom-options" hidden><label>Limite da janela <select id="ui-bottom-breakpoint">
        <option value="0">Todas as larguras</option>${[576,768,992,1200,1400].map(width=>`<option value="${width}">${width} px</option>`).join('')}</select></label>
      <label>Antecipação <select id="ui-bottom-offset"><option value="0">0 px</option><option value="40">40 px</option></select></label></div>
      <div class="ui-preview-shell"><div id="ui-bottom-scroll">
      <section id="ui-bottom-anchor"><h3>Atalhos no rodapé</h3><p>Use a barra para navegar entre as áreas da demonstração.</p></section>
      <section id="ui-bottom-content" hidden><h3>Fila de atendimento</h3><p>Percorra a prévia para tirar o cabeçalho da área visível.</p></section></div>
      <nav id="ui-bottom-bar" class="library-row ui-bottom" aria-label="Atalhos inferiores">${link('Início','catalogo')}${link('Atividade','atividade-social')}${link('Conta','perfil')}</nav></div>`,
    trilha:()=>`${field('Nível da navegação','<select id="ui-crumb-level"><option>Visão geral</option><option>Relatórios</option><option>Exportação</option></select>')}
      ${field('Separador da trilha','<select id="ui-crumb-divider"><option value="slash">Barra</option><option value="chevron">Divisor textual</option><option value="svg">Divisor SVG</option></select>')}
      <nav aria-label="Trilha demonstrativa" id="ui-crumbs"></nav>`,
    'calendario-componente':()=>`${field('Visualização do calendário','<select id="ui-calendar-mode"><option value="month">Mês</option><option value="agenda">Agenda da semana</option></select>')}
      <div class="library-row">${button('Hoje','id="ui-calendar-today"')}${button('Mês anterior','id="ui-month-prev"')}<strong id="ui-month" role="status"></strong>
      ${button('Próximo mês','id="ui-month-next"')}</div><div class="library-calendar ui-calendar" id="ui-days"></div><ul id="ui-calendar-agenda" hidden></ul><div id="ui-calendar-month-event" hidden></div>
      <dialog id="ui-calendar-event" aria-labelledby="ui-calendar-event-title">
      <h2 id="ui-calendar-event-title">Conferência de solicitações</h2><p id="ui-calendar-event-date"></p>
      <p>Atendimento · 10h às 10h30</p><a href="#/calendario">Abrir agenda completa</a>
      <form method="dialog"><button class="btn secondary" autofocus>Fechar compromisso</button></form></dialog>${status}`,
    carrossel:()=>carousel(false),
    'carrossel-toque':()=>carousel(true),
    'aviso-cookies':()=>`<p>Escolha se a demonstração pode guardar uma preferência opcional neste navegador.</p>
      <div class="ui-surface" id="ui-consent"><h3>Preferência local</h3><p>A escolha pode ser alterada a qualquer momento.</p>
      <div class="library-row">${button('Apenas essenciais','data-consent="essential"')}${button('Aceitar preferência opcional','data-consent="optional"')}</div></div>
      ${button('Alterar escolha','id="ui-consent-edit" hidden')}${status}
      <fieldset class="library-stack"><legend>Configurar aviso temporário</legend>
      <label><input type="checkbox" id="ui-consent-auto"> Exibir automaticamente</label>
      <label>Atraso <select id="ui-consent-delay"><option value="0">Imediato</option><option value="3000">3 segundos</option></select></label>
      <label><input type="checkbox" id="ui-consent-once"> Mostrar uma vez até expirar</label>
      <label>Expiração <select id="ui-consent-expiry"><option value="10000">10 segundos</option><option value="7200000">2 horas</option></select></label>
      <div class="library-row">${button('Iniciar cenário','id="ui-consent-start"')}${button('Alternar aviso temporário','id="ui-consent-toggle" aria-expanded="false" aria-controls="ui-consent-preview"')}</div>
      <div class="ui-surface" id="ui-consent-preview" hidden><h3>Aviso de armazenamento</h3>
      <p>Este cenário ilustra quando o aviso aparece e quando pode voltar a aparecer.</p><div class="library-row">
      ${button('Entendi','data-dismiss-consent')}${button('Fechar aviso','data-dismiss-consent')}</div></div>
      <p id="ui-consent-preview-status" role="status"></p></fieldset>`,
    'contador-animado':()=>`<div class="ui-surface"><h3>Valor demonstrativo</h3><output class="library-stat" id="ui-count" aria-hidden="true">0</output></div>
      <label for="ui-count-format">Formato</label> <select id="ui-count-format"><option value="integer">Número inteiro</option><option value="decimal">Decimal</option><option value="currency">Valor em reais</option><option value="slow">Duração de 10 segundos</option><option value="ungrouped">Sem separador de milhares</option><option value="space">Espaço entre milhares</option><option value="suffix">Sufixo mil</option></select>
      ${button('Iniciar contagem','id="ui-count-start"')}${status}`,
    'plugins-legados':()=>`<div class="library-row">${button('Inicializar demonstração','id="ui-init"')}${button('Desativar demonstração','id="ui-disable" disabled')}</div>
      <details id="ui-legacy-target" hidden><summary>Conteúdo inicializado</summary><p>O painel pode ser aberto pelo teclado.</p></details>
      ${variants('Variante da tabela',[
        ['default','Padrão'],['simple','Paginação simples'],['number','Páginas numeradas'],['scroll','Rolagem vertical'],['fixed','Coluna fixa']])}
      <div class="ui-legacy-scroll library-table" tabindex="0" role="region" aria-label="Tabela de solicitações" data-ui-variant-target="default">
        <table><caption>Solicitações fictícias</caption><thead><tr><th scope="col">Protocolo</th><th scope="col">Área</th>
        <th scope="col">Responsável</th><th scope="col">Situação</th></tr></thead><tbody id="ui-legacy-rows"></tbody></table></div>
      <div class="library-row" id="ui-legacy-pages" hidden>
        ${button('Página anterior','id="ui-legacy-prev"')}${button('Próxima página','id="ui-legacy-next"')}
        ${field('Número da página','<select id="ui-legacy-page"><option>1</option><option>2</option><option>3</option></select>')}
      </div>${status}
      ${field('Área principal',`<select id="ui-legacy-single">${teams.map(([,name])=>`<option>${name}</option>`).join('')}</select>`)}
      ${field('Áreas participantes',`<select id="ui-legacy-multiple" multiple size="3">${teams.map(([,name])=>`<option>${name}</option>`).join('')}</select>`)}
      <p id="ui-legacy-selection" role="status"></p>`,
    'lista-grupo':()=>`${variants('Variante da lista', [['basic','Básica'],['active','Item ativo'],['flush','Sem bordas externas'],['badge','Com contadores'],['background','Com fundo'],['links','Com links']])}
      <ul class="ui-list-variants" data-ui-variant-target="basic"></ul><div class="ui-group-list">${sections.map(([title],i)=>button(title,`data-ui-item="${i}" aria-pressed="${i===0}"`)).join('')}</div>
      <div class="ui-surface" id="ui-group-content"></div>`,
    avatar:()=>`${field('Tamanho','<select id="ui-avatar-size"><option value="small">Pequeno</option><option value="medium" selected>Médio</option><option value="large">Grande</option><option value="xl">Extra grande</option><option value="2xl">2XL</option><option value="3xl">3XL</option><option value="4xl">4XL</option><option value="5xl">5XL</option></select>')}
      ${variants('Espaçamento dos avatares', [['regular','Regular'],['dense','Compacto']])}
      <ul class="ui-avatar-group" id="ui-avatar-group" data-ui-variant-target="regular" data-size="medium">${badges.map((badge,index)=>`<li title="${teams[index][1]}">${badge}</li>`).join('')}</ul>
      <ul class="ui-avatar-group" aria-label="Formatos de avatar">${avatarSamples.map(([variant,title,mark])=>
        `<li><span class="ui-avatar" data-avatar="${variant}" aria-hidden="true">${variant==='content'?image(media[0]):mark}</span><span>${title}</span></li>`).join('')}</ul>`,
    figuras:()=>`${variants('Alinhamento da legenda',[['start','Início'],['center','Centro'],['end','Fim']])}
      <div class="ui-caption-variant" data-ui-variant-target="start">${figure(media[0])}</div>`,
    'imagem-revelacao':()=>`${variants('Imagem da prévia',[['0',media[0].name],['1',media[1].name]])}
      ${field('Conteúdo revelado','<select id="ui-reveal-mode"><option value="details">Informações</option><option value="image">Imagem alternativa</option></select>')}
      <div class="ui-reveal"><div id="ui-reveal-image">${image(media[0])}
      <div class="ui-reveal-panel" id="ui-reveal-panel" hidden></div></div>
      ${button('Mostrar informações','id="ui-reveal-toggle" aria-expanded="false" aria-controls="ui-reveal-panel"')}</div>`,
    imagens:()=>`${field('Encaixe','<select id="ui-image-fit"><option value="contain">Imagem inteira</option><option value="cover">Preencher área</option></select>')}
      ${variants('Apresentação da imagem',[['responsive','Responsiva'],['thumbnail','Miniatura'],['start','À esquerda'],['center','Centralizada'],['end','À direita']])}
      <div class="ui-responsive-photo" id="ui-image-preview" data-ui-variant-target="responsive">${image(media[2])}<p>Acompanhe as etapas de revisão do pedido e consulte os valores antes de confirmar. A imagem permanece no espaço disponível e acompanha o alinhamento escolhido.</p></div>`,
    'galeria-modal':()=>`<div class="library-row">${media.map((item,i)=>button('Ampliar '+item.name,`data-ui-gallery="${i}"`)).join('')}</div>
      ${button(image(media[0]), 'data-ui-gallery="0" aria-label="Ampliar imagem individual" data-ui-gallery-single')}
      <dialog id="ui-gallery" aria-labelledby="ui-gallery-title"><h3 id="ui-gallery-title">Imagem ampliada</h3>
      <div id="ui-gallery-pane"></div><form method="dialog"><button class="btn secondary">Fechar galeria</button></form></dialog>`,
    esqueleto:()=>`${variants('Largura',[['100','Larga'],['75','Média'],['50','Estreita']])}
      ${field('Conteúdo da consulta','<select id="ui-skeleton-content"><option value="lines">Linhas</option><option value="card">Cartão com imagem</option></select>')}
      ${field('Cor','<select id="ui-skeleton-color"><option value="neutral">Neutra</option><option value="accent">Destaque</option><option value="secondary">Secundária</option><option value="success">Sucesso</option><option value="danger">Perigo</option><option value="warning">Atenção</option><option value="info">Informação</option><option value="light">Clara</option><option value="dark">Escura</option></select>')}
      ${field('Tamanho','<select id="ui-skeleton-size"><option value="regular">Padrão</option><option value="small">Pequeno</option><option value="large">Grande</option><option value="extra-small">Extra pequeno</option></select>')}
      <label><input id="ui-skeleton-motion" type="checkbox"> Animar durante a consulta</label>
      ${field('Efeito da animação','<select id="ui-skeleton-effect"><option value="glow">Brilho</option><option value="wave">Onda</option></select>')}${button('Simular carregamento','id="ui-skeleton-start"')}<div class="ui-surface" id="ui-skeleton-area" data-ui-variant-target="100">Nenhuma consulta iniciada.</div>${status}`,
    popover:()=>`${button('Ver contexto do registro','popovertarget="ui-popover"')}<div popover id="ui-popover" class="ui-popover">
      <h3>Registro demonstrativo</h3><p>Este registro pertence à fila de atendimento.</p>
      ${button('Fechar contexto','popovertarget="ui-popover" popovertargetaction="hide"')}</div>
      <div class="library-row ui-placement-controls">${placements.map(([side,label])=>
        `${button(label,`popovertarget="ui-popover-${side}" data-ui-placement="${side}" style="anchor-name:--ui-pop-${side}"`)}
          <div popover id="ui-popover-${side}" class="ui-popover ui-positioned-popover" data-ui-placement="${side}" style="position-anchor:--ui-pop-${side}"><p>Detalhes do registro ${label.toLocaleLowerCase('pt-BR')}.</p>
          ${button('Fechar detalhes',`popovertarget="ui-popover-${side}" popovertargetaction="hide"`)}</div>`).join('')}</div>`,
    'busca-componente':()=>`<form role="search" aria-label="Busca de demonstrações">
      ${field('Buscar no catálogo','<input type="search" id="ui-search" placeholder="Ex.: gráfico" aria-controls="ui-search-panel">')}
      ${button('Limpar busca','id="ui-search-clear" disabled')}${button('Fechar resultados','id="ui-search-dismiss" hidden')}</form>
      ${status}<div id="ui-search-panel" hidden><div id="ui-results" aria-label="Resultados da busca"></div></div>`,
    'lista-ordenavel':()=>`<div class="library-grid" id="ui-sort-groups">
      <section><h3 id="ui-sort-pending">Pendentes</h3><ol id="ui-sort-list" class="ui-sort-list" data-sort-group="0" aria-labelledby="ui-sort-pending"></ol></section>
      <section><h3 id="ui-sort-ready">Em revisão</h3><ol class="ui-sort-list" data-sort-group="1" aria-labelledby="ui-sort-ready"></ol></section>
    </div>${status}`,
    dicas:()=>`<div class="library-row ui-tooltip-area">${[
      ['a','Indicador A','top','Chamados abertos no período.'],
      ['b','Indicador B','right','Chamados resolvidos no período.'],
      ['c','Indicador C','bottom','Demandas recebidas no mês.'],
      ['d','Indicador D','left','Demandas em revisão.'],
      ['html','Dica formatada','bottom','<em>Prazo</em> em <strong>dias úteis</strong>.']
    ].map(([id,label,placement,tip])=>`<div class="ui-tooltip-host" data-ui-placement="${placement}">
      ${button(label,`aria-describedby="ui-tip-${id}" style="anchor-name:--ui-tip-${id}"`)}<span style="position-anchor:--ui-tip-${id}" class="ui-tooltip" id="ui-tip-${id}" role="tooltip">${tip}</span></div>`).join('')}</div>`,
    'texto-animado':()=>`<div class="ui-surface"><p id="ui-typed"></p></div>
      <div class="library-row">${button('Mostrar próxima frase','id="ui-typed-next"')}${button('Parar animação','id="ui-typed-stop"')}${button('Iniciar rotação','id="ui-typed-play" hidden')}</div>${status}`,
    'video-incorporado':()=>`<div class="ui-video-frame">${video}</div><details><summary>Descrição das cenas</summary><ol>${media.map(item=>`<li>${item.alt}</li>`).join('')}</ol></details>
      ${providerControls(['youtube'])}${status}`,
    'video-controles':()=>`${video}<div class="library-row">${button('Reproduzir','id="ui-video-play"')}${button('Voltar ao início','id="ui-video-restart"')}
      ${field('Velocidade','<select id="ui-video-speed"><option value="1">Normal</option><option value="0.75">0,75×</option><option value="1.5">1,5×</option></select>')}</div>
      ${providerControls(Object.keys(providers))}${status}`
  };
  view.insertAdjacentHTML('beforeend',card('Demonstração',`<div class="lab ui-interface">${screens[page.id]()}</div>`));
  const root=view.querySelector('.ui-interface');
  const $=selector=>root.querySelector(selector);
  const all=selector=>[...root.querySelectorAll(selector)];
  const variant = $('[data-ui-variant]');
  if (variant) variant.onchange = () => {
    const target = $('[data-ui-variant-target]');
    if (target) target.dataset.uiVariantTarget = variant.value;
  };
  const announce=message=>{$('#ui-status').textContent=message;};
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motions={
    ancoras:sectionNavigation,
    'indice-rolagem':sectionNavigation,
    'icones-animados'() {
      const icon=$('#ui-animation'), start=$('#ui-animate'), stop=$('#ui-stop');
      variant.onchange = () => {
        icon.dataset.uiVariantTarget = variant.value;
        icon.textContent = {standard:'↻',loading:'◌',featured:'✦'}[variant.value];
      };
      const tone=$('#ui-motion-tone'), duration=$('#ui-motion-duration');
      tone.onchange=()=>{icon.dataset.tone=tone.value;};
      duration.onchange=()=>{
        icon.style.animationDuration=duration.value==='default'?'':duration.value+'ms';
      };
      start.onclick=()=>{
        if(reduced()) {announce('A preferência por movimento reduzido está ativa.');return;}
        icon.classList.add('ui-spinning');
        stop.disabled=false;
        announce('Animação em andamento.');
      };
      stop.onclick=()=>{icon.classList.remove('ui-spinning');start.focus();stop.disabled=true;announce('Animação parada.');};
    },
    'fundos-componentes'() {
      const surface = $('#ui-surface-preview');
      const control = $('#ui-background-play');
      const video = $('#ui-background-video');
      $('#ui-surface').onchange = event => {
        const mode = event.target.value;
        surface.dataset.surface = mode;
        control.hidden = video.hidden = mode !== 'video';
        if (mode==='video' && !reduced()) void playVideo();
        else video.pause();
      };
      async function playVideo() {
        if (!video.paused) { video.pause(); return; }
        try { await video.play(); }
        catch { control.textContent = 'Tentar reproduzir vídeo de fundo'; }
      }
      control.onclick = playVideo;
      video.onplay = () => { control.textContent = 'Pausar vídeo de fundo'; };
      video.onpause = () => { control.textContent = 'Reproduzir vídeo de fundo'; };
    },
    'barra-inferior'() {
      const toggle = $('#ui-bottom-toggle'), nav = $('#ui-bottom-bar'), compact = $('#ui-bottom-compact');
      const area = $('#ui-bottom-scroll'), target = $('#ui-bottom-anchor'), content = $('#ui-bottom-content');
      const options = $('#ui-bottom-options'), breakpoint = $('#ui-bottom-breakpoint'), offset = $('#ui-bottom-offset');
      let open = false;
      function render() {
        const scrollMode=variant.value==='scroll';
        const manual=variant.value==='triggered';
        toggle.hidden=!manual;
        toggle.setAttribute('aria-expanded',String(open));
        toggle.textContent=open?'Ocultar atalhos':'Mostrar atalhos';
        const limit=Number(breakpoint.value);
        const targetPassed=target.getBoundingClientRect().bottom<=area.getBoundingClientRect().top+Number(offset.value);
        nav.hidden=manual ? !open : scrollMode && (!targetPassed || (limit>0 && innerWidth>=limit));
        nav.classList.toggle('ui-bottom-compact',compact.checked);
      }
      variant.onchange=()=>{
        const scrollMode=variant.value==='scroll';
        open=false;
        options.hidden=content.hidden=!scrollMode;
        area.classList.toggle('ui-bottom-scrollable',scrollMode);
        area.tabIndex=scrollMode?0:-1;
        if(scrollMode){
          area.setAttribute('role','region');
          area.setAttribute('aria-label','Prévia com rolagem da barra inferior');
        } else {
          area.removeAttribute('role');
          area.removeAttribute('aria-label');
        }
        area.scrollTop=0;
        render();
      };
      compact.onchange=breakpoint.onchange=offset.onchange=render;
      toggle.onclick=()=>{open=!open;render();};
      area.onscroll=render;
      const resizeListener=new AbortController();
      window.addEventListener('resize',render,{signal:resizeListener.signal});
      window.addEventListener('hashchange',()=>resizeListener.abort(),{once:true});
    },
    trilha() {
      const select=$('#ui-crumb-level'), divider=$('#ui-crumb-divider');
      const draw=()=>{
        const current=select.selectedIndex;
        const labels=['Visão geral','Relatórios','Exportação'];
        const routes=['catalogo','relatorios-suporte'];
        const separators={slash:'/',chevron:'›',svg:'<svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'};
        $('#ui-crumbs').innerHTML=`<ol class="ui-crumbs">${labels.slice(0,current+1).map((label,index)=>
          `<li>${index>0?`<span class="ui-crumb-separator" aria-hidden="true">${separators[divider.value]}</span>`:''}${index===current?`<span aria-current="page">${label}</span>`:link(label,routes[index])}</li>`).join('')}</ol>`;
      };
      select.onchange=divider.onchange=draw;
      draw();
    },
    'calendario-componente'() {
      const today=new Date();
      let shown=new Date(today.getFullYear(),today.getMonth(),1);
      let selected=today;
      const mode = $('#ui-calendar-mode');
      const agenda = $('#ui-calendar-agenda');
      const grid = $('#ui-days');
      const monthEvent = $('#ui-calendar-month-event');
      const dialog = $('#ui-calendar-event');
      $('#ui-calendar-today').onclick=()=>{
        selected=new Date();
        shown=new Date(selected.getFullYear(),selected.getMonth(),1);
        draw();
      };
      let eventTrigger;
      dialog.onclose = () => { if (eventTrigger?.isConnected) eventTrigger.focus(); };
      agenda.onclick = monthEvent.onclick = event => {
        const control = event.target.closest('[data-calendar-event]');
        if (!control) return;
        eventTrigger = control;
        $('#ui-calendar-event-date').textContent = dateLabel.format(selected);
        dialog.showModal();
      };
      const dateLabel=new Intl.DateTimeFormat('pt-BR',{dateStyle:'full'});
      const monthLabel=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'});
      function draw() {
        $('#ui-month').textContent=monthLabel.format(shown);
        const last=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate();
        agenda.hidden = mode.value === 'month';
        grid.hidden = !agenda.hidden;
        const eventControl=button('Abrir conferência de solicitações','data-calendar-event');
        agenda.innerHTML=`<li>${dateLabel.format(selected)} · 10h ${eventControl}</li>`;
        const sameMonth=selected.getFullYear()===shown.getFullYear() && selected.getMonth()===shown.getMonth();
        monthEvent.hidden=!agenda.hidden || !sameMonth || selected.getDate()!==10;
        monthEvent.innerHTML=`<p>${dateLabel.format(selected)} · 10h ${eventControl}</p>`;
        grid.innerHTML=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(day=>`<span>${day}</span>`).join('')+
          '<span></span>'.repeat(shown.getDay())+Array.from({length:last},(_,i)=>{
            const date=new Date(shown.getFullYear(),shown.getMonth(),i+1);
            return button(i+1,`data-ui-day="${i+1}" aria-pressed="${date.toDateString()===selected.toDateString()}" aria-label="${dateLabel.format(date)}${i===9?' · conferência de solicitações':''}" ${i===9?'data-calendar-mark':''}`);
          }).join('');
        announce('Data escolhida: '+dateLabel.format(selected)+'.');
      }
      $('#ui-days').onclick=event=>{
        const item=event.target.closest('[data-ui-day]');
        if (!item) return;
        selected=new Date(shown.getFullYear(),shown.getMonth(),Number(item.dataset.uiDay));
        draw();
        $('[data-ui-day][aria-pressed=true]').focus();
      };
      for(const [selector,step] of [['#ui-month-prev',-1],['#ui-month-next',1]]) $(selector).onclick=()=>{
        if (mode.value === 'month') shown = new Date(shown.getFullYear(),shown.getMonth()+step,1);
        else {
          selected = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate()+7*step);
          shown = new Date(selected.getFullYear(), selected.getMonth(), 1);
        }
        draw();
      };
      mode.onchange = () => {
        const monthly = mode.value === 'month';
        $('#ui-month-prev').textContent = monthly ? 'Mês anterior' : 'Semana anterior';
        $('#ui-month-next').textContent = monthly ? 'Próximo mês' : 'Próxima semana';
        shown = new Date(selected.getFullYear(), selected.getMonth(), 1);
        draw();
      };
      draw();
    },
    carrossel:carouselControls,
    'carrossel-toque':carouselControls,
    'aviso-cookies'() {
      let choice=read('ui-storage-choice','');
      const panel=$('#ui-consent'), edit=$('#ui-consent-edit');
      function draw() {
        panel.hidden=Boolean(choice);
        edit.hidden=!choice;
        announce(choice==='optional'?'Preferência opcional aceita.':choice==='essential'?'Apenas armazenamento essencial.':'Selecione uma preferência.');
      }
      for(const control of all('[data-consent]')) control.onclick=()=>{
        if(!save('ui-storage-choice',control.dataset.consent)) return;
        choice=control.dataset.consent;
        draw();edit.focus();
      };
      edit.onclick=()=>{panel.hidden=false;edit.hidden=true;$('[data-consent]').focus();};
      const preview=$('#ui-consent-preview'), toggle=$('#ui-consent-toggle');
      const previewStatus=$('#ui-consent-preview-status');
      const once=$('#ui-consent-once');
      let timer;
      let hiddenUntil=read('ui-consent-preview-expiry',0);
      function showPreview(open, message) {
        preview.hidden=!open;
        toggle.setAttribute('aria-expanded',String(open));
        previewStatus.textContent=message;
      }
      function showIfAvailable() {
        if(once.checked && Date.now()<hiddenUntil){
          showPreview(false,'O aviso continua dispensado até expirar.');
          return;
        }
        showPreview(true,'Aviso exibido.');
      }
      $('#ui-consent-start').onclick=()=>{
        clearTimeout(timer);
        const automatic=$('#ui-consent-auto').checked;
        showPreview(false,automatic?'Aguardando exibição automática.':'Use o botão para exibir o aviso.');
        if(automatic)timer=setTimeout(showIfAvailable,Number($('#ui-consent-delay').value));
      };
      toggle.onclick=()=>{
        clearTimeout(timer);
        if(preview.hidden)showIfAvailable();
        else showPreview(false,'Aviso ocultado.');
      };
      for(const control of all('[data-dismiss-consent]')) control.onclick=()=>{
        if(once.checked) {
          hiddenUntil=Date.now()+Number($('#ui-consent-expiry').value);
          save('ui-consent-preview-expiry',hiddenUntil);
        }
        showPreview(false,'Aviso dispensado.');
        toggle.focus();
      };
      window.addEventListener('hashchange',()=>clearTimeout(timer),{once:true});
      draw();
    },
    'contador-animado'() {
      const output=$('#ui-count'), format=$('#ui-count-format'), control=$('#ui-count-start');
      const options={
        integer:{target:36487},
        decimal:{target:36.48,style:{minimumFractionDigits:2,maximumFractionDigits:2}},
        currency:{target:36487,style:{style:'currency',currency:'BRL'}},
        slow:{target:23542,duration:10000},
        ungrouped:{target:36487,style:{useGrouping:false}},
        space:{target:36487,separator:' '},
        suffix:{target:36.487,style:{minimumFractionDigits:2,maximumFractionDigits:2},suffix:' mil'}
      };
      const formatter=({style,separator,suffix=''})=>{
        const number=new Intl.NumberFormat('pt-BR',style);
        return value=>number.formatToParts(value).map(part=>
          part.type==='group' && separator!==undefined ? separator : part.value).join('')+suffix;
      };
      format.onchange=()=>{
        output.textContent=formatter(options[format.value])(0);
        announce('');
      };
      control.onclick=()=>{
        const option=options[format.value];
        const number=formatter(option);
        const start=performance.now();
        const reduce=reduced();
        control.disabled=format.disabled=true;
        function frame(timestamp) {
          if(!root.isConnected) return;
          const fraction=reduce?1:Math.min((timestamp-start)/(option.duration ?? 650),1);
          output.textContent=number(option.target*fraction);
          if(fraction<1) requestAnimationFrame(frame);
          else {
            control.disabled=format.disabled=false;
            announce('Contagem concluída: '+number(option.target)+'.');
          }
        }
        requestAnimationFrame(frame);
      };
    },
    'plugins-legados'() {
      const initialized = $('#ui-legacy-target'), init = $('#ui-init'), stop = $('#ui-disable');
      function setInitialized(enabled) {
        initialized.hidden = !enabled;
        initialized.open = false;
        init.disabled = enabled;
        stop.disabled = !enabled;
        (enabled ? stop : init).focus();
        announce(enabled ? 'Demonstração inicializada.' : 'Demonstração desativada.');
      }
      init.onclick = () => setInitialized(true);
      stop.onclick = () => setInitialized(false);
      const target = $('.ui-legacy-scroll');
      const pager = $('#ui-legacy-pages');
      const prev = $('#ui-legacy-prev'), next = $('#ui-legacy-next'), numbered = $('#ui-legacy-page');
      let current = 0;
      const render = () => {
        const mode = variant.value;
        const paginated = ['simple','number'].includes(mode);
        const start = paginated ? current * 4 : 0;
        target.dataset.uiVariantTarget = mode;
        pager.hidden = !paginated;
        numbered.closest('label').hidden = mode !== 'number';
        numbered.selectedIndex = current;
        prev.disabled = current === 0;
        next.disabled = current === 2;
        $('#ui-legacy-rows').innerHTML = Array.from({length:paginated?4:12}, (_, i) => {
          const index = i + start;
          return `<tr><th scope="row">DEMO-${100+index}</th><td>${teams[index%teams.length][1]}</td>
            <td>Contato fictício ${index+1}</td><td>${index%2?'Concluída':'Em análise'}</td></tr>`;
        }).join('');
        announce(paginated?`Página ${current+1} de 3.`:'12 solicitações.');
      };
      variant.onchange = () => { current = 0; render(); };
      prev.onclick = () => { current--; render(); if (prev.disabled) next.focus(); };
      next.onclick = () => { current++; render(); if (next.disabled) prev.focus(); };
      numbered.onchange = () => { current = numbered.selectedIndex; render(); };
      const single = $('#ui-legacy-single'), multiple = $('#ui-legacy-multiple');
      single.onchange = multiple.onchange = () => {
        const selected = [...multiple.selectedOptions].map(item=>item.value);
        $('#ui-legacy-selection').textContent = `Principal: ${single.value}. Participantes: ${selected.join(', ') || 'nenhum'}.`;
      };
      render();
    },
    'lista-grupo'() {
      let active=0;
      function draw(index) {
        active=index;
        const [title,desc,route]=sections[index];
        $('#ui-group-content').innerHTML=`<h3>${title}</h3><p>${desc}</p>${link('Abrir seção',route)}`;
        for(const item of all('[data-ui-item]')) item.setAttribute('aria-pressed',String(Number(item.dataset.uiItem)===index));
      }
      const list = $('.ui-list-variants');
      const update = () => {
        list.dataset.uiVariantTarget = variant.value;
        list.innerHTML = sections.map(([title,,route], index) =>
          `<li${index===active?' aria-current="true"':''}>${variant.value==='links'?link(title,route):title}${variant.value==='badge'? ` <span class="badge">${index+1}</span>` : ''}</li>`).join('');
      };
      for(const item of all('[data-ui-item]')) item.onclick=()=>{draw(Number(item.dataset.uiItem));update();};
      variant.onchange = update;
      draw(0);
      update();
    },
    avatar() {$('#ui-avatar-size').onchange=event=>{$('#ui-avatar-group').dataset.size=event.target.value;};},
    'imagem-revelacao'() {
      const toggle=$('#ui-reveal-toggle'), panel=$('#ui-reveal-panel'), mode=$('#ui-reveal-mode');
      const stage=$('#ui-reveal-image');
      let pinned=false;
      function show(open){
        panel.hidden=!open;
        toggle.setAttribute('aria-expanded',String(open));
        toggle.textContent=open?'Ocultar informações':'Mostrar informações';
      }
      function update(){
        const index=Number(variant.value), item=media[index];
        stage.firstElementChild.outerHTML=image(item);
        panel.dataset.mode=mode.value;
        panel.innerHTML=mode.value==='image' ? image(media[1-index]) :
          `<strong>${item.name}</strong><p>${item.alt}</p>${link('Abrir demonstração',item.route)}`;
      }
      variant.onchange=mode.onchange=update;
      stage.onpointerenter=event=>{if(event.pointerType==='mouse') show(true);};
      stage.onpointerleave=()=>{if(!pinned && !panel.contains(document.activeElement)) show(false);};
      toggle.onclick=()=>{pinned=panel.hidden;show(pinned);};
      stage.onkeydown=event=>{if(event.key==='Escape'){pinned=false;show(false);toggle.focus();}};
      update();
    },
    imagens() {$('#ui-image-fit').onchange=event=>{$('#ui-image-preview img').style.objectFit=event.target.value;};},
    'galeria-modal'() {
      const dialog=$('#ui-gallery');
      let trigger, index;
      const draw = () => {
        const single = trigger.hasAttribute('data-ui-gallery-single');
        $('#ui-gallery-pane').innerHTML = figure(media[index]) + (single ? '' :
          `<div class="library-row">${button('Imagem anterior','data-gallery-step="-1"')}${button('Próxima imagem','data-gallery-step="1"')}</div>`);
        for (const control of all('[data-gallery-step]')) control.onclick = () => {
          const step = control.dataset.galleryStep;
          index = (index + Number(step) + media.length) % media.length;
          draw();
          $(`[data-gallery-step="${step}"]`).focus();
        };
      };
      for(const control of all('[data-ui-gallery]')) control.onclick=()=>{
        trigger=control;
        index=Number(control.dataset.uiGallery);
        draw();
        dialog.showModal();
      };
      function closeGallery(event) {
        event.preventDefault();
        dialog.close();
        if(trigger?.isConnected)trigger.focus();
      }
      dialog.oncancel=closeGallery;
      dialog.querySelector('form').onsubmit=closeGallery;
      $('#ui-gallery-pane').onclick=event=>{if(event.target.closest('a'))dialog.close();};
    },
    esqueleto() {
      const preview = $('#ui-skeleton-area');
      const update = () => {
        preview.dataset.color = $('#ui-skeleton-color').value;
        preview.dataset.size = $('#ui-skeleton-size').value;
        preview.dataset.motion = String($('#ui-skeleton-motion').checked);
        preview.dataset.effect = $('#ui-skeleton-effect').value;
      };
      for (const control of all('#ui-skeleton-color, #ui-skeleton-size, #ui-skeleton-motion, #ui-skeleton-effect')) control.onchange = update;
      update();
      $('#ui-skeleton-start').onclick=event=>{
        const control=event.currentTarget, area=$('#ui-skeleton-area');
        control.disabled=true;
        area.setAttribute('aria-busy','true');
        const isCard = $('#ui-skeleton-content').value === 'card';
        area.innerHTML = `<div class="ui-skeleton" aria-hidden="true">${isCard?'<span class="ui-skeleton-photo"></span>':''}<span></span><span></span><span></span></div>`;
        announce('Carregando registros.');
        setTimeout(()=>{
          if(!root.isConnected) return;
          area.removeAttribute('aria-busy');
          if (isCard) area.innerHTML = figure(media[0]);
          else area.textContent='Consulta concluída. 3 registros carregados.';
          announce('Registros carregados.');
          control.disabled=false;
        },650);
      };
    },
    'busca-componente'() {
      const control=$('#ui-search'), clear=$('#ui-search-clear'), dismiss=$('#ui-search-dismiss');
      const panel=$('#ui-search-panel'), results=$('#ui-results');
      const groupNames=['Visitados recentemente','Filtros sugeridos','Arquivos','Pessoas'];
      const shortcuts=[
        ['trilha','indice-rolagem'],['catalogo','chamados-cards'],['arquivos','documentacao'],['perfil','seguidores']
      ];
      const prior=read('ui-search-recent',[]);
      const recent=Array.isArray(prior) ? prior.filter(id=>typeof id==='string') : [];
      function show(open){
        panel.hidden=dismiss.hidden=!open;
      }
      function fuzzy(word,label){
        if(label.includes(word)) return true;
        if(word.length<3) return false;
        let index=0;
        for(const char of label) if(char===word[index]) index++;
        return index===word.length;
      }
      function render(){
        const term=normalize(control.value);
        clear.disabled=!control.value;
        const matches=term ? pages.filter(item=>term.split(/\s+/).every(word=>
          fuzzy(word,normalize(item.title+' '+item.group)))) : [];
        const list=items=>`<ul>${items.map(item=>`<li><a href="${item.route}" data-search-id="${item.id}">${escape(item.title)}</a></li>`).join('')}</ul>`;
        if(term) results.innerHTML=matches.length?list(matches.slice(0,12)):'<p>Nenhuma demonstração encontrada.</p>';
        else results.innerHTML=shortcuts.map((ids,i)=>{
          const entries=(i===0 && recent.length?recent:ids).map(id=>pages.find(item=>item.id===id)).filter(Boolean);
          return `<section><h3>${groupNames[i]}</h3>${list(entries)}</section>`;
        }).join('');
        announce(term?matches.length+' demonstrações encontradas.':'Demonstrações selecionadas.');
      }
      control.onfocus=control.onclick=()=>{render();show(true);};
      control.oninput=()=>{render();show(true);};
      control.form.onsubmit=event=>{event.preventDefault();results.querySelector('a')?.focus();};
      clear.onclick=()=>{control.value='';render();show(true);control.focus();};
      dismiss.onclick=()=>{control.focus();show(false);};
      root.onkeydown=event=>{
        if(event.key==='Escape' && !panel.hidden){event.preventDefault();control.focus();show(false);}
        if(event.key==='ArrowDown' && event.target===control){event.preventDefault();show(true);results.querySelector('a')?.focus();}
      };
      root.onfocusout=event=>{if(!root.contains(event.relatedTarget)) show(false);};
      results.onclick=event=>{
        const item=event.target.closest('[data-search-id]');
        if(item) save('ui-search-recent',[item.dataset.searchId,...recent.filter(id=>id!==item.dataset.searchId)].slice(0,4));
      };
      render();
    },
    'lista-ordenavel'() {
      const groups=[['Conferir dados','Analisar solicitação','Comunicar resultado','Arquivar registro'],
        ['Validar relatório','Revisar atendimento']];
      const labels=['Pendentes','Em revisão'];
      const board=$('#ui-sort-groups');
      const lists=all('[data-sort-group]');
      let drag=null, touchDrag=null;
      function render() {
        lists.forEach((list,group)=>{
          list.innerHTML=groups[group].map((item,index)=>`<li draggable="true" data-sort-item="${index}"><span data-sort-handle>${item}</span>
            <div class="library-row">
            ${button('Subir',`data-shift="-1" aria-label="Subir ${item}" ${index===0?'disabled':''}`)}
            ${button('Descer',`data-shift="1" aria-label="Descer ${item}" ${index===groups[group].length-1?'disabled':''}`)}
            ${button('Mover para '+labels[1-group],`data-transfer aria-label="Mover para ${labels[1-group]}: ${item}"`)}</div></li>`).join('');
        });
      }
      function move(from,to,direction) {
        if(from.group===to.group && from.index===to.index) return;
        if(to.index<0 || to.index>groups[to.group].length) return;
        const [item]=groups[from.group].splice(from.index,1);
        groups[to.group].splice(to.index,0,item);
        render();
        const row=lists[to.group].children[to.index];
        const next = direction && (row.querySelector(`[data-shift="${direction}"]:not(:disabled)`) ||
          row.querySelector('[data-shift]:not(:disabled)'));
        (next || row.querySelector('[data-transfer]')).focus();
        announce(item+' movido para a posição '+(to.index+1)+' em '+labels[to.group]+'.');
      }
      function location(element) {
        const list=element.closest('[data-sort-group]');
        const row=element.closest('[data-sort-item]');
        if(!list) return null;
        const group=Number(list.dataset.sortGroup);
        return {group,index:row?Number(row.dataset.sortItem):groups[group].length};
      }
      board.onclick=event=>{
        const action=event.target.closest('[data-shift],[data-transfer]');
        if(!action) return;
        const from=location(action);
        if(action.hasAttribute('data-transfer')){
          const group=1-from.group;
          move(from,{group,index:groups[group].length},0);
        }else{
          const direction=Number(action.dataset.shift);
          move(from,{group:from.group,index:from.index+direction},direction);
        }
      };
      board.ondragstart=event=>{
        const row=event.target.closest('[data-sort-item]');
        if(!row) return;
        drag=location(row);
        event.dataTransfer.setData('text/plain',groups[drag.group][drag.index]);
        event.dataTransfer.effectAllowed='move';
      };
      board.ondragover=event=>{if(drag && location(event.target)) event.preventDefault();};
      function drop(from,to) {
        if(!to) return;
        if(from.group===to.group && to.index===groups[to.group].length) to.index--;
        move(from,to,Math.sign(to.index-from.index));
      }
      board.ondrop=event=>{
        if(!drag) return;
        event.preventDefault();
        drop(drag,location(event.target));
        drag=null;
      };
      board.ondragend=()=>{drag=null;};
      board.onpointerdown=event=>{
        const handle=event.target.closest('[data-sort-handle]');
        if(event.pointerType!=='touch' || !handle) return;
        touchDrag={pointer:event.pointerId,from:location(handle)};
        handle.setPointerCapture(event.pointerId);
      };
      board.onpointerup=event=>{
        if(touchDrag?.pointer!==event.pointerId) return;
        const target=document.elementFromPoint(event.clientX,event.clientY);
        drop(touchDrag.from,target && location(target));
        touchDrag=null;
      };
      board.onpointercancel=()=>{touchDrag=null;};
      render();
    },
    dicas() {
      for(const host of all('.ui-tooltip-host')) {
        host.onkeydown=event=>{if(event.key==='Escape')host.classList.add('ui-tip-dismissed');};
        host.onfocusout=()=>host.classList.remove('ui-tip-dismissed');
        host.onpointerenter=event=>{
          if(event.pointerType==='mouse'){
            host.classList.remove('ui-tip-dismissed');
            host.classList.add('ui-tip-hover');
          }
        };
        host.onpointerleave=()=>host.classList.remove('ui-tip-hover');
      }
    },
    'texto-animado'() {
      const texts=['Consulte os componentes.','Acompanhe os indicadores.','Revise os formulários.','Confira as novidades.'];
      const output=$('#ui-typed'), stop=$('#ui-typed-stop'), play=$('#ui-typed-play');
      let index=0, timer, automatic=!reduced();
      function finish(){
        output.textContent=texts[index];
        announce(texts[index]);
        if(automatic) timer=setTimeout(advance,1400);
      }
      function advance(){
        if(!root.isConnected) return;
        clearTimeout(timer);
        index=(index+1)%texts.length;
        if(reduced()){finish();return;}
        let length=0;
        output.textContent='';
        function type(){
          if(!root.isConnected) return;
          output.textContent=texts[index].slice(0,++length);
          if(length===texts[index].length) finish();
          else timer=setTimeout(type,25);
        }
        type();
      }
      $('#ui-typed-next').onclick=advance;
      stop.onclick=()=>{
        automatic=false;
        clearTimeout(timer);
        finish();
        stop.disabled=true;
        play.hidden=false;
        play.focus();
      };
      play.onclick=()=>{
        automatic=!reduced();
        stop.disabled=!automatic;
        if(automatic){play.hidden=true;stop.focus();}
        advance();
      };
      stop.disabled=!automatic;
      play.hidden=!reduced();
      finish();
    },
    'video-controles'() {
      const video=$('video'), control=$('#ui-video-play');
      control.onclick=async()=>{
        if(!video.paused){video.pause();return;}
        try {await video.play();} catch {if(root.isConnected)announce('Não foi possível iniciar a reprodução.');}
      };
      const sync=()=>{control.textContent=video.paused?'Reproduzir':'Pausar';};
      video.onplay=video.onpause=video.onended=sync;
      $('#ui-video-restart').onclick=()=>{video.currentTime=0;announce('Vídeo no início.');};
      $('#ui-video-speed').onchange=event=>{video.playbackRate=Number(event.target.value);};
      bindVideoProviders(video);
    },
    'video-incorporado'() {
      bindVideoProviders($('video'));
    }
  };
  function bindVideoProviders(video) {
    const frame = $('#ui-provider-frame');
    function closeProvider() {
      frame.replaceChildren();
      frame.hidden = true;
    }
    for (const trigger of all('[data-ui-video-provider]')) trigger.onclick = () => {
      const provider = providers[trigger.dataset.uiVideoProvider];
      video.pause();
      frame.innerHTML = `<iframe class="ui-provider-video" title="Player do ${provider.label}"
        src="${provider.embed}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
        <div class="library-row"><a href="${provider.watch}" target="_blank" rel="noopener noreferrer">Abrir no ${provider.label}</a>
        ${button('Fechar vídeo externo','data-ui-video-close')}</div>`;
      frame.hidden = false;
      frame.querySelector('[data-ui-video-close]').onclick = () => {
        closeProvider();
        trigger.focus();
        announce('Vídeo externo fechado.');
      };
      announce('Player do ' + provider.label + ' solicitado.');
    };
  }
  function carouselControls() {
    let index=0, pointer=null;
    const container=$('.ui-carousel');
    const slide = $('#ui-slide');
    const positions = $('#ui-carousel-positions');
    const rotate = $('#ui-carousel-rotate');
    let interval;
    function stopRotation() {
      clearInterval(interval);
      interval = undefined;
      if (rotate) rotate.textContent = 'Iniciar rotação';
    }
    if (rotate) rotate.onclick = () => {
      if (reduced() && container.dataset.touch==='false') {
        announce('A preferência por movimento reduzido está ativa.');
        return;
      }
      if (interval) { stopRotation(); return; }
      rotate.textContent = 'Parar rotação';
      interval = setInterval(() => {
        if (!root.isConnected || document.hidden) { stopRotation(); return; }
        move(1);
      }, 3000);
    };
    container.addEventListener('focusin', event => {
      if (event.target !== rotate) stopRotation();
    });
    function draw(){
      const mode = variant.value;
      container.dataset.mode = mode;
      slide.innerHTML = mode==='caption' ? figure(media[index]) : image(media[index]) + link('Abrir demonstração', media[index].route);
      if (mode === 'continuous') slide.querySelector('img').onclick = () => { stopRotation(); move(1); };
      if (rotate) rotate.hidden = mode==='thumb';
      $('#ui-carousel-prev').parentElement.hidden = ['dots','swipe','continuous'].includes(mode);
      positions.hidden = !['thumb','styled','dots'].includes(mode);
      const previousFocus = document.activeElement?.dataset.slideIndex;
      positions.innerHTML = positions.hidden ? '' : media.map((item, i) => button(
        mode==='thumb'?image(item):String(i+1), `data-slide-index="${i}" aria-pressed="${index===i}" aria-label="Slide ${i+1}"`
      )).join('');
      for (const control of all('[data-slide-index]')) control.onclick = () => {
        index = Number(control.dataset.slideIndex);
        draw();
      };
      if (previousFocus!==undefined) $(`[data-slide-index="${previousFocus}"]`)?.focus();
      announce('Slide '+(index+1)+' de '+media.length+' · '+media[index].name);
    }
    variant.onchange = () => {
      stopRotation();
      draw();
      if (rotate && variant.value==='continuous' && !reduced()) rotate.click();
    };
    function move(step){index=(index+step+media.length)%media.length;draw();}
    $('#ui-carousel-prev').onclick=()=>move(-1);
    $('#ui-carousel-next').onclick=()=>move(1);
    container.onkeydown=event=>{
      if(event.key==='ArrowLeft' || event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}
    };
    if(container.dataset.touch==='true'){
      $('#ui-slide').onpointerdown=event=>{if(event.pointerType==='touch')pointer=event.clientX;};
      $('#ui-slide').onpointerup=event=>{
        if(pointer!==null && Math.abs(event.clientX-pointer)>42) { stopRotation(); move(event.clientX>pointer?-1:1); }
        pointer=null;
      };
      $('#ui-slide').onpointercancel=()=>{pointer=null;};
    }
    draw();
  }
  function sectionNavigation() {
    const panel=$('.ui-outline');
    const indexButtons=all('[data-ui-scroll]');
    const blocks=all('.ui-outline section');
    const visited=index=>indexButtons.forEach((button,i)=>button.setAttribute('aria-current',i===index?'location':'false'));
    const confined=panel.classList.contains('ui-scrollspy');
    const startOf=block=>block.getBoundingClientRect().top-panel.getBoundingClientRect().top+panel.scrollTop-panel.clientTop;
    if(page.id==='ancoras'){
      const active=blocks.findIndex(block=>location.hash.endsWith('#'+block.id));
      visited(Math.max(0,active));
      return;
    }
    for(const [index,control] of indexButtons.entries())control.onclick=event=>{
      event.preventDefault();
      visited(index);
      blocks[index].focus({preventScroll:true});
      if(confined)panel.scrollTop=startOf(blocks[index]);
      else blocks[index].scrollIntoView({block:'start',behavior:'instant'});
    };
    if(confined)panel.onscroll=()=>{
      let index=0;
      blocks.forEach((section,i)=>{if(startOf(section)<=panel.scrollTop+8)index=i;});
      if(panel.scrollHeight>panel.clientHeight+4 && panel.scrollTop+panel.clientHeight>=panel.scrollHeight-4)index=blocks.length-1;
      visited(index);
    };
    visited(0);
  }
  motions[page.id]?.();
}
