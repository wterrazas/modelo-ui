function banparaSupportingPages(view,page,{card,escape,read,save,copy,themeMode,setTheme}) {
  const link=(label,route)=>`<a href="#/${route}">${label}</a>`;
  const show=(name,body)=>view.insertAdjacentHTML('beforeend',card(name,body));
  const button=(text,attrs='')=>`<button type="button" class="btn" ${attrs}>${text}</button>`;
  const $=selector=>view.querySelector(selector);
  const status='<p id="supporting-status" role="status"></p>';
  const announce=text=>{$('#supporting-status').textContent=text;};
  const faq=[
    ['Navegação','Como encontro uma demonstração?',`Use ${link('o catálogo','catalogo')} ou a pesquisa na barra superior.`],
    ['Navegação','Posso voltar à página de abertura?',`Escolha Início na trilha ou abra ${link('o painel geral','operacoes')}.`],
    ['Dados','Como são salvos os registros?',`Os dados fictícios ficam no navegador. Consulte ${link('a página sobre privacidade','privacidade')}.`],
    ['Dados','Como exporto resultados?',`A ${link('tabela avançada','tabela-avancada')} exporta os resultados dos filtros em CSV ou JSON.`],
    ['Aparência','Como altero o tema?',`Selecione claro, escuro ou automático em ${link('Preferências','preferencias')}.`],
    ['Aparência','Onde encontro os tokens?',`Abra ${link('Design Tokens','tokens')} para ver os valores de ambos os temas.`],
    ['Configuração','Onde registro uma rota?',`Edite a lista de páginas em <code>scripts/registry.mjs</code> ou em seu módulo de páginas. Gere o registro com <code>node scripts/registry.mjs</code>. Veja o ${link('guia de configuração','guia-configuracao')}.`],
    ['Compilação','Como gero a biblioteca e o painel?',`Execute <code>npm run build</code> para gerar <code>dist/</code> e <code>npm run build:andamento</code> para gerar <code>dist-andamento/</code>. Consulte o ${link('Guia de build','guia-build')}.`]
  ];
  const chapters={
    'guia-configuracao':['Registre a página em scripts/registry.mjs ou no módulo da família. Defina id único, título, grupo e tipo. O id gera a rota e o tipo escolhe o renderizador em src/library.js. Use o tipo docs para um guia baseado no cartão de documentação. A página inicial usa #inicio, as demais rotas usam #/id. O tema inicial é claro em um navegador sem preferências salvas. Associe um ícone Bootstrap ao id em src/sidebar-icons.json e gere page-registry.json antes do build.', 'node scripts/registry.mjs\nnpm run build', 'Catálogo','catalogo'],
    'guia-tema-escuro':['Use propriedades CSS do protótipo para texto, superfícies e bordas. O modo automático acompanha a preferência do sistema. Claro e Escuro são escolhas explícitas e ficam salvas no navegador. Em Preferências, alterne os modos e confira a superfície deste cartão.', '.card {\n  background: var(--card);\n  color: var(--text);\n  border-color: var(--line);\n}', 'Preferências','preferencias'],
    'guia-plugins':['Scripts próprios em src/ são copiados no build. Dependências gerenciadas pelo npm são instaladas com npm ci e os recursos usados entram em dist/vendor/ pelo scripts/build.mjs. Carregue form-lab.js antes de library.js, que associa o tipo form-lab ao renderizador. Para bibliotecas de terceiros, registre a licença em THIRD-PARTY-LICENSES.md e teste a operação por teclado.', '<script src="form-lab.js"></script>\n<script src="library.js"></script>', 'Controles de formulário','campos'],
    'guia-estilos':['O build extrai prototype.css do HTML aprovado. Em seguida, library.css acrescenta os estilos da biblioteca. Use card e pad para compor superfícies e espaçamento e prefira variáveis de tema para texto, bordas e fundos.', '<section class="card pad">\n  <h2>Título da seção</h2>\n  <p>Conteúdo da demonstração.</p>\n</section>', 'Fundos de seção','fundos-componentes'],
    'guia-design':['Use a página inicial aprovada como fonte visual. Os registros JSON documentam componentes e tokens. As capturas locais mostram estados responsivos. Consulte os caminhos abaixo em um checkout do repositório. Use o HTML e os registros versionados para conferir cada alteração visual.', 'reference/modelo-banpara-hero-original.html\ncomponent-registry.json\ndesign-tokens.json\ncaptures/implementation/', 'Design Tokens','tokens'],
    'guia-build':['O build da biblioteca gera dist/. O build do painel é executado separadamente e gera dist-andamento/. Use a prévia da biblioteca na porta 3000 ou sirva o painel em uma segunda porta. Publique os dois diretórios separadamente.', 'npm ci\nnpm run build\nnpm run preview\n\n# Em outro terminal, para abrir o painel na porta 3001\nnpm run build:andamento\npython -m http.server 3001 --bind 127.0.0.1 --directory dist-andamento', 'Documentação','documentacao']
  };
  const projectFiles='https://github.com/wterrazas/modelo-ui/blob/main/';
  const extras={
    'guia-configuracao': ['Opções e fluxo de configuração',`<dl>
      <dt>id e título</dt><dd>Identificador único da rota e rótulo visível.</dd>
      <dt>grupo e tipo</dt><dd>Seção do catálogo e renderizador correspondente.</dd>
      <dt>Ícone</dt><dd>Associe o id em <code>src/sidebar-icons.json</code>.</dd>
      <dt>Preferências de aparência</dt><dd>Escolha o tema em ${link('Preferências','preferencias')}; a escolha é local ao navegador.</dd>
      </dl><p>Em uma distribuição pronta, use as opções de aparência na interface. Para alterar os registros, edite o código-fonte e gere a distribuição novamente.</p>`],
    'guia-plugins': ['Integração e coleções',`<p>Para usar os arquivos já compilados em outro projeto, sirva os recursos de <code>dist/vendor/</code> junto das folhas e scripts que o exemplo usa. Para adicionar ou atualizar dependências neste repositório, use npm e ajuste o build.</p>
      <ul><li>${link('Chart.js','chartjs')}</li><li>${link('D3','d3')}</li><li>${link('ECharts','echarts-guia')}</li>
      <li>${link('Leaflet','mapas')}</li><li>${link('Font Awesome','font-awesome')}</li><li>${link('Bootstrap Icons','bootstrap-icons')}</li>
      <li>${link('Feather','feather')}</li><li>${link('Material Icons','material-icons')}</li></ul>`],
    'guia-estilos': ['Personalizar as cores',`<p>Edite <code>src/library.css</code> no código-fonte e gere novamente o build. Em uma distribuição já pronta, carregue a folha de personalização depois de <code>library.css</code>. Use variáveis CSS específicas do seu componente para evitar alterar todas as páginas.</p>
      <pre>.minha-previa { background: var(--card); color: var(--text); }
body.dark .minha-previa { border-color: var(--line); }</pre>`],
    'guia-design': ['Arquivos para consulta',`<ul><li><a href="${projectFiles}reference/modelo-banpara-hero-original.html">Abrir o protótipo aprovado no repositório</a></li>
      <li><a href="${projectFiles}design-tokens.json">Abrir o registro de tokens</a></li>
      <li><a href="${projectFiles}component-registry.json">Abrir o registro de componentes</a></li></ul>`],
    'guia-build': ['Tarefas de compilação',`<dl><dt><code>npm run dev</code></dt><dd>Compila a biblioteca e serve a saída local.</dd>
      <dt><code>npm run build</code></dt><dd>Gera os arquivos estáticos da biblioteca em <code>dist/</code>.</dd>
      <dt><code>npm run preview</code></dt><dd>Serve uma saída já compilada.</dd>
      <dt><code>npm run build:andamento</code></dt><dd>Gera o painel em <code>dist-andamento/</code>.</dd></dl>`]
  };
  if (chapters[page.id]) {
    const [body,code,label,target]=chapters[page.id];
    show('Como usar',`<div class="library-prose"><p>${body}</p><pre>${escape(code)}</pre>
    ${button('Copiar exemplo','id="supporting-copy"')}<p>${link(label,target)}</p></div>`);
    $('#supporting-copy').onclick=()=>copy(code);
    if (page.id==='guia-estilos') show('Resultado do exemplo',code);
    if (extras[page.id]) {
      const [heading,body]=extras[page.id];
      show(heading,`<div class="library-prose">${body}</div>`);
    }
    if (page.id==='guia-tema-escuro') {
      show('Controles de tema',`<div class="library-row" id="guide-theme-controls">
        <label><input type="checkbox" id="guide-theme-check"> Tema escuro na caixa de seleção</label>
        <label><input type="checkbox" role="switch" id="guide-theme-switch"> Tema escuro no interruptor</label>
        ${button('Alternar tema','id="guide-theme-button" aria-pressed="false"')}
        <label>Modo no menu <select id="guide-theme-select"><option value="light">Claro</option><option value="dark">Escuro</option><option value="automatic">Automático</option></select></label>
      </div><fieldset id="guide-theme-radios"><legend>Modo nos botões de opção</legend>
        ${[['light','Claro'],['dark','Escuro'],['automatic','Automático']].map(([value,caption])=>
          `<label><input type="radio" name="guide-theme" value="${value}"> ${caption}</label>`).join('')}
      </fieldset><p id="guide-theme-status" role="status"></p>`);
      const checkbox=$('#guide-theme-check'), toggle=$('#guide-theme-switch'), selector=$('#guide-theme-select');
      const icon=$('#guide-theme-button'), radios=[...view.querySelectorAll('#guide-theme-radios input')];
      function sync({mode,dark}){
        checkbox.checked=toggle.checked=dark;
        icon.setAttribute('aria-pressed',String(dark));
        selector.value=mode;
        for(const radio of radios) radio.checked=radio.value===mode;
        $('#guide-theme-status').textContent='Tema ativo: '+(dark?'escuro':'claro')+'.';
      }
      checkbox.onchange=toggle.onchange=event=>setTheme(event.target.checked?'dark':'light');
      selector.onchange=()=>setTheme(selector.value);
      icon.onclick=()=>setTheme(document.body.classList.contains('dark')?'light':'dark');
      for(const radio of radios) radio.onchange=()=>setTheme(radio.value);
      const subscriptions=new AbortController();
      document.addEventListener('banpara:themechange',event=>sync(event.detail),{signal:subscriptions.signal});
      window.addEventListener('hashchange',()=>subscriptions.abort(),{once:true});
      sync({mode:themeMode(),dark:document.body.classList.contains('dark')});
    }
    return;
  }
  if (page.id==='faq' || page.id.startsWith('faq-')) {
    const byCategory=page.id==='faq-categorias', accordion=['faq','faq-acordeao'].includes(page.id);
    show('Perguntas e respostas',`<div class="library-prose">${byCategory?'<label>Categoria <select id="supporting-faq-category"><option>Todas</option><option>Navegação</option><option>Dados</option><option>Aparência</option></select></label>':''}
      <div id="supporting-faq" ${byCategory?'class="library-grid"':''}></div></div>`);
    if (byCategory) banparaQuestionDialog(view,card);
    if (page.id==='faq-simples') {
      show('A resposta foi útil?',`<div class="library-row" role="group" aria-label="A resposta foi útil?">
        ${['Sim','Não'].map(label=>button(label,'data-faq-vote aria-pressed="false"')).join('')}
        </div>${status}`);
      const votes=[...view.querySelectorAll('[data-faq-vote]')];
      for (const vote of votes) vote.onclick=()=>{
        for (const other of votes) other.setAttribute('aria-pressed',String(other===vote));
        announce('Resposta registrada nesta página: '+vote.textContent+'.');
      };
    }
    function draw(category='Todas') {
      const entries=faq.filter(([group])=>category==='Todas' || group===category);
      $('#supporting-faq').innerHTML=entries.map(([group,question,answer])=>accordion?
        `<details name="supporting-questions"><summary>${question}</summary><p>${answer}</p></details>`:
        `<section>${byCategory?`<p class="muted">${group}</p>`:''}<h3>${question}</h3><p>${answer}</p></section>`).join('');
    }
    if (byCategory) $('#supporting-faq-category').onchange=event=>draw(event.target.value);
    draw();
    if(page.id==='faq') show('Publicação e integração',`<div class="library-prose">
      <details><summary>Posso hospedar uma distribuição já compilada?</summary><p>Sim. Sirva <code>dist/</code> por HTTP mantendo HTML, CSS, scripts, mídias e registros no mesmo caminho relativo.</p><p>${link('Consultar o guia de build','guia-build')}</p></details>
      <details><summary>Como integro os exemplos em outro projeto?</summary><p>Use as exportações do Playground ou sirva a biblioteca estática. Em um projeto com templates do servidor, preserve os vínculos de CSS, JavaScript e recursos. Consulte as licenças das dependências.</p><p>${link('Abrir o Playground','playground')} · ${link('Consultar plugins','guia-plugins')}</p></details>
      <details><summary>Como recupero uma instalação interrompida?</summary><p>Confira as versões de Node.js e Python descritas no README e execute <code>npm ci</code> a partir de um checkout com o arquivo de lock versionado.</p><p>${link('Consultar os primeiros passos','documentacao')}</p></details>
      <details><summary>Onde estão as referências visuais?</summary><p>${link('Abra o guia de design','guia-design')} para consultar o protótipo aprovado e os arquivos de tokens.</p></details>
      </div>`);
    return;
  }
  const initialTeams=['Atendimento','Operações','Tecnologia'];
  const personLabel=id=>['Agência Exemplo','Equipe de Operações','Central de Treinamento'][id];
  const render={
    apresentacao() {
      show('Biblioteca de interfaces institucionais',`<p>Explore componentes, leia os padrões de uso e experimente fluxos com dados simulados.</p>
        <div class="library-row">${link('Explorar catálogo','catalogo')}${link('Consultar documentação','documentacao')}</div>`);
      show('Exemplos para começar',`<ul><li>${link('Filtrar uma tabela de registros','tabela-avancada')}</li>
        <li>${link('Completar um formulário em etapas','wizard')}</li><li>${link('Inspecionar um gráfico mensal','grafico-linhas')}</li></ul>`);
    },
    'pagina-inicial-modelo'() {
      show('Estrutura mínima',`<p>Uma página com título, seção de conteúdo e acesso aos próximos passos.</p>
        <div class="library-row">${link('Editar no Page Builder','builder')}${link('Ver exemplos de layout','layout-vertical')}
        ${link('Consultar estilos','guia-estilos')}</div>`);
    },
    privacidade() {
      const sections=[
        ['Armazenamento local',`Tema, seleções e registros de demonstração são mantidos no navegador. A preferência opcional pode ser alterada em ${link('Preferência de armazenamento','aviso-cookies')}.`],
        ['Exportação','Os arquivos gerados pela biblioteca são baixados no navegador. Use dados fictícios ao compartilhar exemplos.'],
        ['Serviços externos','Pedidos, inscrições e convites da demonstração são locais.']
      ];
      show('Dados usados no protótipo',`<div class="library-prose"><p>As demonstrações usam dados fictícios para mostrar a interface.</p>
        <nav aria-label="Nesta página" class="library-row">${sections.map(([title],index)=>button(title,`data-privacy-section="${index}"`)).join('')}</nav>
        ${sections.map(([title,body],index)=>`<h3 tabindex="-1" id="privacy-section-${index}">${title}</h3><p>${body}</p>`).join('')}</div>`);
      show('Conta, uso e suporte',`<div class="library-prose">
        <details><summary>Conta e encerramento</summary><p>As contas usadas nas demonstrações são fictícias. Use a opção de encerramento na tela de acesso para sair da sessão de teste.</p></details>
        <details><summary>Planos, pagamentos e reembolsos</summary><p>Os preços ilustram controles de planos. A demonstração não processa pagamentos nem mantém assinaturas.</p></details>
        <details><summary>Uso dos exemplos e serviços de terceiros</summary><p>As mídias externas dependem dos respectivos provedores. A documentação indica as licenças e condições de integração dos exemplos.</p></details>
        <details><summary>Relatar um problema</summary><p>Use o ${link('painel de suporte','suporte')} para experimentar o registro de um chamado fictício.</p></details></div>`);
      view.querySelectorAll('[data-privacy-section]').forEach(control=>{
        control.onclick=()=>$('#privacy-section-'+control.dataset.privacySection).focus();
      });
    },
    'planos-comparacao'() {
      const tiers=[['Essencial',15,'Catálogo e tokens'],['Equipe',32,'Catálogo, tokens e templates'],['Laboratório',54,'Catálogo, templates e Page Builder']];
      show('Planos fictícios',`<label>Período <select id="supporting-pricing"><option value="month">Mensal</option><option value="year">Anual</option></select></label>
        <div class="library-table" tabindex="0" role="region" aria-label="Comparação de planos"><table class="pricing-comparison"><thead><tr><th scope="col">Plano</th><th scope="col">Recursos</th><th scope="col">Preço fictício</th><th scope="col">Ações</th></tr></thead>
        <tbody id="supporting-pricing-rows"></tbody></table></div>${status}`);
      const format=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
      const draw=()=>{
        const yearly=$('#supporting-pricing').value==='year';
        $('#supporting-pricing-rows').innerHTML=tiers.map(([name,price,features],index)=>`<tr><th scope="row">${name}</th><td>${features}</td>
          <td>${format.format(yearly?price*10:price)} / ${yearly?'ano':'mês'}</td><td>${button('Selecionar '+name,`data-tier="${index}"`)}</td></tr>`).join('');
      };
      $('#supporting-pricing-rows').onclick=event=>{
        const choice=event.target.closest('[data-tier]');
        if(choice)announce('Plano demonstrativo selecionado: '+tiers[choice.dataset.tier][0]+'.');
      };
      $('#supporting-pricing').onchange=draw;
      draw();
      banparaPricingQuestions(view,card);
      banparaQuestionDialog(view,card);
    },
    associacoes() {
      const selected=read('supporting-associations',[0]);
      show('Equipes da unidade fictícia',`<fieldset class="learning-lessons"><legend>Equipes associadas</legend>
        ${initialTeams.map((team,index)=>`<label><input type="checkbox" value="${index}" ${selected.includes(index)?'checked':''}> ${team}</label>`).join('')}</fieldset>
        ${status}<p>${link('Gerenciar convites','convites')}</p>`);
      const inputs=[...view.querySelectorAll('.learning-lessons input')];
      for(const control of inputs) control.onchange=()=>{
        const teams=inputs.filter(item=>item.checked).map(item=>Number(item.value));
        if(save('supporting-associations',teams))announce('Associações guardadas neste navegador.');
        else control.checked=!control.checked;
      };
    },
    convites() {
      const invites=read('supporting-invites',[]);
      show('Convite fictício de equipe',`<form id="supporting-invite">
      <div class="lab-field"><label for="supporting-person">Perfil fictício</label><select id="supporting-person">
      ${[0,1,2].map(id=>`<option value="${id}">${personLabel(id)}</option>`).join('')}</select></div>
      <div class="lab-field"><label for="supporting-team">Equipe</label><select id="supporting-team">
      ${initialTeams.map((team,index)=>`<option value="${index}">${team}</option>`).join('')}</select></div>
      <button class="btn">Registrar convite local</button></form>${status}<ul id="supporting-invites"></ul>
      <div class="library-row">
        ${button('Copiar texto do convite','id="supporting-invite-copy"')}
        ${button('Simular compartilhamento','id="supporting-invite-share"')}
        ${button('Ver link de convite','id="supporting-invite-referral" aria-haspopup="dialog"')}
      </div>
      <dialog id="supporting-referral-dialog" aria-labelledby="supporting-referral-title">
        <h2 id="supporting-referral-title">Link fictício de convite</h2>
        <label for="supporting-referral-link">Endereço</label>
        <input readonly id="supporting-referral-link" type="url">
        <div class="library-row">${button('Copiar link','id="supporting-referral-copy"')}
          <form method="dialog"><button class="btn secondary">Fechar</button></form>
        </div>
      </dialog>`);
      const draw=()=>{
        $('#supporting-invites').innerHTML=invites.map(({person,team})=>`<li>${personLabel(person)} · ${initialTeams[team]}</li>`).join('') ||
          '<li>Nenhum convite registrado.</li>';
      };
      const preview=()=>`Convite fictício: ${personLabel(Number($('#supporting-person').value))} · Equipe de ${initialTeams[Number($('#supporting-team').value)]}.`;
      $('#supporting-invite-copy').onclick=()=>copy(preview());
      $('#supporting-invite-share').onclick=()=>announce(preview()+' Compartilhamento simulado neste navegador.');
      const referral=$('#supporting-referral-dialog'), referralLink=$('#supporting-referral-link');
      $('#supporting-invite-referral').onclick=()=>{
        const person=$('#supporting-person').value, team=$('#supporting-team').value;
        referralLink.value=`https://example.test/convites?perfil=${person}&equipe=${team}`;
        referral.showModal();
        referralLink.select();
      };
      $('#supporting-referral-copy').onclick=()=>copy(referralLink.value);
      $('#supporting-invite').onsubmit=event=>{
        event.preventDefault();
        const person=Number($('#supporting-person').value),team=Number($('#supporting-team').value);
        if(invites.some(entry=>entry.person===person&&entry.team===team)){announce('Este convite já está registrado.');return;}
        const next=[...invites,{person,team}];
        if(save('supporting-invites',next)){invites.push({person,team});draw();announce('Convite registrado apenas nesta demonstração.');}
      };
      draw();
    },
    'historico-versoes'() {
      show('Antes de atualizar',`<div class="library-prose"><p>Guarde uma cópia dos arquivos da versão atual, confira as alterações e gere a nova distribuição antes de substituir o build em uso.</p><p>${link('Consultar o guia de build','guia-build')} · ${link('Abrir suporte','suporte')}</p></div>`);
      show('Versões da biblioteca',`<ol>
        <li><strong>0.22.0</strong> · Progresso, revisão por seção e confirmação no formulário em etapas.</li>
        <li><strong>0.21.0</strong> · Séries temporais, distribuição e exportação nos painéis demonstrativos.</li>
        <li><strong>0.20.0</strong> · Alinhamento da biblioteca ao protótipo aprovado.</li>
        <li><strong>0.19.0</strong> · Acesso em diálogo e ajuste de duração de compromissos.</li>
        <li><strong>0.18.0</strong> · Navegação móvel por teclado e revisão das 208 páginas em celular.</li>
        <li><strong>0.17.0</strong> · Navegação por setas na agenda e revisão inicial em celular.</li>
        <li><strong>0.16.0</strong> · Revisão estrutural em desktop das 208 páginas de referência.</li>
        <li><strong>0.15.0</strong> · Revisão estrutural de 104 páginas de referência.</li>
        <li><strong>0.14.0</strong> · Entrega, pagamento e desconto simulados na finalização do pedido.</li>
        <li><strong>0.13.0</strong> · Matriz de validação, revisão estrutural e compromissos na grade do calendário.</li>
        <li><strong>0.12.0</strong> · Calendário com edição e filtros, chat por equipe e anexos simulados.</li>
        <li><strong>0.11.0</strong> · Kanban com edição de cartões, prioridades, responsáveis, prazos, checklist e comentários.</li>
        <li><strong>0.10.0</strong> · Playground com propriedades de botões, doze componentes e exportações independentes.</li>
        <li><strong>0.9.0</strong> · Page Builder responsivo com edição de propriedades, histórico persistente e exportações independentes.</li>
        <li><strong>0.8.0</strong> · Caixa postal com pastas, rascunhos e ações em lote, além de comentários e reações no mural.</li>
        <li><strong>0.7.0</strong> · Configuração de tabelas, agrupamento, edição na linha, impressão e zoom de gráficos.</li>
        <li><strong>0.6.0</strong> · Componentes de mídia e interação, variações de navegação e páginas de apoio.</li>
        <li><strong>0.5.0</strong> · Loja, aprendizagem, suporte e colaboração.</li>
        <li><strong>0.4.0</strong> · Gráficos em Canvas, tabelas avançadas e utilitários CSS.</li>
        <li><strong>0.3.0</strong> · Formulários, componentes e autenticação fictícia.</li>
        <li><strong>0.2.0</strong> · Protótipo aprovado, catálogo e inventário.</li></ol>`);
    },
    'painel-widgets'() {
      view.insertAdjacentHTML('beforeend',
        '<iframe class="widget-reference" src="falcon-widgets/index.html" title="Widgets do Falcon" height="640"></iframe>');
      show('Indicadores simulados',`<label>Período <select id="supporting-widgets"><option value="week">Semana</option><option value="month">Mês</option></select></label>
      <div class="library-grid commerce-segment" id="supporting-widgets-panel"></div>${status}`);
      const draw=()=>{
        const month=$('#supporting-widgets').value==='month';
        const widgets=[['Solicitações',month?168:42,'chamados-cards'],['Resolvidas',month?124:31,'relatorios-suporte'],['Em análise',month?44:11,'tabela-avancada']];
        $('#supporting-widgets-panel').innerHTML=widgets.map(([label,value,target])=>card(label,
          `<p class="library-stat">${value}</p><p>${link('Consultar detalhes',target)}</p>
          <button type="button" class="btn secondary" data-widget="${label}" data-widget-value="${value}"
          aria-label="Levar ao Page Builder: widget ${label}">Levar ao Page Builder</button>`)).join('');
        announce(month?'Indicadores do mês.':'Indicadores da semana.');
      };
      $('#supporting-widgets').onchange=draw;
      $('#supporting-widgets-panel').onclick=event=>{
        const control=event.target.closest('[data-widget]');
        if(!control)return;
        try {
          sessionStorage.setItem('banpara-builder-widget',JSON.stringify({type:'card',text:control.dataset.widget,
            description:'Total demonstrativo: '+control.dataset.widgetValue}));
          location.hash='#/builder';
        }catch {announce('Não foi possível levar o widget ao Page Builder.');}
      };
      draw();
      banparaRevenueWidget(view,{card});
      banparaWidgetExamples(view,{card,escape});
    }
  };
  render[page.id]();
}

