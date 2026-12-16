from playwright.sync_api import expect


def verify_error_and_misc_pages(page, base):
    def open_app(slug):
        page.goto(base + '#/' + slug)
        app = page.frame_locator(f'.app-{slug}-app')
        expect(app.locator('main[data-navigation-page-ready]')).to_be_visible()
        return app

    missing = open_app('erro-404')
    expect(missing.get_by_text('A página que você procura não foi encontrada.')).to_be_visible()
    missing.get_by_role('link', name='Voltar ao início').press('Enter')
    expect(page).to_have_url(base + '#inicio')

    error = open_app('erro-500')
    error.get_by_role('button', name='Tentar novamente').press('Enter')
    expect(error.get_by_role('status')).to_contain_text('falha simulada')

    associations = open_app('associacoes')
    association = associations.get_by_role('button', name='Apple',exact=True)
    association.press('Enter')
    expect(association).to_have_attribute('aria-pressed','true')
    page.reload()
    expect(association).to_have_attribute('aria-pressed','true')
    association.press('Enter')
    expect(association).to_have_attribute('aria-pressed','false')

    invites = open_app('convites')
    email = invites.get_by_role('textbox', name='E-mail do convite')
    email.fill('teste@example.test')
    submit = invites.get_by_role('button', name='Enviar convite')
    submit.press('Enter')
    expect(invites.locator('#convites-registrados')).to_contain_text('teste@example.test')
    email.fill('teste@example.test')
    submit.press('Enter')
    expect(invites.get_by_role('status')).to_have_text('Este convite já está registrado.')
    invites.get_by_role('button', name='Copiar link',exact=True).press('Enter')
    dialog = invites.get_by_role('dialog', name='Link de convite')
    expect(dialog.get_by_role('textbox')).to_have_value(base+'#/convites')
    dialog.get_by_role('button', name='Copiar',exact=True).press('Enter')
    expect(dialog.get_by_role('status')).to_contain_text('Link')
    dialog.get_by_role('button', name='Fechar').press('Enter')
    expect(dialog).to_be_hidden()

    privacy = open_app('privacidade')
    toc = privacy.get_by_role('navigation', name='Índice da privacidade')
    toc.get_by_role('link', name='Regras de uso').press('Enter')
    expect(privacy.get_by_role('heading', name='Regras de uso')).to_be_focused()
    expect(toc.get_by_role('link', name='Regras de uso')).to_have_attribute('aria-current','location')


def verify_reference_layouts(page, base):
    page.set_viewport_size({'width':1897,'height':954})
    page.goto(base)
    for variant,label in (
        ('vertical','Layout com menu vertical'),
        ('topo','Navegação horizontal'),
        ('topo-duplo','Layout com barra superior dupla'),
        ('combinado','Layout com menu combinado'),
    ):
        sidebar=page.locator('#sidebar nav')
        top=page.locator('#layout-navigation')
        navigation=top if top.is_visible() else sidebar
        pages_menu=navigation.locator('summary').filter(has_text='Páginas')
        if pages_menu.count() and pages_menu.locator('..').get_attribute('open') is None:
            pages_menu.press('Enter')
        layouts=navigation.locator('summary').filter(has_text='Layouts')
        if layouts.count() and layouts.locator('..').get_attribute('open') is None:
            layouts.press('Enter')
        before=page.evaluate('performance.timeOrigin')
        with page.expect_navigation(wait_until='domcontentloaded'):
            navigation.get_by_role('link',name=label,exact=True).press('Enter')
        assert page.evaluate('performance.timeOrigin') != before
        expect(page.locator('body')).to_have_attribute('data-site-layout',variant)
        if variant=='vertical':
            expect(page.locator('#layout-navigation')).to_be_hidden()
        else:
            expect(page.locator('#layout-navigation')).to_be_visible()
        if variant in ('vertical','combinado'):
            expect(page.locator('#sidebar')).to_be_visible()
        else:
            expect(page.locator('#sidebar')).to_be_hidden()
        assert page.locator('main > header').count()==1
        dashboard=page.frame_locator('.default-dashboard')
        expect(dashboard.locator('.echart-bar-weekly-sales canvas').first).to_be_visible()
        assert dashboard.locator('nav').count()==0
        header=page.locator('main > header')
        content=dashboard.locator('#falcon-default > .row').first.locator('.card').first
        assert abs(content.bounding_box()['x']-header.bounding_box()['x']) < 2
        expected_width=1198 if variant in ('vertical','combinado') else 1448
        assert abs(header.bounding_box()['width']-expected_width) < 2
        if variant!='vertical':
            modules=top.locator('details[data-mega-group="Módulos"]')
            modules.locator('summary').press('Enter')
            panel=modules.locator('.layout-mega')
            expect(panel).to_be_visible()
            expect(panel.locator('.layout-mega-column')).to_have_count(4)
            assert abs(panel.bounding_box()['width']-850) < 2
            expect(panel.get_by_role('link',name='Acordeão')).to_be_visible()
            expect(panel.get_by_role('link',name='Leaflet')).to_be_visible()
            page.keyboard.press('Escape')
            expect(panel).to_be_hidden()
        if variant=='combinado':
            expect(sidebar.get_by_role('link',name='Calendário',exact=True)).to_be_visible()
            expect(sidebar.get_by_text('Layouts',exact=True)).to_be_visible()


    page.goto(base+'?layout=combinado#/catalogo')
    expect(page.locator('#library-view h1')).to_be_visible()
    expect(page.locator('body')).to_have_attribute('data-site-layout','combinado')
    page.reload()
    expect(page.locator('body')).to_have_attribute('data-site-layout','combinado')
    page.goto(base+'#/catalogo')
    expect(page.locator('body')).to_have_attribute('data-site-layout','combinado')
    page.locator('#theme').press('Enter')
    expect(page.locator('body.dark')).to_have_count(1)
    page.set_viewport_size({'width':390,'height':844})
    expect(page.locator('#layout-navigation')).to_be_hidden()
    toggle=page.locator('#menu')
    toggle.press('Enter')
    expect(toggle).to_have_attribute('aria-expanded','true')
    expect(page.locator('#sidebar nav').get_by_text('Layouts',exact=True)).to_be_visible()
    page.keyboard.press('Escape')
    expect(toggle).to_have_attribute('aria-expanded','false')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    for variant in ('topo','topo-duplo'):
        page.goto(base+'#/layout-'+variant)
        expect(page.locator('body')).to_have_attribute('data-site-layout',variant)
        expect(page.locator('#sidebar')).to_be_hidden()
        expect(page.locator('#layout-navigation')).to_be_hidden()
        expect(toggle).to_have_attribute('aria-controls','layout-navigation')
        toggle.press('Enter')
        expect(page.locator('#layout-navigation')).to_be_visible()
        page.keyboard.press('Escape')
        expect(page.locator('#layout-navigation')).to_be_hidden()
