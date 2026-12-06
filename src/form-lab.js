function banparaFormLab(view, page, {copy,card}) {
  const label = (title, control) => `<label class="lab-field"><span>${title}</span>${control}</label>`;
  const text = (title, attributes = '') => label(title,`<input ${attributes}>`);
  const select = (title, options, attributes = '') => label(title,`<select ${attributes}>${options.map(option =>
    `<option>${option}</option>`).join('')}</select>`);
  const submit = title => `<button class="btn">${title}</button>`;
  const status = '<p data-lab-status role="status"></p>';
  const form = (body, action = 'Simular envio', extraAction = '') => `<form class="lab-form">${body}<div${extraAction?' class="library-row"':''}>${submit(action)}${extraAction}</div>${status}</form>`;
  const contact = () => text('Nome', 'name="nome" required maxlength="80"') +
    text('E-mail fictício','name="email" type="email" required placeholder="pessoa@example.test"');
  const currencyValue = value => Number(value.replace(',','.'));
  const dateLabel=key=>key.split('-').reverse().join('/');
  const fieldValue=date=>[date.getFullYear(),date.getMonth()+1,date.getDate()]
    .map((part,index)=>String(part).padStart(index===0?4:2,'0')).join('-');
  const validationForms = {
    validacao: {
      title:'Dados de exemplo',
      action:'Validar dados',
      hint:'Informe um código com quatro dígitos, por exemplo 1234.',
      fields:[
        {name:'nome',title:'Nome',attributes:'required maxlength="80"',trim:true,
          missing:'Informe um nome fictício.',invalid:'Use até 80 caracteres.',success:'Nome válido.'},
        {name:'email',title:'E-mail fictício',attributes:'type="email" required placeholder="pessoa@example.test"',
          missing:'Informe um e-mail fictício.',invalid:'Use um e-mail no formato pessoa@example.test.',success:'Formato de e-mail válido.'},
        {name:'codigo',title:'Código de exemplo',attributes:'inputmode="numeric" pattern="[0-9]{4}" required aria-describedby="lab-hint"',
          missing:'Informe o código de exemplo.',invalid:'Use exatamente quatro dígitos.',success:'Código válido.'}
      ]
    },
    data: {
      title:'Datas do período',
      action:'Validar período',
      presets:[
        {title:'Hoje',range:today=>[today,today]},
        {title:'Últimos 7 dias',range:today=>[
          new Date(today.getFullYear(),today.getMonth(),today.getDate()-6),today]},
        {title:'Mês anterior',range:today=>[
          new Date(today.getFullYear(),today.getMonth()-1,1),
          new Date(today.getFullYear(),today.getMonth(),0)]}
      ],
      fields:[
        {name:'inicio',id:'lab-start',title:'Início',attributes:'type="date" required',
          missing:'Informe a data inicial.',invalid:'Informe uma data inicial válida.'},
        {name:'fim',id:'lab-end',title:'Fim',attributes:'type="date" required',
          missing:'Informe a data final.',invalid:'Informe uma data final válida.',
          underflow:'A data final deve ser igual ou posterior à inicial.'}
      ]
    },
    mascara: {
      title:'Dados fictícios',
      action:'Validar formato',
      fields:[
        {name:'cep',id:'lab-cep',title:'CEP fictício',
          attributes:'inputmode="numeric" autocomplete="off" placeholder="00000-000" required pattern="[0-9]{5}-[0-9]{3}"',
          missing:'Informe o CEP fictício.',invalid:'Informe os oito dígitos do CEP.'},
        {name:'telefone',id:'lab-phone',title:'Telefone fictício com DDD',
          attributes:'inputmode="numeric" autocomplete="off" placeholder="(00) 00000-0000" required pattern="\\([0-9]{2}\\) [0-9]{4,5}-[0-9]{4}"',
          hint:'Você também pode colar o número completo com +55.',
          missing:'Informe o telefone fictício.',invalid:'Informe o DDD e um telefone de oito ou nove dígitos.'},
        {name:'data',id:'lab-mask-date',title:'Data fictícia (opcional)',
          attributes:'inputmode="numeric" autocomplete="off" placeholder="DD/MM/AAAA" pattern="[0-9]{2}\\/[0-9]{2}\\/[0-9]{4}"',
          hint:'Use DD/MM/AAAA para a data fictícia.',
          invalid:'Informe a data completa no formato DD/MM/AAAA.',
          validate(value){
            const [day,month,year]=value.split('/').map(Number);
            const date=new Date(0);
            date.setUTCFullYear(year,month-1,day);
            return year>0 && date.getUTCFullYear()===year &&
              date.getUTCMonth()===month-1 && date.getUTCDate()===day ? '' : 'Informe uma data que exista no calendário.';
          }},
        {name:'hora',id:'lab-mask-time',title:'Hora fictícia (opcional)',
          attributes:'inputmode="numeric" autocomplete="off" placeholder="HH:MM:SS" pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"',
          hint:'Use HH:MM:SS no formato de 24 horas.',
          invalid:'Informe a hora completa no formato HH:MM:SS.',
          validate(value){
            const [hours,minutes,seconds]=value.split(':').map(Number);
            return hours>23 || minutes>59 || seconds>59 ?
              'Use horas de 00 a 23 e minutos e segundos de 00 a 59.' : '';
          }},
        {name:'hora12',id:'lab-mask-time-12',title:'Hora fictícia em 12 horas (opcional)',
          attributes:'autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="HH:MM:SS AM" pattern="[0-9]{2}:[0-9]{2}:[0-9]{2} (?:AM|PM)"',
          hint:'Use HH:MM:SS seguido de AM ou PM.',
          invalid:'Informe a hora completa e acrescente AM ou PM.',
          validate(value){
            const [hours,minutes,seconds]=value.slice(0,8).split(':').map(Number);
            return hours<1 || hours>12 || minutes>59 || seconds>59 ?
              'Use horas de 01 a 12 e minutos e segundos de 00 a 59.' : '';
          }},
        {name:'valor',id:'lab-mask-currency',title:'Valor fictício em reais (opcional)',prefix:'R$',
          attributes:'inputmode="decimal" autocomplete="off" placeholder="0,00" pattern="(?:[0-9]+(?:,[0-9]{1,2})?|,[0-9]{1,2})"',
          hint:'Use vírgula para os centavos. Limite de R$ 999,99.',
          invalid:'Informe um valor positivo ou zero, com até duas casas decimais.',
          validate:value=>currencyValue(value)>999.99 ? 'Informe um valor de até R$ 999,99.' : ''},
        {name:'url',id:'lab-mask-url',title:'URL fictícia (opcional)',
          attributes:'type="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="https://exemplo.test"',
          hint:'Use um endereço completo com http:// ou https://.',
          invalid:'Informe uma URL HTTP ou HTTPS válida.',
          validate(value){
            const invalid='Informe uma URL HTTP ou HTTPS válida.';
            if(!/^https?:\/\/[^/?#\\\s]+/i.test(value) || /[\\\s]/.test(value))return invalid;
            try {
              new URL(value);
              return '';
            } catch {
              return invalid;
            }
          }},
        {name:'ipv4',id:'lab-mask-ipv4',title:'Endereço IPv4 de exemplo (opcional)',
          attributes:'inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="192.0.2.1" pattern="(?:0|[1-9][0-9]{0,2})(?:\\.(?:0|[1-9][0-9]{0,2})){3}"',
          hint:'Separe os quatro números com pontos, como em 192.0.2.1.',
          invalid:'Informe quatro números separados por pontos, sem zeros à esquerda.',
          validate:value=>value.split('.').some(part=>Number(part)>255) ? 'Use valores de 0 a 255 em cada parte.' : ''},
        {name:'cartao',id:'lab-mask-card',title:'Número de cartão fictício (opcional)',
          attributes:'inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" pattern="[0-9]{4}( [0-9]{4}){3}"',
          hint:'Use 16 dígitos fictícios para experimentar a formatação.',
          invalid:'Informe 16 dígitos fictícios.'},
        {name:'telefoneEua',id:'lab-mask-us-phone',title:'Telefone fictício dos EUA (opcional)',
          attributes:'type="tel" autocomplete="off" placeholder="(202) 555-0100" pattern="(?:\\([0-9]{3}\\) [0-9]{3}-[0-9]{4}|\\+1 [0-9]{3}-[0-9]{3}-[0-9]{4})"',
          hint:'Use 10 dígitos, com ou sem o código de país +1.',
          invalid:'Informe 10 dígitos e, se usar um código de país, use +1.'}
      ]
    }
  };
  const validation=validationForms[page.id];
  const selectionValidation={
    title:'Seleção e confirmação',
    action:'Validar seleção',
    idPrefix:'lab-selection',
    fields:[
      {name:'area',title:'Área fictícia',options:['Atendimento','Operações','Tecnologia'],attributes:'required',
        missing:'Selecione uma área fictícia.',success:'Área selecionada.'},
      {name:'aceite',title:'Confirmo o uso de dados fictícios',checkbox:true,attributes:'required',
        missing:'Confirme o uso de dados fictícios.',success:'Uso de dados fictícios confirmado.'}
    ]
  };
  const dateTimeValidation={
    title:'Hora e data com hora',
    action:'Validar horários',
    idPrefix:'lab-date-time',
    dateTime:true,
    fields:[
      {name:'horario',title:'Hora de exemplo',attributes:'type="time" step="1" required',
        missing:'Informe a hora.',invalid:'Informe uma hora válida.',success:'Hora válida.'},
      {name:'dataHora',title:'Data e hora de exemplo',attributes:'type="datetime-local" step="1" required',
        missing:'Informe a data e a hora.',invalid:'Informe uma data e uma hora válidas.',success:'Data e hora válidas.'}
    ]
  };
  function bookingDateValidation(today){
    const last=new Date(today);
    last.setDate(last.getDate()+30);
    const min=fieldValue(today), max=fieldValue(last);
    return {
      title:'Data de agendamento',
      action:'Validar agendamento',
      idPrefix:'lab-booking',
      singleDate:true,
      fields:[{name:'data',title:'Data fictícia do agendamento',
        attributes:`type="date" required min="${min}" max="${max}"`,
        hint:`Escolha de ${dateLabel(min)} a ${dateLabel(max)}, incluindo os dois limites.`,
        missing:'Informe a data fictícia do agendamento.',
        invalid:'Informe uma data válida.',
        underflow:`Escolha uma data a partir de ${dateLabel(min)}.`,
        overflow:`Escolha uma data até ${dateLabel(max)}.`}]
    };
  }
  const tooltipValidation={
    title:'Validação com tooltips',
    action:'Validar campos com tooltips',
    idPrefix:'lab-tooltip',
    tooltips:true,
    fields:[
      {name:'identificador',title:'Identificador fictício',prefix:'@',attributes:'required pattern="[A-Za-z0-9_]+"',
        hint:'Use letras, números ou sublinhado.',missing:'Informe um identificador fictício.',
        invalid:'O identificador deve conter apenas letras, números ou sublinhado.',success:'Identificador válido.'},
      {name:'cidade',title:'Cidade de exemplo',attributes:'required maxlength="80"',trim:true,
        missing:'Informe uma cidade de exemplo.',invalid:'Use até 80 caracteres.',success:'Cidade preenchida.'}
    ]
  };
  const addressValidation = {
    title:'Cadastro e endereço fictícios',
    action:'Validar cadastro e endereço',
    idPrefix:'lab-address',
    fields:[
      {name:'nome',title:'Nome do cadastro',attributes:'required maxlength="80"',trim:true,
        missing:'Informe o nome.',invalid:'Confira o nome.',success:'Nome conferido.'},
      {name:'sobrenome',title:'Sobrenome do cadastro',attributes:'required maxlength="80"',trim:true,
        missing:'Informe o sobrenome.',invalid:'Confira o sobrenome.',success:'Sobrenome conferido.'},
      {name:'usuario',title:'Usuário do cadastro',prefix:'@',attributes:'required pattern="[A-Za-z0-9_]+"',
        missing:'Informe o usuário.',invalid:'Use letras, números ou sublinhado.',success:'Usuário conferido.'},
      {name:'cidade',title:'Município do cadastro',attributes:'required maxlength="80"',trim:true,
        missing:'Informe o município.',invalid:'Confira o município.',success:'Município conferido.'},
      {name:'estado',title:'Estado do cadastro',attributes:'required',options:['Pará','Amapá','Amazonas'],emptyOption:'Selecione um estado',
        missing:'Selecione um estado.',invalid:'Confira o estado.',success:'Estado conferido.'},
      {name:'cep',title:'CEP do cadastro',attributes:'required pattern="[0-9]{5}-[0-9]{3}" maxlength="9" inputmode="numeric"',
        hint:'Use o formato 00000-000.',missing:'Informe o CEP.',invalid:'Use cinco dígitos, hífen e três dígitos.',success:'CEP conferido.'},
      {name:'aceite',title:'Confirmar dados fictícios do cadastro',attributes:'required',checkbox:true,
        missing:'Confirme os dados fictícios.',invalid:'Confirme os dados fictícios.',success:'Dados fictícios aceitos.'}
    ]
  };
  const rangeTicks = values => `<div class="lab-range-ticks" aria-hidden="true">
    ${values.map(value=>`<span>${value}</span>`).join('')}</div>`;
  const priorityRange = (id, title, theme, initial) => `<div class="lab-single-range" data-range-tone="${theme}">
    ${label(title,`<input id="${id}" type="range" min="1" max="5" value="${initial}">`)}
    ${rangeTicks([1,2,3,4,5])}
    <output for="${id}" aria-live="off">Prioridade ${initial} de 5.</output>
  </div>`;

  const examples = (items) => `<div class="lab-form lab-field-examples">${items.map(([title, content]) =>
    `<fieldset><legend>${title}</legend>${content}</fieldset>`).join('')}</div>`;
  const addon = (content) => `<span class="lab-addon">${content}</span>`;
  const group = (title, content, variant = '') =>
    `<div role="group" aria-label="${title}" class="lab-addon-group ${variant}">${content}</div>`;
  const groupField = (title, type = 'text') =>
    `<input class="lab-addon-field" type="${type}" aria-label="${title}">`;
  const groupExamples = () => examples([
    ['Prefixo e sufixo', group('Endereço do portal', addon('https://') + groupField('Nome do portal') + addon('.example.test'))],
    ['Quebra de linha', group('Grupo com quebra', addon('Identificador da unidade de atendimento') + groupField('Código da unidade'), 'lab-addon-wrap') +
      group('Grupo sem quebra', addon('@') + groupField('Identificador compacto'))],
    ['Tamanhos de grupo', ['Compacto', 'Padrão', 'Amplo'].map((size, index) =>
      group(size, addon(size) + groupField('Código ' + size.toLowerCase()), ['lab-addon-small', '', 'lab-addon-large'][index])).join('')],
    ['Caixa de seleção e opção', group('Aviso', addon('<input type="checkbox" aria-label="Ativar aviso">') + groupField('Mensagem do aviso')) +
      group('Canal', addon('<input type="radio" name="lab-addon-channel" aria-label="Selecionar portal">') + groupField('Nome do canal'))],
    ['Vários campos', group('Nome completo', addon('Contato') + groupField('Nome do contato') + groupField('Sobrenome'))],
    ['Vários complementos', group('Vários complementos', addon('R$') + addon('0,00') + groupField('Valor previsto em reais', 'number'))]
  ]);
  const layoutExamples = () => {
    const unit = () => text('Unidade fictícia');
    const city = () => text('Cidade fictícia');
    const zip = () => text('CEP fictício', 'inputmode="numeric"');
    const row = (variant, fields) => `<div class="lab-layout-row ${variant}">${fields}</div>`;
    return examples([
      ['Formulário básico', `<form id="lab-basic-layout" class="lab-form">
        ${text('E-mail de contato', 'type="email" required')}${text('Senha fictícia', 'type="password" required autocomplete="off"')}
        <label><input type="checkbox"> Lembrar dados do exemplo</label>
        ${submit('Validar formulário básico')}<p role="status"></p></form>`],
      ['Formulário horizontal', row('lab-layout-horizontal', unit() + city())],
      ['Tamanhos no formulário horizontal', row('lab-layout-horizontal',
        text('Campo compacto', 'data-field-size="compact"') + text('Campo padrão') + text('Campo amplo', 'data-field-size="large"'))],
      ['Grade de formulário', row('lab-layout-pair', unit() + city())],
      ['Endereço em grade', row('lab-layout-address', text('Logradouro fictício') + city() +
        select('Estado', ['Pará', 'Amapá']) + zip())],
      ['Larguras de coluna', row('lab-layout-weighted', city() + unit() + zip())],
      ['Colunas automáticas', row('lab-layout-auto', unit() + select('Prioridade', ['Normal', 'Alta']))],
      ['Espaçamento entre colunas', row('lab-layout-pair lab-layout-gutters', unit() + city())],
      ['Formulário em linha', row('lab-layout-inline', unit() +
        select('Canal', ['Portal', 'E-mail']) + '<label><input type="checkbox"> Ativar aviso</label>')],
      ['Utilitários de espaçamento', row('lab-layout-spaced', unit() + city())]
    ]);
  };

  const sections = {
    campos: () => form(contact()+text('Quantidade','name="quantidade" type="number" min="1" max="100" required')+
      label('Observações','<textarea name="observacoes" rows="3" maxlength="250"></textarea>'))+
      `<div class="lab-form lab-field-examples">
        <fieldset><legend>Tamanhos de campo</legend>
          ${text('Compacto','data-field-size="compact"')}${text('Padrão')}${text('Amplo','data-field-size="large"')}
        </fieldset>
        <fieldset><legend>Texto somente para leitura</legend>
          ${text('Conta fictícia','type="text" readonly value="contato@example.test" data-field-plain')}
          ${text('Senha de exemplo','type="password" autocomplete="off"')}
        </fieldset>
        <fieldset><legend>Seleção nativa de arquivos</legend>
          ${text('Arquivo único','type="file"')}
          ${text('Campo indisponível','type="file" disabled')}
          ${text('Vários arquivos','type="file" multiple')}
          ${text('Arquivo em campo compacto','type="file" data-field-size="compact"')}
          ${text('Arquivo em campo amplo','type="file" data-field-size="large"')}
        </fieldset>
        <fieldset><legend>Sugestões de preenchimento</legend>
          ${text('Unidade fictícia','list="lab-field-options" data-field-size="compact" aria-describedby="lab-field-options-hint"')}
          <datalist id="lab-field-options">
            <option value="Agência Norte"></option><option value="Agência Sul"></option><option value="Portal"></option>
          </datalist>
          <small id="lab-field-options-hint">Escolha uma sugestão ou digite outra unidade.</small>
        </fieldset>
      </div>`,
    marcacao: () => form(`<fieldset><legend>Canais de aviso</legend>
      <label class="lab-master-check"><input id="lab-all-channels" type="checkbox"> Selecionar todos os canais</label>
      <div class="lab-inline-options"><label><input type="checkbox" name="canal" value="E-mail"> E-mail</label>
      <label><input type="checkbox" name="canal" value="Portal"> Portal</label></div></fieldset>
      <fieldset><legend>Frequência</legend><div class="lab-inline-options"><label><input type="radio" name="frequencia" value="Diária" checked> Diária</label>
      <label><input type="radio" name="frequencia" value="Semanal"> Semanal</label></div></fieldset>
      <label class="lab-switch"><input type="checkbox" role="switch" name="resumo" value="sim"> Resumo semanal</label>`),
    'grupo-input': () => form(`<label class="lab-field"><span>Valor fictício em reais</span><span class="lab-input-group"><span aria-hidden="true">R$</span>
      <input name="valor" type="number" min="0" step="0.01" required></span></label>
      <label class="lab-field"><span>Identificador do portal</span><span class="lab-input-group"><span aria-hidden="true">@</span>
      <input name="identificador" required pattern="[a-zA-Z0-9_]+" aria-describedby="lab-hint"></span></label>
      <small id="lab-hint">Use letras, números e sublinhados.</small>`)+groupExamples(),
    'layout-formulario': () => form(`<fieldset><legend>Dados do contato fictício</legend><div class="lab-columns">${contact()}</div></fieldset>
      <fieldset><legend>Encaminhamento</legend><div class="lab-columns">${select('Área',['Atendimento','Operações','Tecnologia'],'name="area"')}
      ${text('Assunto','name="assunto" required maxlength="80"')}</div></fieldset>`)+layoutExamples(),
    faixa: () => `<div class="lab-form">
      ${priorityRange('lab-range','Nível de prioridade','primary',3)}
      <fieldset><legend>Intervalos e passos</legend>${[
        ['lab-range-default','Faixa padrão','',50],['lab-range-limited','Faixa de zero a cinco','min="0" max="5"',3],
        ['lab-range-half','Faixa com passo de meio ponto','min="0" max="5" step="0.5"',2.5]
      ].map(([id,title,attributes,value])=>`<div>${label(title,`<input type="range" id="${id}" ${attributes} value="${value}" data-range-example>`)}
        <output for="${id}">${value.toLocaleString('pt-BR')}</output></div>`).join('')}</fieldset>
      <fieldset><legend>Variantes de cor</legend>
        ${priorityRange('lab-range-green','Nível de prioridade em verde','green',2)}
        ${priorityRange('lab-range-amber','Nível de prioridade em âmbar','amber',4)}
      </fieldset>
      <div><button type="button" class="btn secondary" data-priority-reset>Restaurar prioridades</button></div>
      ${status}
    </div>`,
    selecao: () => form(select('Área',['Atendimento','Operações','Tecnologia'],'name="area"')+
      select('Unidades fictícias',['Belém','Marabá','Santarém'],'name="unidade" multiple size="3" aria-describedby="lab-hint"')+
      '<small id="lab-hint">Use Ctrl, Cmd ou Shift para selecionar mais de uma unidade.</small>'+
      '<label class="lab-field">Tamanho dos seletores <select id="lab-native-size"><option value="normal">Padrão</option><option value="compact">Compacto</option><option value="large">Amplo</option></select></label>'),
    'rotulo-flutuante': () => form(`<div class="lab-floating"><input id="lab-float" name="email" type="email" placeholder=" " required aria-describedby="lab-float-error">
      <label for="lab-float">E-mail fictício</label></div><p id="lab-float-error" role="status" hidden></p>
      <div class="lab-floating"><textarea id="lab-float-note" name="observacoes" placeholder=" " maxlength="250"></textarea><label for="lab-float-note">Observações</label></div>
      <div class="lab-floating"><select id="lab-float-area" name="area"><option value="">Selecione</option>
      <option>Atendimento</option><option>Operações</option></select><label for="lab-float-area">Área</label></div>`),
    wizard: () => `<div class="wizard-progress">
      ${select('Apresentação das etapas',['Lista','Barra de progresso','Abas de revisão','Abas em cápsula'],'id="lab-wizard-display"')}
      <progress id="lab-wizard-meter" aria-label="Etapa atual da solicitação" max="3" value="1" hidden></progress>
      <p id="lab-step" class="muted" role="status"></p>
      <ol aria-label="Etapas da solicitação">${['Contato','Solicitação','Revisão'].map((title,index)=>
        `<li data-wizard-stage="${index}"><span class="wizard-number" aria-hidden="true">${index+1}</span>
          <span>${title}<span class="util-sr-only" data-stage-status></span></span>
          <button type="button" class="btn secondary wizard-stage-edit" data-stage-return="${index}" hidden>Voltar a ${title.toLowerCase()}</button></li>`).join('')}</ol>
      </div>
      <form class="lab-form wizard-form">
        <fieldset data-step="0"><legend>Contato</legend>${contact()}</fieldset>
        <fieldset data-step="1" hidden><legend>Solicitação</legend>${select('Área',['Atendimento','Operações','Tecnologia'],'name="area"')}
          ${text('Assunto','name="assunto" required maxlength="80"')}</fieldset>
        <fieldset data-step="2" hidden><legend tabindex="-1">Revisão</legend>
          <div class="wizard-review" id="lab-review">
            ${[['Contato',0],['Solicitação',1]].map(([heading,index])=>`<section>
              <div class="library-row"><h3>${heading}</h3><button type="button" class="btn secondary" data-wizard-edit="${index}">Editar ${heading.toLowerCase()}</button></div>
              <dl data-wizard-values="${index}"></dl></section>`).join('')}
          </div></fieldset>
        <div class="library-row wizard-actions"><button type="button" class="btn secondary" id="lab-back" hidden>Voltar</button>${submit('Avançar')}</div>
      </form>
      <section class="wizard-receipt" hidden>
        <h3 tabindex="-1" data-lab-status>Solicitação fictícia confirmada.</h3>
        <p class="muted">Os dados ficaram nesta demonstração.</p>
        <button type="button" class="btn secondary" id="lab-restart">Nova solicitação</button>
      </section>`,
    'selecao-avancada': () => `${text('Filtrar unidades','id="lab-filter" type="search" autocomplete="off"')}
      <fieldset id="lab-options"><legend>Resultados</legend>${['Belém','Marabá','Santarém','Castanhal','Altamira'].map(city=>
        `<label><input type="checkbox" value="${city}"> ${city}</label>`).join('')}</fieldset>
      <p id="lab-no-matches" hidden>Nenhuma unidade encontrada.</p><ul id="lab-selection" aria-label="Unidades selecionadas"></ul>${status}
      <form class="lab-form" id="lab-single-unit" novalidate>
      <label class="lab-field">Unidade principal <select id="lab-primary-unit" required aria-describedby="lab-unit-error">
      <option value="">Selecione</option><option>Belém</option><option>Marabá</option><option>Santarém</option></select></label>
      <p id="lab-unit-error" role="status" hidden></p><button class="btn" type="submit">Confirmar unidade principal</button>
      <p id="lab-unit-result" role="status"></p></form>`,
    editor: () => `<div class="library-row"><button type="button" class="btn secondary" data-format="**">Negrito</button>
      <button type="button" class="btn secondary" data-format="_">Itálico</button>
      <button type="button" class="btn secondary" data-editor-block="# ">Título</button>
      <button type="button" class="btn secondary" data-editor-block="- ">Lista</button>
      <button type="button" class="btn secondary" data-editor-block="1. ">Lista numerada</button>
      <button type="button" class="btn secondary" data-editor-block="> ">Citação</button>
      <button type="button" class="btn secondary" data-editor-insert="image">Inserir imagem de exemplo</button>
      <button type="button" class="btn secondary" data-editor-insert="table">Inserir tabela de exemplo</button>
      <button type="button" class="btn secondary" data-editor-insert="video">Inserir vídeo de exemplo</button>
      <button type="button" class="btn secondary" id="lab-editor-undo" disabled>Desfazer edição</button>
      <button type="button" class="btn secondary" id="lab-editor-redo" disabled>Refazer edição</button></div>
      ${label('Texto em Markdown','<textarea id="lab-editor" maxlength="2000">Selecione este texto para formatar.</textarea>')}
      ${select('Alinhamento da prévia',['Início','Centro','Fim','Justificado'],'id="lab-editor-alignment"')}
      <form class="lab-form" id="lab-editor-link">
        ${text('Endereço do link','type="url" name="url" required placeholder="https://example.test"')}
        ${submit('Inserir link na seleção')}
      </form>
      <h2>Prévia</h2><div id="lab-preview" class="lab-preview"></div><button type="button" class="btn" id="lab-copy">Copiar Markdown</button>${status}`,
    emoji: () => `${label('Mensagem','<textarea id="lab-emoji-text" maxlength="180"></textarea>')}
      <details id="lab-emoji-picker"><summary>Inserir emoji</summary>
      ${label('Filtrar emojis','<input type="search" id="lab-emoji-search">')}
      ${[
        ['Reações',[['😀','Sorriso'],['😊','Alegria'],['👍','Aprovação'],['👋','Saudação'],['🎉','Celebração']]],
        ['Símbolos',[['✅','Concluído'],['📌','Marcado'],['💬','Comentário'],['⭐','Estrela'],['❤️','Coração']]]
      ].map(([group,items])=>`<fieldset><legend>${group}</legend><div class="library-row">${items.map(([emoji,title])=>
        `<button type="button" class="btn secondary" data-emoji="${emoji}" aria-label="${title}">${emoji}</button>`).join('')}</div></fieldset>`).join('')}
      <p id="lab-emoji-empty" role="status" hidden>Nenhum emoji encontrado.</p></details>`,
    arquivos: () => filePicker('lab-file',false)+filePicker('lab-file-single',true),
    'faixa-dupla': () => `<fieldset class="lab-dual-range"><legend>Intervalo de 0 a 100</legend>
      <label class="lab-field">Variante da faixa <select id="lab-dual-style">
        <option value="default">Padrão</option><option value="connected">Intervalo preenchido</option>
        <option value="pips">Com marcas</option><option value="colored">Colorida</option><option value="styled">Cursores amplos</option>
      </select></label>
      <div class="library-row" id="lab-dual-options" hidden>
        <label id="lab-dual-tone-field">Cor <select id="lab-dual-tone"><option value="green">Verde</option><option value="blue">Azul</option><option value="amber">Âmbar</option></select></label>
        <label id="lab-dual-thumb-field">Cursor <select id="lab-dual-thumb"><option value="round">Circular</option><option value="square">Quadrado</option></select></label>
        <label id="lab-dual-height-field">Altura <select id="lab-dual-height"><option value="regular">Regular</option><option value="wide">Reforçada</option></select></label>
      </div><div class="lab-range-scale">
        <div class="lab-range-track" aria-hidden="true">
          <span class="lab-range-thumb" data-range-thumb="min"></span>
          <span class="lab-range-thumb" data-range-thumb="max"></span>
        </div>
        <input id="lab-min" type="range" min="0" max="100" value="20" aria-label="Limite inicial">
        <input id="lab-max" type="range" min="0" max="100" value="80" aria-label="Limite final">
      </div>
      ${rangeTicks([0,25,50,75,100])}
      ${status}
      <button type="button" class="btn secondary" data-range-reset>Restaurar intervalo</button>
    </fieldset>`,
    avaliacao: () => form(`<fieldset><legend>Avalie o atendimento fictício</legend><span class="lab-rating" aria-hidden="true"></span>
      <div class="library-row">${Array.from({length:10},(_,i)=>(i+1)/2).map(value=>
        `<label><input type="radio" name="estrelas" required value="${value}"> ${value.toLocaleString('pt-BR')} ${value===1?'estrela':'estrelas'}</label>`).join('')}</div></fieldset>`,'Registrar avaliação')
  };

  function filePicker(prefix,single){
    return `<section data-file-picker aria-labelledby="${prefix}-title">
      <h2 id="${prefix}-title">${single?'Seleção única':'Seleção múltipla'}</h2>
      <div id="${prefix}-zone" class="lab-file-zone">
      ${label(single?'Selecionar um PDF ou uma imagem PNG/JPEG':'Selecionar documentos PDF ou imagens PNG/JPEG',
        `<input id="${single?prefix:'lab-files'}" type="file" accept="application/pdf,image/png,image/jpeg" aria-describedby="${prefix}-hint"${single?'':' multiple'}>`)}
      <p id="${prefix}-hint">${single?'Selecione ou arraste um arquivo de até 5 MiB. Um novo arquivo válido substitui o anterior.':'Selecione ou arraste até cinco arquivos de até 5 MiB cada.'} A seleção fica nesta página e os arquivos não são enviados.</p>
      </div><p ${single?'data-file-status':'data-lab-status'} role="status"></p>
      ${single?'':`<button class="btn secondary" type="button" disabled data-file-batch>Simular envio em lote</button>
      <p data-file-batch-status role="status"></p>`}
      <ul id="${prefix}-list" class="lab-file-list" aria-label="Arquivos selecionados"></ul>
      <section class="lab-file-rejections" aria-labelledby="${prefix}-rejections-title" hidden>
        <h3 id="${prefix}-rejections-title">Arquivos recusados</h3>
        <ul id="${prefix}-rejections"></ul>
      </section>
      ${single?fileSimulation(true):''}
    </section>`;
  }

  function fileSimulation(single){
    return `<fieldset class="lab-file-simulation">
        <legend>Envio simulado</legend>
        <label><input type="checkbox" data-file-fail> Simular falha nesta tentativa</label>
        <button class="btn secondary" type="button" ${single?'disabled':''} data-file-send>Simular envio</button>
        <button class="btn secondary" type="button" hidden data-file-cancel>Cancelar envio simulado</button>
        <div class="lab-file-progress" hidden>
          <progress aria-label="Progresso do envio simulado" max="100" value="0"></progress>
          <span aria-hidden="true">0%</span>
        </div>
        <p data-file-send-status role="status"></p>
      </fieldset>`;
  }

  function bindFileSimulation(picker,filename){
    const button=picker.querySelector('[data-file-send]');
    const fail=picker.querySelector('[data-file-fail]');
    const cancel=picker.querySelector('[data-file-cancel]');
    const status=picker.querySelector('[data-file-send-status]');
    const progress=picker.querySelector('progress');
    const percentage=progress.nextElementSibling;
    if(filename)progress.setAttribute('aria-label','Progresso do envio simulado de '+filename);
    let timer;

    function finish(label){
      clearInterval(timer);
      button.removeAttribute('aria-disabled');
      button.textContent=label;
      if(document.activeElement===cancel)button.focus();
      cancel.hidden=true;
    }

    function reset(available){
      finish('Simular envio');
      button.disabled=!available;
      progress.parentElement.hidden=true;
      status.textContent='';
    }

    function showProgress(value){
      progress.value=value;
      percentage.textContent=value+'%';
    }

    cancel.onclick=()=>{
      finish('Tentar novamente');
      showProgress(0);
      progress.parentElement.hidden=true;
      status.textContent=(filename?filename+': ':'')+'Envio simulado cancelado. O arquivo continua selecionado.';
    };

    button.onclick=()=>{
      if(button.hasAttribute('aria-disabled'))return;
      const simulateFailure=fail.checked;
      fail.checked=false;
      button.setAttribute('aria-disabled','true');
      button.textContent='Simulando envio';
      cancel.hidden=false;
      progress.parentElement.hidden=false;
      showProgress(0);
      status.textContent=(filename?filename+': ':'')+'Envio simulado em andamento.';
      timer=setInterval(()=>{
        const value=progress.value+20;
        showProgress(value);
        const failed=simulateFailure && value===60;
        if(!failed && value<100)return;
        finish(failed?'Tentar novamente':'Simular envio');
        status.textContent=(filename?filename+': ':'')+(failed?'Falha no envio simulado. O arquivo continua selecionado.':
          'Envio simulado concluído.');
      },320);
    };
    return reset;
  }

  function timeAdjustments(){
    return `<div class="library-row" role="group" aria-label="Ajustes da hora">
      <button type="button" class="btn secondary" data-step-time="-5" aria-label="−5 min: Diminuir cinco minutos">−5 min</button>
      <button type="button" class="btn secondary" data-step-time="5" aria-label="+5 min: Aumentar cinco minutos">+5 min</button>
      <button type="button" class="btn secondary" data-clear-time>Limpar hora</button>
    </div>`;
  }

  function temporalPreview(container,label,value,locale){
    container.replaceChildren();
    if(!value)return;
    const time=document.createElement('time');
    const clockOnly=value.includes(':') && !value.includes('T');
    const dateOnly=!value.includes(':');
    const iso=clockOnly?'1970-01-01T'+value:value+(dateOnly?'T12:00:00':'');
    const date=new Date(iso+'Z');
    const options={timeZone:'UTC'};
    if(!clockOnly)options.dateStyle='short';
    if(!dateOnly)options.timeStyle='medium';
    time.lang=locale;
    time.dateTime=value;
    time.textContent=Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat(locale,options).format(date);
    container.append(label,time,'.');
  }

  const calendarLocales=`<option value="pt-BR">Português (Brasil)</option>
    <option value="en-GB">Inglês (Reino Unido)</option>
    <option value="bn-BD">Bengali (Bangladesh)</option>`;

  function bindTimeAdjustments(container,field,status,preview){
    container.querySelectorAll('[data-step-time]').forEach(button=>{
      button.onclick=()=>{
        if(!field.value){
          status.textContent='Informe a hora antes de ajustar os minutos.';
          field.focus();
          return;
        }
        const [hours,minutes,seconds='00']=field.value.split(':');
        const minuteOfDay=(Number(hours)*60+Number(minutes)+Number(button.dataset.stepTime)+1440)%1440;
        const parts=[Math.floor(minuteOfDay/60),minuteOfDay%60,seconds];
        field.value=parts.map(part=>String(part).padStart(2,'0')).join(':');
        preview('Hora ajustada: ');
      };
    });
    container.querySelector('[data-clear-time]').onclick=()=>{
      field.value='';
      status.textContent='Hora removida da seleção.';
      field.focus();
    };
  }

  function validationForm({title,fields,hint,action,presets,singleDate,dateTime,idPrefix='lab-validation',tooltips}){
    const calendarId=dateTime?'lab-date-time-calendar':singleDate?'lab-booking-calendar':'lab-period-calendar';
    const instructionId=calendarId+'-instruction';
    return form(`<section class="lab-validation-summary" aria-label="Erros em ${title}" hidden>
      <h3 id="${idPrefix}-title" tabindex="-1"></h3>
      <ul>${fields.map(({name})=>`<li hidden><button type="button" data-validation-target="${name}"></button></li>`).join('')}</ul>
      </section>
      ${presets?`<fieldset><legend>Períodos predefinidos</legend>
        <div class="library-row">${presets.map(({title})=>`<button type="button" class="btn secondary" data-period-preset>${title}</button>`).join('')}</div>
      </fieldset>`:''}
      ${presets || singleDate || dateTime?`<details id="${calendarId}" class="lab-period-calendar">
        <summary>${dateTime?'Escolher data e hora no calendário':singleDate?'Escolher data de agendamento no calendário':'Escolher no calendário'}</summary>
        <label class="lab-field lab-calendar-locale"><span>Idioma do calendário</span>
          <select id="${dateTime?'lab-date-time-calendar-locale':singleDate?'lab-booking-calendar-locale':'lab-calendar-locale'}">
            <option value="pt-BR">Português (Brasil)</option>
            <option value="en-GB">Inglês (Reino Unido)</option>
            <option value="bn-BD">Bengali (Bangladesh)</option>
          </select></label>
        <div class="library-row lab-month-navigation">
          <button type="button" class="btn secondary" data-period-month="-1">Mês anterior</button>
          <strong data-period-month-label aria-live="polite"></strong>
          <button type="button" class="btn secondary" data-period-month="1">Próximo mês</button>
        </div>
        <p id="${instructionId}">Use as setas para percorrer os dias. Page Up e Page Down mudam o mês. Com Shift, mudam o ano. ${dateTime?'Escolha um dia e informe a hora.':singleDate?'Escolha uma data disponível.':'Selecione o início e o fim.'}</p>
        <div class="library-calendar ui-calendar" role="group" aria-label="Dias do mês" aria-describedby="${instructionId}"></div>
        <div class="library-row">
          <button type="button" class="btn secondary" data-period-today>Ir para hoje</button>
          ${dateTime?'':singleDate?`<button type="button" class="btn secondary" data-booking-last>Ir ao último dia disponível</button>
            <button type="button" class="btn secondary" data-booking-clear disabled>Limpar data</button>`:
            `<button type="button" class="btn secondary" data-period-cancel hidden>Cancelar seleção</button>`}
        </div>
        <p id="${calendarId}-selection" role="status" data-period-selection></p>
        ${dateTime?`<div class="lab-validation-field">
          <label class="lab-field"><span>Hora para a data escolhida</span>
            <input type="time" step="1" data-calendar-time aria-describedby="${calendarId}-selection"></label>
        </div>
        ${timeAdjustments()}
        <div class="library-row"><button type="button" class="btn secondary" data-apply-date-time>Aplicar data e hora</button></div>`:''}
      </details>`:''}
      ${fields.map(({name,id=`${idPrefix}-${name}`,title,attributes,hint,prefix,options,emptyOption='Selecione uma área',checkbox})=>{
        const controlAttributes=`id="${id}" name="${name}" ${attributes}${prefix?` aria-labelledby="${id}-label"`:''}${hint?` aria-describedby="${id}-hint"`:''}`;
        const input=options?`<select ${controlAttributes}><option value="">${emptyOption}</option>
          ${options.map(option=>`<option>${option}</option>`).join('')}</select>`:
          `<input ${checkbox?'type="checkbox" ':''}${controlAttributes}>`;
        const control=checkbox?`<label class="lab-validation-check">${input}<span>${title}</span></label>`:
          prefix?`<label class="lab-field"><span id="${id}-label">${title}</span>
            <span class="lab-input-group"><span aria-hidden="true">${prefix}</span>${input}</span></label>`:label(title,input);
        return `<div class="lab-validation-field">
          ${control}
          <p id="${idPrefix}-feedback-${name}"${tooltips?' class="lab-validation-tooltip"':''} hidden></p>
          ${hint?`<p id="${id}-hint">${hint}</p>`:''}
          ${dateTime?`<p data-temporal-preview="${name}" hidden></p>
          <button type="button" class="btn secondary" data-clear-native-temporal="${name}" disabled>
            ${name==='horario'?'Limpar hora de exemplo':'Limpar data e hora'}</button>`:''}</div>`;
      }).join('')}
      ${dateTime?`<div class="library-row"><button type="button" class="btn secondary" data-use-local-time>Usar hora local</button></div>
      <details class="lab-period-calendar" data-time-picker>
        <summary>Ajustar hora de exemplo</summary>
        <label class="lab-field lab-calendar-locale"><span>Idioma da hora</span>
          <select data-time-locale>${calendarLocales}</select></label>
        <div class="lab-validation-field">
          <label class="lab-field"><span>Hora a aplicar</span>
            <input type="time" step="1" data-calendar-time aria-describedby="lab-time-picker-status"></label>
        </div>
        ${timeAdjustments()}
        <p id="lab-time-picker-status" role="status"></p>
        <button type="button" class="btn secondary" data-apply-time>Aplicar hora</button>
      </details>`:''}
      ${presets?`<div class="library-row" role="group" aria-label="Ações do período">
        <button type="button" class="btn secondary" data-period-swap disabled>Inverter datas</button>
        <button type="button" class="btn secondary" data-period-single disabled>Usar início como fim</button>
        <button type="button" class="btn secondary" data-period-clear disabled>Limpar período</button>
      </div>
      <p data-period-duration hidden></p>
      <details class="lab-period-calendar">
        <summary>Períodos personalizados</summary>
        <div class="lab-validation-field">
          ${text('Nome do atalho','id="lab-period-name" maxlength="40" aria-describedby="lab-period-name-error"')}
          <p id="lab-period-name-error" hidden></p>
        </div>
        <div class="library-row"><button type="button" class="btn secondary" id="lab-period-save">Salvar período como atalho</button></div>
        <div class="library-row" role="group" aria-label="Atalhos personalizados" id="lab-period-shortcuts" hidden></div>
      </details>`:''}
      ${hint?`<small id="lab-hint">${hint}</small>`:''}`,action,page.id==='validacao'?
        '<button type="button" class="btn secondary" data-validation-reset>Limpar formulário</button>':'');
  }
  const content=`<div class="lab">${validation?validationForm(validation):sections[page.id]()}</div>`;
  const cardTitle=validation?.title || (page.id==='wizard'?'Registro demonstrativo':'');
  view.insertAdjacentHTML('beforeend',cardTitle?card(cardTitle,content):`<section class="card pad">${content}</section>`);
  const lab = view.querySelector('.lab');
  const $ = selector => lab.querySelector(selector);
  const all = selector => [...lab.querySelectorAll(selector)];
  const announce = message => {$('[data-lab-status]').textContent = message;};
  const basicLayout = $('#lab-basic-layout');
  if (basicLayout) basicLayout.onsubmit = event => {
    event.preventDefault();
    basicLayout.querySelector('[role=status]').textContent = 'Dados fictícios conferidos.';
  };
  const localForm = $('form');
  if (localForm && !validation) {
    localForm.onsubmit = event => {
      event.preventDefault();
      const values = new FormData(localForm);
      const selections = values.getAll('canal');
      const units = values.getAll('unidade');
      if (values.has('estrelas')) announce('Avaliação de '+Number(values.get('estrelas')).toLocaleString('pt-BR')+' registrada nesta demonstração.');
      else if (values.has('frequencia')) announce('Frequência '+values.get('frequencia').toLowerCase()+'. Canais: '+(selections.join(', ') || 'nenhum')+'.');
      else if (values.has('area') && page.id === 'selecao') announce('Área: '+values.get('area')+'. Unidades: '+(units.join(', ') || 'nenhuma')+'.');
      else announce('Dados de exemplo validados.');
    };
  }

  function mountValidation(localForm, validation){
    const $=selector=>localForm.querySelector(selector);
    const announce=message=>{$('[data-lab-status]').textContent=message;};
    const summary=$('.lab-validation-summary'), heading=summary.querySelector('h3');
    const start=$('#lab-start'), end=$('#lab-end');
    const syncPeriod=start?()=>{
      // Reatribuir o mínimo interrompe a edição dos segmentos de data no Chromium.
      if(end.getAttribute('min')!==start.value)end.min=start.value;
    }:null;
    if(syncPeriod)start.oninput=start.onchange=syncPeriod;
    const fields=validation.fields.map(config=>{
      const field=localForm.elements.namedItem(config.name);
      const feedback=$(`#${validation.idPrefix || 'lab-validation'}-feedback-${config.name}`);
      const jump=$(`[data-validation-target="${config.name}"]`);
      jump.onclick=()=>field.focus();
      return {...config,field,feedback,jump,hint:field.getAttribute('aria-describedby')};
    });
    const hasSuccessFeedback=fields.some(({success})=>success);
    let revalidate=false;
    function fieldError({field,trim,missing,invalid,underflow,overflow,validate}){
      const {badInput,valueMissing,rangeUnderflow,rangeOverflow,valid}=field.validity;
      if(!badInput && (valueMissing || (trim && !field.value.trim())))return missing;
      if(rangeUnderflow && underflow)return underflow;
      if(rangeOverflow && overflow)return overflow;
      if(!valid)return invalid;
      return field.value && validate ? validate(field.value) : '';
    }
    const money=fields.find(({field})=>field.id==='lab-mask-currency');
    const normalizeMoney=()=>{
      const {field}=money;
      if(field.value && !fieldError(money))field.value=currencyValue(field.value).toFixed(2).replace('.',',');
    };
    money?.field.addEventListener('change',normalizeMoney);
    function showFeedback(){
      syncPeriod?.();
      let count=0;
      for(const entry of fields){
        const {title,field,feedback,jump,hint,success}=entry;
        const error=fieldError(entry);
        if(error)count++;
        const message=error || success || '';
        if(feedback.textContent===message)continue;
        feedback.textContent=message;
        feedback.hidden=!message;
        feedback.parentElement.toggleAttribute('data-valid', !error && Boolean(success));
        jump.parentElement.hidden=!error;
        jump.textContent=error?title+': '+error:'';
        if(error)field.setAttribute('aria-invalid','true');
        else field.removeAttribute('aria-invalid');
        const description=[message?feedback.id:null,hint].filter(Boolean).join(' ');
        if(description)field.setAttribute('aria-describedby',description);
        else field.removeAttribute('aria-describedby');
      }
      summary.hidden=count===0;
      const title=count===1?'Corrija 1 campo':'Corrija '+count+' campos';
      if(count && heading.textContent!==title)heading.textContent=title;
      return count;
    }
    const reset=$('[data-validation-reset]');
    if(reset)reset.onclick=()=>{
      localForm.reset();
      revalidate=false;
      for(const {field,feedback,jump,hint} of fields){
        feedback.textContent='';
        feedback.hidden=true;
        feedback.parentElement.removeAttribute('data-valid');
        jump.textContent='';
        jump.parentElement.hidden=true;
        field.removeAttribute('aria-invalid');
        if(hint)field.setAttribute('aria-describedby',hint);
        else field.removeAttribute('aria-describedby');
      }
      summary.hidden=true;
      heading.textContent='';
      fields[0].field.focus();
      announce('Formulário limpo.');
    };
    localForm.noValidate=true;
    localForm.onsubmit=event=>{
      event.preventDefault();
      announce('');
      if(money)normalizeMoney();
      const count=showFeedback();
      revalidate=count>0 || hasSuccessFeedback;
      if(count)heading.focus();
      else announce('Dados de exemplo validados.');
    };
    localForm.oninput=event=>{
      if(event.target.id==='lab-period-name' || event.target.hasAttribute('data-calendar-time'))return;
      announce('');
      if(revalidate)showFeedback();
    };
    if(validation.dateTime){
      for(const {name,field} of fields){
        const clear=$(`[data-clear-native-temporal="${name}"]`);
        const updateClear=()=>{clear.disabled=!field.value;};
        field.addEventListener('input',updateClear);
        clear.onclick=()=>{
          field.value='';
          field.dispatchEvent(new Event('input',{bubbles:true}));
          field.focus();
          announce(name==='horario'?'Hora de exemplo removida.':'Data e hora removidas.');
        };
        updateClear();
      }
      const localTime=localForm.elements.namedItem('horario');
      $('[data-use-local-time]').onclick=()=>{
        const now=new Date();
        localTime.value=[now.getHours(),now.getMinutes(),now.getSeconds()].map(part=>String(part).padStart(2,'0')).join(':');
        localTime.dispatchEvent(new Event('input',{bubbles:true}));
        announce('Hora local preenchida.');
      };
      const picker=$('[data-time-picker]');
      const toggle=picker.querySelector('summary');
      const draft=picker.querySelector('input');
      const status=picker.querySelector('[role="status"]');
      const apply=picker.querySelector('[data-apply-time]');
      const locale=picker.querySelector('[data-time-locale]');
      const applied=$('[data-temporal-preview="horario"]');
      const preview=(label='Hora em edição: ')=>temporalPreview(status,label,draft.value,locale.value);
      function showApplied(){
        applied.hidden=!localTime.value;
        temporalPreview(applied,'Hora preenchida: ',localTime.value,locale.value);
      }
      bindTimeAdjustments(picker,draft,status,preview);
      locale.onchange=()=>{
        preview();
        showApplied();
      };
      function resetTimePicker(){
        draft.value=localTime.value;
        preview();
      }
      toggle.onclick=()=>{
        if(!picker.open)resetTimePicker();
      };
      localTime.addEventListener('input',()=>{
        resetTimePicker();
        showApplied();
      });
      draft.oninput=()=>preview();
      picker.onkeydown=event=>{
        if(event.key!=='Escape' || !picker.open)return;
        event.preventDefault();
        picker.open=false;
        toggle.focus();
      };
      draft.onkeydown=event=>{
        if(event.key!=='Enter' || event.isComposing)return;
        event.preventDefault();
        apply.click();
      };
      apply.onclick=()=>{
        if(!draft.value){
          status.textContent='Informe a hora a aplicar.';
          draft.focus();
          return;
        }
        localTime.value=draft.value;
        localTime.dispatchEvent(new Event('input',{bubbles:true}));
        picker.open=false;
        toggle.focus();
        announce('Hora de exemplo preenchida.');
      };

    }
    if(validation.presets || validation.singleDate || validation.dateTime){
      const booking=validation.singleDate?localForm.elements.namedItem('data'):null;
      const dateTime=validation.dateTime?localForm.elements.namedItem('dataHora'):null;
      const currentDate=booking || dateTime || start;
      const outsideBooking=key=>booking && (key<booking.min || key>booking.max);
      const applyPeriod=(first,last)=>{
        start.value=first;
        end.value=last;
        showFeedback();
        updatePeriodActions();
        announce(`Período preenchido de ${dateLabel(first)} a ${dateLabel(last)}.`);
      };
      const calendar=$(dateTime?'#lab-date-time-calendar':booking?'#lab-booking-calendar':'#lab-period-calendar');
      const days=calendar.querySelector('.library-calendar');
      const monthLabel=calendar.querySelector('[data-period-month-label]');
      const selection=calendar.querySelector('[data-period-selection]');
      const localeControl=calendar.querySelector('select');
      const cancel=calendar.querySelector('[data-period-cancel]');
      const clear=calendar.querySelector('[data-booking-clear]');
      const time=calendar.querySelector('[data-calendar-time]');
      let draftDate='';
      const applied=dateTime?$('[data-temporal-preview="dataHora"]'):null;
      function showApplied(){
        if(!applied)return;
        applied.hidden=!dateTime.value;
        temporalPreview(applied,'Data e hora preenchidas: ',dateTime.value,localeControl.value);
      }
      function previewDateTime(){
        if(!draftDate){
          selection.textContent='Escolha um dia no calendário.';
          return;
        }
        const value=time.value?draftDate+'T'+time.value:draftDate;
        temporalPreview(selection,time.value?'Data e hora em edição: ':'Data selecionada: ',value,localeControl.value);
      }
      const summary=calendar.querySelector('summary');
      // Keep the form values in ISO format. Only the calendar uses these locales.
      const firstDays={'pt-BR':0,'en-GB':1,'bn-BD':0};
      let locale, monthFormat, dayFormat, weekdayFormat, dateFormat, dayNumber;
      function updateLocale(){
        locale=localeControl.value;
        monthFormat=new Intl.DateTimeFormat(locale,{month:'long',year:'numeric'});
        dayFormat=new Intl.DateTimeFormat(locale,{dateStyle:'full'});
        weekdayFormat=new Intl.DateTimeFormat(locale,{weekday:'short'});
        dateFormat=new Intl.DateTimeFormat(locale,{dateStyle:'short'});
        dayNumber=new Intl.NumberFormat(locale);
        monthLabel.lang=locale;
      }
      updateLocale();
      const weekdayOffset=date=>(date.getDay()-firstDays[locale]+7)%7;
      function announcePending(){
        if(!pending)return;
        const date=document.createElement('time');
        date.lang=locale;
        date.dateTime=fieldValue(pending);
        date.textContent=dateFormat.format(pending);
        selection.replaceChildren('Início em ',date,'. Selecione o fim.');
      }
      let active=new Date();
      let pending=null;
      function readDay(key){
        const [year,month,day]=key.split('-').map(Number);
        const date=new Date();
        date.setHours(12,0,0,0);
        date.setFullYear(year,month-1,day);
        return Number.isNaN(date.getTime())?new Date():date;
      }
      function drawDays(moveFocus=false){
        const first=new Date(active);
        first.setDate(1);
        const last=new Date(first);
        last.setMonth(last.getMonth()+1,0);
        const month=monthFormat.format(first);
        if(monthLabel.textContent!==month)monthLabel.textContent=month;
        const activeKey=fieldValue(active);
        const todayKey=fieldValue(new Date());
        if(cancel)cancel.hidden=!pending;
        if(clear)clear.disabled=!booking.value;
        const pendingKey=pending && fieldValue(pending);
        const weekdayHeaders=Array.from({length:7},(_,index)=>{
          const day=new Date(2024,0,7+firstDays[locale]+index,12);
          return `<span aria-hidden="true" data-calendar-weekday>${weekdayFormat.format(day)}</span>`;
        }).join('');
        days.innerHTML=weekdayHeaders+'<span></span>'.repeat(weekdayOffset(first))+
          Array.from({length:last.getDate()},(_,index)=>{
            const day=new Date(first);
            day.setDate(index+1);
            const key=fieldValue(day);
            const selected=dateTime?key===draftDate:booking?key===booking.value:pendingKey ? key===pendingKey : Boolean(start.value && end.value && key>=start.value && key<=end.value);
            return `<button type="button" class="btn secondary" data-date="${key}" tabindex="${key===activeKey?0:-1}"
              lang="${locale}" aria-label="${dayFormat.format(day)}" ${key===todayKey?'aria-current="date"':''} ${outsideBooking(key)?'aria-disabled="true"':''} aria-pressed="${selected}">${dayNumber.format(index+1)}</button>`;
          }).join('');
        if(moveFocus)days.querySelector('[tabindex="0"]').focus();
      }
      function resetCalendar(open=calendar.open){
        pending=null;
        selection.textContent='';
        if(!open)return;
        const [date,hour]=currentDate.value.split('T');
        if(time){
          draftDate=date;
          time.value=hour || '';
          if(draftDate)previewDateTime();
        }
        active=date?readDay(date):new Date();
        if(outsideBooking(fieldValue(active)))active=readDay(booking.min);
        drawDays();
      }
      calendar.querySelector('[data-period-today]').onclick=()=>{
        active=new Date();
        drawDays(true);
      };
      if(booking)calendar.querySelector('[data-booking-last]').onclick=()=>{
        active=readDay(booking.max);
        drawDays(true);
      };
      if(cancel)cancel.onclick=()=>{
        pending=null;
        selection.textContent='Seleção cancelada.';
        drawDays(true);
      };
      if(clear)clear.onclick=()=>{
        booking.value='';
        booking.dispatchEvent(new Event('input',{bubbles:true}));
        drawDays(true);
        selection.textContent='Data de agendamento removida.';
      };
      if(time){
        bindTimeAdjustments(calendar,time,selection,previewDateTime);
        const apply=calendar.querySelector('[data-apply-date-time]');
        time.onkeydown=event=>{
          if(event.key!=='Enter' || event.isComposing)return;
          event.preventDefault();
          apply.click();
        };
        time.oninput=previewDateTime;
        apply.onclick=()=>{
          if(!draftDate){
            selection.textContent='Escolha um dia no calendário.';
            drawDays(true);
            return;
          }
          if(!time.value){
            selection.textContent='Informe a hora para a data escolhida.';
            time.focus();
            return;
          }
          dateTime.value=`${draftDate}T${time.value}`;
          dateTime.dispatchEvent(new Event('input',{bubbles:true}));
          calendar.open=false;
          summary.focus();
          announce('Data e hora preenchidas.');
        };
      }
      calendar.onkeydown=event=>{
        if(event.key!=='Escape' || !calendar.open)return;
        event.preventDefault();
        calendar.open=false;
        summary.focus();
      };
      // Initialize before the summary opens; a queued toggle could erase a fresh selection.
      summary.onclick=()=>{
        if(!calendar.open)resetCalendar(true);
      };
      localeControl.onchange=()=>{
        updateLocale();
        drawDays();
        announcePending();
        if(dateTime){
          if(draftDate || time.value)previewDateTime();
          showApplied();
        }
      };
      if(dateTime)dateTime.addEventListener('input',showApplied);
      for(const field of booking || dateTime?[currentDate]:[start,end])field.addEventListener('input',()=>resetCalendar());
      const swap=$('[data-period-swap]');
      const single=$('[data-period-single]');
      const clearPeriod=$('[data-period-clear]');
      const duration=$('[data-period-duration]');
      function updatePeriodActions(){
        swap.disabled=!end.validity.rangeUnderflow;
        single.disabled=!start.value || end.value===start.value;
        clearPeriod.disabled=!(start.value || end.value || start.validity.badInput || end.validity.badInput);
        const count=(end.valueAsNumber-start.valueAsNumber)/86400000+1;
        duration.hidden=!(count>0);
        duration.textContent=duration.hidden?'':count===1?'Duração: 1 dia.':`Duração: ${count} dias.`;
      }
      if(validation.presets){
        for(const field of [start,end])field.addEventListener('input',updatePeriodActions);
        swap.onclick=()=>{
          applyPeriod(end.value,start.value);
          resetCalendar();
          end.focus();
        };
        single.onclick=()=>{
          applyPeriod(start.value,start.value);
          resetCalendar();
          end.focus();
        };
        clearPeriod.onclick=()=>{
          start.value='';
          end.value='';
          syncPeriod();
          if(revalidate)showFeedback();
          updatePeriodActions();
          resetCalendar();
          start.focus();
          announce('Período removido.');
        };
        updatePeriodActions();
        localForm.querySelectorAll('[data-period-preset]').forEach((button,index)=>{
          button.onclick=()=>{
            applyPeriod(...validation.presets[index].range(new Date()).map(fieldValue));
            resetCalendar();
          };
        });
        const name=$('#lab-period-name');
        const nameError=$('#lab-period-name-error');
        const save=$('#lab-period-save');
        const shortcuts=$('#lab-period-shortcuts');
        const savedPeriods=new Map();
        function updateNameError(message){
          nameError.textContent=message;
          nameError.hidden=!message;
          if(message)name.setAttribute('aria-invalid','true');
          else name.removeAttribute('aria-invalid');
        }
        name.oninput=()=>updateNameError('');
        name.onkeydown=event=>{
          if(event.key!=='Enter' || event.isComposing)return;
          event.preventDefault();
          save.click();
        };
        save.onclick=()=>{
          announce('');
          updateNameError('');
          if(showFeedback()){
            revalidate=true;
            heading.focus();
            return;
          }
          const title=name.value.trim();
          if(!title){
            updateNameError('Informe um nome para o atalho.');
            name.focus();
            return;
          }
          const existing=savedPeriods.has(title);
          savedPeriods.set(title,[start.value,end.value]);
          if(!existing){
            const button=document.createElement('button');
            button.type='button';
            button.className='btn secondary';
            button.textContent=title;
            button.onclick=()=>{
              applyPeriod(...savedPeriods.get(title));
              resetCalendar();
            };
            const item=document.createElement('div');
            item.className='lab-period-shortcut';
            const remove=document.createElement('button');
            remove.type='button';
            remove.className='btn secondary';
            remove.textContent='Remover';
            remove.setAttribute('aria-label','Remover atalho '+title);
            remove.onclick=()=>{
              const next=item.nextElementSibling || item.previousElementSibling;
              savedPeriods.delete(title);
              item.remove();
              shortcuts.hidden=!savedPeriods.size;
              (next?.querySelector('button') || name).focus();
              announce(`Atalho ${title} removido.`);
            };
            item.append(button,remove);
            shortcuts.append(item);
            shortcuts.hidden=false;
          }
          name.value='';
          const action=existing?'atualizado':'salvo';
          announce(`Atalho ${title} ${action} de ${dateLabel(start.value)} a ${dateLabel(end.value)}.`);
        };
      }
      function moveMonth(step){
        const day=active.getDate();
        active.setMonth(active.getMonth()+step,1);
        const last=new Date(active);
        last.setMonth(last.getMonth()+1,0);
        active.setDate(Math.min(day,last.getDate()));
      }
      calendar.querySelectorAll('[data-period-month]').forEach(button=>{
        button.onclick=()=>{
          moveMonth(Number(button.dataset.periodMonth));
          drawDays();
        };
      });
      days.onclick=event=>{
        const button=event.target.closest('[data-date]');
        if(!button)return;
        active=readDay(button.dataset.date);
        if(dateTime){
          draftDate=button.dataset.date;
          previewDateTime();
          drawDays(true);
          return;
        }
        if(booking){
          if(outsideBooking(button.dataset.date)){
            selection.textContent='Escolha uma data dentro do período de agendamento.';
            drawDays(true);
            return;
          }
          booking.value=button.dataset.date;
          booking.dispatchEvent(new Event('input',{bubbles:true}));
          calendar.open=false;
          summary.focus();
          announce(`Data de agendamento preenchida: ${dateLabel(booking.value)}.`);
          return;
        }
        if(pending){
          applyPeriod(...[pending,active].sort((first,last)=>first-last).map(fieldValue));
          pending=null;
          selection.textContent='';
        } else {
          pending=new Date(active);
          announce('');
          announcePending();
        }
        drawDays(true);
      };
      days.onkeydown=event=>{
        const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,
          Home:-weekdayOffset(active),End:6-weekdayOffset(active)};
        if(event.key==='PageUp' || event.key==='PageDown')moveMonth((event.key==='PageUp'?-1:1)*(event.shiftKey?12:1));
        else if(Object.hasOwn(offsets,event.key)){
          active=new Date(active);
          active.setDate(active.getDate()+offsets[event.key]);
        } else return;
        event.preventDefault();
        drawDays(true);
      };
    }
  }
  if(validation)mountValidation(localForm,validation);
  const additionalForms={validacao:[selectionValidation,tooltipValidation,addressValidation],data:[dateTimeValidation,bookingDateValidation(new Date())]}[page.id] || [];
  for(const additionalValidation of additionalForms){
    view.insertAdjacentHTML('beforeend',card(additionalValidation.title,`<div class="lab">${validationForm(additionalValidation)}</div>`));
    mountValidation(view.lastElementChild.querySelector('form'),additionalValidation);
  }

  if (page.id === 'faixa') {
    const controls = all('.lab-single-range').map(example => {
      const input = example.querySelector('input');
      const output = example.querySelector('output');
      const update = () => {
        input.style.setProperty('--range-progress', (Number(input.value)-1)*25+'%');
        output.value = 'Prioridade '+input.value+' de 5.';
      };
      input.addEventListener('input',update);
      update();
      return {input,update};
    });
    for(const input of all('[data-range-example]')){
      const output=$(`output[for="${input.id}"]`);
      const update=()=>{output.value=Number(input.value).toLocaleString('pt-BR');};
      input.addEventListener('input',update);
      controls.push({input,update});
    }
    $('[data-priority-reset]').onclick = () => {
      const status = $('[data-lab-status]');
      status.textContent = '';
      for (const {input,update} of controls) {
        input.value = input.defaultValue;
        update();
      }
      status.textContent = 'Prioridades restauradas.';
    };
  }
  if (page.id === 'faixa-dupla') {
    const min = $('#lab-min'), max = $('#lab-max');
    const track = $('.lab-range-track');
    const scale = $('.lab-range-scale');
    const reset = $('[data-range-reset]');
    const style = $('#lab-dual-style');
    const panel = $('.lab-dual-range');
    const tone=$('#lab-dual-tone'), shape=$('#lab-dual-thumb'), height=$('#lab-dual-height');
    const updateStyle=()=>{
      const colored=style.value==='colored', styled=style.value==='styled';
      panel.dataset.variant=style.value;
      panel.dataset.tone=tone.value;
      panel.dataset.thumb=shape.value;
      panel.dataset.height=height.value;
      $('#lab-dual-options').hidden=!colored && !styled;
      $('#lab-dual-tone-field').hidden=!colored;
      $('#lab-dual-thumb-field').hidden=$('#lab-dual-height-field').hidden=!styled;
    };
    style.onchange=tone.onchange=shape.onchange=height.onchange=updateStyle;
    updateStyle();
    const updateInterval = () => {
      track.style.setProperty('--range-start', min.value+'%');
      track.style.setProperty('--range-end', max.value+'%');
      const interval = 'Intervalo selecionado: '+min.value+' a '+max.value+'.';
      if ($('[data-lab-status]').textContent !== interval) announce(interval);
    };
    min.oninput = () => {
      if (+min.value > +max.value) min.value = max.value;
      updateInterval();
    };
    max.oninput = () => {
      if (+max.value < +min.value) max.value = min.value;
      updateInterval();
    };
    let drag = null;
    const valueAt = event => {
      const {left,width} = track.getBoundingClientRect();
      return Math.max(0, Math.min(100, Math.round((event.clientX-left)*100/width)));
    };
    function moveThumb(control, value) {
      control.focus({preventScroll:true});
      control.value = value;
      control.oninput();
    }
    scale.onpointerdown = event => {
      if (drag || event.button !== 0) return;
      event.preventDefault();
      const value = valueAt(event);
      const start = +min.value;
      const end = +max.value;
      // A direção do primeiro movimento separa pontos que ocupam a mesma posição.
      const control = value === start && start === end ? null :
        value < (start+end)/2 ? min : max;
      drag = {id:event.pointerId,control};
      scale.setPointerCapture(event.pointerId);
      if (control) moveThumb(control,value);
    };
    scale.onpointermove = event => {
      if (drag?.id !== event.pointerId) return;
      const value = valueAt(event);
      if (!drag.control && value !== +min.value) drag.control = value < +min.value ? min : max;
      if (drag.control) moveThumb(drag.control,value);
    };
    scale.onpointerup = scale.onpointercancel = scale.onlostpointercapture = event => {
      if (drag?.id === event.pointerId) drag = null;
    };
    reset.onclick = () => {
      min.value = min.defaultValue;
      max.value = max.defaultValue;
      updateInterval();
    };
    updateInterval();
  }
  if (page.id === 'mascara') {
    function formatInput(control, format, editable = /\d/) {
      const editableCharacters = value => [...value].filter(character => editable.test(character)).join('');
      control.addEventListener('beforeinput', event => {
        const {value, selectionStart, selectionEnd} = control;
        if (selectionStart !== selectionEnd) return;
        // Passe pelos separadores gerados antes de deixar o navegador apagar o dígito.
        let position = selectionStart;
        if (event.inputType === 'deleteContentBackward') {
          while (position > 0 && !editable.test(value[position - 1])) position--;
        } else if (event.inputType === 'deleteContentForward') {
          while (position < value.length && !editable.test(value[position])) position++;
        }
        if (position !== selectionStart) control.setSelectionRange(position, position);
      });
      control.oninput = () => {
        const value = format(editableCharacters(control.value));
        if (value === control.value) return;
        const position = control.selectionStart;
        const charactersBefore = editableCharacters(control.value.slice(0, position)).length;
        control.value=value;
        let offset=0;
        for (let count=0; offset<value.length && count<charactersBefore; offset++) if (editable.test(value[offset])) count++;
        control.setSelectionRange(offset,offset);
      };
    }
    formatInput($('#lab-cep'),digits=>digits.replace(/^(\d{5})(\d)/,'$1-$2'));
    const phone=$('#lab-phone');
    formatInput(phone,number=>{
      if(number.includes('+'))return number;
      if (number.length <= 2) return number;
      const area='('+number.slice(0,2)+') ';
      const local=number.slice(2);
      return area+(local.length > 4 ? local.slice(0,-4)+'-'+local.slice(-4) : local);
    }, /[\d+]/);
    phone.addEventListener('paste',event=>{
      if(phone.selectionStart!==0 || phone.selectionEnd!==phone.value.length)return;
      const international=event.clipboardData?.getData('text/plain').trim().match(/^\+55([\d ().-]+)$/);
      if(!international)return;
      const national=international[1].replace(/\D/g,'');
      if(national.length!==10 && national.length!==11)return;
      event.preventDefault();
      phone.setRangeText(national,0,phone.value.length,'end');
      phone.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste'}));
    });
    formatInput($('#lab-mask-date'),digits=>digits
      .replace(/^(\d{2})(\d)/,'$1/$2').replace(/^(\d{2}\/\d{2})(\d)/,'$1/$2'));
    const clockTime = digits => digits
      .replace(/^(\d{2})(\d)/,'$1:$2').replace(/^(\d{2}:\d{2})(\d)/,'$1:$2');
    formatInput($('#lab-mask-time'),clockTime);
    formatInput($('#lab-mask-time-12'),value=>{
      const [digits]=value.match(/^\d*/);
      const period=value.slice(digits.length).toUpperCase();
      return [clockTime(digits),period].filter(Boolean).join(' ');
    }, /[a-z0-9]/i);
    const url=$('#lab-mask-url');
    url.oninput=event=>{
      if(event.inputType!=='insertFromPaste')return;
      const trimmed=url.value.trim();
      if(trimmed!==url.value)url.value=trimmed;
    };
    const ipv4=$('#lab-mask-ipv4');
    ipv4.oninput=event=>{
      const {value,selectionStart,selectionEnd}=ipv4;
      const pasted=event.inputType==='insertFromPaste';
      const leading=pasted?value.length-value.trimStart().length:0;
      const formatted=(pasted?value.trim():value).replace(/,/g,'.');
      if(formatted===value)return;
      ipv4.value=formatted;
      ipv4.setSelectionRange(Math.max(0,selectionStart-leading),Math.max(0,selectionEnd-leading));
    };
    formatInput($('#lab-mask-card'),value=>value.match(/[a-z0-9]{1,4}/gi)?.join(' ') || '', /[a-z0-9]/i);
    const usPhone=$('#lab-mask-us-phone');
    formatInput(usPhone,value=>{
      if(value.startsWith('+1') && !value.slice(1).includes('+')){
        const [,area,exchange,number]=value.match(/^\+1(\d{0,3})(\d{0,3})(\d*)$/);
        const local=[area,exchange,number].filter(Boolean).join('-');
        return local?'+1 '+local:'+1';
      }
      if(value.includes('+'))return value;
      const [area,exchange,number]=[value.slice(0,3),value.slice(3,6),value.slice(6)];
      return exchange?'('+area+') '+exchange+(number?'-'+number:''):area;
    }, /[\d+]/);
    usPhone.addEventListener('paste',event=>{
      if(usPhone.selectionStart!==0 || usPhone.selectionEnd!==usPhone.value.length)return;
      const text=event.clipboardData?.getData('text/plain').trim();
      if(!text || !/^1[\d ().-]+$/.test(text))return;
      const digits=text.replace(/\D/g,'');
      if(digits.length!==11)return;
      event.preventDefault();
      usPhone.setRangeText('+'+digits,0,usPhone.value.length,'end');
      usPhone.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste'}));
    });
    const currency=$('#lab-mask-currency');
    currency.oninput=event=>{
      let {value,selectionStart,selectionEnd}=currency;
      const remove=(start,length)=>{
        value=value.slice(0,start)+value.slice(start+length);
        selectionStart-=Math.max(0,Math.min(length,selectionStart-start));
        selectionEnd-=Math.max(0,Math.min(length,selectionEnd-start));
      };
      const pasted=event.inputType==='insertFromPaste';
      const prefix=value.match(/^\s*R\$\s*/);
      if(prefix)remove(0,prefix[0].length);
      if(pasted){
        const trailing=value.length-value.trimEnd().length;
        remove(value.length-trailing,trailing);
        remove(0,value.length-value.trimStart().length);
      }
      const grouped=value.match(/^\d{1,3}(?:\.\d{3})+(?=,|$)/)?.[0];
      if(grouped && (prefix || value.includes(',') || (pasted && !grouped.startsWith('0')))){
        for(let index=grouped.length-1;index>=0;index--){
          if(grouped[index]==='.')remove(index,1);
        }
      }
      value=value.replace(/^(\d*)\.(\d*)$/,'$1,$2');
      if(value===currency.value)return;
      currency.value=value;
      currency.setSelectionRange(selectionStart,selectionEnd);
    };
  }
  if (page.id === 'wizard') {
    let step=0, reviewing=false;
    const panels=all('[data-step]');
    const stages=all('[data-wizard-stage]');
    const next=localForm.querySelector('button:not([type])');
    const back=$('#lab-back');
    const receipt=$('.wizard-receipt');
    const progress=$('.wizard-progress');
    const display = $('#lab-wizard-display'), meter = $('#lab-wizard-meter');
    display.onchange = () => draw();
    for (const control of all('[data-stage-return]')) control.onclick = () => {
      reviewing = step === 2;
      step = Number(control.dataset.stageReturn);
      draw(true);
    };
    const fields = [[['Nome','nome'],['E-mail','email']],[['Área','area'],['Assunto','assunto']]];
    function draw(focus=false) {
      const tabMode=['Abas de revisão','Abas em cápsula'].includes(display.value);
      progress.classList.toggle('wizard-pills',display.value==='Abas em cápsula');
      meter.hidden = display.value !== 'Barra de progresso';
      meter.value = step + 1;
      for(const [index,panel] of panels.entries()){
        panel.hidden=index!==step;
        panel.disabled=index!==step;
        const stage=stages[index];
        stage.toggleAttribute('data-complete',index<step);
        stage.querySelector('[data-stage-return]').hidden = !tabMode || index >= step;
        if(index===step)stage.setAttribute('aria-current','step');
        else stage.removeAttribute('aria-current');
        stage.querySelector('[data-stage-status]').textContent=index<step?', concluída':'';
      }
      back.hidden=step===0 || reviewing;
      next.textContent=step===2?'Confirmar solicitação':reviewing?'Voltar à revisão':'Avançar';
      $('#lab-step').textContent=`Etapa ${step+1} de ${panels.length}`;
      if(step===2)fields.forEach((entries,index)=>{
        $(`[data-wizard-values="${index}"]`).replaceChildren(...entries.flatMap(([caption,name])=>{
          const dt=document.createElement('dt'), dd=document.createElement('dd');
          dt.textContent=caption;
          dd.textContent=localForm.elements.namedItem(name).value;
          return [dt,dd];
        }));
      });
      if(focus) (panels[step].querySelector('input,select,legend[tabindex]') || next).focus();
    }
    back.onclick=()=>{step--;draw(true);};
    for(const edit of all('[data-wizard-edit]'))edit.onclick=()=>{
      step=Number(edit.dataset.wizardEdit);
      reviewing=true;
      draw(true);
    };
    localForm.onsubmit=event=>{
      event.preventDefault();
      if(step===2){
        localForm.hidden=true;
        progress.hidden=true;
        receipt.hidden=false;
        receipt.querySelector('h3').focus();
        return;
      }
      step=reviewing?2:step+1;
      reviewing=false;
      draw(true);
    };
    $('#lab-restart').onclick=()=>{
      localForm.reset();
      step=0;
      receipt.hidden=true;
      localForm.hidden=false;
      progress.hidden=false;
      draw(true);
    };
    draw();
  }
  if (page.id === 'marcacao') {
    const master=$('#lab-all-channels'), channels=all('[name="canal"]');
    function sync(){
      const count=channels.filter(channel=>channel.checked).length;
      master.checked=count===channels.length;
      master.indeterminate=count>0 && count<channels.length;
    }
    master.onchange=()=>{channels.forEach(channel=>{channel.checked=master.checked;});sync();};
    channels.forEach(channel=>{channel.onchange=sync;});
    sync();
  }
  if (page.id === 'avaliacao') {
    const preview=$('.lab-rating');
    const show=value=>preview.style.setProperty('--rating-fill',value*20+'%');
    const selected=()=>Number(localForm.elements.estrelas.value);
    const at=event=>{
      const box=preview.getBoundingClientRect();
      return Math.min(10,Math.max(1,Math.ceil((event.clientX-box.left)/box.width*10)))/2;
    };
    localForm.addEventListener('change', event => {
      if(event.target.name==='estrelas') show(selected());
    });
    preview.onpointermove=event=>{if(event.pointerType==='mouse') show(at(event));};
    preview.onpointerleave=()=>show(selected());
    preview.onclick=event=>localForm.querySelector(`input[name="estrelas"][value="${at(event)}"]`).click();
  }
  if (page.id === 'selecao') {
    const size=$('#lab-native-size');
    size.onchange=()=>{localForm.dataset.selectSize=size.value;};
  }
  if (page.id === 'rotulo-flutuante') {
    const email=$('#lab-float'), error=$('#lab-float-error');
    function showError(){
      error.hidden=false;
      error.textContent=email.validity.valueMissing?'Informe um e-mail fictício.':'Informe um e-mail no formato nome@exemplo.test.';
      email.setAttribute('aria-invalid','true');
    }
    email.addEventListener('invalid',showError);
    email.addEventListener('input',()=>{
      if(email.validity.valid){
        error.hidden=true;
        error.textContent='';
        email.removeAttribute('aria-invalid');
      }else if(!error.hidden)showError();
    });
  }
  if (page.id === 'selecao-avancada') {
    const filter=$('#lab-filter'), options=all('#lab-options input');
    const single=$('#lab-single-unit'), primary=$('#lab-primary-unit');
    const error=$('#lab-unit-error'), result=$('#lab-unit-result');
    primary.onchange=()=>{
      error.hidden=true;
      error.textContent='';
      result.textContent='';
      primary.removeAttribute('aria-invalid');
    };
    single.onsubmit=event=>{
      event.preventDefault();
      if(!primary.value){
        primary.setAttribute('aria-invalid','true');
        error.hidden=false;
        error.textContent='Selecione uma unidade principal.';
        result.textContent='';
        primary.focus();
        return;
      }
      result.textContent='Unidade principal confirmada: '+primary.value+'.';
    };

    filter.oninput=()=>{
      const search=filter.value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'');
      const matches=options.filter(input=>{
        const found=input.value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'').includes(search);
        input.closest('label').hidden=!found;
        return found;
      });
      $('#lab-no-matches').hidden=matches.length>0;
    };
    for (const option of options) option.onchange=()=>{
      const selected=options.filter(input=>input.checked);
      $('#lab-selection').replaceChildren(...selected.map(input=>{
        const item=document.createElement('li');
        item.textContent=input.value;
        return item;
      }));
      announce(selected.length+' unidade(s) selecionada(s).');
    };
  }
  if (page.id === 'editor') {
    const editor=$('#lab-editor'), preview=$('#lab-preview');
    const undo=$('#lab-editor-undo'), redo=$('#lab-editor-redo');
    const snapshot=()=>({value:editor.value,start:editor.selectionStart,end:editor.selectionEnd});
    let last=snapshot();
    const past=[], future=[];
    const syncHistory=()=>{
      undo.disabled=!past.length;
      redo.disabled=!future.length;
    };
    function record(before){
      if (editor.value!==before.value) {
        past.push(before);
        if (past.length>100) past.shift();
        future.length=0;
      }
      last=snapshot();
      syncHistory();
    }
    function restore(from,to){
      if (!from.length) return;
      to.push(snapshot());
      const {value,start,end}=from.pop();
      editor.value=value;
      editor.focus();
      editor.setSelectionRange(start,end);
      last=snapshot();
      announce('');
      draw();
      syncHistory();
    }
    undo.onclick=()=>restore(past,future);
    redo.onclick=()=>restore(future,past);
    function appendInline(container,text){
      const segments=text.split(/(\[[^\]\n]+\]\(https?:\/\/[^\s()]+\)|\*\*[^*\n]+\*\*|_[^_\n]+_)/);
      for(const [index,segment] of segments.entries()){
        if(index%2===0){
          container.append(segment);
          continue;
        }
        const link = segment.match(/^\[([^\]]+)\]\((https?:\/\/[^\s()]+)\)$/);
        if (link) {
          const anchor = document.createElement('a');
          anchor.href = link[2];
          anchor.textContent = link[1];
          container.append(anchor);
          continue;
        }
        const strong=segment.startsWith('**');
        const node=document.createElement(strong?'strong':'em');
        const size=strong?2:1;
        node.textContent=segment.slice(size,-size);
        container.append(node);
      }
    }
    const blockMarker = /^(?:# |> |- |\d{1,4}\. )/;
    const snippets={
      image:'![Resumo do formulário em etapas](media/formularios.png)',
      table:'| Categoria | Total |\n| --- | --- |\n| Solicitações | 12 |',
      video:'[Vídeo de demonstração](media/catalogo.webm)'
    };
    function cells(line){
      const row=line?.trim();
      return row && row.startsWith('|') && row.endsWith('|')?row.slice(1,-1).split('|').map(cell=>cell.trim()):[];
    }
    function tableFrom(lines,index){
      const headers=cells(lines[index]), separator=cells(lines[index+1]);
      if (!headers.length || headers.some(cell=>!cell) || separator.length!==headers.length ||
          !separator.every(cell=>/^:?-{3,}:?$/.test(cell))) return 0;
      const wrapper=document.createElement('div');
      wrapper.className='library-table';
      wrapper.tabIndex=0;
      wrapper.setAttribute('role','region');
      wrapper.setAttribute('aria-label','Tabela da prévia');
      const table=document.createElement('table');
      const headerRow=table.createTHead().insertRow();
      headers.forEach(label=>{
        const header=document.createElement('th');
        header.scope='col';
        appendInline(header,label);
        headerRow.append(header);
      });
      const body=table.createTBody();
      let next=index+2;
      for (let row; (row=cells(lines[next])).length===headers.length; next++) {
        const entry=body.insertRow();
        row.forEach(value=>appendInline(entry.insertCell(),value));
      }
      wrapper.append(table);
      preview.append(wrapper);
      return next-index;
    }
    function draw(){
      preview.replaceChildren();
      const lines=editor.value.split('\n');
      let list;
      for(let index=0;index<lines.length;index++){
        const line=lines[index];
        const media=Object.keys(snippets).find(kind=>kind!=='table'&&line===snippets[kind]);
        if (media) {
          list=null;
          if (media==='image') {
            const image=document.createElement('img');
            image.src='media/formularios.png';
            image.alt='Resumo do formulário em etapas';
            preview.append(image);
          } else {
            const video=document.createElement('video');
            video.src='media/catalogo.webm';
            video.controls=true;
            video.playsInline=true;
            video.preload='none';
            video.setAttribute('aria-label','Vídeo de demonstração');
            const track=document.createElement('track');
            track.kind='captions';
            track.src='media/catalogo.vtt';
            track.srclang='pt-BR';
            track.label='Português';
            track.default=true;
            video.append(track);
            preview.append(video);
          }
          continue;
        }
        const consumed=tableFrom(lines,index);
        if (consumed) {
          list=null;
          index+=consumed-1;
          continue;
        }
        const marker = line.match(blockMarker)?.[0] || '';
        const content = line.slice(marker.length);
        const listType = marker === '- ' ? 'ul' : /^\d/.test(marker) ? 'ol' : '';
        if (listType && content) {
          if (list?.localName !== listType) {
            list = document.createElement(listType);
            if (listType === 'ol') list.start = Number.parseInt(marker, 10);
            preview.append(list);
          }
          const item = document.createElement('li');
          appendInline(item, content);
          list.append(item);
          continue;
        }
        list = null;
        const tag = content && marker === '# ' ? 'h3' : content && marker === '> ' ? 'blockquote' : 'div';
        const block = document.createElement(tag);
        appendInline(block, tag === 'div' ? line || '\u00a0' : content);
        preview.append(block);
      }
    }
    function replaceText(value,start,end,selectionStart,selectionEnd){
      if(editor.value.length + value.length - (end-start) > editor.maxLength){
        announce('A formatação ultrapassaria o limite de 2.000 caracteres.');
        return;
      }
      const before=snapshot();
      editor.setRangeText(value,start,end);
      editor.focus();
      editor.setSelectionRange(selectionStart,selectionEnd);
      record(before);
      announce('');
      draw();
    }
    function formatInline(marker){
      const {value,selectionStart:start,selectionEnd:end}=editor;
      const selected=value.slice(start,end);
      const size=marker.length;
      if(selected && value.slice(start-size,start)===marker && value.slice(end,end+size)===marker){
        replaceText(selected,start-size,end+size,start-size,end-size);
        return;
      }
      const text=selected || 'texto';
      replaceText(marker+text+marker,start,end,start+size,start+size+text.length);
    }
    for(const button of all('[data-format]'))button.onclick=()=>formatInline(button.dataset.format);
    for(const button of all('[data-editor-block]'))button.onclick=()=>{
      const marker=button.dataset.editorBlock;
      const {value,selectionStart,selectionEnd}=editor;
      const start=selectionStart?value.lastIndexOf('\n',selectionStart-1)+1:0;
      const last=selectionEnd>start && value[selectionEnd-1]==='\n'?selectionEnd-1:selectionEnd;
      const nextBreak=value.indexOf('\n',last);
      const end=nextBreak===-1?value.length:nextBreak;
      const lines=value.slice(start,end).split('\n');
      const ordered = marker === '1. ';
      const remove = lines.every(line => ordered ? /^\d{1,4}\. /.test(line) : line.startsWith(marker));
      const updated = lines.map((line, index) => {
        const content = line.replace(blockMarker, '');
        if (remove) return content;
        return (ordered ? `${index + 1}. ` : marker) + content;
      }).join('\n');
      replaceText(updated,start,end,start,start+updated.length);
    };
    for (const control of all('[data-editor-insert]')) control.onclick=()=>{
      const {value,selectionStart:start,selectionEnd:end}=editor;
      const prefix=start && value[start-1]!=='\n'?'\n':'';
      const suffix=end<value.length && value[end]!=='\n'?'\n':'';
      const insertion=prefix+snippets[control.dataset.editorInsert]+suffix;
      const caret=start+insertion.length;
      replaceText(insertion,start,end,caret,caret);
    };
    editor.onkeydown=event=>{
      if((!event.ctrlKey && !event.metaKey) || event.altKey || event.isComposing)return;
      const key=event.key.toLowerCase();
      if (key==='z' || (key==='y' && !event.shiftKey)) {
        event.preventDefault();
        if (event.shiftKey || key==='y') restore(future,past);
        else restore(past,future);
        return;
      }
      if (event.shiftKey) return;
      const marker={b:'**',i:'_'}[key];
      if(!marker)return;
      event.preventDefault();
      formatInline(marker);
    };
    const alignment = $('#lab-editor-alignment');
    alignment.onchange = () => {
      preview.style.textAlign = ['start','center','end','justify'][alignment.selectedIndex];
    };
    const linkForm = $('#lab-editor-link');
    linkForm.onsubmit = event => {
      event.preventDefault();
      const url = linkForm.elements.namedItem('url');
      if (!/^https?:\/\/[^\s()]+$/.test(url.value)) {
        announce('Informe um endereço HTTP ou HTTPS sem espaços ou parênteses.');
        url.focus();
        return;
      }
      const {selectionStart:start, selectionEnd:end} = editor;
      const caption = editor.value.slice(start,end).replace(/[\[\]\r\n]+/g,' ').trim() || 'Link';
      const markup = `[${caption}](${url.value})`;
      replaceText(markup,start,end,start,start+markup.length);
    };
    editor.onbeforeinput=event=>{
      if (event.inputType==='historyUndo' || event.inputType==='historyRedo') {
        if (!event.cancelable) return;
        event.preventDefault();
        if (event.inputType==='historyUndo') restore(past,future);
        else restore(future,past);
        return;
      }
      last=snapshot();
    };
    editor.oninput=()=>{record(last);announce('');draw();};
    $('#lab-copy').onclick=()=>copy(editor.value);
    draw();
  }
  if (page.id === 'emoji') {
    const input=$('#lab-emoji-text');
    const picker=$('#lab-emoji-picker'), filter=$('#lab-emoji-search');
    const choices=all('[data-emoji]');
    if(filter) filter.oninput=()=>{
      const term=filter.value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'');
      for(const choice of choices) choice.hidden=!choice.getAttribute('aria-label').toLocaleLowerCase('pt-BR')
        .normalize('NFD').replace(/\p{M}/gu,'').includes(term);
      for(const group of picker.querySelectorAll('fieldset')) group.hidden=!group.querySelector('[data-emoji]:not([hidden])');
      $('#lab-emoji-empty').hidden=choices.some(choice=>!choice.hidden);
    };
    for (const button of choices) button.onclick=()=>{
      const start=input.selectionStart, end=input.selectionEnd, emoji=button.dataset.emoji;
      if (input.value.length-(end-start)+emoji.length > input.maxLength) return;
      input.setRangeText(emoji,start,end,'end');
      if(picker) picker.open=false;
      input.focus();
    };
  }
  if (page.id === 'arquivos') document.querySelectorAll('[data-file-picker]').forEach(picker=>{
    const input=picker.querySelector('input'), list=picker.querySelector('.lab-file-list');
    const zone=picker.querySelector('.lab-file-zone'), rejections=picker.querySelector('.lab-file-rejections ul');
    const status=picker.querySelector('[role="status"]');
    const announce=message=>{status.textContent=message;};
    const single=!input.multiple;
    const resetSimulation=single?bindFileSimulation(picker):null;
    const files=[];
    const batch=picker.querySelector('[data-file-batch]');
    if(batch)batch.onclick=()=>{
      const pending=files.filter(({simulation})=>
        !simulation.querySelector('[data-file-send]').hasAttribute('aria-disabled') &&
        simulation.querySelector('progress').value<100);
      for(const {simulation} of pending)simulation.querySelector('[data-file-send]').click();
      picker.querySelector('[data-file-batch-status]').textContent=pending.length
        ? 'Simulação iniciada para '+pending.length+(pending.length===1?' arquivo.':' arquivos.')
        : 'Todos os arquivos já estão em andamento ou concluídos.';
    };
    const images=new Set(['image/png','image/jpeg']);
    const accepted=new Set(['application/pdf',...images]);
    function draw() {
      for(const entry of files){
        if(entry.item)continue;
        const {file,preview}=entry;
        const item=document.createElement('li');
        if(preview){
          const image=document.createElement('img');
          image.src=preview;
          image.alt='';
          image.onerror=()=>{image.hidden=true;};
          item.append(image);
        }
        const name=document.createElement('span');
        name.textContent=file.name+' ('+Math.ceil(file.size/1024)+' KiB)';
        const remove=document.createElement('button');
        remove.type='button';
        remove.className='btn secondary';
        remove.textContent='Remover';
        remove.dataset.fileRemove='';
        remove.setAttribute('aria-label','Remover '+file.name);
        remove.onclick=()=>{
          const index=files.indexOf(entry);
          files.splice(index,1);
          entry.reset?.(false);
          item.remove();
          if(batch)batch.disabled=!files.length;
          resetSimulation?.(false);
          if(preview)URL.revokeObjectURL(preview);
          announce(file.name+' removido. '+files.length+' arquivo(s) selecionado(s).');
          const buttons=list.querySelectorAll('[data-file-remove]');
          (buttons[Math.min(index,buttons.length-1)] || input).focus();
        };
        item.append(name,remove);
        if(!single){
          item.insertAdjacentHTML('beforeend',fileSimulation(false));
          const simulation=item.querySelector('fieldset');
          simulation.querySelector('legend').textContent='Envio simulado de '+file.name;
          entry.simulation=simulation;
          entry.reset=bindFileSimulation(simulation,file.name);
        }
        entry.item=item;
        list.append(item);
      }
    }
    function add(selected) {
      const rejected=[];
      for(const file of selected){
        let reason='';
        if(single && selected.length>1)reason='Selecione apenas um arquivo por vez.';
        else if(!accepted.has(file.type))reason='Use PDF, PNG ou JPEG.';
        else if(!file.size)reason='O arquivo está vazio.';
        else if(file.size>5*1024*1024)reason='O arquivo excede 5 MiB.';
        else if(!single && files.some(({file:existing})=>existing.name===file.name &&
          existing.size===file.size && existing.lastModified===file.lastModified))reason='O arquivo já foi selecionado.';
        else if(files.length>=5)reason='A seleção já contém cinco arquivos.';
        if(reason){
          const item=document.createElement('li');
          item.textContent=file.name+': '+reason;
          rejected.push(item);
        } else {
          if(single){
            const previous=files.pop();
            previous?.item?.remove();
            if(previous?.preview)URL.revokeObjectURL(previous.preview);
          }
          files.push({file,preview:images.has(file.type)?URL.createObjectURL(file):null});
          resetSimulation?.(true);
        }
      }
      rejections.replaceChildren(...rejected);
      rejections.parentElement.hidden=!rejected.length;
      draw();
      if(batch)batch.disabled=!files.length;
      announce(files.length+' arquivo(s) selecionado(s).'+
        (rejected.length?' '+rejected.length+' arquivo(s) recusado(s). Confira os motivos abaixo.':''));
    }
    input.onchange=()=>{
      if(input.files.length)add(input.files);
      input.value='';
    };
    zone.ondragover=event=>{
      if(!event.dataTransfer.types.includes('Files'))return;
      event.preventDefault();
      event.dataTransfer.dropEffect='copy';
      zone.classList.add('is-dragging');
    };
    zone.ondragleave=event=>{
      if(!zone.contains(event.relatedTarget))zone.classList.remove('is-dragging');
    };
    zone.ondrop=event=>{
      zone.classList.remove('is-dragging');
      if(!event.dataTransfer.files.length)return;
      event.preventDefault();
      add(event.dataTransfer.files);
    };
    window.addEventListener('hashchange',()=>{
      resetSimulation?.(false);
      for(const {preview,reset} of files){
        reset?.(false);
        if(preview)URL.revokeObjectURL(preview);
      }
    },{once:true});
  });
}