function banparaRevenueWidget(view,{card}) {
  const $ = selector => view.querySelector(selector);
  const show = (title,body) => view.insertAdjacentHTML('beforeend',card(title,body));
  const revenueSeries = [
    ['Janeiro', [920,1180,1060,1320]], ['Fevereiro', [1020,980,1310,1240]],
    ['Março', [1290,1150,1450,1340]], ['Abril', [1210,1330,1480,1430]],
    ['Maio', [1350,1490,1420,1550]], ['Junho', [1460,1510,1590,1630]]
  ];
  const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
  show('Receita bruta fictícia', `<div class="lab widget-revenue">
    <label class="lab-field"><span>Mês da receita</span><select id="widget-revenue-month">
      ${revenueSeries.map(([month],index)=>`<option value="${index}">${month}</option>`).join('')}
    </select></label>
    <p class="library-stat" id="widget-revenue-total" role="status"></p>
    <fieldset class="library-row"><legend>Séries da receita</legend>
      <label><input type="checkbox" data-revenue-series="current" checked> Mês selecionado</label>
      <label><input type="checkbox" data-revenue-series="previous" checked> Mês anterior</label>
    </fieldset>
    <div class="library-table" role="region" aria-label="Comparação semanal da receita" tabindex="0"><table><caption>Receita por semana</caption><thead>
      <tr><th scope="col">Semana</th><th scope="col" data-revenue-column="current">Mês selecionado</th><th scope="col" data-revenue-column="previous">Mês anterior</th></tr></thead>
      <tbody id="widget-revenue-rows"></tbody></table></div>
  </div>`);
  const revenueMonth = $('#widget-revenue-month');
  function drawRevenue() {
    const index = revenueMonth.selectedIndex;
    const [month, weeks] = revenueSeries[index];
    const previousWeeks = revenueSeries[index-1]?.[1] ?? [850,990,1080,1140];
    $('#widget-revenue-total').textContent = month + ' · ' + currency.format(weeks.reduce((sum,value)=>sum+value,0));
    $('#widget-revenue-rows').innerHTML = weeks.map((value,index)=>`<tr><th scope="row">Semana ${index+1}</th>
      <td data-revenue-column="current"><span class="widget-revenue-bar" aria-hidden="true" style="--revenue-share:${value/1630*100}%"></span>
      <span>${currency.format(value)}</span></td><td data-revenue-column="previous">
      <span class="widget-revenue-bar widget-revenue-bar-previous" aria-hidden="true" style="--revenue-share:${previousWeeks[index]/1630*100}%"></span>
      <span>${currency.format(previousWeeks[index])}</span></td></tr>`).join('');
  }
  const toggles = [...view.querySelectorAll('[data-revenue-series]')];
  function syncRevenueSeries() {
    for (const toggle of toggles) {
      for (const cell of view.querySelectorAll(`[data-revenue-column="${toggle.dataset.revenueSeries}"]`)) cell.hidden = !toggle.checked;
      toggle.disabled = toggle.checked && toggles.every(other=>other===toggle || !other.checked);
    }
  }
  for (const toggle of toggles) toggle.onchange = syncRevenueSeries;
  revenueMonth.onchange = () => { drawRevenue(); syncRevenueSeries(); };
  drawRevenue();
}

