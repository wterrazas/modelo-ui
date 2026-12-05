"""Verify documentation, recovery pages and navigation components."""
import json
import re
from collections import defaultdict
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


class BuildHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory='dist', **kwargs)

    def log_message(self, *_):
        pass


def follow(page, base, link, fragment):
    link.press('Enter')
    expect(page).to_have_url(base + '#/' + fragment)
    page.go_back()


def copy_guide(page, expected):
    code = page.locator('#library-view pre').first
    expect(code).to_contain_text(expected)
    page.get_by_role('button', name='Copiar exemplo').press('Enter')
    page.wait_for_function('(text) => navigator.clipboard.readText().then(value => value === text)', arg=code.inner_text())


def getting_started(page, base):
    quick = page.locator('#library-view details').filter(has_text='Início rápido')
    expect(quick).to_have_attribute('open', '')
    expect(quick.locator('pre')).to_have_text('npm ci npm run dev')
    follow(page, base, quick.get_by_role('link', name='Guia de build'), 'guia-build')
    panel = page.locator('#library-view details').filter(has_text='Temas e tokens')
    panel.locator('summary').press('Enter')
    follow(page, base, panel.get_by_role('link', name='Consultar valores dos tokens'), 'tokens')
    integration = page.locator('#library-view details').filter(has_text='Integração')
    integration.locator('summary').press('Enter')
    follow(page, base, integration.get_by_role('link', name='Playground'), 'playground')


def configuration(page, base):
    copy_guide(page, 'node scripts/registry.mjs')
    expect(page.locator('#library-view dl')).to_contain_text('Ícone')
    expect(page.locator('#library-view dl')).to_contain_text('Preferências de aparência')
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Preferências'), 'preferencias')
    follow(page, base, page.locator('.library-prose').get_by_role('link', name='Catálogo'), 'catalogo')


def dark_mode(page, base):
    original = page.locator('body').evaluate("el => el.classList.contains('dark')")
    copy_guide(page, 'color: var(--text)')
    dropdown = page.locator('#guide-theme-select')
    checkbox = page.locator('#guide-theme-check')
    toggle = page.get_by_role('switch', name='Tema escuro no interruptor')
    button = page.locator('#guide-theme-button')
    dropdown.select_option('light')
    expect(checkbox).not_to_be_checked()
    checkbox.check()
    expect(button).to_have_attribute('aria-pressed', 'true')
    toggle.uncheck()
    expect(dropdown).to_have_value('light')
    button.press('Enter')
    expect(toggle).to_be_checked()
    expect(page.locator('#guide-theme-status')).to_have_text('Tema ativo: escuro.')
    page.get_by_role('radio', name='Automático').check()
    expect(dropdown).to_have_value('automatic')
    page.emulate_media(color_scheme='dark')
    expect(checkbox).to_be_checked()
    page.emulate_media(color_scheme='light')
    expect(checkbox).not_to_be_checked()
    page.reload()
    expect(dropdown).to_have_value('automatic')
    dropdown.select_option('dark' if original else 'light')
    follow(page, base, page.locator('.library-prose').get_by_role('link', name='Preferências'), 'preferencias')


def plugins(page, base):
    copy_guide(page, 'src="form-lab.js"')
    order = page.evaluate("""() => Array.from(document.scripts, script => script.getAttribute('src'))""")
    assert order.index('form-lab.js') < order.index('library.js')
    response = page.request.get(base + 'vendor/leaflet.js')
    assert response.ok and 'Leaflet' in response.text()
    expect(page.get_by_role('heading', name='Integração e coleções')).to_be_visible()
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Chart.js', exact=True), 'chartjs')
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Controles de formulário'), 'campos')


def styling(page, base):
    copy_guide(page, '<section class="card pad">')
    card = page.locator('#library-view section.card.pad').filter(has=page.get_by_role('heading', name='Título da seção'))
    assert card.count() > 0
    stylesheets = page.locator('link[rel=stylesheet]').evaluate_all(
        "links => links.map(link => link.getAttribute('href'))")
    assert stylesheets.index('prototype.css') < stylesheets.index('library.css')
    expect(page.get_by_text('Personalizar as cores', exact=True)).to_be_visible()
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Fundos de seção'), 'fundos-componentes')


