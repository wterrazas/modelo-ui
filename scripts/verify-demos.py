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
        open_for_layout(page,view)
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
        open_for_layout(page,view)
        expect(second.get_by_role('link', name='Formulários')).to_have_attribute('aria-current','page')
        expect(control).to_have_attribute('aria-pressed','true')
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
    open_for_layout(page,view)
    expect(section.get_by_role('heading')).to_have_text('Operações')


def open_for_layout(page, view):
    if page.viewport_size['width'] <= 650:
        view.locator('#lab-nav-toggle').press('Enter')


def close_demonstration(page, view, base, source, variant):
    page.goto(source)
    page.reload()
    panel = view.get_by_role('heading',name='Painel da demonstração')
    expect(panel).to_be_visible()
    toggle = view.locator('#lab-nav-toggle')
    preview = view.locator('#lab-nav-preview')
    narrow = page.viewport_size['width'] <= 650
    expect(toggle).to_have_attribute('aria-expanded','false' if narrow else 'true')
    if narrow:
        expect(preview).to_be_hidden()
        toggle.press('Enter')
    expect(preview).to_be_visible()

    if variant == 'double':
        preview.get_by_role('button',name='Operações').press('Enter')
        field = preview.get_by_role('searchbox',name='Filtrar destinos')
        links = preview.get_by_role('navigation',name='Links da seção')
        field.fill('chamados')
        expect(links.get_by_role('link')).to_have_text(['Fila de chamados'])
        field.fill('inexistente')
        expect(links).to_contain_text('Nenhum destino encontrado.')
        field.fill('')
        expect(links.get_by_role('link')).to_have_count(3)
        preview.get_by_role('button',name='Biblioteca').press('Enter')
        expect(links.get_by_role('link')).to_have_text(['Catálogo','Formulários','Gráficos'])
        field.fill('formul')
        open_and_return(page, links.get_by_role('link',name='Formulários'), source, base+'campos')
        if narrow:
            toggle.press('Enter')
        expect(field).to_have_value('formul')
        expect(links.get_by_role('link')).to_have_text(['Formulários'])
        expect(links.get_by_role('link')).to_have_attribute('aria-current','page')
        expect(view.locator('#lab-demo-context')).to_have_text('Seção selecionada: Biblioteca.')
    else:
        menus = preview.locator('.lab-demo-groups')
        expect(menus).to_have_count(2 if variant=='combined' else 1)
        if variant=='combined':
            top_group=menus.first.locator('summary').filter(has_text='Administração')
            top_group.press('Enter')
            expect(menus.first.get_by_role('link',name='Preferências')).to_be_visible()
            expect(preview.get_by_role('group',name='Escolher seção lateral').get_by_role('button',name='Administração')).to_have_attribute('aria-pressed','true')
        group=menus.last.locator('summary').filter(has_text='Biblioteca')
        group.press('Enter')
        expect(group).to_be_focused()
        subgroup=menus.last.get_by_role('link',name='Formulários')
        expect(subgroup).to_be_visible()
        page.keyboard.press('Tab')
        expect(menus.last.get_by_role('link',name='Catálogo')).to_be_focused()
        open_and_return(page, subgroup, source, base+'campos')
        if narrow:
            toggle.press('Enter')
        for menu in menus.all():
            expect(menu.get_by_role('link',name='Formulários')).to_have_attribute('aria-current','page')
        expect(view.locator('#lab-demo-context')).to_have_text('Seção selecionada: Biblioteca.')

        if variant in ('inverted','accent'):
            # Exercise normal, expanded, and current destinations while measuring actual text contrast.
            contrast = r"""node => {
              const luminance = rgb => {
                const channels = rgb.match(/\d+(?:\.\d+)?/g).slice(0,3)
                  .map(value => Number(value)/255)
                  .map(value => value <= .04045 ? value/12.92 : ((value+.055)/1.055)**2.4);
                return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
              };
              let background = node;
              while (getComputedStyle(background).backgroundColor==='rgba(0, 0, 0, 0)') background=background.parentElement;
              const values=[luminance(getComputedStyle(node).color),luminance(getComputedStyle(background).backgroundColor)];
              return (Math.max(...values)+.05)/(Math.min(...values)+.05);
            }"""
            aside = preview.locator('.lab-nav-aside')
            for locator in (
                aside.locator('summary').first,
                group,
                subgroup,
                aside.get_by_role('link',name='Catálogo'),
            ):
                locator.focus()
                expect(locator).to_be_focused()
                assert locator.evaluate(contrast) >= 4.5
                assert locator.evaluate("node => getComputedStyle(node).outlineStyle==='solid' && parseFloat(getComputedStyle(node).outlineWidth)>=2")

        if variant == 'card':
            aside=preview.locator('.lab-nav-aside')
            for summary in menus.last.locator('details > summary').all():
                if not summary.evaluate("node => node.parentElement.open"):
                    summary.press('Enter')
            assert aside.evaluate('node => node.scrollHeight > node.clientHeight')
            last=menus.last.get_by_role('link',name='Templates')
            last.focus()
            expect(last).to_be_focused()
            page.wait_for_function("document.querySelector('.lab-nav-aside').scrollTop > 0")
            old_size=page.viewport_size
            try:
                page.set_viewport_size({'width':760,'height':old_size['height']})
                expect(preview).to_be_visible()
                last.focus()
                expect(last).to_be_focused()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            finally:
                page.set_viewport_size(old_size)
            if narrow:
                expect(preview).to_be_hidden()
                toggle.press('Enter')

    expect(view.locator('#lab-demo-context')).to_have_text("Seção selecionada: Administração." if variant=="card" else "Seção selecionada: Biblioteca.")
    month=view.get_by_label('Mês da receita')
    month.select_option('2')
    expect(view.locator('#widget-revenue-total')).to_contain_text('Março')
    previous=view.get_by_role('checkbox',name='Mês anterior')
    previous.press('Space')
    expect(view.get_by_role('columnheader',name='Mês anterior')).to_have_count(0)
    expect(view.get_by_role('columnheader',name='Mês selecionado')).to_be_visible()
    toggle.focus()
    page.keyboard.press('Tab')
    page.keyboard.press('Escape')
    expect(preview).to_be_hidden()
    expect(toggle).to_be_focused()
    expect(panel).to_be_visible()
    expect(month).to_have_value('2')
    toggle.press('Enter')
    expect(preview).to_be_visible()
    toggle.press('Space')
    expect(preview).to_be_hidden()
    link=view.get_by_role('link',name='Abrir painel de operações')
    open_and_return(page, link, source, base+'operacoes')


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
                        open_for_layout(page,view)
                        if variant == 'horizontal':
                            horizontal(page, view, base, source)
                        else:
                            navigation(page, view, base, source, variant)
                        close_demonstration(page,view,base,source,variant)
                    print(width, theme, '7 demonstrações OK', flush=True)
                finally:
                    page.close()
