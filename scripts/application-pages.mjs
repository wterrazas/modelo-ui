const commerce = [
  ['loja','Catálogo de produtos','product/product-grid'],['produtos','Lista de produtos','product/product-list'],
  ['produto','Detalhes do produto','product/product-details'],['produto-novo','Cadastrar produto','product/add-product'],
  ['carrinho','Carrinho','shopping-cart'],['finalizar-pedido','Finalizar pedido','checkout'],
  ['faturamento-loja','Faturamento demonstrativo','billing'],['fatura-loja','Fatura do pedido','invoice'],
  ['pedidos','Lista de pedidos','orders/order-list'],['pedido','Detalhes do pedido','orders/order-details'],
  ['clientes-loja','Clientes demonstrativos','customers'],['cliente-loja','Detalhes do cliente','customer-details']
].map(([id,title,path])=>({id,title,kind:'commerce',group:'Loja demonstrativa',reference:'app/e-commerce/'+path}));

const learning = [
  ['cursos','Catálogo de cursos','course/course-grid'],['lista-cursos','Lista de cursos','course/course-list'],
  ['curso','Detalhes do curso','course/course-details'],['curso-novo','Criar curso','course/create-a-course'],
  ['aluno','Painel do aluno','student-overview'],['instrutor','Perfil do instrutor','trainer-profile']
].map(([id,title,path])=>({id,title,kind:'learning',group:'Aprendizagem',reference:'app/e-learning/'+path}));

const support = [
  ['chamados-cards','Chamados por situação','card-view'],['chamado','Prévia do chamado','tickets-preview'],
  ['contatos-suporte','Contatos de suporte','contacts'],['contato-suporte','Perfil de contato','contact-details'],
  ['atalhos-suporte','Atalhos de suporte','quick-links'],['relatorios-suporte','Relatórios de suporte','reports']
].map(([id,title,path])=>({id,title,kind:'support-flow',group:'Central de suporte',reference:'app/support-desk/'+path}));

const collaboration = [
  ['evento-novo','Criar evento','events/create-an-event'],['evento','Detalhes do evento','events/event-detail'],
  ['atividade-social','Atividade do mural','social/activity-log'],['seguidores','Seguidores do mural','social/followers'],
  ['notificacoes-sociais','Notificações do mural','social/notifications']
].map(([id,title,reference])=>({id,title,kind:'collaboration',group:'Aplicações',reference:'app/'+reference}));

export const applicationPages = [...commerce,...learning,...support,...collaboration,{id:'mensagem',title:'Detalhes da mensagem',kind:'mail',group:'Aplicações',reference:'app/email/email-detail'}];