def design(page, base):
    copy_guide(page, 'design-tokens.json')
    expect(page.locator('#library-view').get_by_role('link', name='Abrir o protótipo aprovado no repositório')).to_have_attribute(
        'href', re.compile(r'/reference/modelo-banpara-hero-original.html$'))
    response = page.request.get(base + 'design-tokens.json')
    assert response.ok and response.json()
    assert Path('reference/modelo-banpara-hero-original.html').is_file()
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Design Tokens'), 'tokens')


def faq(page, base):
    questions = page.locator('#supporting-faq details')
    expect(questions).to_have_count(8)
    questions.first.locator('summary').press('Enter')
    expect(questions.first).to_have_attribute('open', '')
    questions.nth(1).locator('summary').press('Enter')
    expect(questions.first).not_to_have_attribute('open')
    publish = page.locator('#library-view details').filter(has_text='Posso hospedar uma distribuição')
    publish.locator('summary').press('Enter')
    expect(publish).to_contain_text('dist/')
    follow(page, base, publish.get_by_role('link', name='Consultar o guia de build'), 'guia-build')
    integrate = page.locator('#library-view details').filter(has_text='Como integro os exemplos')
    integrate.locator('summary').press('Enter')
    follow(page, base, integrate.get_by_role('link', name='Abrir o Playground'), 'playground')


def faq_basic(page, base):
    questions = page.locator('#supporting-faq section')
    expect(questions).to_have_count(8)
    for question in questions.all():
        expect(question.get_by_role('heading', level=3)).to_be_visible()
        expect(question.locator('p')).not_to_be_empty()
    follow(page, base, questions.first.get_by_role('link', name='o catálogo'), 'catalogo')
    feedback = page.get_by_role('group', name='A resposta foi útil?')
    yes = feedback.get_by_role('button', name='Sim')
    no = feedback.get_by_role('button', name='Não')
    status = page.locator('#supporting-status')
    yes.press('Enter')
    expect(yes).to_have_attribute('aria-pressed', 'true')
    expect(status).to_contain_text('Sim')
    page.keyboard.press('Tab')
    expect(no).to_be_focused()
    no.press('Space')
    expect(no).to_have_attribute('aria-pressed', 'true')
    expect(yes).to_have_attribute('aria-pressed', 'false')
    expect(status).to_contain_text('Não')
    page.reload()
    expect(yes).to_have_attribute('aria-pressed', 'false')
    expect(no).to_have_attribute('aria-pressed', 'false')


def faq_accordion(page, base):
    questions = page.locator('#supporting-faq details')
    expect(questions).to_have_count(8)
    expect(page.locator('#supporting-faq details[open]')).to_have_count(0)
    for question in questions.all():
        summary = question.locator('summary')
        summary.press('Enter')
        expect(summary).to_be_focused()
        expect(page.locator('#supporting-faq details[open]')).to_have_count(1)
        expect(question.locator('p')).to_be_visible()
    questions.last.locator('summary').press('Space')
    expect(page.locator('#supporting-faq details[open]')).to_have_count(0)
    questions.first.locator('summary').press('Enter')
    follow(page, base, questions.first.get_by_role('link', name='o catálogo'), 'catalogo')
    questions.first.locator('summary').press('Enter')


def build_guide(page, base):
    copy_guide(page, 'npm run build:andamento')
    expect(page.locator('#library-view dl')).to_contain_text('npm run dev')
    for artifact in ['index.html', 'library.css', 'page-registry.json']:
        assert page.request.get(base + artifact).ok
    assert Path('dist-andamento/index.html').is_file()
    follow(page, base, page.locator('.library-prose').get_by_role('link', name='Documentação'), 'documentacao')


