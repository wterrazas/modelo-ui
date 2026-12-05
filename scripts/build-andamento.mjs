import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const output = 'dist-andamento';
const original = await readFile('reference/modelo-banpara-hero-original.html', 'utf8');
const [, css] = original.match(/<style>([\s\S]*?)<\/style>/);
await mkdir(output, { recursive: true });
await writeFile(output + '/prototype.css', css);

const coverage = JSON.parse(await readFile('coverage.json', 'utf8'));
const referencePages = JSON.parse(await readFile('coverage-pages.json', 'utf8'));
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
const planned = new Set(roadmap.map(front => front.category));
const additional = Array.from(perCategory.keys())
  .filter(category => !planned.has(category))
  .map(category => ({ category, label: category, focus: 'Sequência a definir.' }));
const fronts = [...roadmap, ...additional].flatMap(({ category, label, focus }) => {
  const entries = perCategory.get(category);
  if (!entries) return [];
  return [{
    label,
    focus,
    total: entries.length,
    partial: entries.filter(page => page.implementation === 'partial').length,
    complete: entries.filter(page => page.implementation === 'complete').length
  }];
});
const deliveries = JSON.parse(await readFile('reports/andamento-entregas.json', 'utf8'));
await writeFile(output + '/andamento.json', JSON.stringify({ coverage, fronts, deliveries }));
await cp('src/andamento.html', output + '/index.html');
for (const filename of ['andamento.css', 'andamento.js']) {
  await cp('src/' + filename, output + '/' + filename);
}
for (const filename of ['coverage.json', 'coverage-pages.json']) {
  await cp(filename, output + '/' + filename);
}
