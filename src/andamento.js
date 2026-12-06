(() => {
  let storedTheme = 'light';
  try {
    storedTheme = JSON.parse(localStorage.getItem('library-theme-mode')) ?? localStorage.getItem('mb-theme');
  } catch {
    // The default remains available when storage is blocked.
  }
  const darkMode = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    document.body.classList.toggle('dark', storedTheme === 'dark' || (storedTheme === 'automatic' && darkMode.matches));
  }
  applyTheme();
  darkMode.addEventListener('change', applyTheme);

  const find = id => document.getElementById('progress-' + id);
  const percent = (numerator, denominator) => denominator
    ? new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 }).format(numerator / denominator)
    : 'Sem base';

  function append(parent, tag, content) {
    const element = document.createElement(tag);
    element.textContent = content;
    parent.append(element);
    return element;
  }

  function metric(label, figure, detail) {
    const card = append(find('metrics'), 'div', '');
    card.className = 'progress-metric';
    append(card, 'span', label);
    append(card, 'strong', figure);
    append(card, 'span', detail);
  }

  function renderWorkItems(coverage, modules, homologation, distribution, closure) {
    const items = [
      { label: '1. Critérios dos módulos', remaining: modules.pending - closure.waivedCriteria, total: modules.verified + modules.pending, unit: 'critérios' },
      { label: '2. Equivalência integral', remaining: coverage.reference - coverage.complete - closure.waivedPages, total: coverage.reference, unit: 'páginas' },
      { label: '3. Homologação transversal', remaining: homologation.filter(item => !item.complete).length, total: homologation.length, unit: 'critérios' },
      { label: '4. Distribuição no Business', remaining: distribution.filter(item => !item.complete).length, total: distribution.length, unit: 'marcos operacionais' }
    ];
    const pending = new Intl.NumberFormat('pt-BR', {style: 'percent', maximumFractionDigits: 2});
    for (const item of items) {
      const row = append(find('work-items'), 'li', '');
      const figure = item.total ? pending.format(item.remaining / item.total) : 'Sem base';
      append(row, 'strong', `${item.label} · faltam ${figure}`);
      append(row, 'span', ` (${item.remaining} de ${item.total} ${item.unit}).`);
    }
    append(find('work-items').parentElement, 'p', `Conclusão por aceite do usuário nos itens 1 e 2. ${closure.waivedCriteria} critérios e ${closure.waivedPages} páginas foram aceitos com a verificação dispensada.`);
    append(find('work-items').parentElement, 'p', `Item 4 com peso igual por marco. ${distribution.map(item =>
      `${item.label} (${item.complete ? 'concluído' : 'pendente'})`).join(' · ')}.`);
  }

  function renderHomologation(criteria) {
    const complete = criteria.filter(criterion => criterion.complete).length;
    const total = criteria.length;
    find('homologacao-texto').textContent = `${percent(complete, total)} atingidos · ${complete} de ${total} critérios concluídos, com peso igual.`;
    const progress = find('homologacao-barra');
    progress.max = total;
    progress.value = complete;
    progress.hidden = false;
    const list = find('homologacao-criterios');
    for (const criterion of criteria) {
      const row = append(list, 'li', '');
      append(row, 'strong', criterion.label);
      append(row, 'span', ` · ${criterion.complete ? 'Concluído' : 'Pendente'}. ${criterion.detail}`);
    }
  }

  function renderComparison(deliveries, index) {
    const current = deliveries[index];
    const previous = deliveries[index + 1];
    const target = find('comparison');
    target.replaceChildren();
    append(target, 'p', current.summary);
    append(target, 'p', `${current.checks} verificações aprovadas · ${current.complete} de ${current.reference} páginas com equivalência integral · ${current.partial} parciais.`);
    if (previous) {
      const delta = current.checks - previous.checks;
      const change = delta > 0 ? '+' + delta : String(delta);
      append(target, 'p', `Em relação a ${previous.commit.slice(0, 7)}: ${change} verificações aprovadas. Escopo de referência: ${previous.reference} → ${current.reference} páginas. Equivalência integral: ${previous.complete} → ${current.complete} páginas.`);
    } else {
      append(target, 'p', 'Primeira entrega registrada no painel.');
    }
    const source = append(target, 'a', 'Abrir commit ' + current.commit.slice(0, 7));
    source.href = 'https://github.com/wterrazas/modelo-ui/commit/' + current.commit;
  }

  function renderCriteria(front, index, criteria) {
    const group = append(find('criteria'), 'details', '');
    group.id = 'criterios-frente-' + (index + 1);
    group.open = index === 0;
    append(group, 'summary', `${index + 1}. ${front.label} · ${front.mapped}/${front.total} páginas mapeadas`);
    if (!front.mapped) append(group, 'p', 'Sem base de critérios nesta frente.');
    const families = new Map();
    for (const page of front.pages.filter(page => criteria[page.id])) {
      const record = criteria[page.id];
      const count = record.verified.length;
      const total = count + record.pending.length;
      let parent = group;
      if (page.family) {
        if (!families.has(page.family)) {
          const family = append(group, 'details', '');
          families.set(page.family, { element: family, summary: append(family, 'summary', ''), pages: 0, checked: 0, total: 0 });
        }
        const family = families.get(page.family);
        family.pages += 1;
        family.checked += count;
        family.total += total;
        family.summary.textContent = `${page.family} · ${family.pages} páginas · ${family.checked}/${family.total} verificados (${percent(family.checked, family.total)})`;
        parent = family.element;
      }
      const detail = append(parent, 'details', '');
      append(detail, 'summary', `${page.localTitle ?? page.title} · ${count}/${total} verificados · ${percent(count, total)}`);
      const links = append(detail, 'ul', '');
      append(append(links, 'li', ''), 'a', 'Falcon: ' + page.title).href = page.url;
      if (page.route) {
        append(append(links, 'li', ''), 'a', 'Abrir página na biblioteca').href =
          'https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site/' + page.route;
      }
      if (record.evidence) {
        const label = count ? 'Ver evidências no GitHub' : 'Ver mapeamento no GitHub';
        append(append(links, 'li', ''), 'a', label).href =
          'https://github.com/wterrazas/modelo-ui/blob/main/' + record.evidence;
      }
      if (record.examples?.length) append(detail, 'p', 'Exemplos na referência: ' + record.examples.join(' · '));
      for (const [label, items] of [['Verificado', record.verified], ['Pendente', record.pending]]) {
        const list = append(detail, 'ul', '');
        for (const item of items) append(list, 'li', label + ' · ' + item);
      }
    }
    const unmapped = front.pages.filter(page => !criteria[page.id]);
    if (unmapped.length) {
      const detail = append(group, 'details', '');
      append(detail, 'summary', `Sem base de critérios · ${unmapped.length} páginas`);
      const list = append(detail, 'ul', '');
      for (const page of unmapped) {
        const link = append(append(list, 'li', ''), 'a', page.title);
        link.href = page.url;
      }
    }
  }

  async function render() {
    const response = await fetch('andamento.json');
    if (!response.ok) throw new Error('Inventário indisponível');
    const { coverage, fronts, deliveries, criteria, equivalenceAudit, homologation, distribution, closure } = await response.json();
    metric('Referências analisadas', percent(coverage.analyzed, coverage.reference), `${coverage.analyzed} de ${coverage.reference} páginas`);
    metric('Correspondência parcial', percent(coverage.partial, coverage.reference), `${coverage.partial} de ${coverage.reference} páginas`);
    metric('Páginas auditadas no item 2', percent(equivalenceAudit.reviewed, equivalenceAudit.total),
      `${equivalenceAudit.reviewed} de ${equivalenceAudit.total} páginas com evidência no lote funcional`);
    metric('Equivalência integral verificada', percent(coverage.complete, coverage.reference), `${coverage.complete} de ${coverage.reference} páginas`);
    renderHomologation(homologation);
    renderWorkItems(coverage, fronts.find(front => front.label === 'Módulos da biblioteca'), homologation, distribution, closure);
    find('status').textContent = `${coverage.localRoutes} rotas no catálogo · ${coverage.mobileReviewed} páginas com revisão estrutural em celular · ${coverage.accessibilityAudited} referências com auditoria automatizada registrada.`;

    const table = append(find('fronts'), 'table', '');
    table.setAttribute('aria-label', 'Ordem de execução e equivalência por frente');
    const header = table.createTHead().insertRow();
    for (const title of ['Frente', 'Parciais', 'Integrais / escopo']) append(header, 'th', title).scope = 'col';
    const body = table.createTBody();
    for (const [index, front] of fronts.entries()) {
      const row = body.insertRow();
      const heading = append(row, 'th', `${index + 1}. ${front.label}`);
      heading.scope = 'row';
      append(heading, 'small', front.focus);
      const mappedTotal = front.verified + front.pending;
      const detail = front.mapped
        ? `Critérios verificados: ${front.verified}/${mappedTotal} · ${percent(front.verified, mappedTotal)} em ${front.mapped} de ${front.total} páginas`
        : 'Critérios: sem base';
      append(heading, 'small', detail);
      const link = append(append(heading, 'small', ''), 'a', 'Ver critérios por página');
      link.href = '#criterios-frente-' + (index + 1);
      renderCriteria(front, index, criteria);
      link.addEventListener('click', () => { document.getElementById(link.hash.slice(1)).open = true; });
      append(row, 'td', String(front.partial));
      append(row, 'td', `${front.complete}/${front.total} · ${percent(front.complete, front.total)}`);
    }

    const select = find('delivery');
    for (const [index, delivery] of deliveries.entries()) {
      append(select, 'option', delivery.label + ' · ' + delivery.commit.slice(0, 7)).value = String(index);
    }
    select.addEventListener('change', () => renderComparison(deliveries, Number(select.value)));
    select.disabled = false;
    renderComparison(deliveries, 0);
    const openLinkedFront = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.matches('#progress-criteria > details')) return;
      target.open = true;
      target.scrollIntoView();
    };
    window.addEventListener('hashchange', openLinkedFront);
    openLinkedFront();
  }

  render().catch(() => {
    find('status').textContent = 'O inventário está indisponível. Atualize a página para tentar novamente.';
  });
})();
