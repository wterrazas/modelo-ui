const charts = [
  ['grafico-barras','Gráfico de barras','bar'],['grafico-linhas','Gráfico de linhas','line'],
  ['grafico-rosca','Gráfico de rosca','pie'],['grafico-dispersao','Gráfico de dispersão','scatter'],
  ['grafico-radar','Gráfico de radar','radar'],['grafico-calor','Mapa de calor','heatmap'],
  ['grafico-velas','Gráfico de velas','candlestick'],['grafico-medidor','Medidor de desempenho','gauge']
].map(([id,title,type])=>({id,title,type,kind:'chart-lab',group:'Gráficos',reference:'modules/charts/echarts/'+type+'-charts'}));

const additionalCharts = [
  ['grafico-area','Gráfico de área','area'],['grafico-barras-empilhadas','Barras empilhadas','stacked'],
  ['grafico-pizza','Gráfico de pizza','solidPie'],['grafico-bolhas','Gráfico de bolhas','bubble'],
  ['grafico-treemap','Mapa de árvore','treemap'],['grafico-funil','Gráfico de funil','funnel'],
  ['grafico-cascata','Gráfico de cascata','waterfall'],['grafico-minilinha','Minigráfico de tendência','sparkline'],
  ['grafico-serie-temporal','Série temporal','time'],['grafico-combinado','Gráfico combinado','combined']
].map(([id,title,type])=>({id,title,type,kind:'chart-lab',group:'Gráficos'}));

const utilities = [
  ['fundo','Superfícies','background'],['bordas','Bordas e cantos','borders'],['clearfix','Contenção de elementos flutuantes','clearfix'],
  ['links-coloridos','Links com cor semântica','colored-links'],['cores-utilitarias','Cores de texto','colors'],['exibicao','Modos de exibição','display'],
  ['flex','Layout flexível','flex'],['flutuacao','Flutuação de conteúdo','float'],['foco','Indicadores de foco','focus-ring'],
  ['grade','Grade responsiva','grid'],['link-icone','Links com ícone','icon-link'],['rolagem','Área de rolagem','overlayscrollbar'],
  ['posicionamento','Posicionamento','position'],['proporcao','Proporções','ratio'],['dimensoes','Dimensões','sizing'],
  ['espacamento','Espaçamento','spacing'],['link-estendido','Área clicável do card','stretched-link'],['truncamento','Truncamento de texto','text-truncation'],
  ['tipografia','Escala tipográfica','typography'],['alinhamento-vertical','Alinhamento em linha','vertical-align'],
  ['divisor-vertical','Divisor vertical','vertical-rule'],['visibilidade','Visibilidade com espaço reservado','visibility'],
  ['oculto-visual','Texto para leitores de tela','visually-hidden']
].map(([id,title,type])=>({id,title,type,kind:'utility-lab',group:'Utilitários CSS',reference:'modules/utilities/'+type}));

export const dataPages = [...charts,...additionalCharts,...utilities,
  {id:'tabela-avancada',title:'Tabela avançada',kind:'records',enhanced:true,group:'Tabelas',reference:'modules/tables/advance-tables'},
  {id:'selecao-em-lote',title:'Seleção em lote',kind:'records',enhanced:true,group:'Tabelas',reference:'modules/tables/bulk-select'}
];
