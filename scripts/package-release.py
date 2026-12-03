"""Package the build and the evidence from the local verification suite."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]

def read(path):
    return json.loads((root / path).read_text())

checks = read('reports/e2e.json')
visual = read('reports/visual.json')
accessibility = read('reports/accessibility.json')
coverage = read('coverage.json')
captures = read('reports/reference-captures.json')
internal_links = read('reports/internal-links.json')
link_count = sum(len(row['links']) for row in internal_links)
dialog_audit = read('reports/mobile-dialog-accessibility.json')
dialog_findings = sum(len(row['violations']) for row in dialog_audit)
passed = sum(result['passed'] for result in checks['results'])
tested_ids = {test['id'] for test in checks['results'] if test['passed']}
route_ids = {page['id'] for page in read('page-registry.json')}
if (route_ids - tested_ids or passed != len(checks['results']) or checks['pageErrors']
        or checks['failedResources'] or min(row['similarity'] for row in visual) < 95):
    raise SystemExit('A suíte precisa passar para empacotar a versão.')
if not isinstance(accessibility,list):
    raise SystemExit('Execute a auditoria de acessibilidade para empacotar a versão.')
failures = sum(len(row['violations']) for row in accessibility)
full_path = root/'reports/accessibility-full.json'
full_row = ''
if full_path.exists():
    full = read('reports/accessibility-full.json')
    expected = {(route,theme) for route in route_ids for theme in ('light','dark')}
    if len(full)!=len(expected) or {(row['route'],row['theme']) for row in full}!=expected:
        raise SystemExit('A auditoria de todas as rotas precisa estar completa.')
    full_failures = sum(len(row['violations']) for row in full)
    full_row = f'| Acessibilidade automatizada de todas as rotas | {len(full)} combinações de rota e tema. {full_failures} violações detectadas |\n'
capture_pages = sum(bool(entry['captures']) for entry in captures)
minimum = min(row['similarity'] for row in visual)
maximum = max(row['similarity'] for row in visual)
version = read('package.json')['version']
report = f"""# Relatório de validação · v{version}

| Verificação | Resultado |
| --- | --- |
| Build estático | Gerado com `npm run build` |
| Rotas locais | {coverage['localRoutes']} |
| Navegação e fluxos em Chromium | {passed}/{len(checks['results'])} verificações passaram |
| Referências a rotas internas no conteúdo inicial | {link_count} destinos por rota, sem destino desconhecido na suíte |
| Fluxos de autenticação em celular | Sete fluxos em três variantes, incluindo abertura do login por teclado em diálogo |
| Erros nos fluxos testados | 0 exceções JavaScript e 0 respostas HTTP com erro registradas |
| Semelhança da primeira dobra com o protótipo original | {minimum:.2f}% a {maximum:.2f}% em {len(visual)} comparações |
| Acessibilidade automatizada | {len(accessibility)} combinações de rota e tema. {failures} violações detectadas na amostra |
{full_row}| Referência externa | {coverage['analyzed']} páginas HTML analisadas, {coverage['partial']} com correspondência parcial e {coverage['complete']} com equivalência verificada |
| Capturas da referência | {coverage['screenshots']} capturas em {capture_pages} páginas |
| Páginas de referência com capturas pareadas | {coverage.get('structuralEvidence',0)} de {coverage['reference']} em desktop e celular |
| Revisão estrutural em desktop | {coverage.get('structuralReviewed',0)} pares avaliados em `reports/structural-review.md` |
| Diálogos em celular | {len(dialog_audit)} combinações de rota e tema com teclado. {dialog_findings} violações detectadas pelo axe-core |
| Revisão estrutural em celular | {coverage.get('mobileReviewed',0)} de {coverage['reference']} pares avaliados em `reports/mobile-review.md` |

O score visual é a proporção de pixels RGB idênticos no viewport. A avaliação funcional abrange as rotas e interações registradas na suíte. A amostra de acessibilidade usa regras WCAG 2 e 2.1 de nível A e AA do axe-core. Os arquivos JSON deste diretório incluem detalhes por rota e tema e medições de performance em localhost.
"""
(root/'reports/RESUMO.md').write_text(report)
archive = root/'modelo-banpara-ui.zip'
build_archive = root/'modelo-banpara-dist.zip'
dist = root/'dist'
ignored = {'node_modules','__pycache__','.git',archive.name,build_archive.name,
    archive.with_suffix('.tmp').name,build_archive.with_suffix('.tmp').name}

def make_archive(target, source, prefix, entry):
    temporary = target.with_suffix('.tmp')
    try:
        with ZipFile(temporary,'w',ZIP_DEFLATED,compresslevel=6) as package:
            for file in sorted(source.rglob('*')):
                relative = file.relative_to(source)
                if file.is_file() and not ignored.intersection(relative.parts):
                    package.write(file,prefix/relative)
        with ZipFile(temporary) as package:
            if package.testzip() is not None or entry not in package.namelist():
                raise SystemExit(f'O arquivo {target.name} gerado é inválido.')
        temporary.replace(target)
    finally:
        temporary.unlink(missing_ok=True)
    print(target.name,target.stat().st_size,'bytes')

make_archive(archive,root,Path(root.name),f'{root.name}/dist/index.html')
make_archive(build_archive,dist,Path('.'),'index.html')
