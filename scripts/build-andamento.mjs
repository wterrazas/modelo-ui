import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const output = 'dist-andamento';
const original = await readFile('reference/modelo-banpara-hero-original.html', 'utf8');
const [, css] = original.match(/<style>([\s\S]*?)<\/style>/);
await mkdir(output, { recursive: true });
await writeFile(output + '/prototype.css', css);

const coverage = JSON.parse(await readFile('coverage.json', 'utf8'));
const referencePages = JSON.parse(await readFile('coverage-pages.json', 'utf8'));
const labels = {
  modules: 'Módulos da biblioteca', app: 'Aplicações', pages: 'Páginas',
  documentation: 'Documentação', dashboard: 'Dashboards', demo: 'Demonstrações',
  changelog: 'Histórico', index: 'Índice', widgets: 'Widgets'
};
const perCategory = new Map();
for (const page of referencePages) {
  if (!perCategory.has(page.category)) perCategory.set(page.category, []);
  perCategory.get(page.category).push(page);
}
const fronts = Array.from(perCategory, ([category, entries]) => ({
  label: labels[category] ?? category,
  total: entries.length,
  partial: entries.filter(page => page.implementation === 'partial').length,
  complete: entries.filter(page => page.implementation === 'complete').length
})).sort((first, second) => second.total - first.total);
const deliveries = JSON.parse(await readFile('reports/andamento-entregas.json', 'utf8'));
await writeFile(output + '/andamento.json', JSON.stringify({ coverage, fronts, deliveries }));
await cp('src/andamento.html', output + '/index.html');
for (const filename of ['andamento.css', 'andamento.js']) {
  await cp('src/' + filename, output + '/' + filename);
}
for (const filename of ['coverage.json', 'coverage-pages.json']) {
  await cp(filename, output + '/' + filename);
}
