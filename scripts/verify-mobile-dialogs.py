from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json
import os

url=os.environ.get("BANPARA_CAPTURE_URL","http://127.0.0.1:3000/dist/")
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for theme in ('light','dark'):
        context=browser.new_context(viewport={'width':390,'height':844},color_scheme=theme)
        page=context.new_page()
        for route,trigger,name,initial in (
            ('calendario','#event-list button','Detalhes do compromisso','input[name=title]'),
            ('kanban','[data-edit="1"]','Editar cartão','input[name=title]'),
            ('gaveta','#demo-drawer-open','Solicitação fictícia','button[autofocus]'),
            ('login','#auth-open-dialog','Acesso fictício','#lib-auth-email'),
            ('feedback','#demo-dialog','Confirmar operação','button[value=cancel]'),
            ('tabela-avancada','#record-new','Novo registro','#lib-record-name'),
        ):
            page.goto(url+'#/'+route)
            page.evaluate("mode => window.theme(mode === 'dark')",theme)
            if route=='calendario':
                page.locator('#lib-event').fill('Evento de teste')
                page.locator('#lib-event').press('Enter')
            opener=page.locator(trigger)
            opener.focus()
            page.keyboard.press('Enter')
            dialog=page.get_by_role('dialog',name=name)
            expect(dialog.locator(initial)).to_be_focused()
            first,second=('Shift+Tab','Tab') if route=='gaveta' else ('Tab','Shift+Tab')
            page.keyboard.press(first)
            expect(dialog.locator(':focus')).to_have_count(1)
            page.keyboard.press(second)
            expect(dialog.locator(initial)).to_be_focused()
            page.add_script_tag(path='node_modules/axe-core/axe.min.js')
            violations=page.evaluate("""async () => (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(({id,nodes})=>({id,targets:nodes.map(node=>node.target)}))""")
            page.keyboard.press('Escape')
            expect(dialog).to_be_hidden()
            expect(opener).to_be_focused()
            results.append(dict(route=route,theme=theme,viewport='390x844',keyboard='passed',violations=violations))
        context.close()
Path('reports/mobile-dialog-accessibility.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(results,ensure_ascii=False))
if any(row['violations'] for row in results):
    raise SystemExit(1)
