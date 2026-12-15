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
    page.set_viewport_size({'width':1440,'height':900})
    for variant in ('vertical','topo','topo-duplo','combinado'):
        slug = 'layout-' + variant
        page.goto(base + '#/' + slug)
        app = page.frame_locator(f'.app-{slug}-app')
        expect(app.locator('[data-layout-ready]')).to_be_visible()
        expect(app.locator('.echart-bar-weekly-sales canvas').first).to_be_visible()
        if variant in ('vertical','combinado'):
            expect(app.locator('#layout-side')).to_be_visible()
        else:
            expect(app.locator('#layout-side')).to_be_hidden()
        if variant!='vertical':
            expect(app.locator('#layout-top')).to_be_visible()
        else:
            expect(app.locator('#layout-top')).to_be_hidden()

    app.locator('#layout-top').get_by_text('Painéis',exact=True).press('Enter')
    expect(app.locator('#layout-top a[href="../#/operacoes"]')).to_be_visible()

    page.set_viewport_size({'width':390,'height':844})
    expect(app.locator('#layout-top')).to_be_hidden()
    toggle = app.get_by_role('button', name='Alternar menu')
    toggle.press('Enter')
    expect(app.locator('#layout-side')).to_be_visible()
    toggle.press('Escape')
    expect(app.locator('#layout-side')).to_be_hidden()

    app.get_by_label('Alternar tema',exact=True).press('Enter')
    app.get_by_role('button', name='Escuro',exact=True).press('Enter')
    expect(app.locator('html')).to_have_attribute('data-bs-theme','dark')
