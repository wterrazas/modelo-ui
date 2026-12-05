const banparaVendorScripts = new Map();

function banparaLoadVendor(filename) {
  if (!banparaVendorScripts.has(filename)) {
    banparaVendorScripts.set(filename,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='vendor/'+filename;
      script.onload=resolve;
      script.onerror=()=>{script.remove();banparaVendorScripts.delete(filename);reject(new Error(filename));};
      document.head.append(script);
    }));
  }
  return banparaVendorScripts.get(filename);
}

async function banparaExternalChart(view,page,{card,copy}) {
  const geo=page.id.startsWith('mapa-');
  const regional=page.id==='mapa-regional';
  const script=page.id==='chartjs'?'chart.umd.js':page.id==='echarts-guia'?'echarts.min.js':'d3.min.js';
  const typeOptions=page.id==='chartjs'?'<label>Visualização <select id="vendor-type"><option value="line">Linha</option><option value="bar">Barras</option><option value="doughnut">Rosca</option></select></label>':'';
  const maps=regional?'<label>Unidade fictícia <select id="vendor-location"><option value="0">Belém</option><option value="1">Marabá</option><option value="2">Santarém</option></select></label>':
    '<label>Indicador <select id="vendor-location"><option value="0">Solicitações</option><option value="1">Resoluções</option></select></label>';
  const periodControl='<label><span class="util-sr-only">Período</span><select id="vendor-period"><option value="0">Janeiro a junho</option><option value="3">Abril a junho</option></select></label>';
  const details=geo?'<p>Geometria local de domínio público. Os indicadores e as unidades são exemplos fictícios.</p>':'';
  view.insertAdjacentHTML('beforeend',card(geo?'Demonstração geográfica':'Prévia do gráfico',`
    <div class="external-lab">${details}<div class="library-row external-tools">
    ${geo?maps:''}
    ${typeOptions}${regional?'<label>Zoom <input id="vendor-zoom" type="range" min="1" max="4" value="1"></label>':''}</div>
    <div class="external-chart-stage" aria-hidden="true">${page.id==='echarts-guia'?
      '<div id="vendor-chart"></div>':'<canvas id="vendor-chart" width="640" height="350"></canvas>'}</div>
    <p id="vendor-status" role="status">Carregando demonstração…</p>
    <div id="vendor-table"></div>${page.id==='echarts-guia'?`<details><summary>Como inicializar o gráfico</summary><pre id="vendor-code"></pre>
      <button type="button" class="btn secondary" id="vendor-copy">Copiar código</button></details>`:''}</div>`,geo?'':periodControl));
  const root=view.querySelector('.external-lab');
  const $=selector=>root.querySelector(selector);
  const status=$('#vendor-status');
  let dispose=()=>{}, observer;
  try {
    await banparaLoadVendor(script);
    if(geo) await banparaLoadVendor('topojson.min.js');
    const response=geo?await fetch('vendor/countries.json'):null;
    if(response && !response.ok) throw new Error('geometria');
    const world=response?await response.json():null;
    if(!root.isConnected)return;
    const holder=$('#vendor-chart');
    const places=[
      ['Belém',[-48.49,-1.45]],['Marabá',[-49.13,-5.38]],['Santarém',[-54.71,-2.44]]
    ];
    const countries=world?topojson.feature(world,world.objects.countries):null;
    const dataset=world?new Map([['Brazil',[85,60]],['Argentina',[42,26]],['Canada',[71,49]],['Portugal',[56,39]],['South Africa',[33,24]]]):null;
    const months=['Jan','Fev','Mar','Abr','Mai','Jun'];
    const amounts=[24,31,27,40,49,56];
    const settings=()=>{
      const style=getComputedStyle(root);
      return ['--text','--primary','--line','--soft'].map(name=>style.getPropertyValue(name).trim());
    };
    function table(headers,rows) {
      $('#vendor-table').innerHTML=`<div class="library-table"><table><caption>Dados da demonstração</caption>
        <thead><tr>${headers.map(header=>`<th scope="col">${header}</th>`).join('')}</tr></thead><tbody>
        ${rows.map(([label,...values])=>`<tr><th scope="row">${label}</th>${values.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
    const setup=()=>holder.getContext('2d');
    let chart;
    if(page.id==='echarts-guia') {
      chart=echarts.init(holder);
      const resize=new ResizeObserver(()=>{if(root.isConnected)chart.resize();});
      resize.observe(holder);
      dispose=()=>{resize.disconnect();chart.dispose();};
      const code="const chart = echarts.init(document.getElementById('grafico'));\nchart.setOption({\n  xAxis: { type: 'category', data: ['Jan', 'Fev', 'Mar'] },\n  yAxis: { type: 'value' },\n  series: [{ type: 'bar', data: [24, 31, 27] }]\n});";
      $('#vendor-code').textContent=code;
      $('#vendor-copy').onclick=()=>copy(code);
    } else if(page.id==='chartjs') {
      dispose=()=>chart?.destroy();
    }

    function renderMap() {
      const context=setup();
      if(!context)throw new Error('canvas');
      context.clearRect(0,0,640,350);
      const [text,primary,line,soft]=settings(), selection=Number($('#vendor-location').value);
      let projection;
      if (regional) {
        const scale=1210*Number($('#vendor-zoom').value);
        projection=d3.geoMercator().scale(scale).center(places[selection][1]).translate([320,175]).clipExtent([[0,0],[640,350]]);
      } else projection=d3.geoNaturalEarth1().fitExtent([[14,12],[626,338]],{type:'Sphere'});
      const path=d3.geoPath(projection,context);
      for (const feature of countries.features) {
        const category=dataset.get(feature.properties.name);
        context.beginPath();
        path(feature);
        context.fillStyle=regional||!category?soft:d3.interpolateLab(soft,primary)(category[selection]/100);
        context.strokeStyle=line;
        context.lineWidth=.65;
        context.fill();
        context.stroke();
      }
      if(regional){
        for(const [index,[name,point]] of places.entries()){
          const [x,y]=projection(point);
          if(x<4||x>636||y<5||y>345)continue;
          context.fillStyle=primary;
          context.beginPath();
          context.arc(x,y,index===selection?6:4,0,Math.PI*2);
          context.fill();
          context.fillStyle=text;
          context.font='14px system-ui';
          context.fillText(name,x+9,y+4);
        }
        const [name,point]=places[selection];
        status.textContent=name+' · zoom '+$('#vendor-zoom').value+'×';
        table(['Unidade','Latitude','Longitude'],[[name,number.format(point[1]),number.format(point[0])]]);
      }else{
        const names=['Brasil','Argentina','Canadá','Portugal','África do Sul'];
        status.textContent=selection===0?'Indicador exibido: solicitações.':'Indicador exibido: resoluções.';
        table(['País',selection===0?'Solicitações':'Resoluções'],[...dataset.values()].map((value,index)=>[names[index],value[selection]]));
      }
    }
    function render() {
      if(!root.isConnected)return;
      if(geo){renderMap();return;}
      const [text,primary,line]=settings();
      const start=Number(view.querySelector('#vendor-period').value), labels=months.slice(start), values=amounts.slice(start);
      if(page.id==='chartjs'){
        chart?.destroy();
        const type=$('#vendor-type').value;
        chart=new Chart(holder,{type,data:{labels,datasets:[{label:'Chamados',data:values,backgroundColor:type==='doughnut'?
          [primary,'#087f69','#edaa43','#8a91c4','#68ae9d','#cbd9ea']:type==='line'?primary+'25':primary,borderColor:primary,
          borderRadius:type==='bar'?5:0,pointRadius:0,fill:type==='line'}]},
          options:{responsive:false,animation:false,font:{family:'Segoe UI, Arial, sans-serif'},plugins:{legend:{labels:{color:text,usePointStyle:true,boxWidth:8}}},
          ...(type==='doughnut'?{}:{scales:{x:{ticks:{color:text},grid:{display:false}},y:{beginAtZero:true,ticks:{color:text},grid:{color:line},border:{dash:[3,3]}}}})}});
      }else if(page.id==='echarts-guia'){
        chart.setOption({animation:false,textStyle:{color:text},tooltip:{trigger:'axis'},
          xAxis:{type:'category',data:labels,axisLabel:{color:text}},yAxis:{type:'value',axisLabel:{color:text},splitLine:{lineStyle:{color:line,type:'dashed'}}},
          series:[{name:'Chamados',type:'bar',data:values,itemStyle:{color:primary,borderRadius:[4,4,0,0]}}]},true);
      }else{
        const context=setup(), x=d3.scaleBand(labels,[52,620]).padding(.25), y=d3.scaleLinear([0,60],[305,32]);
        context.clearRect(0,0,640,350);
        context.font='13px Segoe UI, Arial, sans-serif';
        context.setLineDash([3,3]);
        for(const tick of y.ticks(6)){
          const level=y(tick);
          context.strokeStyle=line;
          context.beginPath();context.moveTo(52,level);context.lineTo(620,level);context.stroke();
          context.fillStyle=text;context.fillText(String(tick),18,level+4);
        }
        context.setLineDash([]);
        for(const [index,label] of labels.entries()){
          const left=x(label), top=y(values[index]);
          context.fillStyle=primary;
          context.fillRect(left,top,x.bandwidth(),305-top);
          context.fillStyle=text;
          context.fillText(label,left+x.bandwidth()/2-12,327);
        }
      }
      table(['Mês','Chamados'],labels.map((label,index)=>[label,values[index]]));
      status.textContent=values.length+' meses exibidos.';
    }
    for(const control of root.querySelectorAll('select,input')) control.oninput=render;
    if(!geo)view.querySelector('#vendor-period').oninput=render;
    observer=new MutationObserver(render);
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    window.addEventListener('hashchange',()=>{observer.disconnect();dispose();},{once:true});
    render();
  }catch{
    observer?.disconnect();
    dispose();
    if(root.isConnected)status.textContent='Não foi possível carregar a visualização. Reabra a página para tentar novamente.';
  }
}

function banparaExternalIcons(view,page,{card,copy,escape,normalize}) {
  const icons=[
    ['Atividade','activity','f66b','f201','timeline'],
    ['Avisos','bell','f18a','f0f3','notifications'],
    ['Leitura','book-open','f194','f518','menu_book'],
    ['Calendário','calendar','f1f6','f133','calendar_today'],
    ['Confirmar','check','f26e','f00c','check'],
    ['Baixar','download','f30a','f019','download'],
    ['Início','home','f425','f015','home'],
    ['Pesquisar','search','f52a','f002','search'],
    ['Configurações','settings','f3e5','f013','settings'],
    ['Perfil','user','f4e1','f007','person']
  ];
  const shape=({label,feather,bootstrap,awesome,material})=>{
    if(page.id==='feather')return `<img class="external-feather" src="vendor/feather/${feather}.svg" alt="" aria-hidden="true">`;
    const font=page.id==='font-awesome'?'awesome':page.id==='bootstrap-icons'?'bootstrap':'material';
    const glyph={awesome:'&#x'+awesome+';',bootstrap:'&#x'+bootstrap+';',material}[font];
    return `<span class="external-icon external-icon-${font}" aria-hidden="true">${glyph}</span>`;
  };
  const items=icons.map(([label,feather,bootstrap,awesome,material])=>({label,feather,bootstrap,awesome,material}));
  view.insertAdjacentHTML('beforeend',card('Buscar e copiar identificadores',`<div class="external-icons">
    <label>Buscar ícone <input type="search" id="vendor-icon-search" placeholder="Ex.: calendário"></label>
    <p id="vendor-icon-status" role="status"></p><div class="library-grid" id="vendor-icon-grid"></div>
    <p><a href="vendor/licenses/${{feather:'feather','font-awesome':'font-awesome','bootstrap-icons':'bootstrap-icons','material-icons':'material-icons'}[page.id]}.txt">Licença da coleção</a></p></div>`));
  const root=view.querySelector('.external-icons');
  const input=root.querySelector('input'), grid=root.querySelector('#vendor-icon-grid'), status=root.querySelector('#vendor-icon-status');
  function draw(){
    const query=normalize(input.value);
    const matches=items.filter(item=>normalize(item.label+' '+item.feather+' '+item.material).includes(query));
    grid.innerHTML=matches.map(item=>{
      const identifier=page.id==='material-icons'?item.material:page.id==='font-awesome'?'U+'+item.awesome.toUpperCase():
        page.id==='bootstrap-icons'?'U+'+item.bootstrap.toUpperCase():item.feather;
      return `<button class="btn secondary external-icon-card" type="button" data-icon-code="${escape(identifier)}">
        ${shape(item)}<span>${item.label}</span><small>${identifier}</small></button>`;
    }).join('') || '<p>Nenhum ícone encontrado.</p>';
    status.textContent=matches.length+' ícones.';
  }
  input.oninput=draw;
  grid.onclick=event=>{
    const control=event.target.closest('[data-icon-code]');
    if(!control)return;
    copy(control.dataset.iconCode);
    status.textContent='Identificador selecionado: '+control.dataset.iconCode+'.';
  };
  draw();
  banparaFullIconCatalog(view,page,{card,copy,normalize});
}

async function banparaFullIconCatalog(view,page,{card,copy,normalize}) {
  const indicator=['bootstrap-icons','font-awesome'].includes(page.id);
  view.insertAdjacentHTML('beforeend',card('Catálogo da coleção',`
    <section class="external-icons" aria-label="Catálogo da coleção">
      <label for="full-icon-search">Filtrar coleção por identificador</label>
      <input type="search" id="full-icon-search" autocomplete="off">
      ${indicator?`<label><input type="checkbox" id="full-icon-badge"> Exibir indicador de aviso</label>`:''}
      <p id="full-icon-count" role="status">Carregando ícones…</p>
      <div class="full-icon-grid"></div>
      <div class="library-row" aria-label="Paginação da coleção">
        <button type="button" class="btn secondary" id="full-icon-back">Página anterior</button>
        <button type="button" class="btn secondary" id="full-icon-next">Próxima página</button>
      </div>
      <p id="full-icon-selection" role="status"></p>
    </section>`));
  const root=view.querySelector('section[aria-label="Catálogo da coleção"]');
  const find=selector=>root.querySelector(selector);
  const input=find('input[type="search"]'), badge=find('#full-icon-badge'), grid=find('.full-icon-grid');
  const count=find('#full-icon-count'), next=find('#full-icon-next'), back=find('#full-icon-back');
  const size=24;
  let offset=0;
  try{
    const response=await fetch('vendor/icon-catalog.json');
    if(!response.ok) throw Error('Coleção indisponível');
    const catalogs=await response.json();
    if(!root.isConnected)return;
    const collection=catalogs[page.id];
    const font={'bootstrap-icons':'bootstrap','font-awesome':'awesome','material-icons':'material'}[page.id];
    function draw(){
      const query=normalize(input.value);
      const matches=collection.filter(([name])=>normalize(name).includes(query));
      grid.replaceChildren(...matches.slice(offset,offset+size).map(([name,value])=>{
        const button=document.createElement('button');
        button.type='button';
        button.className='btn secondary external-icon-card';
        button.dataset.iconName=name;
        const example=document.createElement('span');
        example.className='full-icon-example';
        const glyph=document.createElement(font?'span':'img');
        glyph.setAttribute('aria-hidden','true');
        if(font){
          glyph.className='external-icon external-icon-'+font;
          glyph.textContent=typeof value==='number'?String.fromCodePoint(value):value;
        }else{
          glyph.className='external-feather';
          glyph.alt='';
          glyph.src='vendor/feather/'+name+'.svg';
        }
        example.append(glyph);
        const notice=document.createElement('span');
        notice.className='full-icon-indicator';
        notice.textContent='1';
        notice.setAttribute('role','img');
        notice.setAttribute('aria-label','1 aviso');
        if(page.id==='font-awesome') notice.dataset.tone='warning';
        notice.hidden=!badge?.checked;
        example.append(notice);
        const label=document.createElement('span');
        label.textContent=name;
        button.append(example,label);
        button.onclick=()=>{
          copy(name);
          find('#full-icon-selection').textContent='Identificador selecionado: '+name+'.';
        };
        return button;
      }));
      const pages=Math.ceil(matches.length/size);
      count.textContent=matches.length?`${matches.length} ícones · página ${offset/size+1} de ${pages}.`:'Nenhum ícone encontrado.';
      next.disabled=offset+size>=matches.length;
      back.disabled=offset===0;
    }
    input.oninput=()=>{offset=0;draw();};
    if(badge) badge.onchange=draw;
    next.onclick=()=>{offset+=size;draw();if(next.disabled)back.focus();};
    back.onclick=()=>{offset-=size;draw();if(back.disabled)next.focus();};
    draw();
  }catch{
    count.textContent='Não foi possível carregar a coleção.';
    next.disabled=back.disabled=true;
  }
}

async function banparaLeafletExample(view,{card}) {
  view.insertAdjacentHTML('beforeend',card('Mapa interativo com Leaflet',`
    <p id="local-map-instructions">Use as setas dentro do mapa para deslocar a vista, ou use os botões de navegação. Os pontos são ilustrativos.</p>
    <div class="local-leaflet-map" role="region" aria-label="Mapa interativo do Pará" aria-describedby="local-map-instructions"></div>
    <div class="library-row" role="group" aria-label="Navegar pelo mapa">
      <button type="button" class="btn secondary" data-map-pan="0,-70">Norte</button>
      <button type="button" class="btn secondary" data-map-pan="-70,0">Oeste</button>
      <button type="button" class="btn secondary" data-map-pan="70,0">Leste</button>
      <button type="button" class="btn secondary" data-map-pan="0,70">Sul</button>
      <button type="button" class="btn secondary" data-map-reset>Restaurar vista</button>
    </div>
    <p id="local-map-status" role="status">Carregando mapa…</p>`));
  const stage=view.querySelector('.local-leaflet-map');
  const status=view.querySelector('#local-map-status');
  let map, observer;
  try{
    await Promise.all([banparaLoadVendor('leaflet.js'),banparaLoadVendor('topojson.min.js')]);
    const response=await fetch('vendor/countries.json');
    if(!response.ok)throw Error('Geometria indisponível');
    const world=await response.json();
    if(!stage.isConnected)return;
    const center=[-3.1,-51.15], initialZoom=5;
    map=L.map(stage,{minZoom:3,maxZoom:10,scrollWheelZoom:false,zoomAnimation:false,markerZoomAnimation:false,
      attributionControl:true,zoomControl:false}).setView(center,initialZoom);
    map.attributionControl.setPrefix('<a href="vendor/licenses/leaflet.txt">Leaflet</a>');
    map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/">Natural Earth</a>');
    L.control.zoom({zoomInTitle:'Aumentar zoom',zoomOutTitle:'Diminuir zoom'}).addTo(map);
    const geography=L.geoJSON(topojson.feature(world,world.objects.countries),{interactive:false}).addTo(map);
    function style() {
      const tokens=getComputedStyle(stage);
      geography.setStyle({color:tokens.getPropertyValue('--muted').trim(),weight:1,
        fillColor:tokens.getPropertyValue('--primary').trim(),fillOpacity:.15});
    }
    for(const [name,lat,lng] of [['Belém',-1.45,-48.49],['Marabá',-5.38,-49.13],['Santarém',-2.44,-54.71]]){
      const icon=L.divIcon({className:'local-map-pin',html:'<span></span>',iconSize:[22,22],iconAnchor:[11,11]});
      const marker=L.marker([lat,lng],{title:name,alt:name,icon}).addTo(map);
      marker.getElement().setAttribute('aria-label',name);
      marker.bindPopup(name+' · Unidade fictícia');
    }
    function update(){
      const position=map.getCenter();
      status.textContent=`Zoom ${map.getZoom()} · centro ${position.lat.toFixed(2)}, ${position.lng.toFixed(2)}`;
    }
    for(const button of view.querySelectorAll('[data-map-pan]'))button.onclick=()=>{
      map.panBy(button.dataset.mapPan.split(',').map(Number),{animate:false});
    };
    view.querySelector('[data-map-reset]').onclick=()=>map.setView(center,initialZoom,{animate:false});
    map.on('moveend',update);
    observer=new MutationObserver(style);
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    window.addEventListener('hashchange',()=>{observer.disconnect();map.remove();},{once:true});
    style();
    update();
  }catch{
    observer?.disconnect();
    map?.remove();
    status.textContent='Não foi possível carregar o mapa.';
  }
}

async function banparaStreetViewExample(view, {card}) {
  // Ponto turístico público usado pelo exemplo do Falcon.
  const location = '43.0795932,-79.0776385';
  const link = new URL('https://www.google.com/maps/@');
  link.search = new URLSearchParams({
    api: '1', map_action: 'pano', viewpoint: location, heading: '180', pitch: '-30'
  });
  view.insertAdjacentHTML('beforeend', card('Panorama do Street View', `
    <section class="lab street-view-demo">
      <div class="library-row">
        <a id="street-view-link" target="_blank" rel="noopener noreferrer">Abrir no Google Maps</a>
        <button class="btn" type="button" aria-expanded="false" aria-controls="street-view-preview" hidden>Carregar panorama</button>
      </div>
      <p id="street-view-status" role="status"></p>
      <div id="street-view-preview" hidden></div>
    </section>`));
  const section = view.querySelector('.street-view-demo');
  section.querySelector('a').href = link.href;
  const trigger = section.querySelector('button');
  const preview = section.querySelector('#street-view-preview');
  const status = section.querySelector('#street-view-status');
  let key;
  try {
    const response = await fetch('maps-config.json');
    if (response.ok) ({mapsEmbedBrowserKey:key} = await response.json());
  } catch {
    // O link do provedor permanece disponível se a configuração falhar.
  }
  if (!section.isConnected) return;
  if (!key || typeof key !== 'string') {
    status.textContent = 'Abra o panorama no Google Maps.';
    return;
  }
  trigger.hidden = false;
  trigger.onclick = () => {
    const open = preview.hidden;
    preview.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    trigger.textContent = open ? 'Fechar panorama' : 'Carregar panorama';
    if (!open) {
      preview.replaceChildren();
      status.textContent = 'Panorama fechado.';
      return;
    }
    const url = new URL('https://www.google.com/maps/embed/v1/streetview');
    url.search = new URLSearchParams({key, location, heading:'180', pitch:'-30'});
    const frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = 'Panorama do Street View nas Cataratas do Niágara';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    preview.append(frame);
    status.textContent = 'Panorama solicitado. Se a imagem não abrir, use o link para o Google Maps.';
  };
}
