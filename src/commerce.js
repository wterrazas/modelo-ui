function banparaCommerce(view, page, {card, escape, read, save, normalize, download}) {
  const initial = [
    {id:1,name:'Caderno institucional',price:2490,category:'Papelaria',stock:24},
    {id:2,name:'Estojo de demonstração',price:1590,category:'Acessórios',stock:16},
    {id:3,name:'Kit de atendimento',price:6900,category:'Acessórios',stock:10}
  ];
  const customers = [
    {id:1,name:'Agência Exemplo',city:'Belém · PA'},
    {id:2,name:'Unidade Demonstrativa',city:'Marabá · PA'},
    {id:3,name:'Central de Treinamento',city:'Santarém · PA'}
  ];
  const key='commerce-demo';
  const legacy=read('selection-loja',[]);
  const previousCart=Object.fromEntries(initial.filter((_,index)=>Array.isArray(legacy) && legacy.includes(index)).map(item=>[item.id,1]));
  const stored=read(key,null);
  const data=stored || {products:initial,cart:previousCart,orders:[],billing:1};
  let snapshot=JSON.stringify(stored);
  const current=read('commerce-focus',{});
  const money = value=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
  const total = items=>items.reduce((sum,item)=>sum+item.price*item.quantity,0);
  const delivery={
    pickup:{label:'Retirada na unidade',fee:0,estimate:'Mesmo dia'},
    regular:{label:'Entrega padrão',fee:1290,estimate:'3 a 5 dias úteis'},
    express:{label:'Entrega expressa',fee:2490,estimate:'1 dia útil'}
  };
  const payment={pix:'Pix demonstrativo',card:'Cartão demonstrativo',boleto:'Boleto demonstrativo'};
  function totals(items,method,coupon) {
    const subtotal=total(items), shipping=delivery[method].fee;
    const discount=coupon==='DEMO10'?Math.round(subtotal/10):0;
    return {subtotal,shipping,discount,total:subtotal+shipping-discount};
  }
  const orderTotal=entry=>entry.checkout?.amounts.total ?? total(entry.items);
  const lines=amounts=>[['Subtotal',amounts.subtotal],['Entrega',amounts.shipping],['Desconto',amounts.discount?-amounts.discount:0],['Total',amounts.total]];
  const textCsv=rows=>rows.map(row=>row.map(value=>{
    const text=String(value);
    return '"'+(/^[=+@-]/.test(text)?"'":"")+text.replaceAll('"','""')+'"';
  }).join(';')).join('\n');
  const summary=amounts=>`<dl class="checkout-totals">${lines(amounts).map(([label,value])=>
    `<div><dt>${label}</dt><dd>${money(value)}</dd></div>`).join('')}</dl>`;
  const routeLink=(title,id)=>`<a href="#/${id}">${title}</a>`;
  const button=(title,attrs='')=>`<button class="btn" type="button" ${attrs}>${title}</button>`;
  const field=(label,control)=>`<label class="lab-field"><span>${label}</span>${control}</label>`;
  const $=selector=>root.querySelector(selector);
  const product=()=>data.products.find(item=>item.id===current.product) || data.products[0];
  const order=()=>data.orders.find(item=>item.id===current.order) || data.orders.at(-1);
  const customer=id=>customers.find(item=>item.id===id) || customers[0];
  const count=()=>Object.values(data.cart).reduce((sum,quantity)=>sum+quantity,0);
  const cart=()=>data.products.filter(item=>data.cart[item.id]).map(item=>({...item,quantity:data.cart[item.id]}));
  const table=(labels,rows)=>`<div class="library-table" tabindex="0" role="region" aria-label="Tabela da loja"><table><thead><tr>
    ${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>
    ${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const choose=(title,kind,id,target)=>`<a href="#/${target}" data-pick="${kind}" data-id="${id}">${title}</a>`;
  const orderCode=entry=>'PED-'+String(entry.id).padStart(4,'0');
  const listItems=items=>table(['Produto','Qtd.','Preço','Subtotal'],items.map(item=>[escape(item.name),item.quantity,money(item.price),money(item.price*item.quantity)]));
  view.insertAdjacentHTML('beforeend',`<div class="commerce-app">
    <nav class="library-row commerce-nav" aria-label="Loja demonstrativa">
      ${[['Produtos','loja'],['Carrinho','carrinho'],['Pedidos','pedidos'],['Clientes','clientes-loja'],['Faturamento','faturamento-loja']].map(([title,id])=>routeLink(title,id)).join('')}
    </nav><p class="commerce-count" id="commerce-count"></p>
    <p id="commerce-status" role="status"></p><div class="commerce-body"></div></div>`);
  const root=view.querySelector('.commerce-app');
  const body=$('.commerce-body');
  const announce=message=>{$('#commerce-status').textContent=message;};
  const commit=()=>{
    if (JSON.stringify(read(key,null))!==snapshot) {
      announce('A loja foi alterada em outra aba. Reabra esta página para atualizar os dados.');
      return false;
    }
    if (!save(key,data)) return false;
    snapshot=JSON.stringify(data);
    return true;
  };
  function showCount() {$('#commerce-count').textContent='Carrinho: '+count()+' item(ns).';}
  function add(id,amount=1) {
    const item=data.products.find(item=>item.id===id);
    const quantity=data.cart[id] || 0;
    if (!item || !Number.isInteger(amount) || amount<1 || quantity+amount>item.stock) {announce('O limite de estoque deste produto foi atingido.');return;}
    data.cart[id]=quantity+amount;
    if (!commit()) {
      if (quantity) data.cart[id]=quantity;
      else delete data.cart[id];
      return;
    }
    showCount();
    announce(item.name+' adicionado ao carrinho.');
  }
  body.addEventListener('click',event=>{
    const pick=event.target.closest('[data-pick]');
    if (pick) {
      current[pick.dataset.pick]=Number(pick.dataset.id);
      if (!save('commerce-focus',current)) {event.preventDefault();announce('Não foi possível abrir este registro.');}
      return;
    }
    const action=event.target.closest('[data-add]');
    if (action) add(Number(action.dataset.add), Number($('#commerce-detail-quantity')?.value ?? 1));
  });
  const addButton=item=>button('Adicionar ao carrinho',`data-add="${item.id}" aria-label="Adicionar ao carrinho: ${escape(item.name)}" ${item.stock?'':'disabled'}`);

  function listing() {
    const grid=page.id==='loja';
    body.innerHTML=card('Encontrar produtos',`<div class="library-row">
      ${field('Buscar produto','<input id="commerce-search" type="search">')}
      ${field('Categoria','<select id="commerce-category"><option value="">Todas</option><option>Papelaria</option><option>Acessórios</option></select>')}
      ${field('Ordenar produtos','<select id="commerce-sort"><option value="default">Ordem do catálogo</option><option value="price">Menor preço</option><option value="name">Nome</option></select>')}
      ${routeLink(grid?'Exibir lista':'Exibir cards',grid?'produtos':'loja')} ${routeLink('Cadastrar produto','produto-novo')}
    </div>`)+ '<p id="commerce-result-count" role="status"></p><div id="commerce-products" class="commerce-segment"></div>';
    function draw() {
      const term=normalize($('#commerce-search').value);
      const category=$('#commerce-category').value;
      const products=data.products.filter(item=>normalize(item.name).includes(term) && (!category || item.category===category));
      const sort=$('#commerce-sort').value;
      if(sort==='price')products.sort((a,b)=>a.price-b.price);
      if(sort==='name')products.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
      $('#commerce-result-count').textContent=products.length+' produto(s) encontrado(s).';
      const link=item=>choose(escape(item.name),'product',item.id,'produto');
      $('#commerce-products').innerHTML=products.length?(grid?
        `<div class="library-grid">${products.map(item=>card(item.category,`<h3>${link(item)}</h3><p class="library-stat">${money(item.price)}</p>
        <p>Estoque: ${item.stock}</p>${addButton(item)}`)).join('')}</div>`:
        card('Produtos',table(['Produto','Categoria','Preço','Estoque','Ação'],products.map(item=>[
          link(item),item.category,money(item.price),item.stock,addButton(item)])))):'<p role="status">Nenhum produto encontrado.</p>';
    }
    $('#commerce-search').oninput=draw;
    $('#commerce-category').onchange=$('#commerce-sort').onchange=draw;
    draw();
  }
  function createProduct() {
    body.innerHTML=card('Dados do produto fictício',`<form id="commerce-form" class="lab-form">
      ${field('Nome do produto','<input id="commerce-name" name="name" required maxlength="75">')}
      ${field('Categoria','<select name="category"><option>Papelaria</option><option>Acessórios</option></select>')}
      ${field('Preço em reais','<input name="price" type="number" required min="0.01" max="9999" step="0.01">')}
      ${field('Estoque','<input name="stock" type="number" required min="0" max="1000" step="1">')}
      <details><summary>Descrição e especificações</summary>
        ${field('Código do produto','<input name="sku" maxlength="24">')}
        ${field('Descrição do produto','<textarea name="description" maxlength="400"></textarea>')}
        ${field('Garantia demonstrativa','<input name="warranty" maxlength="60">')}
      </details>
      <div class="library-row"><button class="btn">Salvar produto</button><button class="btn secondary" type="reset">Limpar cadastro</button></div></form>`);
    const form=$('#commerce-form');
    form.onsubmit=event=>{
      event.preventDefault();
      const values=new FormData(form);
      const name=values.get('name').trim();
      if (!name || data.products.some(item=>normalize(item.name)===normalize(name))) {
        announce('Informe um nome de produto distinto.');
        $('#commerce-name').focus();
        return;
      }
      data.products.push({id:Math.max(...data.products.map(item=>item.id))+1,name,category:values.get('category'),
        price:Math.round(Number(values.get('price'))*100),stock:Number(values.get('stock')),
        sku:values.get('sku').trim(),description:values.get('description').trim(),warranty:values.get('warranty').trim()});
      if (!commit()) {data.products.pop();return;}
      form.reset();
      announce('Produto cadastrado. Consulte o catálogo para encontrá-lo.');
    };
  }
  function cartPage() {
    const items=cart();
    body.innerHTML=card('Itens selecionados',items.length?table(['Produto','Quantidade','Subtotal','Ação'],items.map(item=>[
      choose(escape(item.name),'product',item.id,'produto'),
      `<div class="commerce-quantity-controls">${button('−',`data-step="-1" data-product="${item.id}" aria-label="Reduzir unidades de ${escape(item.name)}"`)}
       <input class="commerce-quantity" type="number" min="1" max="${item.stock}" step="1" value="${item.quantity}" data-quantity="${item.id}" aria-label="Quantidade de ${escape(item.name)}">
       ${button('+',`data-step="1" data-product="${item.id}" aria-label="Aumentar unidades de ${escape(item.name)}"`)}</div>`,
      `<span data-subtotal="${item.id}">${money(item.price*item.quantity)}</span>`,
      button('Remover',`data-remove="${item.id}" aria-label="Remover ${escape(item.name)}"`)
    ]))+`<p class="library-stat">Total <span id="commerce-total">${money(total(items))}</span></p>`+routeLink('Finalizar pedido','finalizar-pedido'):
      '<p>Seu carrinho está vazio.</p>'+routeLink('Ver produtos','loja'));
    body.querySelectorAll('[data-quantity]').forEach(input=>{
      input.onchange=()=>{
        const id=Number(input.dataset.quantity), prior=data.cart[id];
        if (!input.reportValidity() || !input.value) {input.value=prior;return;}
        data.cart[id]=Number(input.value);
        if (!commit()) {data.cart[id]=prior;input.value=prior;return;}
        showCount();
        const item=data.products.find(product=>product.id===id);
        $('[data-subtotal="'+id+'"]').textContent=money(item.price*data.cart[id]);
        $('#commerce-total').textContent=money(total(cart()));
      };
    });
    for(const control of body.querySelectorAll('[data-step]')) control.onclick=()=>{
      const input=$(`[data-quantity="${control.dataset.product}"]`);
      const next=Number(input.value)+Number(control.dataset.step);
      if(next<Number(input.min) || next>Number(input.max)){
        announce('A quantidade está no limite permitido.');
        return;
      }
      input.value=String(next);
      input.dispatchEvent(new Event('change'));
    };
    body.querySelectorAll('[data-remove]').forEach(control=>{
      control.onclick=()=>{
        const id=Number(control.dataset.remove), prior=data.cart[id];
        delete data.cart[id];
        if (!commit()) {data.cart[id]=prior;return;}
        showCount();
        cartPage();
        announce('Item removido.');
        (body.querySelector('[data-remove]') || body.querySelector('a')).focus();
      };
    });
  }
  function checkout() {
    const items=cart();
    if(!items.length){
      body.innerHTML=card('Revisar pedido','<p>Inclua itens antes de finalizar.</p>'+routeLink('Ver produtos','loja'));
      return;
    }
    body.innerHTML=`<div class="checkout-grid">${card('Entrega e pagamento',`
      <p>Use as opções fictícias para revisar o pedido.</p><form id="commerce-checkout" class="lab-form">
      ${field('Cliente de demonstração',`<select name="customer">${customers.map(item=>`<option value="${item.id}" ${item.id===data.billing?'selected':''}>${item.name}</option>`).join('')}</select>`)}
      ${field('Modalidade de entrega',`<select name="delivery">${Object.entries(delivery).map(([id,option])=>`<option value="${id}">${option.label} · ${money(option.fee)}</option>`).join('')}</select>`)}
      <p id="checkout-destination" role="status"></p>
      ${field('Forma de pagamento simulada',`<select name="payment">${Object.entries(payment).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select>`)}
      <div class="library-row">${field('Cupom', '<input name="coupon" maxlength="24" placeholder="DEMO10" aria-describedby="checkout-coupon-status">')}
      ${button('Aplicar cupom','id="checkout-coupon"')}</div>
      <p id="checkout-coupon-status" role="status"></p>
      <div><button class="btn" type="submit">Confirmar pedido fictício</button></div></form>`)}
      ${card('Resumo do pedido',`${listItems(items)}<div id="checkout-summary" aria-live="polite"></div>`)}</div>`;
    const form=$('#commerce-checkout');
    let coupon='';
    function update(){
      const method=form.elements.delivery.value;
      const client=customer(Number(form.elements.customer.value));
      $('#checkout-destination').textContent=client.city+' · '+delivery[method].estimate;
      $('#checkout-summary').innerHTML=summary(totals(items,method,coupon));
    }
    form.elements.delivery.onchange=form.elements.customer.onchange=update;
    form.elements.coupon.oninput=()=>{
      if(coupon){coupon='';$('#checkout-coupon-status').textContent='Aplique o cupom para atualizar o desconto.';update();}
      else $('#checkout-coupon-status').textContent='';
    };
    $('#checkout-coupon').onclick=()=>{
      const code=form.elements.coupon.value.trim().toUpperCase();
      coupon=code==='DEMO10'?code:'';
      $('#checkout-coupon-status').textContent=coupon?'Desconto de 10% aplicado.':code?'Cupom fictício inválido.':'Nenhum cupom aplicado.';
      update();
    };
    update();
    form.onsubmit=async event=>{
      event.preventDefault();
      const submit=form.querySelector('[type=submit]');
      const fields=new FormData(form), billing=Number(fields.get('customer'));
      const method=fields.get('delivery'), pay=fields.get('payment');
      if(!Object.hasOwn(delivery,method)||!Object.hasOwn(payment,pay))return;
      const checkout={delivery:delivery[method].label,estimate:delivery[method].estimate,payment:payment[pay],destination:customer(billing).city,
        coupon,amounts:totals(items,method,coupon)};
      submit.disabled=true;
      function place() {
        if (!form.isConnected) return;
        const latest=read(key,data);
        const matches=items.length===Object.keys(latest.cart).length && items.every(item=>{
          const stored=latest.products.find(candidate=>candidate.id===item.id);
          return stored && latest.cart[item.id]===item.quantity && stored.stock>=item.quantity && stored.price===item.price;
        });
        if (!matches) {announce('O carrinho mudou. Volte ao carrinho para revisar.');return;}
        const id=(latest.orders.at(-1)?.id || 0)+1;
        const entry={id,customer:billing,checkout,items:items.map(({id,name,quantity,price})=>({id,name,quantity,price}))};
        const quantities=new Map(entry.items.map(item=>[item.id,item.quantity]));
        const next={...latest,cart:{},orders:[...latest.orders,entry],products:latest.products.map(item=>({...item,stock:item.stock-(quantities.get(item.id)||0)}))};
        if (!save(key,next)) return;
        location.hash=save('commerce-focus',{...current,order:id})?'#/local-pedido':'#/local-pedidos';
      }
      try {
        if (navigator.locks) await navigator.locks.request(key,place);
        else place();
      } catch {
        if (form.isConnected) announce('Não foi possível confirmar este pedido.');
      } finally {
        if (form.isConnected) submit.disabled=false;
      }
    };
  }
  function orderList(entries) {
    return entries.length?table(['Pedido','Cliente','Itens','Total'],entries.map(entry=>[
      choose(orderCode(entry),'order',entry.id,'pedido'),customer(entry.customer).name,entry.items.reduce((sum,item)=>sum+item.quantity,0),money(orderTotal(entry))
    ])):'<p>Nenhum pedido encontrado.</p>';
  }
  function orderPage() {
    const entry=order();
    const invoice=page.id==='fatura-loja';
    body.innerHTML=entry?card((invoice?'Fatura simulada · ':'Pedido · ')+orderCode(entry),`
      <p>Cliente: ${customer(entry.customer).name}</p><p>Situação: Confirmado na demonstração</p>${listItems(entry.items)}
      ${entry.checkout?`<p>${escape(entry.checkout.delivery)} · ${escape(entry.checkout.destination)} · ${escape(entry.checkout.estimate)}</p>
      <p>Pagamento: ${escape(entry.checkout.payment)}</p>
      <p>Faturamento: ${customer(entry.customer).city}</p>${summary(entry.checkout.amounts)}`:`<p class="library-stat">Total ${money(orderTotal(entry))}</p>`}
      ${invoice?button('Baixar demonstrativo','id="commerce-invoice-download"')+button('Imprimir demonstrativo','id="commerce-invoice-print"'):`${choose('Ver fatura','order',entry.id,'fatura-loja')}`}
      ${routeLink('Ver pedidos','pedidos')} · ${routeLink('Voltar ao painel de comércio','comercio')}`):
      card('Sem pedidos','<p>Finalize um pedido fictício para consultar os detalhes.</p>'+routeLink('Ver produtos','loja')+' · '+routeLink('Voltar ao painel de comércio','comercio'));
    const print=$('#commerce-invoice-print');
    if(print)print.onclick=()=>window.print();
    const control=$('#commerce-invoice-download');
    if (control) control.onclick=()=>{
      const content=['Fatura demonstrativa '+orderCode(entry),'Cliente: '+customer(entry.customer).name,
        ...entry.items.map(item=>item.quantity+' × '+item.name+' · '+money(item.price*item.quantity)),
        ...(entry.checkout?[
          'Entrega: '+entry.checkout.delivery+' · '+entry.checkout.destination,
          'Pagamento: '+entry.checkout.payment,
          ...lines(entry.checkout.amounts).map(([label,value])=>label+': '+money(value))
        ]:['Total: '+money(orderTotal(entry))]),'Documento de demonstração sem valor fiscal.'].join('\n');
      download(orderCode(entry)+'.txt',content,'text/plain;charset=utf-8');
    };
  }
  const renderers = {
    loja:listing,produtos:listing,'produto-novo':createProduct,carrinho:cartPage,'finalizar-pedido':checkout,
    pedido:orderPage,'fatura-loja':orderPage,
    produto() {
      const item=product();
      body.innerHTML=card(item.name,`<p>${escape(item.category)} · Estoque: ${item.stock}</p>
        <p class="library-stat">${money(item.price)}</p>
        ${item.stock?field('Unidades para adicionar',`<input id="commerce-detail-quantity" type="number" min="1" max="${item.stock}" step="1" value="1">`):''}
        ${addButton(item)} ${routeLink('Ver carrinho','carrinho')} · ${routeLink('Voltar ao painel de comércio','comercio')}`)+
        card('Descrição e especificações',`<p>${escape(item.description||'Produto fictício da loja demonstrativa.')}</p>
          <dl><dt>Código</dt><dd>${escape(item.sku||'DEMO-'+item.id)}</dd><dt>Garantia</dt><dd>${escape(item.warranty||'Sem garantia nesta demonstração.')}</dd></dl>`)+
        card('Avaliação demonstrativa',`<form class="lab-form" id="commerce-review-form">
          ${field('Avaliação','<select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select>')}
          ${field('Comentário da avaliação','<textarea name="review" required maxlength="250"></textarea>')}
          <button class="btn">Registrar avaliação local</button></form><ul id="commerce-reviews"></ul>`);
      function reviews(){
        $('#commerce-reviews').innerHTML=(item.reviews||[]).map(review=>`<li>${review.rating} de 5 · ${escape(review.text)}</li>`).join('');
      }
      $('#commerce-review-form').onsubmit=event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const text=form.elements.review.value.trim();
        if(!text){announce('Escreva um comentário fictício.');form.elements.review.focus();return;}
        const previous=item.reviews;
        item.reviews=[...(previous||[]),{rating:Number(form.elements.rating.value),text}];
        if(!commit()){item.reviews=previous;return;}
        form.reset();
        reviews();
        announce('Avaliação registrada nesta demonstração.');
      };
      reviews();
    },
    pedidos() {
      body.innerHTML=card('Pedidos simulados',`<div class="library-row">
        ${field('Buscar pedido','<input id="commerce-order-search" type="search">')}
        ${field('Cliente do pedido',`<select id="commerce-order-customer"><option value="">Todos</option>${customers.map(item=>`<option value="${item.id}">${item.name}</option>`).join('')}</select>`)}
        ${button('Exportar pedidos','id="commerce-order-export"')}</div>
        <div id="commerce-order-results"></div>`);
      const matches=()=>{
        const query=normalize($('#commerce-order-search').value);
        const id=$('#commerce-order-customer').value;
        return [...data.orders].reverse().filter(entry=>
          (!id || entry.customer===Number(id)) && normalize(orderCode(entry)+' '+customer(entry.customer).name).includes(query));
      };
      const draw=()=>{$('#commerce-order-results').innerHTML=orderList(matches());};
      $('#commerce-order-search').oninput=$('#commerce-order-customer').onchange=draw;
      $('#commerce-order-export').onclick=()=>download('pedidos-demonstrativos.csv',textCsv([['Pedido','Cliente','Total'],
        ...matches().map(entry=>[orderCode(entry),customer(entry.customer).name,money(orderTotal(entry))])]),'text/csv;charset=utf-8');
      draw();
    },
    'clientes-loja'() {
      body.innerHTML=card('Perfis fictícios',`<div class="library-row">
        ${field('Buscar cliente','<input id="commerce-client-search" type="search">')}
        ${button('Exportar clientes','id="commerce-client-export"')}</div><div id="commerce-client-results"></div>`);
      const countOrders=item=>data.orders.filter(entry=>entry.customer===item.id).length;
      const matches=()=>customers.filter(item=>normalize(item.name+' '+item.city).includes(normalize($('#commerce-client-search').value)));
      const draw=()=>{
        const filtered=matches();
        $('#commerce-client-results').innerHTML=filtered.length?table(['Cliente','Unidade','Pedidos'],filtered.map(item=>[
          choose(item.name,'customer',item.id,'cliente-loja'),item.city,countOrders(item)])):'<p role="status">Nenhum cliente encontrado.</p>';
      };
      $('#commerce-client-search').oninput=draw;
      $('#commerce-client-export').onclick=()=>download('clientes-demonstrativos.csv',textCsv([['Cliente','Unidade','Pedidos'],
        ...matches().map(item=>[item.name,item.city,countOrders(item)])]),'text/csv;charset=utf-8');
      draw();
    },
    'cliente-loja'() {
      const item=customer(current.customer);
      body.innerHTML=card(item.name,`<p>Unidade fictícia: ${item.city}</p>
        <details><summary>Conta e faturamento</summary><p>Perfil demonstrativo ${item.id} · ${data.billing===item.id?'Perfil padrão':'Perfil alternativo'}</p>
        <p>${routeLink('Abrir faturamento','faturamento-loja')}</p></details>`)+
        card('Histórico de pedidos',orderList(data.orders.filter(entry=>entry.customer===item.id))+`<p>${routeLink('Voltar aos clientes','clientes-loja')}</p>`);
    },
    'faturamento-loja'() {
      body.innerHTML=card('Perfil padrão de faturamento',`<p>O perfil será preenchido no próximo pedido fictício.</p>
        ${field('Perfil fictício',`<select id="commerce-billing">${customers.map(item=>`<option value="${item.id}" ${data.billing===item.id?'selected':''}>${item.name}</option>`).join('')}</select>`)}
        ${button('Salvar perfil padrão','id="commerce-billing-save"')} <p>${routeLink('Comparar planos fictícios','planos-comparacao')}</p>`)+
        card('Avaliação demonstrativa',`<p>O período de avaliação é simulado. Nenhuma cobrança é executada.</p>
          ${field('Plano de avaliação','<select id="commerce-trial-plan"><option>Essencial</option><option>Equipe</option><option>Gestão</option></select>')}
          ${button('Simular início da avaliação','id="commerce-trial-start"')}<p id="commerce-trial-status" role="status"></p>`)+
        card('Faturas simuladas',data.orders.length?`<ul>${data.orders.map(entry=>`<li>${choose(orderCode(entry),'order',entry.id,'fatura-loja')}</li>`).join('')}</ul>`:'<p>Nenhuma fatura emitida.</p>');
      const showTrial=()=>{
        $('#commerce-trial-status').textContent=data.trial?`Avaliação fictícia registrada: ${data.trial.plan} · ${customer(data.trial.customer).name}.`:'';
      };
      $('#commerce-trial-start').onclick=()=>{
        const prior=data.trial;
        data.trial={plan:$('#commerce-trial-plan').value,customer:data.billing};
        if(commit())showTrial();
        else data.trial=prior;
      };
      showTrial();
      $('#commerce-billing-save').onclick=()=>{
        const prior=data.billing;
        data.billing=Number($('#commerce-billing').value);
        if (commit()) announce('Perfil de faturamento salvo.');
        else {data.billing=prior;$('#commerce-billing').value=String(prior);}
      };
    }
  };
  showCount();
  renderers[page.id]();
}