def history(page, base):
    source = json.loads(Path('package.json').read_text())['version']
    versions = page.locator('#library-view ol li')
    expect(versions.first.locator('strong')).to_have_text(source)
    names = [tuple(map(int, value.split('.'))) for value in versions.locator('strong').all_text_contents()]
    assert len(names)>1 and all(newer>older for newer,older in zip(names,names[1:]))
    expect(page.locator('#library-view ol')).to_contain_text('Protótipo aprovado')
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Consultar o guia de build'), 'guia-build')


def missing_page(page, base):
    expect(page.get_by_role('heading', name='Estado 404')).to_be_visible()
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Abrir suporte'), 'suporte')
    follow(page, base, page.get_by_role('link', name='Voltar ao catálogo'), 'catalogo')
    page.goto(base + '#/pagina-que-nao-existe')
    expect(page.get_by_role('heading', name='Estado 404')).to_be_visible()


def server_error(page, base):
    expect(page.get_by_role('heading', name='Estado 500')).to_be_visible()
    with page.expect_navigation():
        page.get_by_role('button', name='Tentar novamente').press('Enter')
    expect(page.get_by_role('heading', name='Estado 500')).to_be_visible()
    follow(page, base, page.locator('#library-view').get_by_role('link', name='Abrir suporte'), 'suporte')
    follow(page, base, page.get_by_role('link', name='Voltar ao catálogo'), 'catalogo')


def pagination(page, _):
    previous, following = page.locator('#demo-prev'), page.locator('#demo-next')
    current = page.locator('.lab-pagination [aria-current=page]')
    expect(previous).to_be_disabled()
    expect(current).to_have_text('1')
    page.locator('[data-page-number="3"]').press('Enter')
    expect(current).to_have_text('3')
    expect(page.locator('#demo-items li').first).to_have_text('Solicitação fictícia 7')
    following.press('Enter')
    expect(following).to_be_disabled()
    expect(previous).to_be_focused()
    previous.press('Enter')
    expect(current).to_have_text('3')
    page.locator('#demo-page-style').select_option('icon')
    expect(previous).to_have_text('‹')
    for size in ['small', 'large', 'normal']:
        page.locator('#demo-page-size').select_option(size)
        expect(page.locator('.lab-pagination')).to_have_attribute('data-size', size)
    for name,value in [('start','normal'),('center','center'),('end','flex-end')]:
        page.locator('#demo-page-align').select_option(name)
        if name!='start':
            expect(page.locator('.lab-pagination')).to_have_css('justify-content', value)


def list_group(page, base):
    selector = page.locator('[data-ui-variant]')
    items = page.locator('.ui-list-variants')
    for variant in ['basic', 'active', 'flush', 'badge', 'background', 'links']:
        selector.select_option(variant)
        expect(items).to_have_attribute('data-ui-variant-target', variant)
        expect(items.locator('li')).to_have_count(3)
    selector.select_option('active')
    page.locator('[data-ui-item="1"]').press('Enter')
    current = items.locator('[aria-current=true]')
    expect(current).to_contain_text('Operações')
    expect(current).to_have_css('font-weight', '700')
    expect(page.locator('#ui-group-content')).to_contain_text('Operações')
    selector.select_option('badge')
    expect(items.locator('.badge')).to_have_text(['1','2','3'])
    selector.select_option('links')
    follow(page, base, items.get_by_role('link', name='Operações'), 'chamados-cards')


def avatar(page, _):
    types = page.get_by_role('list', name='Formatos de avatar')
    expect(types.locator('[data-avatar]')).to_have_count(7)
    assert types.locator('[data-avatar=content] img').evaluate('el=>el.decode().then(()=>el.naturalWidth>0)')
    group = page.locator('#ui-avatar-group')
    size = page.locator('#ui-avatar-size')
    widths=[]
    for value in ['small','medium','large','xl','2xl','3xl','4xl','5xl']:
        size.select_option(value)
        widths.append(group.locator('.ui-avatar').first.bounding_box()['width'])
    assert all(a<b for a,b in zip(widths,widths[1:])),widths
    size.select_option('medium')
    page.locator('[data-ui-variant]').select_option('dense')
    expect(group).to_have_attribute('data-ui-variant-target', 'dense')
    assert group.locator('li').nth(1).evaluate("el=>parseFloat(getComputedStyle(el).marginInlineStart)<0")


