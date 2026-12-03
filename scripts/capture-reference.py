import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

defaults = ['index','dashboard/analytics','app/calendar','app/kanban','modules/components/buttons',
    'modules/forms/wizard','modules/forms/advance/input-mask','modules/forms/advance/advance-select',
    'modules/components/navs-and-tabs/tabs','modules/components/offcanvas','modules/components/progress-bar']
parser = argparse.ArgumentParser()
parser.add_argument('pages', nargs='*')
parser.add_argument('--missing', action='store_true', help='seleciona páginas sem todas as capturas')
parser.add_argument('--limit', type=int, help='limita as páginas desta execução')
parser.add_argument('--screenshot-timeout', type=int, default=8000, help='tempo máximo de captura em milissegundos')
args = parser.parse_args()
if args.limit is not None and args.limit < 1:
    parser.error('--limit deve ser positivo')
if args.screenshot_timeout < 1:
    parser.error('--screenshot-timeout deve ser positivo')
inventory = {row['id']: row['url'] for row in json.loads(Path('reference-inventory.json').read_text())}
unknown = set(args.pages).difference(inventory)
if unknown:
    parser.error('IDs ausentes no inventário: '+', '.join(sorted(unknown)))
report = Path('reports/reference-captures.json')
sizes = [(1920,1080),(1440,900),(1366,768),(768,1024),(390,844)]
results = {entry['id']:entry for entry in json.loads(report.read_text())} if report.exists() else {}
urls = args.pages or (list(inventory) if args.missing else defaults)
if args.missing:
    urls = [slug for slug in urls if sum(Path(file).is_file() for file in results.get(slug,{}).get('captures',[])) < len(sizes)*2]
urls = urls[:args.limit]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page(ignore_https_errors=True)
    for slug in urls:
        url = inventory[slug]
        result = dict(id=slug, url=url, captures=[])
        existing = results.get(slug, {})
        captured = {file for file in existing.get('captures', []) if Path(file).is_file()}
        try:
            response = page.goto(url, wait_until='domcontentloaded', timeout=20000)
            if not response or not response.ok:
                raise RuntimeError(f'HTTP {response.status if response else "indisponível"}')
            for width,height in sizes:
                page.set_viewport_size(dict(width=width,height=height))
                for theme in ['light','dark']:
                    target=Path('captures/falcon') / slug / f'{width}x{height}-{theme}.png'
                    if args.missing and str(target) in captured:
                        continue
                    page.evaluate('(theme) => document.documentElement.setAttribute("data-bs-theme", theme)',theme)
                    target.parent.mkdir(parents=True, exist_ok=True)
                    page.screenshot(path=target, animations='disabled', timeout=args.screenshot_timeout)
                    result['captures'].append(str(target))
        except Exception as error:
            result['error'] = str(error)
        result['captures'] = sorted(set(result['captures']).union(captured))
        if len(result['captures'])==len(sizes)*2:
            result.pop('error',None)
        results[slug] = result
        temporary = report.with_suffix('.tmp')
        temporary.write_text(json.dumps(list(results.values()),indent=2,ensure_ascii=False)+'\n')
        temporary.replace(report)
        print(slug, len(result['captures']), result.get('error',''),flush=True)
