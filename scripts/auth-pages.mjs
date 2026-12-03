export const authFlows = [
  ['login','Acesso demonstrativo','login'],
  ['registro','Cadastro de conta fictícia','register'],
  ['recuperacao','Recuperação de acesso','forgot-password'],
  ['redefinicao','Redefinição de senha fictícia','reset-password'],
  ['confirmacao-email','Confirmação de e-mail fictício','confirm-mail'],
  ['bloqueio','Bloqueio de sessão','lock-screen'],
  ['sessao','Sessão demonstrativa','logout']
];

export const authPages = ['simple','card','split'].flatMap(variant => authFlows.map(([id,title,flow]) => ({
  id: variant==='simple' ? id : id+'-'+variant,
  title: variant==='simple' ? title : title+(variant==='card'?' · Card':' · Dividido'),
  variant, flow, group:'Autenticação', kind:'auth',
  reference:'pages/authentication/'+variant+'/'+flow
})));