function banparaPricingQuestions(view,card) {
  view.insertAdjacentHTML('beforeend',card('Perguntas sobre os planos',`<div class="library-prose">
    <details><summary>Os valores são cobrados?</summary><p>Os valores servem para demonstrar a comparação de planos. Nenhuma cobrança é realizada.</p></details>
    <details><summary>Como alterno a periodicidade?</summary><p>Use o controle acima para comparar os valores mensais e anuais antes de selecionar um plano fictício.</p></details>
    <details><summary>Como consulto os recursos da biblioteca?</summary><p><a href="#/catalogo">Explorar os componentes</a> e consulte <a href="#/faq-categorias">as outras perguntas frequentes</a>.</p></details>
    </div>`));
}

function banparaQuestionDialog(view,card) {
  view.insertAdjacentHTML('beforeend',card('Mais perguntas',`
    <button class="btn" type="button" id="supporting-question-open" aria-haspopup="dialog">Fazer uma pergunta</button>
    <dialog id="supporting-question-dialog" aria-labelledby="supporting-question-title">
      <h2 id="supporting-question-title">Pergunta demonstrativa</h2>
      <form id="supporting-question-form" class="lab-form">
        <label class="lab-field">Sua pergunta <textarea required maxlength="300"></textarea></label>
        <button class="btn">Registrar pergunta local</button><p role="status"></p>
      </form>
      <form method="dialog"><button class="btn secondary">Fechar</button></form>
    </dialog>`));
  const dialog=view.querySelector('#supporting-question-dialog');
  const form=dialog.querySelector('#supporting-question-form');
  view.querySelector('#supporting-question-open').onclick=()=>{
    form.querySelector('[role="status"]').textContent='';
    dialog.showModal();
  };
  form.onsubmit=event=>{
    event.preventDefault();
    form.reset();
    form.querySelector('[role="status"]').textContent='Pergunta registrada nesta demonstração.';
  };
}
