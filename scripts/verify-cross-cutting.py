"""Review keyboard and visual states of representative library dialogs."""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


CASES = (
    ('agenda-local','#event-list button','Detalhes do compromisso','input[name=title]'),
    ('kanban','[data-edit="1"]','Editar cartão','input[name=title]'),
    ('gaveta','#demo-drawer-open','Solicitação fictícia','button[autofocus]'),
    ('login','#auth-open-dialog','Acesso fictício','#lib-auth-email'),
    ('feedback','#demo-dialog','Confirmar operação','button[value=cancel]'),
    ('tabela-avancada','#record-new','Novo registro','#lib-record-name'),
)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory='dist',**kwargs)

    def log_message(self,*args):
        pass


def exercise(page, base, route, trigger, name, initial, size, theme, captures):
    page.goto(base+'#/'+route)
    opener=page.locator(trigger)
    if route=='agenda-local':
        field=page.locator('#lib-event')
        field.fill('Evento de teste')
        field.press('Enter')
    opener.focus()
    expect(opener).to_be_focused()
    opener.press('Enter')
    dialog=page.get_by_role('dialog',name=name)
    expect(dialog).to_be_visible()
    expect(dialog.locator(initial)).to_be_focused()
    controls=dialog.locator('button:visible:enabled, input:visible:enabled, textarea:visible:enabled, select:visible:enabled, a[href]:visible')
    controls.last.press('Tab')
    expect(controls.first).to_be_focused()
    page.keyboard.press('Shift+Tab')
    expect(controls.last).to_be_focused()
    dialog.locator(initial).focus()
    expect(page.locator('body')).to_have_class('dark' if theme=='dark' else '')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    for picker in dialog.locator('input:is([type=date],[type=time]):visible').all():
        expect(picker).to_have_css('color-scheme',theme)
    bounds=dialog.bounding_box()
    assert bounds and bounds['x']>=-1 and bounds['x']+bounds['width']<=size[0]+1, (route,bounds)
    assert bounds['y']>=-1 and bounds['y']+bounds['height']<=size[1]+1,(route,bounds)
    if not page.evaluate("typeof axe==='object'"):
        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
    violations=page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:[
      'wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
    assert not violations,(route,theme,size,violations)
    if captures:
        page.screenshot(path=captures/f'{route}-{size[0]}-{theme}.png',animations='disabled')
    page.keyboard.press('Escape')
    expect(dialog).to_be_hidden()
    expect(opener).to_be_focused()


def main():
    captures=os.environ.get('BANPARA_REVIEW_CAPTURES')
    if captures:
        captures=Path(captures)
        captures.mkdir(parents=True,exist_ok=True)
    rows=[]
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=launch_chromium(playwright)
        base=f'http://127.0.0.1:{server.server_port}/'
        for size in ((390,844),(1440,900)):
            for theme in ('light','dark'):
                for route,trigger,name,initial in CASES:
                    page=browser.new_page(viewport=dict(zip(('width','height'),size)),color_scheme=theme)
                    page.add_init_script(f"localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                    errors=[]
                    page.on('pageerror',lambda error:errors.append(str(error)))
                    try:
                        exercise(page,base,route,trigger,name,initial,size,theme,captures)
                        assert not errors,errors
                        rows.append(dict(route=route,width=size[0],height=size[1],theme=theme,keyboard='passed',violations=[]))
                    finally:
                        page.close()
                print(size,theme,len(CASES),'cenários verificados',flush=True)
    Path('reports/homologacao-dialogos.json').write_text(json.dumps(rows,indent=2)+'\n')


if __name__=='__main__':
    main()
