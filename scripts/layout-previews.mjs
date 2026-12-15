import { readFile, writeFile } from 'node:fs/promises';

const variants = {
  vertical: 'Layout com menu vertical',
  topo: 'Navegação horizontal',
  'topo-duplo': 'Layout com barra superior dupla',
  combinado: 'Layout com menu combinado'
};

export async function buildLayoutPreviews(gateStyles) {
  const dashboard = await readFile('src/falcon-widgets/default.html', 'utf8');
  for (const [variant,title] of Object.entries(variants)) {
    const markup = dashboard
      .replace('Default · Modelo UI', title+' · Modelo UI')
      .replace('</head>', '  <link rel="stylesheet" href="app-layouts.css">\n</head>')
      .replace('<main id="falcon-default" class="container-fluid">',
        `<main class="falcon-dashboard layout-shell" data-layout-variant="${variant}">
<aside class="layout-side" aria-label="Menu lateral da demonstração" id="layout-side" hidden></aside>
<div class="layout-area">
<header class="layout-header">
  <button class="btn btn-falcon-default btn-sm layout-toggle" type="button" aria-label="Alternar menu" aria-expanded="false"><span class="fas fa-bars" aria-hidden="true"></span></button>
  <a class="layout-brand" href="../#inicio" target="_parent"><img alt="Banpará" width="105" src="../marca.png"><span>Modelo UI</span></a>
  <nav class="layout-top" aria-label="Navegação superior da demonstração" id="layout-top" hidden></nav>
  <a class="layout-search btn btn-falcon-default btn-sm" href="../#/catalogo" target="_parent" aria-label="Buscar na biblioteca"><span class="fas fa-search" aria-hidden="true"></span><span class="layout-search-text">Buscar na biblioteca</span></a>
  <details class="layout-tools"><summary aria-label="Alternar tema"><span class="fas fa-adjust" aria-hidden="true"></span></summary><div>
    <button type="button" data-layout-theme="light">Claro</button><button type="button" data-layout-theme="dark">Escuro</button><button type="button" data-layout-theme="automatic">Automático</button>
  </div></details>
  <a class="layout-shortcut" href="../#/notificacoes-sociais" target="_parent" aria-label="Notificações"><span class="fas fa-bell" aria-hidden="true"></span></a>
  <a class="layout-shortcut" href="../#/perfil" target="_parent" aria-label="Perfil"><img alt="" width="30" height="30" src="assets/img/team/2.jpg"></a>
</header>
<div id="falcon-default" class="container-fluid">`)
      .replace('</main>', '</div></div></main>')
      .replace('<script src="default-integration.js"></script>', '<script src="app-layouts.js"></script>\n  <script src="default-integration.js"></script>');
    await writeFile(`dist/falcon-widgets/app-layout-${variant}.html`,gateStyles(markup));
  }
}
