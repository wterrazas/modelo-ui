function banparaTableExamples(view,page,{card}) {
  if(page.id==='tabelas'){
    const modes=[['basic','Básica'],['striped','Listrada'],['dark','Escura'],['hover','Realce ao passar o ponteiro'],
      ['bordered','Bordas'],['caption','Legenda no topo'],['small','Compacta'],['column','Coluna destacada'],
      ['active','Linha ativa'],['variants','Variantes'],['responsive','Responsiva']];
    view.insertAdjacentHTML('beforeend',card('Exemplos de tabelas básicas',`
      <label for="example-table-mode">Variação</label>
      <select id="example-table-mode">${modes.map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select>
      <div class="table-example-region" tabindex="0" role="region" aria-label="Prévia com rolagem">
        <table class="table-example" data-mode="basic">
          <caption>Registros fictícios por unidade</caption>
          <thead><tr><th scope="col">Código</th><th scope="col">Unidade</th><th scope="col">Área</th><th scope="col">Situação</th></tr></thead>
          <tbody><tr><th scope="row">01</th><td>Belém</td><td>Atendimento</td><td>Concluído</td></tr>
            <tr><th scope="row">02</th><td>Marabá</td><td>Operações</td><td>Em análise</td></tr>
            <tr><th scope="row">03</th><td>Santarém</td><td>Tecnologia</td><td>Pendente</td></tr></tbody>
        </table>
      </div>`));
    const select=view.querySelector('#example-table-mode');
    select.onchange=()=>{view.querySelector('.table-example').dataset.mode=select.value;};
  }
  if(page.id!=='tabela-avancada')return;
  view.insertAdjacentHTML('beforeend',card('Carregamento de dados JSON',`
    <details><summary>Como funciona</summary><p>A requisição lê uma lista JSON local com unidade e quantidade. A tabela mantém o resultado até uma nova consulta bem-sucedida.</p></details>
    <button class="btn secondary" id="example-table-load" type="button">Carregar dados da demonstração</button>
    <p id="example-table-status" role="status">Aguardando carregamento.</p>
    <div class="library-table"><table><caption>Atendimentos fictícios</caption>
      <thead><tr><th scope="col">Unidade</th><th scope="col">Atendimentos</th></tr></thead><tbody id="example-table-results"></tbody>
    </table></div>`));
  const button=view.querySelector('#example-table-load'), status=view.querySelector('#example-table-status');
  const results=view.querySelector('#example-table-results');
  button.onclick=async()=>{
    button.disabled=true;
    results.setAttribute('aria-busy','true');
    status.textContent='Carregando registros…';
    try {
      const response=await fetch('media/atendimentos-exemplo.json');
      if(!response.ok)throw Error('Dados indisponíveis');
      const rows=await response.json();
      if(!button.isConnected)return;
      results.replaceChildren(...rows.map(({unidade,atendimentos})=>{
        const row=document.createElement('tr');
        const th=document.createElement('th');
        th.scope='row';
        th.textContent=unidade;
        row.append(th);
        row.insertCell().textContent=atendimentos;
        return row;
      }));
      status.textContent=rows.length+' registros carregados.';
    }catch {
      status.textContent='Não foi possível carregar os registros. Tente novamente.';
    }finally {
      results.removeAttribute('aria-busy');
      button.disabled=false;
      if(button.isConnected && document.activeElement===document.body)button.focus();
    }
  };
}
