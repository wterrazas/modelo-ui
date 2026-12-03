"""Pair Falcon reference captures with local screenshots and observable structure."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

url = os.environ.get('BANPARA_CAPTURE_URL','http://127.0.0.1:3000/')
inventory = json.loads(Path('reference-inventory.json').read_text())
registry = {entry['route']:entry for entry in json.loads(Path('page-registry.json').read_text())}
sizes = [(1440,900),(390,844)]
rows = []
local = {}
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    page = browser.new_page()
    for reference in inventory:
        key = reference.get('route')
        route = registry.get(key)
        if not route:
            raise RuntimeError(f'Rota ausente para {reference["id"]}')
        if key not in local:
            page.goto(url+key)
            view = page.locator('#library-view')
            expect(view.locator('.pageheading h1')).to_have_text(route['title'])
            if route['kind']=='external-chart':
                expect(view.locator('#vendor-table tbody tr').first).to_be_visible()
            structure = view.evaluate("""root => ({
                headings: [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(node=>node.getClientRects().length)
                    .map(node=>[node.localName,node.textContent.trim()]),
                controls: Object.fromEntries(['button','form','input','select','table','canvas','dialog','video','details']
                    .map(tag=>[tag,[...root.querySelectorAll(tag)].filter(node=>node.getClientRects().length).length])
                    .filter(([,count])=>count>0))
            })""")
            captures = {}
            for width,height in sizes:
                page.set_viewport_size(dict(width=width,height=height))
                name=f'{width}x{height}-light.png'
                path=Path('captures/implementation/structural')/route['id']/name
                path.parent.mkdir(parents=True,exist_ok=True)
                page.screenshot(path=path,animations='disabled')
                captures[name] = str(path)
            local[key] = dict(structure=structure,captures=captures)
        evidence=local[key]
        pairs=[]
        for width,height in sizes:
            name=f'{width}x{height}-light.png'
            source=Path('captures/falcon')/reference['id']/name
            if not source.is_file():
                raise RuntimeError(f'Captura de referência ausente: {source}')
            pairs.append(dict(width=width,height=height,theme='light',reference=str(source),local=evidence['captures'][name]))
        rows.append(dict(id=reference['id'],route=key,
            referenceStructure=dict(headings=reference.get('headings',[]),components=reference.get('components',[])),
            localStructure=evidence['structure'],pairs=pairs))
    browser.close()
report=Path('reports/structural-evidence.json')
report.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(f'{len(rows)} páginas de referência, {len(local)} rotas locais e {sum(len(row["pairs"]) for row in rows)} pares de captura.')
