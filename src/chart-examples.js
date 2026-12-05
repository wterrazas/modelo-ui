const banparaChartExamples = {
  chartjs: ['Bar Chart','Line Chart','Doughnut Chart','Pie Chart','Polar Chart','Radar Chart','Bubble Chart','Scatter Chart','Combo Chart'],
  d3: ['Packed Bubble Chart'],
  'grafico-barras': ['Basic bar chart','Horizontal bar chart','Bar chart with negative value','Series bar chart','Stacked chart','Stacked horizontal bar chart','Bar race chart','Gradient bar chart','Mixed chart','Water fall chart','Bar timeline Chart','Stacked vertical chart'],
  'grafico-velas': ['Basic candlestick chart','Candlestick mixed chart'],
  'grafico-medidor': ['Basic gauge chart','Gauge progress chart','Gauge ring chart','Gauge multi ring chart','Gauge multi title chart','Gauge grade chart'],
  'mapa-coropletico': ['World map','Usa map'],
  'grafico-calor': ['Heatmap Chart','Heatmap Single Series Chart'],
  'echarts-guia': ['Echart inside a Tab'],
  'grafico-linhas': ['Basic line chart','Basic area line chart','Stacked line chart','Stacked area chart','Line marker chart','Area pieces chart','Step line chart','Line gradient chart','Dynamic line chart','Line log chart','Share dataset'],
  'grafico-rosca': ['Pie Chart','Doughnut Chart','Doughnut Rounded Chart','Pie Multiple Chart','Pie Label Align','Pie Edge Align','Nested Pies'],
  'grafico-radar': ['Radar Chart','Radar Customized Chart','Radar Multiple Chart'],
  'grafico-dispersao': ['Basic scatter chart','Bubble chart','Quartet scatter chart','Single axis scatter chart']
};

const chartExampleMonths = ['Jan','Fev','Mar','Abr','Mai','Jun'];
const chartExampleVolume = [24,35,30,48,42,59];
const chartExampleResolved = [19,26,22,39,31,47];
const chartExampleDates = chartExampleMonths.map((_,i)=>Date.UTC(2026,0,i+1));
const chartExamplePoints = chartExampleVolume.map((value,i)=>[i+1,value,chartExampleResolved[i]]);

function banparaChartJsConfig(index, colors) {
  const [primary,secondary,accent,text,line] = colors;
  const types = ['bar','line','doughnut','pie','polarArea','radar','bubble','scatter','bar'];
  const type = types[index];
  const circular = ['doughnut','pie','polarArea'].includes(type);
  const data = index===6 || index===7
    ? chartExamplePoints.map(([x,y,r])=>({x,y,...(index===6?{r:r/3}:{})}))
    : chartExampleVolume;
  const datasets = [{label:'Solicitações', data, backgroundColor:circular ? [primary,secondary,accent,'#4876ad','#a367ad','#46796a'] : primary, borderColor:primary}];
  if(index===8) datasets.push({type:'line',label:'Resoluções', data:chartExampleResolved, borderColor:secondary, backgroundColor:secondary});
  const ticks={color:text};
  const scales = type==='radar'||type==='polarArea' ? {r:{ticks,grid:{color:line},pointLabels:{color:text}}}
    : circular ? {} : {x:{ticks, grid:{display:false}},y:{ticks,beginAtZero:true,grid:{color:line}}};
  return {type,data:{labels:chartExampleMonths,datasets},options:{animation:false,maintainAspectRatio:false,
    scales,plugins:{legend:{labels:{color:text}}}}};
}

