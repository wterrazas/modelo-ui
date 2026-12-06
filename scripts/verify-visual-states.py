"""Capture active states across the major library families for visual review."""
import argparse
import json
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

base_audit = run_path('scripts/verify-cross-cutting.py')
Handler, Thread, Server = (base_audit[name] for name in ('Handler','Thread','ThreadingHTTPServer'))
sync_playwright, launch_chromium = (base_audit[name] for name in ('sync_playwright','launch_chromium'))

# Each operation leaves the named state visible for a paired mobile/desktop capture.
CASES = (
    ('documentacao','Documentação',('text','Arquitetura')),
    ('exibicao','Utilitários CSS',('select','#utility-choice','4')),
    ('validacao','Validação de formulário',('button','Validar dados')),
    ('mascara','Máscaras e erro de formato',('button','Validar formato')),
    ('editor','Editor e prévia de tabela',('button','Inserir tabela de exemplo')),
    ('abas','Navegação em abas',('key','tab','Resumo','ArrowRight')),
    ('menus','Menu de ações aberto',('text','Ações da solicitação')),
    ('alertas','Aviso dispensado',('button','Dispensar')),
    ('esqueleto','Carregamento concluído',('click','#ui-skeleton-start')),
    ('galeria-modal','Mídia ampliada',('button','Ampliar Revisão de formulário')),
    ('lista-ordenavel','Lista reordenada',('button','Descer Conferir dados')),
    ('tabela-avancada','Tabela filtrada',('select','#record-filter-area','Tecnologia')),
    ('grafico-linhas','Gráfico com série editável',('button','Editar valores')),
    ('mapas','Mapa com ponto selecionado',('click','.leaflet-marker-icon[aria-label="Belém"]')),
    ('analytics','Painel com período reduzido',('key-selector','#series-period','End')),
    ('painel-widgets','Painel de widgets filtrado',('select','#supporting-widgets','month')),
    ('cursos','Catálogo de cursos sem resultado',('fill','#learning-search','curso inexistente')),
    ('chamados-cards','Fila de suporte filtrada',('select','#support-area','Operações')),
    ('email','Caixa postal com busca vazia',('fill','#mail-query','mensagem inexistente')),
    ('wizard','Assistente com validação',('button','Avançar')),
    ('builder','Construtor com modelo aplicado',('button','Aplicar modelo')),
)


def operate(view, operation):
    kind,*args=operation
    if kind=='key':
        view.get_by_role(args[0],name=args[1],exact=True).press(args[2])
    elif kind in ('button','link'):
        view.get_by_role(kind,name=args[0],exact=True).press('Enter')
    elif kind=='text':
        view.get_by_text(args[0],exact=True).press('Enter')
    else:
        element=view.locator(args[0])
        if kind=='click':
            element.click()
        elif kind=='select':
            element.select_option(args[1])
        elif kind=='key-selector':
            element.press(args[1])
        elif kind=='fill':
            element.fill(args[1])


def state(page, view, route):
    checks={
        'exibicao':('#utility-choice','value','4'),
        'validacao':('.lab-validation-summary:visible','text','Corrija 3 campos'),
        'mascara':('.lab-validation-summary:visible','text','Corrija 2 campos'),
        'editor':('#lab-preview table','text','Solicitações'),
        'abas':('[role=tabpanel]:visible','visible',None),
        'menus':('details[open]','text','Marcar para revisão'),
        'alertas':('#demo-notice','hidden',None),
        'esqueleto':('#ui-status','text','Registros carregados.'),
        'galeria-modal':('dialog[open]','visible',None),
        'lista-ordenavel':('#ui-sort-list li:nth-child(2)','text','Conferir dados'),
        'tabela-avancada':('#record-count','text','1–5 de 5'),
        'grafico-linhas':('dialog[open]','visible',None),
        'mapas':('.leaflet-popup','text','Belém'),
        'analytics':('#dashboard-channel-status','text','Distribuição em 3 meses'),
        'painel-widgets':('#supporting-widgets-panel','text','168'),
        'cursos':('#learning-results','text','Nenhum curso encontrado.'),
        'chamados-cards':('#support-cards','text','Conciliação diária'),
        'email':('#mail-items','text','Nenhuma mensagem'),
        'builder':('#builder-preview','visible',None),
    }
    if route=='wizard':
        expect(view.get_by_role('textbox',name='Nome',exact=True)).to_be_focused()
        return
    if route=='documentacao':
        expect(view.get_by_text('A página inicial é gerada',exact=False)).to_be_visible()
        return
    selector,test,value=checks[route]
    result=view.locator(selector).first
    if test=='visible':
        expect(result).to_be_visible()
    elif test=='hidden':
        expect(result).to_be_hidden()
    elif test=='value':
        expect(result).to_have_value(value)
    else:
        expect(result).to_contain_text(value)
    if result.is_visible() and route not in ('analytics','painel-widgets'):
        result.scroll_into_view_if_needed()


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('captures',type=Path)
    parser.add_argument('--route',choices=[row[0] for row in CASES],action='append')
    args=parser.parse_args()
    args.captures.mkdir(parents=True,exist_ok=True)
    rows=[]
    with Server(('127.0.0.1',0),Handler) as server,sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=launch_chromium(playwright)
        url=f'http://127.0.0.1:{server.server_port}/'
        for width,height in ((390,844),(1440,900)):
            for theme in ('light','dark'):
                page=browser.new_page(viewport=dict(width=width,height=height),color_scheme=theme)
                page.add_init_script(f"if(!localStorage.getItem('library-theme-mode'))localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                page.set_default_timeout(5000)
                page.goto(url)
                brand=page.locator('#sidebar img.logo')
                expect(brand).to_have_attribute('alt','Banpará')
                expect(brand).to_have_attribute('src','media/marca-banpara-escura.png' if theme=='dark' else 'marca.png')
                page.wait_for_function("document.querySelector('#sidebar img.logo').naturalWidth > 0")
                if width<500:
                    page.get_by_role('button',name='Abrir menu',exact=True).press('Enter')
                expect(brand).to_be_visible()
                page.screenshot(path=args.captures/f'marca-{width}-{theme}.png',animations='disabled')
                if width<500:
                    page.get_by_role('button',name='Fechar menu',exact=True).press('Enter')
                errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)))
                for route,label,operation in CASES:
                    if args.route and route not in args.route:
                        continue
                    page.goto(url+'#/'+route)
                    view=page.locator('#library-view')
                    try:
                        operate(view,operation)
                        if route=='esqueleto':
                            expect(view.locator('#ui-skeleton-area')).to_have_attribute('aria-busy','true')
                            pending=f'esqueleto-em-curso-{width}-{theme}.png'
                            page.screenshot(path=args.captures/pending,animations='disabled')
                            rows.append(dict(route=route,state='Carregamento em curso',width=width,height=height,
                                             theme=theme,capture=pending))
                        state(page,view,route)
                        assert not errors,errors
                        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                        assert page.locator('body').evaluate("el=>el.classList.contains('dark')")==(theme=='dark')
                        name=f'{route}-{width}-{theme}.png'
                        page.screenshot(path=args.captures/name,animations='disabled')
                    except Exception as error:
                        raise AssertionError((route,width,theme)) from error
                    rows.append(dict(route=route,state=label,width=width,height=height,theme=theme,capture=name))
                page.close()
                print(width,theme,len(rows),'capturas acumuladas',flush=True)
    output=args.captures/'cenarios.json' if args.route else Path('reports/homologacao-estados.json')
    output.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
