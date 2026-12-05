import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const original = await readFile('reference/modelo-banpara-hero-original.html', 'utf8');
const [, css] = original.match(/<style>([\s\S]*?)<\/style>/);
const [, logo] = original.match(/class="logo" alt="Banpará" src="([^"]+)"/);
const html = original
  .replace(/<style>[\s\S]*?<\/style>/, '<link rel="stylesheet" href="prototype.css"><link rel="stylesheet" href="library.css">')
  .replace(logo, 'marca.png')
  .replace('class="btn demo" style="background:#00a66c"', 'class="btn demo success-action" style="background:#00a66c"')
  .replace('class="btn demo" style="background:#EA1C24"', 'class="btn demo danger-action" style="background:#EA1C24"')
  .replace('</header>', '</header><div id="library-view" hidden></div><div id="approved-home">')
  .replace('</main>', '</div></main>')
  .replace('</body>', '<script src="commerce.js"></script><script src="learning.js"></script><script src="support-flow.js"></script><script src="collaboration.js"></script><script src="chart-lab.js"></script><script src="utility-lab.js"></script><script src="component-lab.js"></script><script src="form-lab.js"></script><script src="interface-lab.js"></script><script src="navigation-lab.js"></script><script src="supporting-pages.js"></script><script src="external-lab.js"></script><script src="social-feed.js"></script><script src="mailbox.js"></script><script src="page-builder.js"></script><script src="playground.js"></script><script src="board.js"></script><script src="agenda.js"></script><script src="chat.js"></script><script src="library.js"></script></body>');
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', html);
await writeFile('dist/prototype.css', css);
await writeFile('dist/marca.png', Buffer.from(logo.split(',')[1], 'base64'));
for (const filename of ['library.css', 'library.js', 'form-lab.js', 'component-lab.js', 'chart-lab.js', 'utility-lab.js', 'commerce.js', 'learning.js', 'support-flow.js', 'collaboration.js', 'interface-lab.js', 'navigation-lab.js', 'supporting-pages.js', 'external-lab.js', 'mailbox.js', 'social-feed.js', 'page-builder.js', 'playground.js', 'board.js', 'agenda.js', 'chat.js']) await cp('src/' + filename, 'dist/' + filename);
for (const filename of ['coverage.json','coverage-pages.json','validation-matrix.csv','design-tokens.json','page-registry.json','component-registry.json','ui-patterns.json','llms.txt']) await cp(filename, 'dist/' + filename);

const sidebarIcons = JSON.parse(await readFile('src/sidebar-icons.json', 'utf8'));
const pages = JSON.parse(await readFile('page-registry.json', 'utf8'));
const bootstrapIcons = JSON.parse(await readFile('node_modules/bootstrap-icons/font/bootstrap-icons.json', 'utf8'));
for (const {id} of pages) {
  if (!Object.hasOwn(sidebarIcons, id)) throw new Error(`Ícone do menu ausente para a rota ${id}`);
}
const sidebarGlyphs = Object.entries(sidebarIcons).map(([item, name]) => {
  const glyph = bootstrapIcons[name];
  if (!Number.isInteger(glyph)) throw new Error(`Ícone Bootstrap desconhecido para ${item}: ${name}`);
  return [item, glyph];
});
await writeFile('dist/sidebar-icons.json', JSON.stringify(Object.fromEntries(sidebarGlyphs)));

await cp('media','dist/media',{recursive:true});

const vendorAssets = {
  'chart.umd.js': 'chart.js/dist/chart.umd.min.js',
  'd3.min.js': 'd3/dist/d3.min.js',
  'echarts.min.js': 'echarts/dist/echarts.min.js',
  'topojson.min.js':'topojson-client/dist/topojson-client.min.js',
  'countries.json':'world-atlas/countries-110m.json',
  'bootstrap-icons.woff2':'bootstrap-icons/font/fonts/bootstrap-icons.woff2',
  'material-icons.woff2':'material-icons/iconfont/material-icons.woff2',
  'fa-solid-900.woff2':'@fortawesome/fontawesome-free/webfonts/fa-solid-900.woff2',
  'licenses/chartjs.txt':'chart.js/LICENSE.md',
  'licenses/d3.txt':'d3/LICENSE',
  'licenses/echarts.txt':'echarts/LICENSE',
  'licenses/echarts-notice.txt':'echarts/NOTICE',
  'licenses/topojson.txt':'topojson-client/LICENSE',
  'licenses/world-atlas.txt':'world-atlas/LICENSE',
  'licenses/bootstrap-icons.txt':'bootstrap-icons/LICENSE',
  'licenses/feather.txt':'feather-icons/LICENSE',
  'licenses/material-icons.txt':'material-icons/LICENSE',
  'licenses/font-awesome.txt':'@fortawesome/fontawesome-free/LICENSE.txt'
};
for (const name of ['activity','bell','book-open','calendar','check','download','home','search','settings','user']) {
  vendorAssets['feather/'+name+'.svg']='feather-icons/dist/icons/'+name+'.svg';
}
await mkdir('dist/vendor/licenses',{recursive:true});
await mkdir('dist/vendor/feather',{recursive:true});
for (const [target,source] of Object.entries(vendorAssets)) await cp('node_modules/'+source,'dist/vendor/'+target);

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
await writeFile('dist/andamento.json', JSON.stringify({ coverage, fronts, deliveries }));
for (const filename of ['andamento.html', 'andamento.css', 'andamento.js']) {
  await cp('src/' + filename, 'dist/' + filename);
}
