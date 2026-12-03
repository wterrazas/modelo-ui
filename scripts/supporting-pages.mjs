const pages=[
  ['faq-simples','FAQ em lista','pages/faq/faq-basic'],
  ['faq-acordeao','FAQ em acordeão','pages/faq/faq-accordion'],
  ['faq-categorias','FAQ por categoria','pages/faq/faq-alt'],
  ['apresentacao','Apresentação da biblioteca','pages/landing'],
  ['associacoes','Associações de equipes','pages/miscellaneous/associations'],
  ['convites','Convites demonstrativos','pages/miscellaneous/invite-people'],
  ['privacidade','Privacidade das demonstrações','pages/miscellaneous/privacy-policy'],
  ['planos-comparacao','Comparação de planos','pages/pricing/pricing-alt'],
  ['pagina-inicial-modelo','Página inicializadora','pages/starter'],
  ['painel-widgets','Coleção de widgets','widgets']
].map(([id,title,reference])=>({id,title,reference,kind:'supporting',group:'Páginas e layouts'}));

const docs=[
  ['historico-versoes','Histórico de versões','changelog'],
  ['guia-configuracao','Guia de configuração','documentation/customization/configuration'],
  ['guia-tema-escuro','Guia de temas','documentation/customization/dark-mode'],
  ['guia-plugins','Guia de integração','documentation/customization/plugin'],
  ['guia-estilos','Guia de estilos','documentation/customization/styling'],
  ['guia-design','Referências de design','documentation/design-file'],
  ['guia-build','Guia de build','documentation/gulp']
].map(([id,title,reference])=>({id,title,reference,kind:'supporting',group:'Desenvolvimento'}));

export const supportingPages=[...pages,...docs];
