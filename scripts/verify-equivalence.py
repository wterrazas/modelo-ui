"""Refresh a functional audit batch from the mapped Falcon criteria."""
import argparse
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


class BuildHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory='dist', **kwargs)

    def log_message(self, *_):
        pass


inventory = read('coverage-pages.json')
criteria = read('reports/andamento-criterios.json')
version = read('package.json')['version']
routes = {page['route']: page['title'] for page in read('page-registry.json')}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--batch', type=int, choices=(1, 2, 3), default=1)
number = parser.parse_args().batch
categories, expected = {
    1: (('modules', 'widgets'), 104),
    2: (('dashboard', 'app', 'demo'), 52),
    3: (('pages', 'documentation', 'index', 'changelog'), 46),
}[number]
report_path = Path(f'reports/equivalencia-lote-{number}.json')
if report_path.exists():
    batch_ids = {entry['reference'] for entry in read(report_path)['pages']}
else:
    batch_ids = {
        page['id'] for page in inventory
        if page['category'] in categories
        and criteria[page['id']]['verified']
        and not criteria[page['id']]['pending']
    }
batch = [page for page in inventory if page['id'] in batch_ids]
assert len(batch) == len(batch_ids) == expected
entries = {}
scenarios = [
    (width, height, theme)
    for width, height in [(390, 844), (1440, 900)]
    for theme in ['light', 'dark']
]
for page in batch:
    reference = page['id']
    mapping = criteria[reference]
    assert Path(mapping['evidence']).is_file(), reference
    captures = [
        f'captures/falcon/{reference}/{width}x{height}-{theme}.png'
        for width, height, theme in scenarios
    ]
    assert all(Path(path).stat().st_size > 0 for path in captures), reference
    entries[reference] = {
        'reference': reference,
        'route': page['route'],
        'scope': 'mapped-criteria',
        'criteriaVerified': len(mapping['verified']),
        'functionalEvidence': mapping['evidence'],
        'referenceCaptures': captures,
        'scenarios': [],
        'fullEquivalence': page['implementation'] == 'complete',
    }

with ThreadingHTTPServer(('127.0.0.1', 0), BuildHandler) as server:
    worker = Thread(target=server.serve_forever, daemon=True)
    worker.start()
    try:
        base = f'http://127.0.0.1:{server.server_port}/'
        with sync_playwright() as playwright:
            browser = launch_chromium(playwright)
            for width, height, theme in scenarios:
                tab = browser.new_page(viewport={'width': width, 'height': height})
                tab.add_init_script(f"localStorage.setItem('library-theme-mode', JSON.stringify('{theme}'))")
                for entry in entries.values():
                    route = entry['route']
                    errors = []

                    def record_error(error):
                        errors.append(str(error))

                    tab.on('pageerror', record_error)
                    try:
                        tab.goto(base + route, wait_until='domcontentloaded')
                        root = tab.locator('#library-view')
                        expect(root.get_by_role('heading', level=1)).to_have_text(routes[route])
                        assert tab.locator('body').evaluate("el=>el.classList.contains('dark')") == (theme == 'dark')
                        assert root.evaluate("el=>el.querySelector('.card') !== null"), route
                        if entry['reference'] == 'index':
                            queue = root.get_by_role('region', name='Fila de operações')
                            expect(queue.get_by_role('row')).to_have_count(4)
                            action = root.get_by_role('link', name='Consultar fila')
                            action.focus()
                            action.press('Enter')
                            expect(root.get_by_role('heading', level=1)).to_have_text(routes['#/consulta'])
                            tab.go_back(wait_until='domcontentloaded')
                            expect(root.get_by_role('heading', level=1)).to_have_text(routes[route])
                        elif entry['reference'] == 'changelog':
                            items = root.locator('ol > li')
                            versions = items.locator('strong').all_text_contents()
                            assert len(versions) > 1 and versions[0] == version
                            numbers = [tuple(map(int, value.split('.'))) for value in versions]
                            assert all(newer > older for newer, older in zip(numbers, numbers[1:]))
                            assert all(' · ' in item for item in items.all_text_contents())
                        assert not errors, errors
                        overflow = tab.evaluate('document.documentElement.scrollWidth - innerWidth')
                        entry['scenarios'].append({
                            'width': width, 'theme': theme,
                            'rendered': True, 'horizontalOverflow': max(0, overflow),
                        })
                    finally:
                        tab.remove_listener('pageerror', record_error)
                tab.close()
                print(f'{width} {theme}: {len(entries)} referências verificadas', flush=True)
            browser.close()
    finally:
        server.shutdown()
        worker.join()

report = {'totalReferences': len(inventory), 'pages': list(entries.values())}
report_path.write_text(
    json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
)
