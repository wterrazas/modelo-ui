import { readFile, writeFile } from 'node:fs/promises';
import { formPages } from './form-pages.mjs';
import { componentPages } from './component-pages.mjs';
import { authPages } from './auth-pages.mjs';
import { dataPages } from './data-pages.mjs';
import { applicationPages } from './application-pages.mjs';
import { interfacePages } from './interface-pages.mjs';
import { supportingPages } from './supporting-pages.mjs';
import { externalPages } from './external-pages.mjs';

const groups = {
  'Visão geral': [['inicio','Página inicial','home'],['catalogo','Catálogo de demonstrações','catalog'],['cobertura','Indicadores de cobertura','coverage']],
  'Dashboards': [['operacoes','Operações','dashboard'],['analytics','Analytics','dashboard'],['crm','CRM','dashboard'],['comercio','E-commerce','dashboard'],['lms','Aprendizagem','dashboard'],['gestao','Gestão','dashboard'],['saas','SaaS','dashboard'],['suporte','Central de suporte','dashboard']],
  'Aplicações': [['calendario','Calendário','calendar'],['chat','Chat','messages'],['kanban','Kanban','kanban'],['email','E-mail','mail'],['email-redigir','Redigir e-mail','mail'],['eventos','Eventos','calendar'],['chamados','Chamados','records'],['social','Mural da equipe','social-feed']],
  'Biblioteca': [['botoes','Botões e seleção','buttons'],['feedback','Feedback e confirmação','feedback'],['navegacao','Navegação e conteúdo','navigation'],['formularios','Campos e validação','form'],['tabelas','Data Grid','records'],['graficos','Gráficos interativos','charts'],['widgets','Indicadores','dashboard'],['icones','Explorador de ícones','icons'],['mapas','Mapa de atendimento','map'],['utilitarios','Utilitários visuais','tokens']],
  'Páginas e layouts': [['layout-topo','Navegação horizontal','layout'],['layout-contextual','Sidebar contextual','layout'],
    ['layout-colunas','Layout de três colunas','layout'],['precos','Planos de demonstração','pricing'],
    ['erro-403','Acesso restrito','error'],['erro-404','Página indisponível','error'],['erro-500','Falha simulada','error'],['perfil','Perfil','form'],['preferencias','Preferências','settings'],['faq','Perguntas frequentes','docs']],
  'Formulários': formPages.map(([id,title]) => [id,title,'form-lab']),
  'Componentes de interface': componentPages.map(([id,title]) => [id,title,'component-lab']),
  'Templates corporativos': [['cadastro','Cadastro corporativo','form'],['consulta','Consulta de registros','records'],['processos','Processos','kanban'],['ti','Gestão de TI','records'],['auditoria','Auditoria','records']],
  'Desenvolvimento': [['playground','Component Playground','playground'],['builder','Page Builder','builder'],['tokens','Design Tokens','tokens'],['documentacao','Documentação','docs']]
};
const pages = Object.entries(groups).flatMap(([group, items]) => items.map(([id, title, kind]) => ({
  id, title, group, kind, route: id === 'inicio' ? '#inicio' : '#/' + id
})));
pages.push(...authPages.map(({reference,...page})=>({...page,route:'#/'+page.id})));
pages.push(...dataPages.map(({reference,...page})=>({...page,route:'#/'+page.id})));
pages.push(...applicationPages.map(({reference,...page})=>({...page,route:'#/'+page.id})));
pages.push(...interfacePages.map(({reference,...page})=>({...page,route:'#/'+page.id})));
pages.push(...supportingPages.map(({reference,...page})=>({...page,route:'#/'+page.id})));
pages.push(...externalPages.map(({reference,...page})=>({...page,route:'#/'+page.id})));
const original = await readFile('reference/modelo-banpara-hero-original.html', 'utf8');
const tokens = {};
for (const [name, pattern] of [['light',/body\{([^}]+)/],['dark',/body\.dark\{([^}]+)/]]) {
  tokens[name] = Object.fromEntries([...original.match(pattern)[1].matchAll(/--([\w-]+):([^;]+)/g)].map(([, key, value]) => [key,value]));
}
const examples = [
  ['Button','Ação explícita','botoes','<button type="button" class="btn">Confirmar</button>',['class','disabled'],['click']],
  ['Dialog','Confirmação de uma operação','feedback','<dialog aria-label="Confirmação"><form method="dialog"><button>Fechar</button></form></dialog>',['open'],['close','cancel']],
  ['Field','Entrada com rótulo e validação','formularios','<label>E-mail <input name="email" type="email" required></label>',['type','required'],['input','change']],
  ['Disclosure','Expansão de conteúdo','navegacao','<details><summary>Detalhes</summary><p>Conteúdo.</p></details>',['open'],['toggle']],
  ['DataGrid','Consulta de registros','tabelas','<table><caption>Registros</caption></table>',[],[]],
  ['Chart','Comparação por período','graficos','<meter min="0" max="100" value="65" aria-label="Progresso">65%</meter>',['value','min','max'],[]]
].map(([name,purpose,id,example,properties,events]) => ({
  name,purpose,category:'Biblioteca',implementation:'src/library.js',dependencies:[],properties,events,example,
  demoRoute:'#/'+id,related:[]
}));
const laboratoryExamples = [
  ['FormValidation','Resumo de erros, confirmação por campo e mensagens em tooltip','validacao','<label>Código de exemplo <input aria-invalid="true" aria-describedby="code-error"></label><p id="code-error">Use quatro dígitos.</p>','form-lab',['aria-invalid','aria-describedby'],['submit','input']],
  ['FormWizard','Etapas sequenciais com validação e revisão','wizard','<form><fieldset><legend>Dados de contato</legend></fieldset></form>','form-lab',['disabled','hidden'],['submit']],
  ['InputMask','Máscaras de dados fictícios e validação local de URL e IPv4','mascara','<label>CEP <input inputmode="numeric" pattern="[0-9]{5}-[0-9]{3}"></label>','form-lab',['inputmode','pattern','type'],['beforeinput','input','paste','change','submit']],
  ['FileSelection','Seleção local de arquivos com arraste, prévia, remoção e envio simulado por arquivo e em lote','arquivos','<label>Selecionar PDF <input type="file" accept="application/pdf" multiple></label>','form-lab',['accept','multiple'],['change','drop']],
  ['Tabs','Alternância de painéis por clique e teclado','abas','<div role="tablist" aria-label="Solicitação"><button role="tab" aria-selected="true">Resumo</button></div>','component-lab',['aria-selected','aria-controls','tabindex'],['click','keydown']],
  ['Offcanvas','Painel lateral modal com retorno de foco','gaveta','<dialog aria-label="Detalhes"><form method="dialog"><button>Fechar</button></form></dialog>','component-lab',['open'],['close','cancel']],
  ['Progress','Andamento atualizado por checklist','progresso','<label>Andamento <progress max="4" value="2">50%</progress></label>','component-lab',['max','value'],['change']],
  ['ChartLab','Visualizações Canvas com tabela, CSV e edição de séries em barras e linhas','grafico-linhas','<figure><canvas aria-hidden="true"></canvas><figcaption>Volume mensal</figcaption></figure>','chart-lab',['width','height'],['change','pointermove','submit']],
  ['UtilityLab','Demonstração ao vivo de propriedades CSS','grade','<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr))">Conteúdo</div>','utility-lab',['style'],['change']]
];
examples.push(...laboratoryExamples.map(([name,purpose,id,example,file,properties,events])=>({
  name,purpose,category:'Biblioteca',implementation:'src/'+file+'.js',dependencies:[],properties,events,example,demoRoute:'#/'+id,related:[]
})));
for (const [file,data] of Object.entries({'page-registry':pages,'design-tokens':tokens,'component-registry':examples,'ui-patterns':[
  {name:'Página interna',structure:['Breadcrumb','Título','Conteúdo em cards'],example:'#/catalogo'},
  {name:'Consulta',structure:['Filtro','Tabela','Paginação','Exportação'],example:'#/consulta'},
  {name:'Confirmação',structure:['Ação','Diálogo','Resultado'],example:'#/feedback'},
  {name:'Validação de formulário',structure:['Rótulos e instruções','Resumo de erros com foco','Mensagens de erro e sucesso junto ao campo','Confirmação'],example:'#/validacao'},
  {name:'Período de datas',structure:['Períodos predefinidos','Calendário de intervalo','Data inicial','Data final','Atalhos personalizados','Validação de ordem','Confirmação'],example:'#/data'},
  {name:'Agendamento por data',structure:['Campo de data','Limites inclusivos','Calendário de seleção única','Limpeza da data','Confirmação'],example:'#/data'},
  {name:'Seleção combinada de data e hora',structure:['Calendário de seleção única','Hora com segundos','Aplicação explícita','Validação no formulário'],example:'#/data'},
  {name:'Seletor de hora',structure:['Hora com segundos','Ajuste de minutos','Limpeza da seleção','Aplicação explícita'],example:'#/data'},
  {name:'Alteração em lote',structure:['Filtros','Seleção','Revisão','Confirmação'],example:'#/selecao-em-lote'},
  {name:'Gráfico acessível',structure:['Filtro de período','Visualização','Tabela de dados','Edição de valores em barras e linhas','Exportação'],example:'#/grafico-linhas'},
  {name:'Pedido simulado',structure:['Catálogo','Carrinho','Revisão','Confirmação','Fatura'],example:'#/loja'},
  {name:'Aprendizagem',structure:['Catálogo','Inscrição','Aulas','Painel do aluno'],example:'#/cursos'},
  {name:'Fila de suporte',structure:['Busca','Prévia','Atualização de situação','Relatório'],example:'#/chamados-cards'},
  {name:'Caixa postal',structure:['Pastas','Busca','Detalhes','Composição','Ações em lote'],example:'#/email'},
  {name:'Mural de equipe',structure:['Publicação','Filtro','Comentários','Reações','Atividade'],example:'#/social'},
  {name:'Composição de página',structure:['Modelo ou bloco','Propriedades','Prévia responsiva','Histórico','Exportação'],example:'#/builder'},
  {name:'Experimentação de componente',structure:['Componente','Propriedades','Prévia responsiva','HTML, CSS e JavaScript'],example:'#/playground'},
  {name:'Agenda de compromissos',structure:['Visualização','Filtro','Período','Detalhes','Edição','Ajuste de término nas vistas diária e semanal'],example:'#/calendario'},
  {name:'Conversa de equipe',structure:['Contatos','Histórico','Composição','Anexos simulados'],example:'#/chat'}
]})) await writeFile(file + '.json', JSON.stringify(data, null, 2) + '\n');
