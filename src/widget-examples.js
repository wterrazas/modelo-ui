function banparaWidgetExamples(view, {card, escape}, dashboard) {
  const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
  const number = new Intl.NumberFormat('pt-BR');
  const path = (label, route) => `<a href="#/${route}">${escape(label)}</a>`;
  const select = (label, options, data) => `<label class="lab-field"><span>${label}</span><select ${data}>${
    options.map(([value, name])=>`<option value="${value}">${name}</option>`).join('')}</select></label>`;
  const period = () => select('Período', [['week','Semana'], ['month','Mês'], ['year','Ano']], 'data-widget-period');
  const status = '<p role="status" data-widget-status></p>';
  const table = (name, headers, rows) => `<div class="library-table" role="region" aria-label="${name}" tabindex="0"><table>
    <thead><tr>${headers.map(header=>`<th scope="col">${header}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([first,...rest])=>`<tr><th scope="row">${first}</th>${rest.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const metric = (label, value) => `<li><span>${label}</span><strong>${value}</strong></li>`;
  const metrics = (entries, factor = 1) => `<ul class="widget-metrics">${entries.map(([label, value, unit = '']) => {
    const scaled = value * factor;
    return metric(label, unit === 'BRL' ? currency.format(scaled) : number.format(scaled) + unit);
  }).join('')}</ul>`;
  const scale = {week:1, month:4, year:48};
  const measure = (entries) => `<ul class="widget-metrics">${entries.map(([label,value,max,unit]) =>
    `<li><span>${label}</span><strong>${number.format(value)} de ${number.format(max)} ${unit}</strong>
       <meter min="0" max="${max}" value="${value}" aria-label="${label}"></meter></li>`).join('')}</ul>`;
  const series = (entries, divisor, unit = '') => `<ul class="widget-metrics">${entries.map(([label,value]) =>
    `<li><span>${label}</span><strong>${number.format(value)}${unit}</strong>
       <meter min="0" max="${divisor}" value="${value}" aria-label="${label}"></meter></li>`).join('')}</ul>`;

  const summaryWidgets = [
    ['indicadores','Indicadores comerciais', [
      ['Clientes',128], ['Pedidos',34], ['Receita',4820,'BRL'], ['Vendas semanais',1250,'BRL'],
      ['Total de pedidos',79], ['Variação de clientes',4.2,'%'], ['Tendência de pedidos',6.8,'%']
    ], 'operacoes'],
    ['audiencia','Audiência digital', [
      ['Usuários ativos',398], ['Usuários on-line',24], ['Sessões',640], ['Rejeição',19,'%'], ['Duração média',4,' min'],
      ['Chrome',271], ['Firefox',74], ['Safari',53], ['Brasil',370], ['Argentina',28],
      ['Celular',204], ['Computador',174], ['Tablet',20]
    ], 'analytics'],
    ['conversao','Tráfego e conversão', [
      ['Meta de conversões',120], ['Conversões',76], ['Taxa de conversão',7.6,'%'], ['Gastos',620,'BRL'],
      ['Tempo no site',24,' h'], ['Busca por atendimento',41], ['Busca por prazo',35],
      ['Usuários recorrentes',27,'%'], ['Belém',54], ['Marabá',22]
    ], 'analytics'],
    ['desempenho','Desempenho comercial', [
      ['Itens vendidos',48], ['Reembolsos',2], ['Envios',41], ['Em processamento',5],
      ['Vendas no balcão',1220,'BRL'], ['Vendas no portal',2300,'BRL'], ['Total',3520,'BRL']
    ], 'pedidos'],
    ['aprendizagem','Indicadores de aprendizagem', [
      ['Alunos',82], ['Instrutores',9], ['Cursos',12], ['Nota média',8.4], ['Matrículas',34],
      ['Matrículas no período anterior',28], ['Taxa de inscrição',41.5,'%']
    ], 'cursos'],
    ['campanhas','Campanhas', [
      ['Pesquisa · receita',1300,'BRL'], ['Pesquisa · cliques',580], ['Indicação · receita',940,'BRL'], ['Indicação · cliques',420]
    ], 'analytics']
  ];
  const fixedMetrics = new Set(['Usuários on-line','Duração média','Nota média','Instrutores','Cursos']);
  const widgetForm = (contents, action, name) => `<form class="lab-form" data-widget-form="${name}">
    ${contents}<button class="btn" type="submit">${action}</button>${status}</form>`;
  const input = (label, attrs) => `<label class="lab-field"><span>${label}</span><input ${attrs}></label>`;
  const accountModes = [['register','Cadastro'], ['login','Acesso'], ['recover','Recuperação'],
    ['reset','Redefinição'], ['profile','Perfil e experiência']];
  const accountFields = {
    register: () => input('Nome fictício','name="name" required maxlength="80"') + input('E-mail fictício','type="email" name="email" required') +
      input('Senha de exemplo','type="password" name="password" required minlength="8" autocomplete="new-password"'),
    login: () => input('E-mail fictício','type="email" name="email" required') +
      input('Senha de exemplo','type="password" name="password" required minlength="8" autocomplete="off"'),
    recover: () => input('E-mail fictício','type="email" name="email" required'),
    reset: () => input('Nova senha de exemplo','type="password" name="password" required minlength="8" autocomplete="new-password"') +
      input('Repita a senha de exemplo','type="password" name="repeat" required minlength="8" autocomplete="new-password"'),
    profile: () => input('Nome fictício','name="name" required maxlength="80"') + input('Experiência fictícia','name="experience" required maxlength="100"')
  };
  const accountConfirmation = {
    register:'Cadastro fictício concluído.', login:'Acesso fictício confirmado.',
    recover:'Pedido de recuperação simulado.', reset:'Redefinição fictícia concluída.', profile:'Perfil e experiência confirmados.'
  };
  const sections = [
    ['Detalhes dos indicadores', [
      ...summaryWidgets.map(([id,title,entries,target]) => [id,title,period()+`<div data-widget-render></div>${path('Ver painel relacionado',target)}`,
        value => metrics(entries.map(entry => {
          const [label, amount, unit] = entry;
          return [label, unit==='%' || fixedMetrics.has(label) ? amount / scale[value] : amount, unit];
        }), scale[value])]),
      ['participacao','Participação',select('Distribuição',[
        ['market','Mercado'], ['product','Produtos'], ['traffic','Tráfego']
      ], 'data-widget-period')+'<div data-widget-render></div>', value => series({
        market:[['Agência',50],['Portal',32],['Parceiros',18]],
        product:[['Serviços',55],['Conta',25],['Outros',20]],
        traffic:[['Pesquisa',42],['Direto',35],['Indicação',23]]
      }[value], 100, '%')],
      ['capacidade','Capacidade e economia',measure([
        ['Armazenamento usado',1280,2048,'MB'],['Espaço restante',768,2048,'MB'],['Banda economizada',36,60,'GB']
      ])],
      ['metas','Metas',period()+'<div data-widget-render></div>', value => measure([
        ['Receita',9200*scale[value],12000*scale[value],'reais'],['Visitantes',1040*scale[value],1500*scale[value],'visitas'],
        ['Atendimentos',48*scale[value],60*scale[value],'solicitações']
      ])],
      ['funil','Funil de compras',series([['Compras iniciadas',240],['Finalizadas',144],['Abandonadas',96]],240)+
        metrics([['Taxa de abandono',40,'%'],['Taxa de conclusão',60,'%'],['Taxa de rejeição',16,'%'],['Receita',7200,'BRL']])+path('Ver carrinho','carrinho')],
      ['projetos','Estatísticas de projetos',metrics([['Projetos',3],['Equipes',2],['Entregas',7]])+
        table('Equipe por projeto',['Projeto','Equipe','Progresso'],[
          ['Portal','Experiência','70%'],['Dados','Indicadores','55%'],['Agenda','Experiência','90%']
        ])+path('Ver quadro de trabalho','kanban')],
      ['velas','Velas e previsões',period()+select('Série',[['hours','Horas'],['income','Receita']], 'data-widget-secondary')+
        '<div data-widget-render></div>'+path('Abrir demonstração de velas','grafico-velas'),
        (value, mode) => {
          const factor = scale[value];
          const format = amount => mode==='income'?currency.format(amount*120):number.format(amount)+' h';
          const candles = [[11,9,15,14],[14,10,19,12],[12,11,20,18]].map(points=>points.map(point=>point*factor));
          const chart = `<figure class="widget-candle-figure"><figcaption>${mode==='income'?'Receita por etapa':'Horas por etapa'}</figcaption>
            <div class="widget-candles" aria-hidden="true">${candles.map(([open,low,high,close]) => {
              const max = 22 * factor;
              return `<span class="widget-candle" data-down="${close<open}"
                style="--wick-start:${low/max*100}%;--wick-height:${(high-low)/max*100}%;--body-start:${Math.min(open,close)/max*100}%;--body-height:${Math.abs(close-open)/max*100}%"></span>`;
            }).join('')}</div></figure>`;
          return chart + table('Valores das velas',['Etapa','Abertura','Mínimo','Máximo','Fechamento'],
            candles.map((points,index)=>[`Etapa ${index+1}`,...points.map(format)]))+
            metrics([['Horas previstas',54*factor,' h'],['Horas trabalhadas',44*factor,' h'],['Receita prevista',6480*factor,'BRL']]);
        }],
      ['cursos-navegacao','Navegação de cursos',select('Série de cursos',[['new','Novos'],['paid','Pagos']], 'data-widget-period')+
        '<div data-widget-render></div>', value => series(value==='new' ? [['Portal',24],['Busca',32],['Indicação',12]] :
          [['Portal',16],['Busca',24],['Indicação',10]], 40)],
      ['chamados','Volumes de chamados',period()+
        select('Situação',[['created','Criados'],['resolved','Resolvidos'],['reopened','Reabertos'],['unsolved','Não resolvidos']], 'data-widget-secondary')+
        select('Divisão',[['source','Fonte'],['priority','Prioridade'],['status','Estado'],['category','Categoria']], 'data-widget-split')+
        '<div data-widget-render></div>', (value,state,split) => {
          const groups = {source:['Portal','E-mail','Telefone'],priority:['Alta','Média','Baixa'],
            status:['Triagem','Atendimento','Revisão'],category:['Cadastro','Prazo','Operação']};
          const totals = {created:[18,15,9],resolved:[14,10,7],reopened:[2,1,1],unsolved:[4,3,2]};
          return metrics(groups[split].map((label,index)=>[label,totals[state][index]*scale[value]]));
        }]
    ]],
    ['Tabelas, arquivos e listas', [
      ['compras','Compras e clientes',select('Lista',[['purchases','Compras'],['customers','Clientes']],'data-widget-record-kind')+
        '<div data-widget-purchases></div><div data-widget-customers hidden></div>'+path('Consultar clientes','clientes-loja')],
      ['cursos-inscritos','Cursos inscritos',period()+
        select('Acesso',[['all','Todos'],['paid','Pago'],['free','Gratuito']], 'data-widget-secondary')+
        select('Ordenar por',[['popular','Popularidade'],['rated','Avaliação']], 'data-widget-split')+'<div data-widget-render></div>',
        (value, access, order) => {
          const courses = [['Atendimento','paid',36,4.3],['Acessibilidade','free',28,4.9],['Indicadores','paid',21,4.7],['Agendas','free',16,4.1]];
          return table('Cursos e matrículas',['Curso','Acesso','Matrículas','Avaliação'], courses
            .filter(([,type])=>access==='all'||type===access)
            .sort((a,b)=>b[order==='popular'?2:3]-a[order==='popular'?2:3])
            .map(([name,type,count,rating])=>[name,type==='paid'?'Pago':'Gratuito',number.format(count*scale[value]),number.format(rating)]));
        }],
      ['pagamentos','Pagamentos',`<p>Cartão demonstrativo •••• 2048 · validade 06/29</p>`+
        table('Histórico de pagamentos',['Movimento','Valor','Estado'],[
          ['Assinatura de Junho',currency.format(218),'Confirmado'],['Assinatura de Maio',currency.format(218),'Confirmado']
        ])+path('Consultar faturamento','faturamento-loja')],
      ['arquivos','Arquivos compartilhados','<div data-widget-files></div>'],
      ['experiencia','Experiência e páginas mais vistas',`<ul><li>Atendimento digital · 2 anos</li><li>Operações · 1 ano</li></ul>
        <ol><li>${path('Catálogo · 182 visitas','catalogo')}</li><li>${path('Formulários · 136 visitas','formularios')}</li></ol>
        ${path('Abrir perfil de exemplo','perfil')}`],
      ['tarefas','Tarefas e equipes',period()+`<div data-widget-render></div>
        <label><input type="checkbox" data-widget-task> Revisar os indicadores</label> ${path('Abrir quadro','kanban')}${status}`,
        value => metrics([['Equipe de atendimento',12],['Equipe de operações',8],['Tarefas concluídas',14]],scale[value])],
      ['transacoes','Transações','<div data-widget-transactions></div>'],
      ['atividade','Atividade recente',`<ol>
        <li><time datetime="2026-12-05">5 de dezembro</time> · ${path('Atualização no mural','atividade-social')}</li>
        <li><time datetime="2026-12-04">4 de dezembro</time> · ${path('Reunião registrada','eventos')}</li>
        <li><time datetime="2026-12-03">3 de dezembro</time> · ${path('Pedido conferido','pedidos')}</li></ol>`],
      ['sugestoes','Sugestões analíticas',`<ul>
        <li>Conteúdo · ${path('Comparar páginas mais consultadas',dashboard==='analytics'?'grafico-barras':'analytics')}</li>
        <li>Técnica · ${path('Investigar a tendência das sessões','grafico-serie-temporal')}</li>
        <li>Geografia · ${path('Identificar a região de atendimento','mapa-regional')}</li></ul>`],
      ['suporte','Projetos em andamento e suporte',measure([['Portal interno',70,100,'%'],['Catálogo',55,100,'%']])+
        '<div data-widget-support></div>'+path('Ver chamados','chamados-cards')]
    ]],
    ['Comércio, pessoas e formulários', [
      ['comercio','Comércio', select('Ciclo de cobrança',[['month','Mensal'],['year','Anual']],'data-widget-period')+
        `<div data-widget-render></div><p>${path('Abrir carrinho','carrinho')} · ${path('Revisar pedido','finalizar-pedido')}</p>`,
        value => metrics([['Itens do pedido',2],['Subtotal',120,'BRL'],['Frete',10,'BRL'],['Total a pagar',130,'BRL'],
          ['Assinatura',value==='year'?864:80,'BRL']])],
      ['mural','Usuários e mural',select('Pessoas',[['all','Todas'],['team','Equipe']],'data-widget-period')+
        `<div data-widget-render></div><p>${path('Eventos','eventos')} · ${path('Avisos','notificacoes-sociais')} ·
          ${path('Associações','associacoes')} · ${path('Convites','convites')} · ${path('Seguidores','seguidores')} · ${path('Perfil','perfil')}</p>`,
        value => `<ul><li>Equipe de Operações</li><li>Equipe de Atendimento</li>${value==='all'?'<li>Comunidade de aprendizagem</li>':''}</ul>
          <button type="button" class="btn secondary" data-widget-follow aria-pressed="false">Acompanhar equipe</button>`],
      ['erros','Erros',`<ul><li>${path('Acesso restrito','erro-403')}</li><li>${path('Página indisponível','erro-404')}</li>
        <li>${path('Falha simulada','erro-500')}</li></ul>`],
      ['conta','Formulários de conta', select('Fluxo de conta',accountModes,'data-widget-period')+
        '<div data-widget-render></div>', value => widgetForm(accountFields[value](), 'Validar '+
          accountModes.find(([id])=>id===value)[1].toLowerCase(), 'account-'+value)],
      ['criacao','Criação e mídia', select('Exemplo de criação',[
        ['post','Postagem'],['message','Mensagem'],['photo','Foto'],['files','Arquivos']
      ],'data-widget-period')+'<div data-widget-render></div>', value => {
        if (value==='photo' || value==='files') {
          const options = value==='photo' ? 'accept="image/png,image/jpeg"' : 'accept="image/png,image/jpeg,application/pdf" multiple';
          return widgetForm(input(value==='photo'?'Foto fictícia':'Arquivos fictícios',
            `type="file" required name="attachments" ${options}`) + '<ul data-widget-attachments></ul>',
            'Simular envio', value);
        }
        const contents = `${value==='message'?input('Destinatário fictício','type="email" required name="recipient"'):''}
          <label class="lab-field"><span>${value==='post'?'Conteúdo da postagem':'Texto da mensagem'}</span>
          <textarea required maxlength="500" name="content"></textarea></label><p data-widget-content></p>`;
        return widgetForm(contents, value==='post'?'Publicar demonstração':'Enviar simulação', value);
      }],
      ['integracao','Integração e preferências',`<div class="library-row">
        ${path('Abrir convites','convites')}${path('Abrir preferências','preferencias')}</div>
        <div data-widget-welcome><p>Revise as informações de integração antes de solicitar acesso.</p>
          <button class="btn secondary" type="button" data-widget-dismiss>Dispensar aviso</button></div>
        <label class="lab-field"><span>Progresso da integração</span><progress max="2" value="0" data-widget-onboarding></progress></label>
        <label><input type="checkbox" data-widget-step> Dados conferidos</label>
        <label><input type="checkbox" data-widget-step> Convite revisado</label>
        <p data-widget-owner>Titular fictício: Equipe de Atendimento.</p>
        <div class="library-row">
          <button class="btn secondary" type="button" data-widget-risk="transfer">Transferir titularidade fictícia</button>
          <button class="btn secondary" type="button" data-widget-risk="delete">Excluir conta fictícia</button>
        </div>${status}
        <dialog aria-labelledby="widget-risk-title"><h3 id="widget-risk-title"></h3>
          <p>A alteração fica nesta demonstração.</p>
          <form method="dialog" class="library-row"><button class="btn secondary" value="cancel" autofocus>Cancelar</button>
          <button class="btn" value="confirm">Confirmar simulação</button></form>
        </dialog>`],
      ['complementares','Cartões complementares',`<div class="library-row">
        ${path('Boas-vindas e atalhos','catalogo')}${path('Comparar planos','planos-comparacao')}
        ${path('Criar reunião','evento-novo')}${path('Consultar calendário','calendario')}${path('Ver detalhes do pedido','pedido')}
        </div>${select('Local do exemplo',[['belem','Belém'],['maraba','Marabá']],'data-widget-period')}
        <div data-widget-render></div>`, value => {
          const local = value==='belem'?'Belém':'Marabá';
          return `<dl><dt>Clima demonstrativo</dt><dd>${local} · ${value==='belem'?28:31} °C</dd>
            <dt>Localização do projeto</dt><dd>${local}</dd><dt>Próxima reunião</dt><dd>Revisão da equipe · 10h</dd>
            <dt>Pedido fictício</dt><dd>DEMO-042 · Em conferência</dd></dl>`+
            measure([['Progresso da equipe',value==='belem'?72:58,100,'%']]);
        }],
      ['comunicacao','Comunicação',`<article><h3>Discussão de atendimento</h3><p>Conferência semanal da fila.</p>${path('Abrir conversa','chat')}</article>
        <article><h3>Reunião da equipe</h3><p><time datetime="2026-12-07">7 de dezembro</time></p>${path('Consultar agenda','eventos')}</article>
        <article><h3>Verifique o e-mail</h3>${path('Abrir confirmação','confirmacao-email')}</article>`]
    ]]
  ];

  const dashboardWidgets = dashboard && banparaDashboardWidgets(dashboard, {path, select, period, table, metrics, measure, series, scale, currency, status});
  const collection = dashboard ? [[dashboardWidgets.title, [
    ...sections.flatMap(([,list])=>list).filter(([id])=>dashboardWidgets.reuse.includes(id)), ...dashboardWidgets.examples
  ]]] : sections;
  const toc = collection.map(([heading],index)=>`<button class="btn secondary" type="button" data-widget-jump="${index}">${heading}</button>`).join('');
  view.insertAdjacentHTML('beforeend', (dashboard ? '' : card('Exemplos por grupo', `<nav class="library-row" aria-label="Grupos de widgets">${toc}</nav>`))+
    collection.map(([heading,list],index)=>`<section class="widget-collection" aria-labelledby="widget-section-${index}">
      <h2 id="widget-section-${index}" tabindex="-1">${heading}</h2><div class="widget-collection-grid">
      ${list.map(([id,title,body])=>card(title,`<div class="widget-example" data-widget-example="${id}">${body}</div>`)).join('')}</div></section>`).join(''));
  for (const control of view.querySelectorAll('[data-widget-jump]')) {
    control.onclick = () => view.querySelector('#widget-section-'+control.dataset.widgetJump).focus();
  }
  for (const [,list] of collection) {
    for (const [id,, , render] of list) {
      if (!render) continue;
      const widget = view.querySelector(`[data-widget-example="${id}"]`);
      const fields = [...widget.querySelectorAll('select')];
      const draw = () => {widget.querySelector('[data-widget-render]').innerHTML = render(...fields.map(field=>field.value));};
      for (const field of fields) field.onchange = draw;
      draw();
    }
  }
  if (!dashboard) bindWorkflows();

  function bindWorkflows() {
    const workflowGroups = view.querySelector('[aria-labelledby=widget-section-2]');
    workflowGroups.addEventListener('input', event => {
      if (['password','repeat'].includes(event.target.name)) event.target.form.elements.namedItem('repeat')?.setCustomValidity('');
    });
    workflowGroups.addEventListener('submit', event => {
      const form = event.target;
      const flow = form.dataset.widgetForm;
      if (!flow) return;
      event.preventDefault();
      const feedback = form.querySelector('[role=status]');
      const account = flow.startsWith('account-') ? flow.slice(8) : null;
      if (account) {
        const {repeat,password} = form.elements;
        if (repeat && repeat.value!==password.value) {
          repeat.setCustomValidity('As senhas de exemplo devem ser iguais.');
          repeat.reportValidity();
          return;
        }
        for (const field of form.querySelectorAll('input[type=password]')) field.value = '';
        feedback.textContent = accountConfirmation[account];
        return;
      }
      const attachments = form.elements.namedItem('attachments');
      if (attachments) {
        const list = form.querySelector('[data-widget-attachments]');
        const files = [...attachments.files];
        const formats = flow==='photo'?['image/png','image/jpeg']:['image/png','image/jpeg','application/pdf'];
        list.replaceChildren();
        if (files.length>5 || files.some(file=>!formats.includes(file.type) || file.size>5*1024*1024)) {
          feedback.textContent = 'Selecione até cinco arquivos aceitos de até 5 MiB por arquivo.';
          attachments.focus();
          return;
        }
        list.replaceChildren(...files.map(file => {
          const item = document.createElement('li');
          item.textContent = file.name;
          return item;
        }));
        feedback.textContent = files.length===1?'Envio de um arquivo simulado.':`Envio de ${files.length} arquivos simulado.`;
        return;
      }
      const content = form.elements.namedItem('content');
      if (!content.value.trim()) {
        feedback.textContent = 'Escreva o conteúdo da demonstração.';
        content.focus();
        return;
      }
      form.querySelector('[data-widget-content]').textContent = content.value.trim();
      feedback.textContent = flow==='post'?'Postagem fictícia publicada.':'Mensagem fictícia confirmada.';
    });
    const onboarding = view.querySelector('[data-widget-example="integracao"]');
    const progress = onboarding.querySelector('progress');
    const dialog = onboarding.querySelector('dialog');
    const onboardingStatus = onboarding.querySelector('[role=status]');
    let riskTrigger;
    onboarding.onchange = () => { progress.value = onboarding.querySelectorAll('[data-widget-step]:checked').length; };
    onboarding.onclick = event => {
      const dismiss = event.target.closest('[data-widget-dismiss]');
      if (dismiss) {
        dismiss.closest('[data-widget-welcome]').hidden = true;
        onboarding.querySelector('[data-widget-step]').focus();
        onboardingStatus.textContent = 'Aviso dispensado.';
      }
      const trigger = event.target.closest('[data-widget-risk]');
      if (!trigger) return;
      riskTrigger = trigger;
      dialog.querySelector('h3').textContent = riskTrigger.textContent;
      dialog.returnValue = '';
      dialog.showModal();
    };
    dialog.onclose = () => {
      riskTrigger?.focus();
      if (dialog.returnValue!=='confirm') {
        onboardingStatus.textContent = 'Operação cancelada.';
        return;
      }
      const owner = onboarding.querySelector('[data-widget-owner]');
      owner.textContent = riskTrigger.dataset.widgetRisk==='transfer'
        ? 'Titular fictício: Equipe de Operações.'
        : 'Conta fictícia excluída da demonstração.';
      onboardingStatus.textContent = 'Alteração fictícia confirmada.';
    };
  }

  const task = view.querySelector('[data-widget-task]');
  if (task) task.onchange = () => {
    task.closest('.widget-example').querySelector('[role=status]').textContent = task.checked?'Tarefa concluída.':'Tarefa pendente.';
  };
  let follow = false;
  const people = view.querySelector('[data-widget-example="mural"]');
  function syncFollow() {
    people.querySelector('[data-widget-follow]').setAttribute('aria-pressed',String(follow));
  }
  people?.addEventListener('change',syncFollow);
  if (people) people.onclick = event => {
    if (!event.target.closest('[data-widget-follow]')) return;
    follow = !follow;
    syncFollow();
  };

  const files = view.querySelector('[data-widget-files]');
  if (files) bindFiles(files);

  function bindFiles(files) {
    const documents = [['Relatório de atividades','PDF','240 KB'], ['Indicadores mensais','CSV','48 KB'], ['Revisão de atendimento','TXT','5 KB']];
    files.innerHTML = table('Metadados dos arquivos',['Arquivo','Formato','Tamanho','Ação'], documents.map(([name,type,size],index) =>
      [name,type,size,`<button class="btn secondary" type="button" data-widget-file="${index}">Ver detalhes<span class="util-sr-only"> de ${name}</span></button>`]))+status;
    files.onclick = event => {
      const control = event.target.closest('[data-widget-file]');
      if (control) files.querySelector('[role=status]').textContent = documents[Number(control.dataset.widgetFile)].join(' · ') + ' · arquivo fictício.';
    };

  }

  const support = view.querySelector('[data-widget-support]');
  if (support) bindSupport(support);

  function bindSupport(support) {
    const tickets = ['Revisar indicador','Validar cadastro','Conferir prazo'];
    const agents = [['','Selecionar'],['ana','Ana (fictícia)'],['rui','Rui (fictício)']];
    support.innerHTML = table('Atribuir chamados',['Chamado','Selecionar','Responsável'],tickets.map((title,index) =>
      [title,`<label><input type="checkbox" data-widget-ticket="${index}"><span class="util-sr-only">Selecionar ${title}</span></label>`,
        select('Responsável por '+title,agents,`data-widget-agent="${index}"`)]))+status;
    support.onchange = event => {
      const widgetStatus = support.querySelector('[role=status]');
      if (event.target.matches('[data-widget-agent]')) {
        const {selectedOptions,dataset} = event.target;
        widgetStatus.textContent = tickets[dataset.widgetAgent]+' · '+(event.target.value?selectedOptions[0].textContent:'Sem responsável')+'.';
      } else {
        widgetStatus.textContent = support.querySelectorAll('input:checked').length+' chamado(s) selecionado(s).';
      }
    };

  }

  const purchases = view.querySelector('[data-widget-purchases]');
  const customers = view.querySelector('[data-widget-customers]');
  const recordsKind = view.querySelector('[data-widget-record-kind]');
  if (recordsKind) recordsKind.onchange = () => {
    purchases.hidden = recordsKind.value === 'customers';
    customers.hidden = !purchases.hidden;
  };
  bindRecords(purchases, 'purchases');
  bindRecords(customers, 'customers');
  bindRecords(view.querySelector('[data-widget-transactions]'), 'transactions');

  function bindRecords(container, kind) {
    if (!container) return;
    const bulk = kind!=='transactions';
    const person = kind==='customers';
    const rows = person ? [
      [1,'Equipe Norte',144,'Ativo'], [2,'Equipe Sul',120,'Ativo'], [3,'Equipe Leste',95,'Ativo'], [4,'Equipe Oeste',210,'Ativo']
    ] : [
      [1,'Atendimento',120,'Ativo'], [2,'Operações',95,'Ativo'], [3,'Tecnologia',340,'Ativo'], [4,'Dados',150,'Ativo']
    ];
    const pageSize = bulk?2:4;
    let index = 0;
    let sort = 'id';
    const selection = new Set();
    const actions = [['archive','Arquivar'],['delete','Excluir da demonstração'], ...(kind==='purchases'?[['refund','Reembolsar']]:[])];
    container.innerHTML = `${bulk?select('Ordenar por',[['id','Número'],['value','Maior valor']], 'data-widget-sort'):''}
      <div data-widget-record-table></div><div class="library-row">
      ${bulk?'<button class="btn secondary" type="button" data-direction="-1">Anterior</button><button class="btn secondary" type="button" data-direction="1">Próxima</button>':''}
      </div>${status}`;
    const announce = text => {container.querySelector('[role=status]').textContent = text;};
    function draw() {
      const visible = rows.filter(row=>row[3]!=='Excluído').sort((a,b)=>sort==='id'?a[0]-b[0]:b[2]-a[2]);
      const count = Math.max(1, Math.ceil(visible.length/pageSize));
      index = Math.min(index,count-1);
      const windowRows = visible.slice(index*pageSize,(index+1)*pageSize);
      const togglePage = '<label><input type="checkbox" data-widget-select-page><span class="util-sr-only">Selecionar página</span></label>';
      const headers = ['Registro',person?'Cliente fictício':'Área','Valor','Estado', bulk?togglePage:'Ação'];
      container.querySelector('[data-widget-record-table]').innerHTML = table({purchases:'Compras fictícias',customers:'Clientes fictícios',transactions:'Transações fictícias'}[kind],headers,
        windowRows.map(([id,unit,value,state])=>[`DEMO-${id}`,unit,currency.format(value),state,
          bulk?`<label><input type="checkbox" data-widget-record="${id}" ${selection.has(id)?'checked':''}>
            <span class="util-sr-only">Selecionar DEMO-${id}</span></label>`
          :select('Ação em DEMO-'+id,[['','Selecionar'],...actions],`data-widget-action="${id}"`)+
            `<button class="btn secondary" type="button" data-widget-apply="${id}" aria-label="Aplicar em DEMO-${id}" disabled>Aplicar</button>`]));
      if (bulk) {
        container.querySelector('[data-direction="-1"]').disabled = index===0;
        container.querySelector('[data-direction="1"]').disabled = index+1>=count;
        container.querySelector('[data-widget-record-table]').insertAdjacentHTML('afterbegin',
          select('Ação da seleção',[['','Selecionar'],...actions], 'data-widget-batch')+
          '<button class="btn secondary" type="button" data-widget-apply-batch disabled>Aplicar à seleção</button>');
        syncSelection();
      }
      announce(`Página ${index+1} de ${count}. Total ativo ${currency.format(visible.filter(row=>row[3]==='Ativo').reduce((sum,row)=>sum+row[2],0))}.`);
    }
    function syncSelection() {
      const all = container.querySelector('[data-widget-select-page]');
      const visible = [...container.querySelectorAll('[data-widget-record]')];
      const checked = visible.filter(control=>control.checked).length;
      all.disabled = !visible.length;
      all.checked = checked>0 && checked===visible.length;
      all.indeterminate = checked>0 && checked<visible.length;
      const batch = container.querySelector('[data-widget-batch]');
      batch.disabled = !selection.size;
      container.querySelector('[data-widget-apply-batch]').disabled = !selection.size || !batch.value;
    }
    function apply(action, ids) {
      const state = {archive:'Arquivado',delete:'Excluído',refund:'Reembolsado'}[action];
      for (const row of rows) if (ids.has(row[0])) row[3] = state;
      const count = ids.size;
      selection.clear();
      draw();
      container.querySelector('[data-widget-record-table] [role=region]').focus();
      announce(`${count} registro(s) atualizado(s). ${container.querySelector('[role=status]').textContent}`);
    }
    container.onchange = event => {
      const control = event.target;
      if (control.matches('[data-widget-sort]')) {sort = control.value; index = 0; draw(); return;}
      if (control.matches('[data-widget-select-page],[data-widget-record]')) {
        if (control.matches('[data-widget-select-page]')) {
          container.querySelectorAll('[data-widget-record]').forEach(box=>{box.checked = control.checked;});
        }
        for (const box of container.querySelectorAll('[data-widget-record]')) {
          const id = Number(box.dataset.widgetRecord);
          if (box.checked) selection.add(id);
          else selection.delete(id);
        }
        syncSelection();
      }
      if (control.matches('[data-widget-batch]')) syncSelection();
      if (control.matches('[data-widget-action]')) control.closest('td').querySelector('button').disabled = !control.value;
    };
    container.onclick = event => {
      if (event.target.closest('[data-widget-apply-batch]')) {
        apply(container.querySelector('[data-widget-batch]').value, selection);
        return;
      }
      const applyOne = event.target.closest('[data-widget-apply]');
      if (applyOne) {
        apply(applyOne.closest('td').querySelector('select').value, new Set([Number(applyOne.dataset.widgetApply)]));
        return;
      }
      const control = event.target.closest('[data-direction]');
      if (!control) return;
      index += Number(control.dataset.direction);
      draw();
      if (control.disabled) container.querySelector(`[data-direction="${-Number(control.dataset.direction)}"]`).focus();
    };
    draw();
  }
}

function banparaWidgetOverview(view) {
  const number = new Intl.NumberFormat('pt-BR');
  const currency = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
  const steps = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const weeklySales = [120,160,140,190,260,210,170];
  const dailyOrders = [6,9,8,12,15,11,18];
  const market = [['Agência',50],['Portal',32],['Parceiros',18]];
  const stages = [
    ['Clientes',number.format(128),'Consultar carteira','clientes-loja'],
    ['Pedidos',number.format(34),'Ver lista de pedidos','pedidos'],
    ['Receita',currency.format(4820),'Abrir painel de comércio','comercio']
  ];
  const bars = (values, format) => {
    const high = Math.max(...values);
    return `<ul class="widget-overview-bars">${values.map((value,index)=>`
      <li><span class="util-sr-only">${steps[index]}: ${format(value)}</span>
      <span aria-hidden="true" class="widget-overview-bar" style="--bar-height:${value/high*100}%"></span>
      <span aria-hidden="true">${steps[index]}</span></li>`).join('')}</ul>`;
  };
  view.insertAdjacentHTML('beforeend', `<section class="widget-overview" id="widgets-overview" aria-labelledby="widgets-overview-title">
    <h2 id="widgets-overview-title">Indicadores e gráficos</h2>
    <div class="widget-overview-grid">
      ${stages.map(([label,value,action,target])=>`<article class="card widget-overview-stat">
        <h3>${label}</h3><strong>${value}</strong><a href="#/${target}">${action}</a>
      </article>`).join('')}
      <article class="card widget-overview-wide">
        <h3>Vendas semanais</h3><p class="widget-overview-total">${currency.format(weeklySales.reduce((sum,value)=>sum+value,0))}</p>
        ${bars(weeklySales,value=>currency.format(value))}
      </article>
      <article class="card widget-overview-wide">
        <h3>Pedidos por dia</h3><p class="widget-overview-total">${number.format(dailyOrders.reduce((sum,value)=>sum+value,0))}</p>
        ${bars(dailyOrders,value=>number.format(value))}
      </article>
      <article class="card widget-overview-wide">
        <h3>Participação por canal</h3>
        <div class="widget-overview-share">
          <span class="widget-overview-ring" aria-hidden="true"></span>
          <ul>${market.map(([label,amount])=>`<li><span>${label}</span><strong>${amount}%</strong></li>`).join('')}</ul>
        </div>
      </article>
      <article class="card widget-overview-wide">
        <h3>Composição de produtos</h3>
        <dl class="widget-overview-dl"><div><dt>Serviços</dt><dd>55%</dd></div><div><dt>Conta</dt><dd>25%</dd></div><div><dt>Outros</dt><dd>20%</dd></div></dl>
      </article>
      <article class="card widget-overview-storage">
        <h3>Armazenamento</h3>
        <p>${number.format(1280)} MB de ${number.format(2048)} MB utilizados</p>
        <meter aria-label="Armazenamento usado" min="0" max="2048" value="1280">62,5%</meter>
      </article>
    </div>
  </section>`);
}
