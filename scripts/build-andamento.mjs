import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const output = 'dist-andamento';
const original = await readFile('reference/modelo-banpara-hero-original.html', 'utf8');
const [, css] = original.match(/<style>([\s\S]*?)<\/style>/);
await mkdir(output, { recursive: true });
await writeFile(output + '/prototype.css', css);

const coverage = JSON.parse(await readFile('coverage.json', 'utf8'));
const referencePages = JSON.parse(await readFile('coverage-pages.json', 'utf8'));
const routes = JSON.parse(await readFile('page-registry.json', 'utf8'));
const localTitles = new Map(routes.map(page => [page.route, page.title]));
const families = {
  charts: 'Gráficos', components: 'Componentes', forms: 'Formulários',
  icons: 'Ícones', maps: 'Mapas', tables: 'Tabelas', utilities: 'Utilitários CSS'
};
const pageFamilies = {
  'authentication/card': 'Autenticação em card',
  'authentication/simple': 'Autenticação simples',
  'authentication/split': 'Autenticação em tela dividida',
  authentication: 'Formulário em etapas',
  errors: 'Páginas de erro',
  faq: 'Perguntas frequentes',
  landing: 'Apresentação e página inicial de modelo',
  starter: 'Apresentação e página inicial de modelo',
  miscellaneous: 'Associações, convites e privacidade',
  pricing: 'Planos e preços',
  user: 'Perfil e preferências'
};
function pageFamily(category, id) {
  const [, section, variant] = id.split('/');
  if (category === 'modules') return families[section];
  if (category === 'pages') return pageFamilies[section + '/' + variant] ?? pageFamilies[section];
}

const roadmap = [
  { category: 'modules', label: 'Módulos da biblioteca', focus: 'Formulários, controles, componentes reutilizáveis e acessibilidade.' },
  { category: 'widgets', label: 'Widgets', focus: 'Indicadores e blocos reutilizados nos painéis.' },
  { category: 'dashboard', label: 'Dashboards', focus: 'Composição dos widgets, filtros e visualização dos dados.' },
  { category: 'app', label: 'Aplicações', focus: 'Fluxos completos, teclado e estados de erro e recuperação.' },
  { category: 'pages', label: 'Páginas', focus: 'Validação das páginas e layouts que combinam os componentes.' },
  { category: 'demo', label: 'Demonstrações', focus: 'Exemplos de uso dos padrões já validados.' },
  { category: 'documentation', label: 'Documentação', focus: 'Guias e referências consolidados durante as entregas.' },
  { category: 'index', label: 'Índice', focus: 'Organização e conferência da navegação do catálogo.' },
  { category: 'changelog', label: 'Histórico', focus: 'Revisão final dos registros mantidos a cada entrega.' }
];
const perCategory = new Map();
for (const page of referencePages) {
  if (!perCategory.has(page.category)) perCategory.set(page.category, []);
  perCategory.get(page.category).push(page);
}
const criteria = JSON.parse(await readFile('reports/andamento-criterios.json', 'utf8'));
const referenceIds = new Set(referencePages.map(page => page.id));
for (const [id, record] of Object.entries(criteria)) {
  if (!referenceIds.has(id)) throw new Error('Referência de critérios desconhecida: ' + id);
  if (!Array.isArray(record.verified) || !Array.isArray(record.pending)
      || (!record.verified.length && !record.pending.length)
      || (record.verified.length && !record.evidence)) {
    throw new Error('Base de critérios inválida: ' + id);
  }
}
for (const page of perCategory.get('modules') ?? []) {
  if (!Object.hasOwn(criteria, page.id)) throw new Error('Módulo sem critérios: ' + page.id);
}
const planned = new Set(roadmap.map(front => front.category));
const additional = Array.from(perCategory.keys())
  .filter(category => !planned.has(category))
  .map(category => ({ category, label: category, focus: 'Sequência a definir.' }));