function banparaEChartConfig(id, index, frame, colors) {
  const [primary,secondary,accent,text,grid] = colors;
  const months = chartExampleMonths;
  const base = chartExampleVolume;
  const resolved = chartExampleResolved;
  const gradient = {type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:primary},{offset:1,color:secondary}]};
  const category = {type:'category',data:months,axisLabel:{color:text}};
  const value = {type:'value',axisLabel:{color:text},splitLine:{lineStyle:{color:grid,type:'dashed'}}};
  const config = {animation:false,color:[primary,secondary,accent,'#657db7','#438173','#a367ad'],textStyle:{color:text},
    tooltip:{trigger:'item',confine:true}};
  const axes = {xAxis:category,yAxis:value,grid:{left:18,right:22,top:30,bottom:12,containLabel:true}};
  const legend = (data, top=0) => ({type:'scroll',data,top,left:8,right:8,textStyle:{color:text}});
  const toolbox = (feature) => ({top:0,right:8,iconStyle:{borderColor:text},feature});
  const series = (type, data=base, name='Solicitações', extra={}) => ({type,data,name,...extra});
  const lines = (extra={})=>[series('line',base,'Solicitações',extra),series('line',resolved,'Resoluções',extra)];
  const columns = (extra={})=>[series('bar',base,'Solicitações',extra),series('bar',resolved,'Resoluções',extra)];

  if(id==='grafico-barras'){
    const horizontal = [1,5,6].includes(index);
    const ranking = [...base].map((n,i)=>n+(frame%3)*(i%2===0?13:-5));
    const waterfall = base.map((n,i)=>i===0?n:n-base[i-1]);
    const floor = base.map((n,i)=>i===0?0:Math.min(n,base[i-1]));
    const bars = [
      [series('bar')], [series('bar')], [series('bar',base.map((n,i)=>i%2?-n:n))],
      columns(), columns({stack:'total'}), columns({stack:'total'}),
      [series('bar',ranking,'Solicitações',{realtimeSort:true})],
      [series('bar',base,'Solicitações',{itemStyle:{color:gradient}})],
      [series('bar'),series('bar',resolved,'Resoluções'),series('line',base.map((n,i)=>(n+resolved[i])/2),'Média')],
      [series('bar',floor,'Base',{stack:'saldo',silent:true,itemStyle:{color:'transparent'},tooltip:{show:false}}),
        series('bar',waterfall.map(n=>({value:Math.abs(n), signed:n, itemStyle:{color:n<0?accent:secondary}})),'Variação',{stack:'saldo'})],
      [series('bar',base.map((n,i)=>n+frame*(i+2)))],
      columns({stack:'total',label:{show:true,position:'inside',color:'#fff'}})
    ];
    let layout=horizontal?{...axes,xAxis:value,yAxis:{...category,inverse:index===6}}:axes;
    if(index===6) layout={...layout,yAxis:{...layout.yAxis,max:months.length-1}};
    const option={...config,...layout,tooltip:{trigger:'axis',confine:true},series:bars[index]};
    if([4,5,8,10,11].includes(index)){
      option.legend=legend(option.series.map(item=>item.name),[4,5,8].includes(index)?25:0);
      option.grid={...layout.grid,top:[4,5,8].includes(index)?60:32};
    }
    if([4,5].includes(index)) option.toolbox=toolbox({magicType:{type:['stack']}});
    if(index===8) option.toolbox=toolbox({magicType:{type:['line','bar']},restore:{},saveAsImage:{}});
    if(index===7) option.dataZoom=[{type:'inside'}];
    return option;
  }
  if(id==='grafico-linhas'||id==='echarts-guia'){
    if(id==='echarts-guia') return {...config,...axes,series:[series('bar')]};
    const variants=[
      [series('line')], [series('line',base,'Solicitações',{areaStyle:{}})], lines({stack:'total'}),
      lines({stack:'total',areaStyle:{}}),
      [series('line',base,'Solicitações',{markPoint:{data:[{type:'max'},{type:'min'}]},markLine:{data:[{type:'average'}]}})],
      [series('line',base,'Solicitações',{areaStyle:{}})],
      [series('line',base,'Solicitações',{step:'middle'})],
      [series('line',base,'Solicitações',{lineStyle:{color:gradient}})],
      [series('line',base.map((n,i)=>[chartExampleDates[i]+frame*86400000,n+frame*(i+1)]))],
      [series('line',[1,5,12,38,150,600])], []
    ];
    const option={...config,...axes,tooltip:{trigger:'axis',confine:true},series:variants[index]};
    if(index===5) option.visualMap={type:'piecewise',show:false,dimension:0,pieces:[{gte:0,lte:2,color:secondary},{gte:4,lte:5,color:accent}],seriesIndex:0};
    if(index===8) option.xAxis={...value,type:'time'};
    if(index===9) option.yAxis={...value,type:'log'};
    if(index===10){
      option.dataset={source:[['Mês','Solicitações','Resoluções'],...months.map((month,i)=>[month,base[i],resolved[i]])]};
      option.series=['Solicitações','Resoluções'].map(name=>({type:'line',name,encode:{x:'Mês',y:name}}));
    }
    if([4,10].includes(index)) option.legend=legend(option.series.map(item=>item.name));
    return option;
  }
  if(id==='grafico-velas'){
    const prices = base.map(n=>[n,n+5,n-4,n+9]);
    const candle=series('candlestick',prices,'Abertura, fechamento, mínima e máxima',{
      itemStyle:{color:secondary,color0:accent,borderColor:secondary,borderColor0:accent}
    });
    const tooltip={trigger:'axis',confine:true};
    if(index===0) return {...config,...axes,tooltip,series:[candle],dataZoom:[{type:'inside'}],
      toolbox:toolbox({dataZoom:{yAxisIndex:false},restore:{}})};
    const movingAverage = prices.map((_,i)=> i<4 ? null :
      prices.slice(i-4,i+1).reduce((sum,item)=>sum+item[1],0)/5);
    return {...config,...axes,tooltip,legend:legend(['Velas','Média de 5 períodos','Volume']),
      axisPointer:{link:[{xAxisIndex:[0,1]}]},
      grid:[{...axes.grid,top:58,bottom:'35%'},{...axes.grid,top:'75%',bottom:26}],
      xAxis:[{...category,axisLabel:{show:false}},{...category,gridIndex:1}],
      yAxis:[value,{...value,gridIndex:1}],
      dataZoom:[{type:'slider',xAxisIndex:[0,1],top:30,height:15},{type:'inside',xAxisIndex:[0,1]}],
      series:[{...candle,name:'Velas'},series('line',movingAverage,'Média de 5 períodos',{smooth:true,showSymbol:false}),
        series('bar',resolved,'Volume',{xAxisIndex:1,yAxisIndex:1})]};
  }
  if(id==='grafico-medidor'){
    const items = [{name:'Atendimento',value:74},{name:'Operações',value:58},{name:'Qualidade',value:88}];
    const grade = [[.5,accent],[.75,primary],[1,secondary]];
    return {...config,series:[{
      type:'gauge',radius:'85%',startAngle:index===2||index===3?90:225,endAngle:index===2||index===3?-270:-45,
      axisLine:{lineStyle:{width:12,...(index===5?{color:grade}:{})}},
      axisLabel: {color:text,distance:18}, splitNumber:5,
      pointer:{show:[0,1,5].includes(index)},progress:{show:[1,2,3].includes(index),roundCap:index===2,overlap:index!==3,width:12},
      data:items.slice(0,index===3||index===4?3:1).map((item,i)=>({...item,
        itemStyle:{color:[primary,secondary,accent][i]},
        title:{offsetCenter:[0,(index===4?-32+i*30:index===3?-30+i*30:'55%')],color:text},
        detail:{offsetCenter:[index===4?'44%':index===3?'36%':0,index===4?-32+i*30:index===3?-30+i*30:'75%'],fontSize:15,color:text}}))
    }]};
  }
  if(id==='grafico-rosca'){
    const pie=(values, extra={})=>series('pie',values.map((n,i)=>({name:months[i],value:n})), 'Solicitações', {
      label:{color:text},radius:index===0?'65%':['30%','57%'],...extra});
    const variants=[
      [pie(base)], [pie(base)], [pie(base,{itemStyle:{borderRadius:8,borderWidth:2}})],
      [pie(base,{center:['25%','52%'],radius:'30%',label:{show:false}}),pie(resolved,{name:'Resoluções',center:['75%','52%'],radius:'30%',label:{show:false}})],
      [pie(base,{label:{color:text,alignTo:'labelLine'}})],
      [pie(base,{label:{color:text,alignTo:'edge',edgeDistance:8}})],
      [pie(base.slice(0,3),{radius:[0,'27%'],label:{position:'inside',color:'#fff'}}),pie(base,{radius:['39%','60%']})]
    ];
    const option={...config,series:variants[index]};
    if([0,1,2,6].includes(index)) option.legend=legend(months);
    return option;
  }
  if(id==='grafico-radar'){
    const radar={radius:'56%',axisName:{color:text},indicator:months.map(name=>({name,max:65}))};
    const items=[{name:'Solicitações',value:base},{name:'Resoluções',value:resolved}];
    const radarConfig={...config,legend:legend(items.map(item=>item.name))};
    if(index===2) return {...radarConfig,radar:[{...radar,center:['25%','50%'],radius:'29%'},{...radar,center:['75%','50%'],radius:'29%'}],
      series:items.map((item,i)=>series('radar',[item],item.name,{radarIndex:i}))};
    return {...radarConfig,radar:{...radar,...(index===1?{shape:'circle',splitLine:{lineStyle:{color:grid}}}:{})},
      series:[series('radar',items,'Indicadores',index===1?{areaStyle:{opacity:.24},symbol:'diamond'}:{})]};
  }
  if(id==='grafico-dispersao'){
    const points=chartExamplePoints;
    if(index===3) return {...config,singleAxis:{type:'category',data:months,left:24,right:24,top:'30%',height:'45%',axisLabel:{color:text}},
      series:[series('scatter',points.map(([x,y])=>[x-1,y]),'Solicitações',{coordinateSystem:'singleAxis',symbolSize:n=>n[1]/4})]};
    return {...config,...axes,...(index===1?{legend:legend(['Solicitações'])}:{}),xAxis:{...value,min:index===2?-4:0,max:7},yAxis:{...value,min:index===2?-65:0,max:65},
      series:[series('scatter',index===2?points.map(([x,y,r],i)=>[i%2?-x/2:x,i%3?-y:y,r]):points,'Solicitações',{
        symbolSize:index===1?n=>n[2]/2:10,
        ...(index===2?{markLine:{symbol:'none',data:[{xAxis:0},{yAxis:0}]}}:{})})]};
  }
  if(id==='grafico-calor'){
    const data=base.flatMap((n,i)=>index===1?[[i,0,n]]:[[i,0,n],[i,1,resolved[i]]]);
    return {...config,...axes,grid:{...axes,bottom:48},yAxis:{...category,data:index===1?['Atendimento']:['Atendimento','Operações']},
      visualMap:{show:index===0,min:0,max:65,calculable:true,orient:'horizontal',left:'center',bottom:0,inRange:{color:['#f1e6ad',secondary,primary]},textStyle:{color:text}},
      series:[series('heatmap',data,'Chamados',{label:{show:true,color:text}})]};
  }
  const data=index===0?[{name:'Brazil',value:85},{name:'Canada',value:71},{name:'Portugal',value:56}]
    :[{name:'California',value:64},{name:'Texas',value:52},{name:'New York',value:43}];
  return {...config,visualMap:{min:0,max:100,calculable:true,left:6,bottom:5,textStyle:{color:text},inRange:{color:['#f1e6ad',secondary,primary]}},
    series:[series('map',data,'Solicitações',{map:index===0?'banpara-world':'banpara-usa',roam:true,layoutCenter:['53%','47%'],layoutSize:'88%'})]};
}

