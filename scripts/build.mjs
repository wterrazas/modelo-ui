import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';

const styleGate = await readFile('src/style-gate.js', 'utf8');
const gateStyles = markup => markup.replace(/<head[^>]*>/i, tag =>
  `${tag}<style>html:not([data-styles]){visibility:hidden}</style><script>${styleGate}</script>`);

const original = await readFile('reference/modelo-banpara-hero-original.html', 'utf8');
const [, css] = original.match(/<style>([\s\S]*?)<\/style>/);
const [, logo] = original.match(/class="logo" alt="Banpará" src="([^"]+)"/);
const html = original
  .replace(/<style>[\s\S]*?<\/style>/, '<link rel="stylesheet" href="prototype.css"><link rel="stylesheet" href="dark-palette.css"><link rel="stylesheet" href="library.css"><link rel="stylesheet" href="vendor/leaflet.css">')
  .replace(logo, 'marca.png')
  .replace('class="btn demo" style="background:#00a66c"', 'class="btn demo success-action" style="background:#00a66c"')
  .replace('class="btn demo" style="background:#EA1C24"', 'class="btn demo danger-action" style="background:#EA1C24"')
  .replace('</header>', '</header><div id="library-view" hidden></div><div id="approved-home">')
  .replace('</main>', '</div></main>')
  .replace('</body>', '<script src="commerce.js"></script><script src="learning.js"></script><script src="support-flow.js"></script><script src="collaboration.js"></script><script src="chart-lab.js"></script><script src="utility-lab.js"></script><script src="component-lab.js"></script><script src="form-lab.js"></script><script src="interface-lab.js"></script><script src="navigation-lab.js"></script><script src="dashboard-widgets.js"></script><script src="widget-examples.js"></script><script src="supporting-pages.js"></script><script src="external-lab.js"></script><script src="chart-examples.js"></script><script src="table-examples.js"></script><script src="action-examples.js"></script><script src="social-feed.js"></script><script src="mailbox.js"></script><script src="page-builder.js"></script><script src="playground.js"></script><script src="board.js"></script><script src="agenda.js"></script><script src="chat.js"></script><script src="library.js"></script></body>');
await mkdir('dist', { recursive: true });
const mapsEmbedBrowserKey = process.env.BANPARA_MAPS_EMBED_BROWSER_KEY?.trim() || '';
await writeFile('dist/maps-config.json', JSON.stringify({ mapsEmbedBrowserKey }));
await writeFile('dist/index.html', gateStyles(html));
await writeFile('dist/prototype.css', css);
const {dark} = JSON.parse(await readFile('design-tokens.json', 'utf8'));
const darkProperties = Object.entries(dark).map(([name, value]) => `  --${name}: ${value};`).join('\n');
await writeFile('dist/dark-palette.css', `:root[data-bs-theme="dark"], body.dark {
  color-scheme: dark;
${darkProperties}
}\n`);

await writeFile('dist/marca.png', Buffer.from(logo.split(',')[1], 'base64'));
for (const filename of ['library.css', 'library.js', 'form-lab.js', 'component-lab.js', 'chart-lab.js', 'utility-lab.js', 'commerce.js', 'learning.js', 'support-flow.js', 'collaboration.js', 'interface-lab.js', 'navigation-lab.js', 'supporting-pages.js', 'widget-examples.js', 'dashboard-widgets.js', 'external-lab.js', 'chart-examples.js', 'table-examples.js', 'action-examples.js', 'mailbox.js', 'social-feed.js', 'page-builder.js', 'playground.js', 'board.js', 'agenda.js', 'chat.js']) await cp('src/' + filename, 'dist/' + filename);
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
await cp('src/sidebar-menu.json', 'dist/sidebar-menu.json');
await cp('src/layout-mega-menu.json', 'dist/layout-mega-menu.json');

await cp('media','dist/media',{recursive:true});
await rm('dist/falcon-widgets',{recursive:true,force:true});
await cp('src/falcon-widgets','dist/falcon-widgets',{recursive:true});
for (const filename of await readdir('src/falcon-widgets')) {
  if (!filename.endsWith('.html')) continue;
  const path = 'dist/falcon-widgets/' + filename;
  await writeFile(path, gateStyles(await readFile(path, 'utf8')));
}

const falconTheme = await readFile('src/falcon-widgets/theme.min.css', 'utf8');
// The shared Widgets stylesheet activates Falcon's XXL grid at 1050 px.
await writeFile('dist/falcon-widgets/dashboard-theme.css', falconTheme
  .replaceAll('min-width: 1050px', 'min-width: 1540px')
  .replaceAll('max-width: 1049.98px', 'max-width: 1539.98px'));


const vendorAssets = {
  'leaflet.js': 'leaflet/dist/leaflet.js',
  'leaflet.css': 'leaflet/dist/leaflet.css',
  'licenses/leaflet.txt': 'leaflet/LICENSE',
  'chart.umd.js': 'chart.js/dist/chart.umd.min.js',
  'd3.min.js': 'd3/dist/d3.min.js',
  'echarts.min.js': 'echarts/dist/echarts.min.js',
  'echarts-pt-br.js': 'echarts/i18n/langPT-br.js',
  'feather.min.js': 'feather-icons/dist/feather.min.js',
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
const feather = JSON.parse(await readFile('node_modules/feather-icons/dist/icons.json', 'utf8'));
const awesome = JSON.parse(await readFile('node_modules/@fortawesome/fontawesome-free/metadata/icon-families.json', 'utf8'));
const material = JSON.parse(await readFile('src/material-icon-names.json', 'utf8'));
await cp('node_modules/feather-icons/dist/icons', 'dist/vendor/feather', {recursive:true});
const iconCatalog = {
  'bootstrap-icons': Object.entries(bootstrapIcons),
  feather: Object.keys(feather).map(name=>[name,name]),
  'font-awesome': Object.entries(awesome)
    .filter(([,icon])=>icon.familyStylesByLicense.free.some(style=>style.family==='classic' && style.style==='solid'))
    .map(([name,icon])=>[name,Number.parseInt(icon.unicode,16)]),
  'material-icons': material.map(name=>[name,name])
};
await writeFile('dist/vendor/icon-catalog.json', JSON.stringify(iconCatalog));
await mkdir('dist/vendor/licenses',{recursive:true});
await mkdir('dist/vendor/feather',{recursive:true});
for (const [target,source] of Object.entries(vendorAssets)) await cp('node_modules/'+source,'dist/vendor/'+target);
