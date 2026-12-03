const component = [
  ['ancoras','Âncoras de seção','anchor'],['icones-animados','Ícones animados','animated-icons'],
  ['fundos-componentes','Fundos de seção','background'],['barra-inferior','Barra inferior','bottom-bar'],
  ['trilha','Trilha de navegação','breadcrumbs'],['calendario-componente','Calendário de seleção','calendar'],
  ['carrossel','Carrossel com controles','carousel/bootstrap'],['carrossel-toque','Carrossel com gesto','carousel/swiper'],
  ['aviso-cookies','Preferência de armazenamento','cookie-notice'],['contador-animado','Contador animado','countup'],
  ['plugins-legados','Inicialização de componentes legados','jquery-components'],['lista-grupo','Grupo de itens','list-group'],
  ['nav-combinada','Navegação combinada','navs-and-tabs/combo-navbar'],['nav-dupla','Navegação em dois níveis','navs-and-tabs/double-top-navbar'],
  ['nav-horizontal','Barra de navegação','navs-and-tabs/navbar'],['nav-pilhas','Links em linha e em pilha','navs-and-tabs/navs'],
  ['nav-superior','Navegação superior','navs-and-tabs/top-navbar'],['nav-vertical','Navegação vertical','navs-and-tabs/vertical-navbar'],
  ['avatar','Avatares de equipe','pictures/avatar'],['figuras','Figuras com legenda','pictures/figures'],
  ['imagem-revelacao','Imagem com informações sobrepostas','pictures/hoverbox'],['imagens','Imagens responsivas','pictures/images'],
  ['galeria-modal','Galeria em diálogo','pictures/lightbox'],['esqueleto','Esqueleto de carregamento','placeholder'],
  ['popover','Painel flutuante contextual','popovers'],['indice-rolagem','Índice com acompanhamento da rolagem','scrollspy'],
  ['busca-componente','Busca de componentes','search'],['lista-ordenavel','Lista reordenável','sortable'],
  ['dicas','Dicas de contexto','tooltips'],['texto-animado','Texto animado','typed-text'],
  ['video-incorporado','Vídeo incorporado','videos/embed'],['video-controles','Controles de vídeo','videos/plyr']
].map(([id,title,path])=>({id,title,kind:'interface-lab',group:'Componentes de interface',reference:'modules/components/'+path}));

const layouts = [
  ['layout-combinado','Layout com menu combinado','combo-nav','combined'],
  ['layout-topo-duplo','Layout com barra superior dupla','navbar-double-top','double'],
  ['layout-vertical','Layout com menu vertical','navbar-vertical','vertical'],
  ['layout-vertical-card','Layout com menu em card','navbar-vertical-card','card'],
  ['layout-vertical-invertido','Layout com menu lateral de alto contraste','navbar-vertical-inverted','inverted'],
  ['layout-vertical-destaque','Layout com menu lateral em destaque','navbar-vertical-vibrant','accent']
].map(([id,title,path,type])=>({id,title,type,kind:'layout-lab',group:'Páginas e layouts',reference:'demo/'+path}));

export const interfacePages=[...component,...layouts];