async function banparaRenderChartExamples(view, page, {card, escape, copy}) {
  const examples = banparaChartExamples[page.id];
  if(!examples) return;
  view.insertAdjacentHTML('beforeend',card('Exemplos do gráfico',`
    <section class="chart-examples" aria-label="Coleção de exemplos">
      <div class="library-row">
        <label>Exemplo <select id="chart-example-choice">${examples.map((name,i)=>`<option value="${i}">${escape(name)}</option>`).join('')}</select></label>
        <label id="chart-example-frame-control" hidden>Etapa <select id="chart-example-frame">
          <option value="0">Janeiro</option><option value="1">Fevereiro</option><option value="2">Março</option>
        </select></label>
        <button type="button" class="btn secondary" id="chart-example-play" hidden>Reproduzir etapas</button>
      </div>
      <div class="library-row" role="tablist" aria-label="Apresentação do exemplo">
        <button class="btn secondary" type="button" role="tab" id="chart-example-preview-tab" aria-selected="true" aria-controls="chart-example-preview">Prévia</button>
        <button class="btn secondary" type="button" role="tab" id="chart-example-code-tab" aria-selected="false" aria-controls="chart-example-code" tabindex="-1">Configuração</button>
      </div>
      <div role="tabpanel" id="chart-example-preview" aria-labelledby="chart-example-preview-tab" tabindex="0">
        <div class="chart-example-stage" aria-hidden="true"></div>
        <p role="status" id="chart-example-status">Carregando exemplo…</p>
        <details><summary>Dados do exemplo</summary><div class="library-table" tabindex="0" role="region" aria-label="Dados tabulares do gráfico"><table><caption>Valores simulados</caption>
          <thead><tr><th scope="col">Série</th><th scope="col">Rótulo</th><th scope="col">Valor</th></tr></thead><tbody></tbody>
        </table></div></details>
      </div>
      <div role="tabpanel" id="chart-example-code" aria-labelledby="chart-example-code-tab" tabindex="0" hidden>
        <pre class="chart-example-code"></pre>
        <button class="btn secondary" type="button" id="chart-example-copy">Copiar configuração</button>
      </div>
    </section>`));
  const root=view.querySelector('.chart-examples');
  const find=selector=>root.querySelector(selector);
  const stage=find('.chart-example-stage');
  const selector=find('#chart-example-choice');
  const frames=find('#chart-example-frame');
  const status=find('#chart-example-status');
  const play=find('#chart-example-play');
  const tabs=[...root.querySelectorAll('[role="tab"]')];
  const panels=[...root.querySelectorAll('[role="tabpanel"]')];
  const chartJs=page.id==='chartjs', packed=page.id==='d3', map=page.id==='mapa-coropletico';
  let chart, options, observer, resize, timer, lastExample, ready=false;
  function stop() {
    clearInterval(timer);
    timer=undefined;
    play.textContent='Reproduzir etapas';
  }

  function changeTab(index, focus) {
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(index===i));
      tab.tabIndex=index===i?0:-1;
      panels[i].hidden=index!==i;
    });
    if(index!==0)stop();
    if(focus)tabs[index].focus();
    if(index===0 && ready) draw();
  }
  tabs.forEach((tab,index)=>{
    tab.onclick=()=>changeTab(index,false);
    tab.onkeydown=event=>{
      const next={ArrowLeft:1-index,ArrowRight:1-index,Home:0,End:1}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      changeTab(next,true);
    };
  });

  function themeColors() {
    const style=getComputedStyle(root);
    const get=name=>style.getPropertyValue(name).trim();
    return [get('--primary'),'#008070','#b56b15',get('--text'),get('--line')];
  }

  function tableRows(option) {
    const names = chartExampleMonths;
    if(packed) return option.children.map(({name,value})=>['Chamados',name,value]);
    if(page.id==='grafico-calor'){
      return option.series[0].data.map(([column,row,value])=>
        [option.yAxis.data[row],option.xAxis.data[column],value]);
    }
    if(option.dataset) return option.dataset.source.slice(1).flatMap(([name,a,b])=>[['Solicitações',name,a],['Resoluções',name,b]]);
    const data = chartJs?option.data.datasets:option.series;
    return data.filter(item=>!item.silent).flatMap(item=>item.data.flatMap((entry,i)=>{
      const date=page.id==='grafico-linhas' && Number(selector.value)===8 && Array.isArray(entry);
      const label=date ? new Date(entry[0]).toLocaleDateString('pt-BR',{timeZone:'UTC'}) : entry?.name || names[i] || String(i+1);
      const value=date ? entry[1] : entry?.signed ?? entry?.value ?? entry;
      const group=item.name || item.label || 'Indicador';
      if(entry && 'object'===typeof entry && 'x' in entry){
        return [[group,label,[entry.x,entry.y,entry.r].filter(n=>n!==undefined).join(' · ')]];
      }
      return [[group,label,Array.isArray(value)?value.join(' · '):value]];
    }));
  }

  function draw() {
    if(!root.isConnected || !ready) return;
    const index=Number(selector.value);
    const timed=page.id==='grafico-barras'&&[6,10].includes(index)||page.id==='grafico-linhas'&&index===8;
    find('#chart-example-frame-control').hidden=!timed;
    play.hidden=!timed;
    const colors=themeColors();
    if(chartJs){
      options=banparaChartJsConfig(index,colors);
      if(!panels[0].hidden){
        chart?.destroy();
        chart=new Chart(stage.querySelector('canvas'),options);
      }
    }else if(packed){
      options={children:chartExampleMonths.map((name,i)=>({name,value:chartExampleVolume[i]}))};
      if(!panels[0].hidden){
        const root=d3.pack().size([480,255]).padding(5)(d3.hierarchy(options).sum(x=>x.value));
        const svg=d3.select(stage).select('svg').attr('viewBox','0 0 480 255');
        svg.selectAll('*').remove();
        const nodes=svg.selectAll('g').data(root.leaves()).join('g').attr('transform',d=>`translate(${d.x},${d.y})`);
        nodes.append('circle').attr('r',d=>d.r).attr('fill',colors[0]);
        nodes.append('title').text(d=>d.data.name+': '+d.value);
        nodes.append('text').attr('text-anchor','middle').attr('dominant-baseline','central').attr('fill','#fff').text(d=>d.data.name);
      }
    }else{
      options=banparaEChartConfig(page.id,index,Number(frames.value),colors);
      if(!panels[0].hidden){
        chart ??= echarts.init(stage,null,{renderer:'svg'});
        if(lastExample!==index) chart.clear();
        chart.resize();
        chart.setOption(options,{notMerge:lastExample!==index});
        lastExample=index;
      }
    }
    const body=find('tbody');
    body.replaceChildren(...tableRows(options).map(([group,label,value])=>{
      const row=document.createElement('tr');
      for(const content of [group,label,value]){
        row.insertCell().textContent=String(content);
      }
      return row;
    }));
    find('pre').textContent=JSON.stringify(options,null,2);
    status.textContent=examples[index]+' · dados fictícios';
  }

  try{
    await banparaLoadVendor(chartJs?'chart.umd.js':packed?'d3.min.js':'echarts.min.js');
    if(map){
      await banparaLoadVendor('topojson.min.js');
      for(const [name,file,object] of [['banpara-world','vendor/countries.json','countries'],['banpara-usa','media/us-states-10m.json','states']]){
        if(echarts.getMap(name))continue;
        const response=await fetch(file);
        if(!response.ok)throw Error('Geometria indisponível');
        const geometry=await response.json();
        echarts.registerMap(name,topojson.feature(geometry,geometry.objects[object]));
      }
    }
    if(!root.isConnected)return;
    if(chartJs) stage.append(document.createElement('canvas'));
    if(packed) stage.append(document.createElementNS('http://www.w3.org/2000/svg','svg'));
    selector.onchange=()=>{stop();frames.value='0';draw();};
    frames.onchange=()=>{stop();draw();};
    play.onclick=()=>{
      if(timer){stop();return;}
      play.textContent='Pausar etapas';
      timer=setInterval(()=>{
        const next=(Number(frames.value)+1)%frames.options.length;
        frames.value=String(next);
        draw();
      },1100);
    };
    find('#chart-example-copy').onclick=()=>copy(find('pre').textContent);
    observer=new MutationObserver(draw);
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    resize=new ResizeObserver(()=>{if(chart && !chartJs && !panels[0].hidden)chart.resize();});
    resize.observe(stage);
    window.addEventListener('hashchange',()=>{
      stop();
      observer.disconnect();
      resize.disconnect();
      if(chart) chartJs?chart.destroy():chart.dispose();
    },{once:true});
    ready=true;
    draw();
  }catch(error){
    status.textContent='Não foi possível carregar este exemplo.';
    console.error(error);
  }
}