const fronts = [...roadmap, ...additional].flatMap(({ category, label, focus }) => {
  const entries = perCategory.get(category);
  if (!entries) return [];
  const mapped = entries.filter(page => Object.hasOwn(criteria, page.id));
  const verified = mapped.reduce((count, page) => count + criteria[page.id].verified.length, 0);
  const pending = mapped.reduce((count, page) => count + criteria[page.id].pending.length, 0);
  return [{
    pages: entries.map(({ id, title, url, route }) => ({
      id, title, url, route,
      localTitle: localTitles.get(route),
      family: pageFamily(category, id)
    })),
    mapped: mapped.length,
    verified,
    pending,
    label,
    focus,
    total: entries.length,
    partial: entries.filter(page => page.implementation === 'partial').length,
    complete: entries.filter(page => page.implementation === 'complete').length
  }];
});
const deliveries = JSON.parse(await readFile('reports/andamento-entregas.json', 'utf8'));
const auditedIds = new Set();
for (const batch of [1, 2, 3]) {
  const audit = JSON.parse(await readFile(`reports/equivalencia-lote-${batch}.json`, 'utf8'));
  if (audit.totalReferences !== referencePages.length || !Array.isArray(audit.pages)) {
    throw new Error('Lote de equivalência incompatível com o inventário');
  }
  for (const page of audit.pages) {
    if (auditedIds.has(page.reference) || !referenceIds.has(page.reference) || page.scenarios.length !== 4) {
      throw new Error('Referência inválida ou repetida no lote de equivalência: ' + page.reference);
    }
    auditedIds.add(page.reference);
  }
}
const equivalenceAudit = { reviewed: auditedIds.size, total: referencePages.length };
const homologation = JSON.parse(await readFile('reports/homologacao-transversal.json', 'utf8'));
if (!Array.isArray(homologation) || !homologation.length ||
    new Set(homologation.map(item => item.id)).size !== homologation.length ||
    homologation.some(item => !item.id || !item.label || !item.detail || typeof item.complete !== 'boolean')) {
  throw new Error('Critérios de homologação inválidos');
}
const { milestones: distribution } = JSON.parse(await readFile('reports/distribuicao-business.json', 'utf8'));
if (!Array.isArray(distribution) || distribution.length !== 4 ||
    new Set(distribution.map(item => item.id)).size !== distribution.length ||
    distribution.some(item => !item.id || !item.label || typeof item.complete !== 'boolean')) {
  throw new Error('Marcos de distribuição inválidos');
}
const acceptance = JSON.parse(await readFile('reports/aceite-itens-1-2.json', 'utf8'));
const moduleIds = new Set(perCategory.get('modules').map(page => page.id));
const waivedCriteria = Object.entries(acceptance.criteria).reduce((count, [id, entries]) => {
  if (!moduleIds.has(id) || new Set(entries).size !== entries.length ||
      entries.some(entry => !criteria[id].pending.includes(entry) && !criteria[id].verified.includes(entry))) {
    throw new Error('Aceite de critério incompatível com o inventário: ' + id);
  }
  return count + entries.filter(entry => criteria[id].pending.includes(entry)).length;
}, 0);
if (new Set(acceptance.pages).size !== acceptance.pages.length || acceptance.pages.some(id => !referenceIds.has(id))) {
  throw new Error('Aceite de página incompatível com o inventário');
}
const acceptedPages = new Set(acceptance.pages);
const closure = {
  waivedCriteria,
  waivedPages: referencePages.filter(page => page.implementation === 'partial' && acceptedPages.has(page.id)).length
};
const payload = JSON.stringify({ coverage, fronts, deliveries, criteria, equivalenceAudit, homologation, distribution, closure });
await writeFile(output + '/andamento.json', payload);
const template = await readFile('src/andamento.html', 'utf8');
const inlineData = payload.replaceAll('<', '\\u003c');
await writeFile(output + '/index.html', template.replace('<!-- ANDAMENTO_DATA -->', () => inlineData));
for (const filename of ['andamento.css', 'andamento.js']) {
  await cp('src/' + filename, output + '/' + filename);
}
for (const filename of ['coverage.json', 'coverage-pages.json']) {
  await cp(filename, output + '/' + filename);
}
