from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


DEMOS = (
    ('layout-combinado', 'combined'),
    ('layout-topo-duplo', 'double'),
    ('layout-topo', 'horizontal'),
    ('layout-vertical', 'vertical'),
    ('layout-vertical-card', 'card'),
    ('layout-vertical-invertido', 'inverted'),
    ('layout-vertical-destaque', 'accent'),
)


def open_and_return(page, link, source, target):
    link.press('Enter')
    expect(page).to_have_url(target)
    expect(page.locator('#library-view h1')).to_be_focused()
    page.go_back()
    expect(page).to_have_url(source)
    expect(page.locator('#library-view h1')).to_be_focused()


def horizontal(page, view, base, source):
    nav = view.get_by_role('navigation', name='Exemplo de navegação horizontal')
    labels = ('Visão do dia', 'Tarefas em andamento', 'Agenda de atendimento')
    links = nav.get_by_role('link')
    expect(links).to_have_text(list(labels))
    bounds = nav.bounding_box()
    content = view.get_by_role('heading', name='Visão do dia', exact=True).bounding_box()
    assert content['y'] >= bounds['y'] + bounds['height']
    assert view.locator('.lab-nav-aside').count() == 0
    links.first.focus()
    for link in links.all()[1:]:
        page.keyboard.press('Tab')
        expect(link).to_be_focused()
    for label, destination in zip(labels, ('operacoes', 'kanban', 'calendario')):
        open_and_return(page, nav.get_by_role('link', name=label), source, base+destination)
        expect(links).to_have_text(list(labels))


def navigation(page, view, base, source, variant):
    root = view.locator('.lab-navigation-' + variant)
    top = root.locator('.lab-nav-top')
    sidebar = root.locator('.lab-nav-aside')
    section = root.locator('.lab-nav-content')
    upper = root.get_by_role('group', name='Escolher seção superior')
    lateral = root.get_by_role('group', name='Escolher seção lateral')
    if variant in ('combined', 'double'):
        expect(top).to_be_visible()
        expect(upper.get_by_role('button', name='Operações')).to_have_attribute('aria-pressed','true')
    else:
        expect(top).to_have_count(0)

    if variant == 'double':
        expect(sidebar).to_have_count(0)
        second = root.get_by_role('navigation', name='Links da seção')
        expect(second.get_by_role('link', name='Painel operacional')).to_be_visible()
        assert top.bounding_box()['y'] < second.bounding_box()['y'] < section.bounding_box()['y']
        control = upper.get_by_role('button', name='Biblioteca')
        control.press('Enter')
        expect(control).to_have_attribute('aria-pressed','true')
        expect(control).to_be_focused()
        expect(second.get_by_role('link')).to_have_text(['Catálogo','Formulários','Gráficos'])
        open_and_return(page, second.get_by_role('link', name='Formulários'), source, base+'campos')
        expect(second.get_by_role('link', name='Painel operacional')).to_be_visible()
        return

    expect(sidebar).to_be_visible()
    expect(lateral.get_by_role('button')).to_have_text(['Operações','Biblioteca','Administração'])
    expect(lateral.get_by_role('button', name='Operações')).to_have_attribute('aria-pressed','true')
    panel, content = sidebar.bounding_box(), section.bounding_box()
    if page.viewport_size['width'] <= 650:
        assert content['y'] >= panel['y'] + panel['height']
    else:
        assert content['x'] >= panel['x'] + panel['width']
    if variant == 'card':
        assert sidebar.evaluate("(node)=>parseFloat(getComputedStyle(node).borderTopWidth)>0 && parseFloat(getComputedStyle(node).borderTopLeftRadius)>0")
    if variant in ('inverted','accent'):
        background = {'inverted':'rgb(8, 31, 96)', 'accent':'rgb(47, 54, 142)'}[variant]
        expect(sidebar).to_have_css('background-color',background)
        expect(sidebar.locator('strong')).to_have_css('color','rgb(255, 255, 255)')
        assert sidebar.evaluate("(node)=>getComputedStyle(node).backgroundColor !== getComputedStyle(node.closest('.card')).backgroundColor")

    control = lateral.get_by_role('button', name='Biblioteca')
    control.press('Space')
    expect(control).to_have_attribute('aria-pressed','true')
    expect(control).to_be_focused()
    expect(lateral.get_by_role('button', name='Operações')).to_have_attribute('aria-pressed','false')
    expect(section.get_by_role('heading')).to_have_text('Biblioteca')
    expect(section.get_by_role('link')).to_have_text(['Catálogo','Formulários','Gráficos'])
    if variant == 'combined':
        expect(upper.get_by_role('button', name='Biblioteca')).to_have_attribute('aria-pressed','true')
        admin = upper.get_by_role('button', name='Administração')
        admin.press('Enter')
        expect(admin).to_be_focused()
        expect(lateral.get_by_role('button', name='Administração')).to_have_attribute('aria-pressed','true')
        expect(section.get_by_role('link')).to_have_text(['Preferências','Documentação','Templates'])
        open_and_return(page, section.get_by_role('link', name='Preferências'), source, base+'preferencias')
    else:
        open_and_return(page, section.get_by_role('link', name='Formulários'), source, base+'campos')
    expect(section.get_by_role('heading')).to_have_text('Operações')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0), QuietHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = launch_chromium(playwright)
        base = f'http://127.0.0.1:{server.server_port}/dist/#/'
        for width, height in ((1440,900), (390,844)):
            for theme in ('light', 'dark'):
                page = browser.new_page(viewport={'width':width,'height':height})
                try:
                    page.set_default_timeout(5000)
                    page.add_init_script(f"localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                    view = page.locator('#library-view')
                    for route, variant in DEMOS:
                        source = base + route
                        page.goto(source)
                        expect(view.locator('h1')).to_be_visible()
                        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), route
                        if variant == 'horizontal':
                            horizontal(page, view, base, source)
                        else:
                            navigation(page, view, base, source, variant)
                    print(width, theme, '7 demonstrações OK', flush=True)
                finally:
                    page.close()
