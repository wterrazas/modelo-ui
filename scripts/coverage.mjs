import {access, readFile, writeFile} from 'node:fs/promises';
import { formPages } from './form-pages.mjs';
import { componentPages } from './component-pages.mjs';
import { authPages } from './auth-pages.mjs';
import { dataPages } from './data-pages.mjs';
import { applicationPages } from './application-pages.mjs';
import { interfacePages } from './interface-pages.mjs';
import { supportingPages } from './supporting-pages.mjs';
import { externalPages } from './external-pages.mjs';

async function json(file, fallback) {
  try {return JSON.parse(await readFile(file,'utf8'));}
  catch (error) {if (error.code === 'ENOENT') return fallback; throw error;}
}
const pages = await json('page-registry.json', []);
const inventory = await json('reference-inventory.json', []);
const checks = await json('reports/e2e.json', {results:[]});
const captures = await json('reports/reference-captures.json', []);
const partialMatches = {
  ...Object.fromEntries(externalPages.map(({id,reference})=>[reference,id])),
  ...Object.fromEntries(supportingPages.map(({id,reference})=>[reference,id])),
  ...Object.fromEntries(interfacePages.map(({id,reference})=>[reference,id])),
  ...Object.fromEntries(applicationPages.map(({id,reference})=>[reference,id])),
  ...Object.fromEntries(dataPages.filter(page=>page.reference).map(({id,reference})=>[reference,id])),
  ...Object.fromEntries(authPages.map(({id,reference})=>[reference,id])),
  'pages/authentication/wizard':'wizard',
  ...Object.fromEntries(componentPages.map(([id,,reference])=>["modules/components/"+reference,id])),
  ...Object.fromEntries(formPages.map(([id,,reference])=>["modules/forms/"+reference,id])),
  index:'operacoes',
  'dashboard/analytics':'analytics','dashboard/crm':'crm','dashboard/e-commerce':'comercio','dashboard/lms':'lms',
  'dashboard/project-management':'gestao','dashboard/saas':'saas','dashboard/support-desk':'suporte',
  'app/calendar':'calendario','app/chat':'chat','app/kanban':'kanban','app/email/compose':'email-redigir','app/email/inbox':'email',
  'app/events/event-list':'eventos','app/social/feed':'social','app/support-desk/table-view':'chamados',
  'modules/components/buttons':'botoes','modules/components/modals':'feedback','modules/components/toasts':'feedback',
  'modules/components/accordion':'navegacao',
  'modules/tables/basic-tables':'tabelas',
  'pages/user/profile':'perfil','pages/user/settings':'preferencias','documentation/faq':'faq',
  'documentation/getting-started':'documentacao',
  'pages/pricing/pricing-default':'precos','pages/errors/404':'erro-404','pages/errors/500':'erro-500',
  'demo/navbar-top':'layout-topo','modules/maps/leaflet-map':'mapas'
};
const integralEvidence = new Set();
const requiredScenarios = ['1440x900-dark', '1440x900-light', '390x844-dark', '390x844-light'];
for (const family of ['utilitarios', 'componentes', 'paginas', 'autenticacao', 'rodada10', 'rodada11', 'rodada12', 'rodada13']) {
  const entries = await json(`reports/equivalencia-integral-${family}.json`, {});
  for (const [id, entry] of Object.entries(entries)) {
    const scenarios = entry.scenarios.map(({width, height, theme}) => `${width}x${height}-${theme}`).sort();
    if (integralEvidence.has(id) ||
        !inventory.some(item => item.id === id && item.analysis === 'html-analyzed') ||
        entry.route !== '#/' + partialMatches[id] ||
        scenarios.join() !== requiredScenarios.join()) {
      throw new Error('Evidência de equivalência integral inválida: ' + id);
    }
    integralEvidence.add(id);
  }
}
// These chart pages passed the page-level review. The guide and maps have independent criteria.
const confirmedCharts = [
  'modules/charts/chartjs', 'modules/charts/d3js',
  ...['bar', 'candlestick', 'gauge', 'heatmap', 'line', 'pie', 'radar', 'scatter']
    .map(chart => 'modules/charts/echarts/' + chart + '-charts')
];
const chartResults = await json('reports/chart-examples.json', []);
const criteria = await json('reports/andamento-criterios.json', {});
for (const id of confirmedCharts) {
  const examples = criteria[id]?.examples ?? [];
  const results = chartResults.filter(row => row.id === id);
  const scenarioKeys = new Set(results.map(({example, width, height, theme}) =>
    JSON.stringify([example, width, height, theme])));
  const expectedKeys = examples.flatMap(example => [[390, 844], [1440, 900]].flatMap(([width, height]) =>
    ['light', 'dark'].map(theme => JSON.stringify([example, width, height, theme]))));
  if (!examples.length || results.length !== expectedKeys.length ||
      expectedKeys.some(key => !scenarioKeys.has(key)) ||
      results.some(row => !row.interactions?.includes('dados') || !row.interactions?.includes('abas')) ||
      !partialMatches[id] || integralEvidence.has(id)) {
    throw new Error('Evidência incompleta para o gráfico: ' + id);
  }
  integralEvidence.add(id);
}
const evidence = new Map((await json('reports/structural-evidence.json', [])).map(row=>[row.id,row]));
const audit = await json('reports/accessibility-full.json', []);
const structuralReport = 'reports/structural-review.md';
const structuralReview = await readFile(structuralReport, 'utf8');
const mobileReview = await readFile('reports/mobile-review.md', 'utf8');
const reviewedCaptures = new Set(Array.from(
  structuralReview.matchAll(/\[Falcon\]\(\.\.\/(captures\/falcon\/[^)]+)\)/g),
  match=>match[1]
));
const mobileCaptures = new Set(Array.from(
  mobileReview.matchAll(/\[Falcon\]\(\.\.\/(captures\/falcon\/[^)]+)\)/g),
  match=>match[1]
));
async function visualEvidence(item) {
  const entry=evidence.get(item.id);
  if(!entry || entry.route!==item.route || entry.pairs.length!==2)return null;
  const reviewed=entry.pairs.some(pair=>reviewedCaptures.has(pair.reference));
  const report=reviewed?structuralReport:'reports/structural-evidence.json';
  try {
    await Promise.all([report,...entry.pairs.flatMap(pair=>[pair.reference,pair.local])].map(file=>access(file)));
    return {status:reviewed?'reviewed-sample':'evidence-ready',pairs:entry.pairs,report, mobileReviewed:entry.pairs.some(pair=>mobileCaptures.has(pair.reference))};
  }catch{return null;}
}
for(const item of inventory) {
  const id = item.analysis === 'html-analyzed' ? partialMatches[item.id] : null;
  const page = pages.find(candidate=>candidate.id===id);
  const capture = captures.find(candidate=>candidate.id===item.id);
  item.captures = capture?.captures ?? [];
  item.route = page?.route ?? null;
  item.implementation = !page ? 'pending' : integralEvidence.has(item.id) ? 'complete' : 'partial';
  item.tests = checks.results.find(test=>test.id===id && test.passed) ? 'local-route-smoke-passed' : 'pending';
  item.visual = await visualEvidence(item);
  const themes=audit.filter(row=>row.route===id);
  item.accessibility=themes.length===2 && new Set(themes.map(row=>row.theme)).size===2?
    (themes.every(row=>row.violations.length===0)?'axe-two-themes-passed':'axe-findings'):'pending';
}
const summary = {
  reference: inventory.length,
  analyzed: inventory.filter(item=>item.analysis==='html-analyzed').length,
  unavailable: inventory.filter(item=>item.analysis==='unavailable').length,
  partial:inventory.filter(item=>item.implementation==='partial').length,
  complete:inventory.filter(item=>item.implementation==='complete').length,
  structuralEvidence:inventory.filter(item=>item.visual).length,
  routesTested:inventory.filter(item=>item.tests==='local-route-smoke-passed').length,
  accessibilityAudited:inventory.filter(item=>item.accessibility!=='pending').length,
  structuralReviewed:inventory.filter(item=>item.visual?.status==='reviewed-sample').length,
  mobileReviewed:inventory.filter(item=>item.visual?.mobileReviewed).length,
  screenshots:inventory.reduce((total,row)=>total+row.captures.length,0),
  localRoutes:pages.length
};
await writeFile('reference-inventory.json',JSON.stringify(inventory,null,2)+'\n');
const matrix = inventory.map(({id,title,url,route,category,analysis,implementation,tests,visual,accessibility}) =>
  ({id,title,url,route,category,analysis,implementation,tests,visual:visual?.status ?? 'pending',accessibility}));
await writeFile('coverage-pages.json',JSON.stringify(matrix)+'\n');
function csv(value) {
  const content=String(value ?? '');
  const safe=/^[\s]*[=+@-]/.test(content) ? "'" + content : content;
  return '"'+safe.replaceAll('"','""')+'"';
}
const rows=matrix.map(row=>[row.id,row.title,row.url,row.route,row.category,row.analysis,row.implementation,row.tests,row.visual,row.accessibility]);
const header=['Referência','Título','URL','Rota local','Categoria','Análise HTML','Implementação','Teste de rota','Evidência visual','Acessibilidade'];
await writeFile('validation-matrix.csv','\ufeff'+[header,...rows].map(row=>row.map(csv).join(';')).join('\r\n')+'\r\n');
await writeFile('coverage.json',JSON.stringify(summary,null,2)+'\n');
console.log(summary);
