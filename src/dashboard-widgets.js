function banparaDashboardWidgets(id, {path, select, period, table, metrics, measure, series, scale, currency, status}) {
  const panel = (name,title,render,extra='') => [name,title,period()+extra+'<div data-widget-render></div>',render];
  const pairs = (name, rows) => table(name,['Indicador','Valor'],rows);
  const stages = (labels, values) => labels.map((label,index)=>[label,String(values[index]),index ?
    (Math.round(values[index]/values[index-1]*100)+'%') : '100%']);
  const details = (label,info) => `<details><summary>${label}</summary><p>${info}</p></details>`;
  const localTask = '<label><input type="checkbox" data-widget-task> Revisar os indicadores</label>'+status;
  const groups = {
    analytics: {
      title:'Audiência e desempenho',
      reuse:['audiencia','conversao','sugestoes'],
      examples:[
        panel('analytics-engagement','Indicadores de audiência', value => metrics([
          ['Usuários',398],['Sessões',640],['Variação de usuários',12,'%'],['Variação de sessões',9,'%'],
          ['Taxa de rejeição',19,'%'],['Duração média',4,' min'],['Variação da rejeição',-2,'%'],['Variação da duração',8,'%']
        ].map(([label,amount,unit])=>[label,unit?amount:amount*scale[value],unit]))),
        panel('analytics-goals','Metas e valor de conversão', value => metrics([
          ['Metas concluídas',76*scale[value]],['Valor de conversão',4560*scale[value],'BRL'],['Taxa de conversão',7.6,'%']
        ])),
        panel('analytics-campaigns','Resultados das campanhas', value => table('Campanhas por canal',['Canal','Receita','Cliques','Rejeição'],[
          ['Pesquisa',currency.format(1300*scale[value]),String(580*scale[value]),value==='week'?'18%':'16%'],
          ['Indicação',currency.format(940*scale[value]),String(420*scale[value]),value==='week'?'21%':'19%']
        ])),
        ['analytics-traffic','Páginas e horários',select('Horário',[['morning','Manhã'],['afternoon','Tarde']], 'data-dashboard-filter')+
          '<div data-widget-render></div>', value => {
            const morning = value==='morning';
            const pages = morning ? [[path('Catálogo','catalogo'),'182'],[path('Formulários','formularios'),'136']] :
              [[path('Formulários','formularios'),'162'],[path('Catálogo','catalogo'),'148']];
            return table('Páginas mais visitadas',['Página','Visitas'],pages)+
              series(morning?[['08h',82],['11h',124]]:[['14h',153],['17h',97]],160);
          }]
      ]
    },
    crm: {
      title:'Relacionamento e oportunidades',
      reuse:[],
      examples:[
        panel('crm-indicators','Novos relacionamentos', value => metrics([
          ['Novos contatos',22],['Novos usuários',16],['Novos leads',12]
        ],scale[value])),
        panel('crm-sources','Fontes de leads', value => table('Distribuição de leads',['Canal','Valor','Participação'],[
          ['E-mail',currency.format(5400*scale[value]),'54%'],['Redes sociais',currency.format(2700*scale[value]),'27%'],
          ['Ligações',currency.format(1400*scale[value]),'14%'],['Outros',currency.format(500*scale[value]),'5%']
        ])),
        ['crm-funnel','Funil de negociação',select('Janela',[['actual','Atual'],['prior','Anterior']], 'data-dashboard-filter')+
          '<div data-widget-render></div>', value => table('Volumes e conversão',['Etapa','Volume','Conversão'],stages(
            ['Captação','Qualificação','Proposta','Fechamento'],value==='actual'?[100,72,36,18]:[80,56,28,14]))],
        panel('crm-forecast','Previsão de oportunidades',
          (window, owner) => {
            const base = owner==='north' ? [8200,5200,7500] : [6300,4100,6800];
            const [forecast,closed,goal] = base.map(amount=>amount*scale[window]);
            return metrics([['Previsão',forecast,'BRL'],['Oportunidades fechadas',closed,'BRL'],['Meta do responsável',goal,'BRL']])+
              measure([['Avanço da meta',closed,goal,'reais']]);
          }, select('Responsável',[['north','Equipe Norte'],['south','Equipe Sul']], 'data-dashboard-owner')),
        ['crm-regions','Regiões e chamadas', select('Região',[['belem','Belém'],['maraba','Marabá']], 'data-dashboard-filter')+
          '<div data-widget-render></div>', value => metrics([
            ['Chamadas',value==='belem'?72:48],['Duração média',value==='belem'?8:6,' min'],['Conversão de leads',value==='belem'?17:12,'%']
          ])],
        ['crm-tasks','Tarefas e contatos recentes',localTask+
          details('Abrir contato da Equipe Norte','Equipe Norte · Retorno agendado · canal e-mail.')+
          details('Abrir contato da Equipe Sul','Equipe Sul · Proposta enviada · canal telefone.')]
      ]
    },
    comercio: {
      title:'Vendas e jornada de compra',
      reuse:['indicadores','desempenho','funil','compras'],
      examples:[
        ['shop-mix','Participação de produto e mercado',select('Comparar',[['product','Produtos'],['market','Mercado']], 'data-dashboard-filter')+
          '<div data-widget-render></div>', value => series(value==='product' ?
            [['Papelaria',52],['Organização',30],['Material de escritório',18]] :
            [['Portal',54],['Balcão',31],['Parceiros',15]],100,'%')],
        ['shop-products','Produtos em destaque',metrics([['Pastas de organização',24],['Cadernos de atendimento',18]])+
          path('Consultar produtos','produtos')+' · '+path('Abrir produto em foco','produto')+' · '+path('Abrir pedido recente','pedido')],
        panel('shop-return','Vendas por ponto e retorno', value => metrics([
          ['Venda total',3520*scale[value],'BRL'],['Vendas no portal',2300*scale[value],'BRL'],
          ['Vendas no balcão',1220*scale[value],'BRL'],['Taxa de retorno de clientes',value==='week'?24:27,'%']
        ]))
      ]
    },
    lms: {
      title:'Aprendizagem e alcance',
      reuse:['metas','cursos-inscritos'],
      examples:[
        panel('lms-indicators','Pessoas, cursos e reembolsos', value => metrics([
          ['Alunos',82],['Instrutores',9],['Cursos',12],['Reembolsos',3]
        ],scale[value])),
        panel('lms-enrollment','Matrículas por canal', value => series([
          ['Portal',34*scale[value]],['Busca',22*scale[value]],['Indicação',12*scale[value]]
        ],40*scale[value])+metrics([['Taxa média de matrícula',value==='week'?38:42,'%']])),
        ['lms-reach','Busca, localização e marketing',select('Região',[['belem','Belém'],['maraba','Marabá']], 'data-dashboard-filter')+
          '<div data-widget-render></div>', value => metrics([
            ['Busca por processos',value==='belem'?76:52],['Busca por acessibilidade',62],['Usuários da região',value==='belem'?183:102],
            ['Marketing digital',740,'BRL'],['Marketing presencial',320,'BRL']
          ])],
        ['lms-detail','Detalhes dos cursos',details('Acessibilidade digital','Trilha fictícia · três módulos · leitura e navegação por teclado.')+
          details('Introdução a processos','Trilha fictícia · dois módulos · mapeamento e validação.')+path('Abrir catálogo de cursos','cursos')]
      ]
    },
    gestao: {
      title:'Projetos e equipes',
      reuse:['projetos','atividade','tarefas'],
      examples:[
        ['project-links','Atalhos de gestão',path('Criar reunião','evento-novo')+' · '+path('Ver equipe','perfil')+' · '+path('Abrir processos','processos')+' · '+path('Abrir agenda do projeto','calendario')],
        panel('project-progress','Progresso da equipe e dos projetos', value => measure([
          ['Equipe',value==='week'?56:72,100,'%'],['Portal',value==='week'?65:70,100,'%'], ['Catálogo',value==='week'?48:55,100,'%']
        ])),
        panel('project-locations','Localização dos projetos', value => pairs('Projetos por local',[
          ['Belém',String(5*scale[value])],['Marabá',String(2*scale[value])],['Santarém',String(scale[value])]
        ])+path('Abrir mapa regional','mapa-regional')),
        ['project-active','Membros e projetos em andamento', table('Membros e entregas',['Membro fictício','Projeto','Situação'],[
          ['Equipe Norte','Portal','Em execução'],['Equipe Sul','Catálogo','Em revisão'],['Equipe Leste','Agenda','Concluído']
        ])]
      ]
    },
    saas: {
      title:'Conta, previsão e transações',
      reuse:['velas','capacidade','arquivos','transacoes'],
      examples:[
        panel('saas-indicators','Resumo da operação', value => metrics([
          ['Receita diária média',764.39,'BRL'],['Usuários ativos',138*scale[value]],['Conversão',8,'%'],
          ['Pedidos',28*scale[value]],['Variação da receita',9.54,'%'],['Variação de usuários',4.2,'%']
        ])),
        ['saas-users','Usuários da plataforma', table('Usuários fictícios',['Pessoa fictícia','Equipe','Estado'],[
          ['Pessoa Norte','Atendimento','Ativa'],['Pessoa Sul','Operações','Ativa'],['Pessoa Leste','Tecnologia','Em avaliação']
        ])],
        ['saas-plan','Oferta de plano',metrics([['Plano Equipe mensal',64,'BRL']])+path('Comparar recursos dos planos','planos-comparacao')]
      ]
    },
    suporte: {
      title:'Indicadores e fila de atendimento',
      reuse:['chamados','suporte'],
      examples:[
        panel('support-totals','Situação da fila',value=>metrics([
          ['Em espera',25],['Abertos',5],['Com prazo hoje',2],['Sem atribuição',3]
        ],scale[value])),
        panel('support-priority','Não resolvidos por prioridade',value=> series([
          ['Urgente',2*scale[value]],['Alta',3*scale[value]],['Média',5*scale[value]]
        ],6*scale[value]) + metrics([['Variação de não resolvidos',value==='week'?5:3,'%']])),
        panel('support-satisfaction','Satisfação dos usuários',value=>series([
          ['Positivas',150*scale[value]],['Negativas',24*scale[value]]
        ],174*scale[value])),
        ['support-detail','Detalhes da fila',table('Chamados na fila',['Chamado','Situação','Detalhes'],[
          ['DEMO-01','Em espera',details('Abrir DEMO-01','Em espera · conferir indicador do portal.')],
          ['DEMO-02','Aberto',details('Abrir DEMO-02','Aberto · encaminhar para atendimento.')]
        ])]
      ]
    }
  };
  return groups[id];
}
