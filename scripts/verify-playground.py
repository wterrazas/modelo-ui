"""Audit every component in both preview themes against the local build."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.environ.get('BANPARA_PLAYGROUND_URL','http://127.0.0.1:3000/#/playground')
rows = []
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page()
    page.goto(url)
    kind = page.locator('#pg-kind')
    kind.wait_for()
    page.add_script_tag(path='node_modules/axe-core/axe.min.js')
    components = kind.locator('option').evaluate_all('(options) => options.map(option => option.value)')
    for theme in ('light','dark'):
        page.locator('#pg-theme').select_option(theme)
        for component in components:
            kind.select_option(component)
            if component=='modal':
                page.locator('#pg-preview').get_by_role('button',name='Abrir modal').click()
            violations = page.evaluate("""async () => {
                const options = {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}};
                return (await axe.run('#pg-preview',options)).violations
                    .map(({id,nodes}) => ({id,targets:nodes.map(node=>node.target)}));
            }""")
            rows.append(dict(component=component,theme=theme,violations=violations))
            if component=='modal':
                page.keyboard.press('Escape')
    browser.close()
Path('reports/playground-accessibility.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(f'{len(rows)} combinações de componente e tema avaliadas.')
raise SystemExit(any(row['violations'] for row in rows))