def skeleton(page, _):
    area = page.locator('#ui-skeleton-area')
    start = page.locator('#ui-skeleton-start')
    page.locator('#ui-skeleton-content').select_option('card')
    page.locator('#ui-skeleton-motion').check()
    start.press('Enter')
    expect(area).to_have_attribute('aria-busy', 'true')
    expect(area.locator('.ui-skeleton-photo')).to_be_visible()
    for width in ['100','75','50']:
        page.locator('[data-ui-variant]').select_option(width)
        expect(area).to_have_attribute('data-ui-variant-target', width)
    for color in ['neutral','accent','secondary','success','danger','warning','info','light','dark']:
        page.locator('#ui-skeleton-color').select_option(color)
        expect(area).to_have_attribute('data-color', color)
    for size in ['regular','small','large','extra-small']:
        page.locator('#ui-skeleton-size').select_option(size)
        expect(area).to_have_attribute('data-size', size)
    expect(area.locator('.ui-skeleton')).to_have_css('animation-name', 'ui-placeholder-pulse')
    page.locator('#ui-skeleton-effect').select_option('wave')
    expect(area.locator('.ui-skeleton')).to_have_css('animation-name', 'ui-placeholder-wave')
    page.clock.fast_forward(1000)
    expect(area.locator('figure')).to_be_visible()
    expect(area).not_to_have_attribute('aria-busy')
    page.locator('#ui-skeleton-content').select_option('lines')
    start.press('Enter')
    page.clock.fast_forward(1000)
    expect(area).to_contain_text('3 registros carregados')


def swiper(page, _):
    carousel = page.locator('.ui-carousel')
    mode = page.locator('[data-ui-variant]')
    status = carousel.get_by_role('status')
    slide = carousel.locator('#ui-slide')
    expect(carousel.locator('[data-slide-index]')).to_have_count(3)
    carousel.locator('[data-slide-index="2"]').press('Enter')
    expect(status).to_contain_text('Slide 3')
    mode.select_option('default')
    expect(carousel.locator('#ui-carousel-positions')).to_be_hidden()
    carousel.get_by_role('button',name='Próximo').press('Enter')
    expect(status).to_contain_text('Slide 1')
    mode.select_option('dots')
    expect(carousel.locator('#ui-carousel-next')).to_be_hidden()
    expect(carousel.locator('[data-slide-index]')).to_have_count(3)
    mode.select_option('swipe')
    expect(carousel.locator('#ui-carousel-positions')).to_be_hidden()
    slide.press('ArrowRight')
    expect(status).to_contain_text('Slide 2')
    slide.scroll_into_view_if_needed()
    bounds=slide.bounding_box()
    cdp=page.context.new_cdp_session(page)
    try:
        for kind,fraction in [('touchStart',.75),('touchMove',.25),('touchEnd',None)]:
            points=[] if fraction is None else [{'x':bounds['x']+bounds['width']*fraction,'y':bounds['y']+15}]
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    finally:
        cdp.detach()
    expect(status).to_contain_text('Slide 3')
    mode.select_option('continuous')
    expect(carousel.locator('#ui-carousel-positions')).to_be_hidden()
    expect(carousel.get_by_role('button',name='Parar rotação')).to_be_visible()
    page.clock.fast_forward(3100)
    expect(status).to_contain_text('Slide 1')
    carousel.get_by_role('button',name='Parar rotação').press('Enter')
    page.clock.fast_forward(3300)
    expect(status).to_contain_text('Slide 1')


