from playwright.sync_api import expect


def verify_user_pages(page, base):
    def open_app(slug):
        page.goto(base + '#/' + slug)
        app = page.frame_locator(f'.app-{slug}-app')
        expect(app.locator('main[data-user-pages-ready]')).to_be_visible()
        return app

    settings = open_app('preferencias')
    settings.get_by_label('Nome', exact=True).fill('Camila')
    settings.get_by_label('Sobrenome', exact=True).fill('Lima')
    settings.get_by_role('button', name='Atualizar', exact=True).press('Enter')
    expect(settings.get_by_role('status')).to_contain_text('Perfil demonstrativo atualizado')
    settings.locator('#only-me').check()
    settings.get_by_role('link', name='Adicionar experiência').press('Enter')
    settings.get_by_label('Empresa', exact=True).fill('Equipe de teste')
    settings.get_by_label('Cargo', exact=True).fill('Analista')
    settings.locator('#experience-form1').get_by_role('button', name='Salvar').press('Enter')
    expect(settings.get_by_text('Equipe de teste · Analista',exact=True)).to_be_visible()

    profile = open_app('perfil')
    expect(profile.get_by_role('heading', name='Camila Lima')).to_be_visible()
    follow = profile.locator('[data-profile-follow]')
    follow.press('Enter')
    expect(follow).to_have_attribute('aria-pressed', 'false')
    page.reload()
    expect(follow).to_have_attribute('aria-pressed', 'false')
    settings = open_app('preferencias')
    expect(settings.locator('#only-me')).to_be_checked()

    pricing = open_app('precos')
    annual = pricing.get_by_role('checkbox', name='Cobrança anual')
    expect(annual).to_be_checked()
    annual.press('Space')
    expect(pricing.locator('[data-plan-period]').first).to_have_text('/ mês')
    pricing.get_by_role('button', name='Escolher Empresarial').press('Enter')
    expect(pricing.get_by_role('status')).to_contain_text('Plano selecionado')

    comparison = open_app('planos-comparacao')
    comparison.get_by_role('checkbox', name='Cobrança anual').press('Space')
    expect(comparison.locator('[data-plan-period]').first).to_have_text('/ ano')

    faq = open_app('faq-simples')
    faq.get_by_role('button', name='Sim',exact=True).press('Enter')
    expect(faq.get_by_role('status')).to_contain_text('Obrigado pela avaliação')

    categories = open_app('faq-categorias')
    categories.get_by_role('button', name='Fazer uma pergunta').press('Enter')
    dialog = categories.get_by_role('dialog', name='Envie sua pergunta')
    dialog.get_by_label('Nome',exact=True).fill('Pessoa de teste')
    dialog.get_by_label('E-mail').fill('teste@example.test')
    dialog.get_by_label('Pergunta').fill('Como funciona este exemplo?')
    dialog.get_by_role('button', name='Enviar').press('Enter')
    expect(dialog.get_by_role('status')).to_have_text('Pergunta recebida na demonstração.')

    accordion = open_app('faq-acordeao')
    control = accordion.get_by_role('button', name='Quanto tempo demoram os repasses?')
    control.press('Enter')
    expect(control).to_have_attribute('aria-expanded','true')
    expect(accordion.locator('#collapseFaqAccordion1')).to_contain_text('até dois dias')
