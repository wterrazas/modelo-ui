const charts=[
  ['chartjs','Gráfico com Chart.js','chartjs'],['d3','Gráfico com D3','d3js'],
  ['echarts-guia','Gráfico com Apache ECharts','echarts/how-to-use'],['mapa-coropletico','Mapa coroplético','echarts/geo-map']
].map(([id,title,path])=>({id,title,kind:'external-chart',group:'Gráficos',reference:'modules/charts/'+path}));
const icons=[
  ['bootstrap-icons','Bootstrap Icons'],['feather','Feather Icons'],['font-awesome','Font Awesome Free'],['material-icons','Material Icons']
].map(([id,title])=>({id,title,kind:'external-icons',group:'Ícones',reference:'modules/icons/'+id}));
export const externalPages=[...charts,...icons,
  {id:'mapa-regional',title:'Mapa regional navegável',kind:'external-chart',group:'Biblioteca',reference:'modules/maps/google-map'}
];