def tree(page, _):
    mode = page.locator('#demo-tree-mode')
    root = page.locator('.lab-tree')
    for value in ['basic','stripe','select','combined']:
        mode.select_option(value)
        expect(root).to_have_attribute('data-mode', value)
        if value in ['basic','stripe']:
            expect(root.get_by_role('checkbox')).to_have_count(0)
    page.get_by_role('button',name='Expandir tudo').press('Enter')
    expect(root.locator('details[open]')).to_have_count(3)
    forms = root.get_by_role('checkbox',name='Selecionar Formulários',exact=True)
    fields = root.get_by_role('checkbox',name='Selecionar Controles de formulário',exact=True)
    wizard = root.get_by_role('checkbox',name='Selecionar Formulário em etapas',exact=True)
    branch = root.get_by_role('checkbox', name='Selecionar Biblioteca',exact=True)
    forms.check()
    expect(fields).to_be_checked()
    expect(wizard).to_be_checked()
    assert branch.evaluate('el=>el.indeterminate')
    fields.uncheck()
    assert forms.evaluate('el=>el.indeterminate')
    branch.check()
    expect(fields).to_be_checked()
    page.get_by_role('button',name='Recolher tudo').press('Enter')
    expect(root.locator('details[open]')).to_have_count(0)


CASES = {
    'documentation/getting-started': ('#/documentacao', getting_started),
    'documentation/customization/configuration': ('#/guia-configuracao', configuration),
    'documentation/customization/dark-mode': ('#/guia-tema-escuro', dark_mode),
    'documentation/customization/plugin': ('#/guia-plugins', plugins),
    'documentation/customization/styling': ('#/guia-estilos', styling),
    'documentation/design-file': ('#/guia-design', design),
    'documentation/faq': ('#/faq', faq),
    'pages/faq/faq-basic': ('#/faq-simples', faq_basic),
    'pages/faq/faq-accordion': ('#/faq-acordeao', faq_accordion),
    'documentation/gulp': ('#/guia-build', build_guide),
    'changelog': ('#/historico-versoes', history),
    'pages/errors/404': ('#/erro-404', missing_page),
    'pages/errors/500': ('#/erro-500', server_error),
    'modules/components/pagination': ('#/paginacao', pagination),
    'modules/components/list-group': ('#/lista-grupo', list_group),
    'modules/components/pictures/avatar': ('#/avatar', avatar),
    'modules/components/placeholder': ('#/esqueleto', skeleton),
    'modules/components/carousel/swiper': ('#/carrossel-toque', swiper),
    'modules/components/treeview': ('#/arvore', tree),
}


def main():
    evidence = defaultdict(list)
    with ThreadingHTTPServer(('127.0.0.1', 0), BuildHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = launch_chromium(playwright)
        base = f'http://127.0.0.1:{server.server_port}/'
        for width,height in [(390,844),(1440,900)]:
            for theme in ['light','dark']:
                for reference,(route,audit) in CASES.items():
                    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=True)
                    page.context.grant_permissions(['clipboard-read','clipboard-write'])
                    page.add_init_script(f"if(!localStorage.getItem('library-theme-mode')) localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                    errors = []
                    page.on('pageerror',lambda error:errors.append(str(error)))
                    try:
                        if audit in [skeleton,swiper]:
                            page.clock.install()
                        page.goto(base+route)
                        expect(page.locator('#library-view h1')).to_be_visible()
                        assert page.locator('body').evaluate("el=>el.classList.contains('dark')") == (theme=='dark')
                        audit(page,base)
                        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
                        violations=page.evaluate("async()=> (await axe.run('#library-view')).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])")
                        assert not violations, violations
                        assert not errors,errors
                    except Exception as error:
                        raise AssertionError(f'{reference}, {width}×{height}, {theme}') from error
                    finally:
                        page.close()
                    evidence[reference].append({'width':width,'height':height,'theme':theme})
                print(f'{width}×{height}, {theme}: {len(CASES)} páginas passaram',flush=True)
        browser.close()
    results={id:{'route':route,'scenarios':evidence[id]} for id,(route,_) in CASES.items()}
    Path('reports/equivalencia-integral-paginas.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')


if __name__ == '__main__':
    main()
