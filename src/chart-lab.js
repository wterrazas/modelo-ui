function banparaChartLab(view, page, {card, download, csvField}) {
  const months = ['Jan','Fev','Mar','Abr','Mai','Jun'];
  const initialSeries = [[48, 61, 56, 73, 79, 86], [33, 38, 46, 41, 57, 64]];
  const series = initialSeries.map(values=>[...values]);
  const areas = ['Operações','Atendimento'];
  const period = ['1º semestre','2º trimestre'];
  const labelsByType = {
    bar:['Mês','Operações','Atendimento'],line:['Mês','Operações','Atendimento'],
    pie:['Área','Total no período'],scatter:['Mês','Horas','Itens concluídos'],
    radar:['Indicador','Operações','Atendimento'],heatmap:['Área','Mês','Volume'],
    candlestick:['Mês','Abertura','Mínima','Máxima','Fechamento'],gauge:['Indicador','Percentual'],
    area:['Mês','Operações'],stacked:['Mês','Operações','Atendimento'],solidPie:['Área','Total no período'],
    bubble:['Mês','Horas','Itens concluídos','Volume'],treemap:['Área','Total no período'],
    funnel:['Etapa','Registros'],waterfall:['Mês','Variação','Saldo'],sparkline:['Mês','Volume'],
    time:['Data','Volume'],combined:['Mês','Operações','Atendimento']
  };
  const type = page.type;
  const multiSeries = ['bar','line','radar'].includes(type);
  const editable = type==='bar'||type==='line';
  const inspectable = ['bar','line','area','stacked','combined','candlestick','waterfall'].includes(type);
  const zoomable = inspectable || type==='time';
  const periodControl = `<label class="chart-period"><span class="util-sr-only">Período</span>
    <select id="chart-period"><option value="0">${period[0]}</option><option value="3">${period[1]}</option></select></label>`;
  view.insertAdjacentHTML('beforeend',card('Dados simulados',`
    ${multiSeries?`<div class="library-row chart-legend" role="group" aria-label="Legenda interativa">
      ${areas.map((area,index)=>`<button type="button" data-chart-legend="${index}" aria-pressed="true"><span aria-hidden="true"></span>${area}</button>`).join('')}</div>`:''}
    <figure class="chart-figure"><canvas id="chart-canvas" width="520" height="270" aria-hidden="true"></canvas>
    ${inspectable?'<div class="chart-hover" id="chart-hover" aria-hidden="true" hidden></div>':''}
    <figcaption id="chart-caption" role="status"></figcaption></figure>
    <div class="library-row chart-tools">
      ${zoomable||multiSeries?`<details class="chart-options"><summary>Opções do gráfico</summary>
        ${multiSeries?`<label>Série no gráfico <select id="chart-series"><option value="">Todas</option>
          ${areas.map((area,index)=>`<option value="${index}">${area}</option>`).join('')}</select></label>`:''}
        ${zoomable?`<div class="library-row chart-zoom" role="group" aria-label="Zoom do período">
          <label>Meses visíveis <select id="chart-window"></select></label>
          <button type="button" class="btn secondary" id="chart-pan-back">Janela anterior</button>
          <button type="button" class="btn secondary" id="chart-pan-next">Janela seguinte</button>
          <button type="button" class="btn secondary" id="chart-reset">Restaurar intervalo</button></div>`:''}
      </details>`:''}
      <div class="library-row">
        ${editable?'<button class="btn secondary" id="chart-edit" type="button" aria-haspopup="dialog" aria-controls="chart-editor">Editar valores</button>':''}
        <button class="btn secondary" id="chart-export" type="button">Exportar CSV</button>
      </div>
    </div>
    ${editable?`<p id="chart-edit-status" role="status"></p>
    <dialog id="chart-editor" aria-labelledby="chart-editor-title">
      <div class="head"><h2 id="chart-editor-title">Editar dados simulados</h2></div>
      <form class="pad lab-form">
        <label class="lab-field">Mês <select name="month" autofocus></select></label>
        <label class="lab-field">Série <select name="area">${areas.map((area,index)=>`<option value="${index}">${area}</option>`).join('')}</select></label>
        <label class="lab-field">Valor <input name="amount" type="number" min="0" max="100" step="1" required aria-describedby="chart-edit-hint"></label>
        <p id="chart-edit-hint">Use um inteiro de 0 a 100. A edição vale até sair da demonstração ou recarregar a página.</p>
        <div class="library-row">
          <button class="btn" type="submit">Aplicar valor</button>
          <button class="btn secondary" type="button" id="chart-edit-original">Usar valor original</button>
          <button class="btn secondary" type="button" id="chart-edit-cancel">Cancelar</button>
        </div>
      </form>
    </dialog>`:''}
    ${inspectable?`<div class="chart-inspector"><label>Ponto do gráfico <select id="chart-point"></select></label>
    <p id="chart-point-data" role="status"></p></div>`:''}
    <div class="library-table"><table><caption>Dados do gráfico</caption><thead><tr>${labelsByType[type].map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody id="chart-table"></tbody></table></div>`,periodControl));
  const $ = selector => view.querySelector(selector);
  const canvas = $('#chart-canvas');
  const ctx = canvas.getContext('2d');
  const limit = $('#chart-period');
  const seriesControl = $('#chart-series');
  const pointControl = $('#chart-point');
  const windowControl = $('#chart-window');
  const legendControls = [...view.querySelectorAll('[data-chart-legend]')];
  let rows, windowStart=0;
  let windowSize=months.length;
  function setWindowOptions(){
    const available=months.length-Number(limit.value);
    windowStart=0;
    windowSize=available;
    if(!windowControl)return;
    windowControl.replaceChildren(...Array.from({length:available-1},(_,index)=>new Option(String(index+2),String(index+2))));
    windowControl.value=String(available);
  }
  function syncWindow(){
    if(!windowControl)return;
    const maxStart=months.length-Number(limit.value)-windowSize;
    $('#chart-pan-back').disabled=windowStart===0;
    $('#chart-pan-next').disabled=windowStart===maxStart;
    $('#chart-reset').disabled=maxStart===0;
  }
  const sum = values=>values.reduce((total,value)=>total+value,0);
  const plot = {left:52, top:26, right:498, bottom:220};
  const chartWidth=plot.right-plot.left, chartHeight=plot.bottom-plot.top;
  const angleOffset=-Math.PI/2;

  function redraw() {
    if (!canvas.isConnected) return;
    const style = getComputedStyle(view);
    const primary = style.getPropertyValue('--primary').trim();
    const foreground = style.getPropertyValue('--text').trim();
    const line = style.getPropertyValue('--line').trim();
    const secondary = style.getPropertyValue('--chart-secondary').trim();
    const muted = style.getPropertyValue('--muted').trim();
    const colors=[primary,secondary];
    const visible = seriesControl?.value ? [Number(seriesControl.value)] : [0,1];
    legendControls.forEach(button=>button.setAttribute('aria-pressed',String(visible.includes(Number(button.dataset.chartLegend)))));
    syncWindow();
    const ratio=Math.max(1,devicePixelRatio)*Math.max(1,canvas.clientWidth/520);
    canvas.width=520*ratio;
    canvas.height=270*ratio;
    ctx.scale(ratio,ratio);
    const labelSize=Math.min(15,11/Math.max(.65,canvas.clientWidth/520));
    ctx.font=labelSize+'px Segoe UI, Arial, sans-serif';
    ctx.textBaseline='middle';
    const text=(label,x,y,align='center')=>{
      ctx.fillStyle=foreground;
      ctx.textAlign=align;
      ctx.fillText(label,x,y);
    };
    const path=(points,color,closed=false,width=2)=>{
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if (closed) ctx.closePath();
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    };
    const periodStart=Number(limit.value);
    const start=periodStart+windowStart, end=start+windowSize;
    const names=months.slice(start,end);
    const data=series.map(values=>values.slice(start,end));
    const x=index=>plot.left+(index+.5)*chartWidth/names.length;
    const y=value=>plot.bottom-value*chartHeight/100;
    function grid(axis=true, max=100) {
      for (const value of [0,25,50,75,100]) {
        ctx.setLineDash([3,3]);
        path([[plot.left,y(value)],[plot.right,y(value)]],line,false,1);
        ctx.setLineDash([]);
        ctx.fillStyle=muted;
        ctx.textAlign='right';
        ctx.fillText(String(value*max/100),plot.left-10,y(value));
      }
      if (axis) names.forEach((name,index)=>text(name,x(index),plot.bottom+19));
    }
    function legend(names,swatches) {
      names.forEach((name,index)=>{
        const offset=54+index*180;
        ctx.fillStyle=swatches[index];
        ctx.fillRect(offset,246,13,10);
        text(name,offset+19,251,'left');
      });
    }
    const examples = {
      bar() {
        grid();
        visible.forEach((s,slot)=>data[s].forEach((value,i)=>{
          ctx.fillStyle=colors[s];
          const width=visible.length===1?30:19;
          ctx.beginPath();
          ctx.roundRect(x(i)-visible.length*width/2+slot*(width+2),y(value),width,plot.bottom-y(value),[3,3,0,0]);
          ctx.fill();
        }));

        return names.map((name,i)=>[name,data[0][i],data[1][i]]);
      },
      line() {
        grid();
        visible.forEach(s=>{
          const points=data[s].map((value,i)=>[x(i),y(value)]);
          if(s===0){
            const gradient=ctx.createLinearGradient(0,plot.top,0,plot.bottom);
            gradient.addColorStop(0,colors[s]+'46');
            gradient.addColorStop(1,colors[s]+'00');
            ctx.beginPath();
            ctx.moveTo(points[0][0],plot.bottom);
            points.forEach(([px,py])=>ctx.lineTo(px,py));
            ctx.lineTo(points.at(-1)[0],plot.bottom);
            ctx.closePath();
            ctx.fillStyle=gradient;
            ctx.fill();
          }
          ctx.setLineDash(s===1?[4,3]:[]);
          path(points,colors[s],false,s===0?2:1.7);
          ctx.setLineDash([]);
        });

        return names.map((name,i)=>[name,data[0][i],data[1][i]]);
      },
      pie() {
        const ring=type==='pie';
        const totals=data.map(sum);
        let start=angleOffset;
        totals.forEach((value,i)=>{
          const end=start+value/sum(totals)*2*Math.PI;
          ctx.beginPath();
          ctx.arc(260,121,90,start,end);
          if (ring) ctx.arc(260,121,53,end,start,true);
          else ctx.lineTo(260,121);
          ctx.closePath();
          ctx.fillStyle=colors[i];
          ctx.fill();
          start=end;
        });
        if(ring){
          ctx.font='700 29px Segoe UI, Arial, sans-serif';
          text(String(sum(totals)),260,114);
          ctx.font='11px Segoe UI, Arial, sans-serif';
          text('registros',260,137);
        }
        legend(areas,colors);
        return areas.map((area,i)=>[area,totals[i]]);
      },
      scatter() {
        const bubble=type==='bubble';
        grid(false);
        const hours=[12,27,36,53,66,82].slice(start,end);
        for(const value of [0,25,50,75,100]) text(String(value),plot.left+value*chartWidth/100,240);
        hours.forEach((hour,i)=>{
          const radius=bubble?Math.sqrt(data[1][i])*2:5;
          ctx.beginPath();ctx.arc(plot.left+hour*chartWidth/100,y(data[0][i]),radius,0,2*Math.PI);
          ctx.fillStyle=primary;ctx.fill();
        });
        text('Horas',260,260);
        return names.map((month,i)=>[month,hours[i],data[0][i],...(bubble?[data[1][i]]:[])]);
      },
      radar() {
        const metrics=['Prazo','Qualidade','Volume','Cobertura','Retorno'];
        const points=(values)=>values.map((value,index)=>{
          const angle=angleOffset+index*2*Math.PI/metrics.length;
          return [260+Math.cos(angle)*value,123+Math.sin(angle)*value];
        });
        [25,50,75,100].forEach(radius=>path(points(metrics.map(()=>radius)),line,true));
        points(metrics.map(()=>110)).forEach(([x,y],i)=>text(metrics[i],x,y,i===0?'center':x>260?'left':'right'));
        const values=data.map((group,index)=>metrics.map((_,i)=>Math.min(95,group[i%group.length]+(i+index)%3*4)));
        visible.forEach(i=>path(points(values[i]),colors[i],true));

        return metrics.map((metric,i)=>[metric,values[0][i],values[1][i]]);
      },
      heatmap() {
        const block=chartWidth/names.length;
        const output=[];
        names.forEach((name,i)=>text(name,plot.left+(i+.5)*block,49));
        areas.forEach((area,s)=>{
          text(area,plot.left,97+70*s,'left');
          names.forEach((name,i)=>{
            const value=data[s][i], left=plot.left+i*block;
            ctx.globalAlpha=.18+value/140;
            ctx.fillStyle=primary;
            ctx.fillRect(left+2,106+70*s,block-4,37);
            ctx.globalAlpha=1;
            text(String(value),left+block/2,151+70*s);
            output.push([area,name,value]);
          });
        });
        return output;
      },
      candlestick() {
        grid();
        const output=names.map((name,i)=>{
          const close=data[0][i], open=close+(i%2===0?-12:7);
          return [name,open,Math.min(open,close)-8,Math.max(open,close)+6,close];
        });
        output.forEach(([,open,low,high,close],i)=>{
          const color=close>=open?primary:secondary;
          path([[x(i),y(low)],[x(i),y(high)]],color);
          ctx.fillStyle=color;
          ctx.fillRect(x(i)-10,y(Math.max(open,close)),20,Math.abs(y(close)-y(open)));
        });
        legend(['Alta','Queda'],colors);
        return output;
      },
      area() {
        grid();
        const points=data[0].map((value,i)=>[x(i),y(value)]);
        ctx.beginPath();
        ctx.moveTo(points[0][0],plot.bottom);
        points.forEach(([px,py])=>ctx.lineTo(px,py));
        ctx.lineTo(points.at(-1)[0],plot.bottom);
        ctx.closePath();
        ctx.fillStyle=primary;
        ctx.globalAlpha=.30;
        ctx.fill();
        ctx.globalAlpha=1;
        path(points,primary);
        return names.map((name,i)=>[name,data[0][i]]);
      },
      stacked() {
        grid(true,200);
        for (const [i] of names.entries()) {
          let base=0;
          data.forEach((group,s)=>{
            const next=base+group[i]/2;
            ctx.fillStyle=colors[s];
            ctx.fillRect(x(i)-16,y(next),32,y(base)-y(next));
            base=next;
          });
        }
        legend(areas,colors);
        return names.map((name,i)=>[name,data[0][i],data[1][i]]);
      },
      treemap() {
        const total=data.map(sum);
        let left=plot.left;
        total.forEach((value,i)=>{
          const width=value/sum(total)*chartWidth;
          ctx.fillStyle=colors[i];
          ctx.fillRect(left+2,plot.top,width-4,170);
          left+=width;
        });
        legend(areas,colors);
        return areas.map((area,i)=>[area,total[i]]);
      },
      funnel() {
        const labels=['Recebidos','Triados','Em análise','Concluídos'];
        const total=sum(data[0]);
        const shares=[1,.81,.62,.47].map(scale=>Math.round(total*scale));
        shares.forEach((value,index)=>{
          const width=225*value/total;
          const top=32+47*index;
          ctx.fillStyle=colors[index%2];
          ctx.fillRect(190-width/2,top,width,37);
          text(labels[index]+' · '+value,317,top+18,'left');
        });
        return labels.map((label,index)=>[label,shares[index]]);
      },
      waterfall() {
        const deltas=[42,17,-10,22,-9,15].slice(start,end);
        const balances=[0];
        for(const delta of deltas)balances.push(balances.at(-1)+delta);
        const min=Math.min(0,Math.floor(Math.min(...balances)/25)*25), max=Math.max(25,Math.ceil(Math.max(...balances)/25)*25);
        const axis=value=>y((value-min)*100/(max-min));
        for(let tick=min;tick<=max;tick+=25){
          path([[plot.left,axis(tick)],[plot.right,axis(tick)]],line);
          text(String(tick),plot.left-8,axis(tick),'right');
        }
        names.forEach((name,index)=>text(name,x(index),plot.bottom+19));
        return names.map((name,i)=>{
          const previous=balances[i], next=balances[i+1];
          ctx.fillStyle=deltas[i]>=0?primary:secondary;
          ctx.fillRect(x(i)-15,axis(Math.max(previous,next)),30,Math.abs(axis(next)-axis(previous)));
          if (i<names.length-1) path([[x(i)+15,axis(next)],[x(i+1)-15,axis(next)]],foreground);
          return [name,deltas[i],next];
        });
      },
      sparkline() {
        const points=data[0].map((value,i)=>[x(i),y(value)]);
        ctx.lineWidth=3;
        path(points,primary);
        text('Tendência de volume',260,207);
        return names.map((name,i)=>[name,data[0][i]]);
      },
      time() {
        grid(false);
        const days=[2,16,36,83,98,153].slice(start,end);
        const span=days.at(-1)-days[0];
        const points=data[0].map((value,i)=>[plot.left+(days[i]-days[0])*chartWidth/span,y(value)]);
        path(points,primary);
        const formatter=new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',day:'2-digit',month:'2-digit'});
        return days.map((day,i)=>{
          const label=formatter.format(new Date(Date.UTC(2026,0,day)));
          const [px,py]=points[i];
          ctx.fillStyle=primary;
          ctx.beginPath();ctx.arc(px,py,4,0,2*Math.PI);ctx.fill();
          text(label,px,plot.bottom+22);
          return [label,data[0][i]];
        });
      },
      combined() {
        grid();
        data[0].forEach((value,i)=>{
          ctx.fillStyle=primary;
          ctx.fillRect(x(i)-14,y(value),28,plot.bottom-y(value));
        });
        path(data[1].map((value,i)=>[x(i),y(value)]),secondary);
        legend(areas,colors);
        return names.map((name,i)=>[name,data[0][i],data[1][i]]);
      },
      gauge() {
        const value=Math.round(sum(data[0])/data[0].length);
        function arc(until,color) {
          ctx.beginPath();ctx.arc(260,182,112,Math.PI,until);ctx.lineWidth=17;ctx.strokeStyle=color;ctx.stroke();
        }
        arc(2*Math.PI,line);
        arc(Math.PI+Math.PI*value/100,primary);
        ctx.font='bold 31px system-ui,sans-serif';
        text(value+'%',260,169);
        ctx.font='13px system-ui,sans-serif';
        text('0%',148,208);text('100%',372,208);
        return [['Indicador de desempenho',value]];
      }
    };
    const renderer = {solidPie:'pie',bubble:'scatter'}[type] || type;
    rows=examples[renderer]();
    $('#chart-table').innerHTML=rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('');
    const selectedSeries=seriesControl?.value ? ` · Série: ${areas[visible[0]]}` : '';
    const range=windowSize<months.length-periodStart?` · ${names[0]} a ${names.at(-1)}`:'';
    $('#chart-caption').textContent=`${period[periodStart===0?0:1]}${range}${selectedSeries} · ${rows.length} registros na tabela de dados.`;
    const hover=$('#chart-hover');
    if(hover)hover.hidden=true;
    if (pointControl) {
      const prior=pointControl.selectedOptions[0]?.text;
      pointControl.replaceChildren(...rows.map(([label],i)=>new Option(label,String(i))));
      const retained=rows.findIndex(([label])=>label===prior);
      showPoint(Math.max(0,retained));
    }
  }
  function showPoint(index) {
    if (Number(pointControl.value)!==index) pointControl.value=String(index);
    const row=rows[index];
    const readings=row.slice(1).flatMap((value,position)=> {
      if (multiSeries && seriesControl.value!=='' && Number(seriesControl.value)!==position) return [];
      return [labelsByType[type][position+1]+': '+value];
    });
    const output=$('#chart-point-data');
    const next=row[0]+' · '+readings.join(' · ');
    if (output.textContent!==next) output.textContent=next;
  }
  if (pointControl) {
    pointControl.onchange=()=>showPoint(Number(pointControl.value));
    canvas.onpointermove=event=>{
      if (event.pointerType!=='mouse') return;
      const box=canvas.getBoundingClientRect();
      const x=(event.clientX-box.left)*520/box.width;
      const y=(event.clientY-box.top)*270/box.height;
      const tooltip=$('#chart-hover');
      if (x<plot.left || x>=plot.right || y<plot.top || y>plot.bottom){tooltip.hidden=true;return;}
      showPoint(Math.floor((x-plot.left)*rows.length/chartWidth));
      tooltip.textContent=$('#chart-point-data').textContent;
      tooltip.hidden=false;
      tooltip.style.top=Math.max(0,event.clientY-box.top-54)+'px';
      tooltip.style.left=Math.max(0,Math.min(event.clientX-box.left+8,box.width-tooltip.offsetWidth))+'px';
    };
    canvas.onpointerleave=()=>{$('#chart-hover').hidden=true;};
  }
  if(editable){
    const dialog=$('#chart-editor'), opener=$('#chart-edit');
    const form=dialog.querySelector('form');
    const {month,area,amount}=form.elements;
    function fillValue(source=series){
      amount.value=source[Number(area.value)][Number(month.value)];
    }
    opener.onclick=()=>{
      const start=Number(limit.value)+windowStart;
      month.replaceChildren(...months.slice(start,start+windowSize).map((label,index)=>new Option(label,String(start+index))));
      month.value=String(start+Number(pointControl.value));
      area.value=seriesControl.value||'0';
      fillValue();
      dialog.showModal();
    };
    month.onchange=area.onchange=()=>fillValue();
    $('#chart-edit-original').onclick=()=>fillValue(initialSeries);
    $('#chart-edit-cancel').onclick=()=>dialog.close();
    dialog.onclose=()=>opener.focus();
    form.onsubmit=event=>{
      event.preventDefault();
      const monthIndex=Number(month.value), areaIndex=Number(area.value);
      const value=amount.valueAsNumber;
      if(!Number.isInteger(value)||value<0||value>100)return;
      series[areaIndex][monthIndex]=value;
      dialog.close();
      redraw();
      showPoint(monthIndex-Number(limit.value)-windowStart);
      $('#chart-edit-status').textContent=`${areas[areaIndex]} em ${months[monthIndex]}: ${value}.`;
    };
  }
  limit.onchange=()=>{setWindowOptions();redraw();};
  if (seriesControl) seriesControl.onchange=redraw;
  for(const control of legendControls)control.onclick=()=>{
    seriesControl.value=seriesControl.value===''?String(1-Number(control.dataset.chartLegend)):'';
    redraw();
  };
  if(windowControl){
    windowControl.onchange=()=>{
      windowSize=Number(windowControl.value);
      windowStart=Math.min(windowStart,months.length-Number(limit.value)-windowSize);
      redraw();
    };
    for(const [selector,direction] of [['#chart-pan-back',-1],['#chart-pan-next',1]]) $(selector).onclick=()=>{
      windowStart+=direction;
      redraw();
      if($(selector).disabled)windowControl.focus();
    };
    $('#chart-reset').onclick=()=>{setWindowOptions();redraw();windowControl.focus();};
  }
  $('#chart-export').onclick=()=>download(page.id+'.csv','\ufeff'+[labelsByType[type],...rows].map(row=>row.map(csvField).join(';')).join('\n'),'text/csv;charset=utf-8');
  const observer=new MutationObserver(()=>{
    if(canvas.isConnected) redraw();
    else observer.disconnect();
  });
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  const resize=new ResizeObserver(redraw);
  resize.observe(canvas);
  window.addEventListener('hashchange',()=>{observer.disconnect();resize.disconnect();},{once:true});
  setWindowOptions();
  redraw();
}
