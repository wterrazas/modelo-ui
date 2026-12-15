from playwright.sync_api import expect


def verify_reference_authentication(page, base):
    password = 'SenhaFicticia-123'

    def open_app(slug):
        page.goto(base + '#/' + slug)
        app = page.frame_locator(f'.app-{slug}-app')
        expect(app.locator('html')).to_have_attribute('data-styles', 'ready')
        expect(app.locator('main[data-auth-ready]')).to_be_visible()
        return app

    def fill_passwords(app, other):
        form = app.locator('form')
        form.locator('input[type="password"]').first.fill(password)
        confirmation = form.locator('[data-auth-confirm]')
        confirmation.fill(other)
        return form, confirmation

    for suffix in ('', '-card', '-split'):
        login = open_app('login' + suffix)
        form = login.locator('form')
        form.locator('input[type="email"]').fill('teste@example.test')
        form.locator('input[type="password"]').fill(password)
        form.get_by_role('button', name='Entrar', exact=True).press('Enter')
        expect(form.get_by_role('status')).to_contain_text('Sessão demonstrativa ativa')
        form.get_by_role('link', name='Bloquear sessão').press('Enter')
        locked = page.frame_locator('.app-bloqueio' + suffix + '-app')
        locked.locator('input[type="password"]').fill(password)
        locked.locator('form button[type="submit"]').press('Enter')
        locked.get_by_role('link', name='Encerrar sessão').press('Enter')
        signed_out = page.frame_locator('.app-sessao' + suffix + '-app')
        expect(signed_out.get_by_text('Sua sessão demonstrativa foi encerrada.', exact=False)).to_be_visible()

        registration = open_app('registro' + suffix)
        form, confirmation = fill_passwords(registration, 'OutraSenha-123')
        form.locator('input[type="text"]').fill('Pessoa de Teste')
        form.locator('input[type="email"]').fill('teste@example.test')
        form.get_by_role('checkbox').check()
        submit = form.locator('button[type="submit"]')
        submit.press('Enter')
        assert confirmation.evaluate('field=>field.validity.customError')
        confirmation.fill(password)
        submit.press('Enter')
        form.get_by_role('link', name='Confirmar e-mail').press('Enter')
        mail = page.frame_locator('.app-confirmacao-email' + suffix + '-app')
        mail.get_by_role('button', name='Confirmar e-mail').press('Enter')
        expect(mail.get_by_role('status')).to_have_text('Endereço fictício confirmado.')

        recovery = open_app('recuperacao' + suffix)
        recovery.locator('input[type="email"]').fill('teste@example.test')
        recovery.get_by_role('button', name='Enviar link de redefinição').press('Enter')
        recovery.get_by_role('link', name='Abrir redefinição de senha').press('Enter')
        reset = page.frame_locator('.app-redefinicao' + suffix + '-app')
        form, _ = fill_passwords(reset, password)
        form.get_by_role('button', name='Salvar senha').press('Enter')
        expect(form.get_by_role('status')).to_contain_text('Redefinição demonstrativa concluída')
        assert page.evaluate("""secret => [localStorage,sessionStorage].every(store =>
            Object.values(store).every(value => !value.includes(secret)))""",password)

    modal = open_app('login-modal')
    expect(page.get_by_role('dialog', name='Cadastro demonstrativo')).to_be_visible()
    form, confirmation = fill_passwords(modal, password)
    form.get_by_label('Nome', exact=True).fill('Pessoa de Teste')
    form.locator('input[type="email"]').fill('teste@example.test')
    form.get_by_role('checkbox').check()
    confirmation.press('Enter')
    expect(form.get_by_role('status')).to_contain_text('Cadastro demonstrativo concluído')
    modal.get_by_role('button', name='Fechar').press('Escape')
    expect(page.get_by_role('dialog', name='Cadastro demonstrativo')).to_be_hidden()
    expect(page.get_by_role('button', name='Abrir cadastro')).to_be_focused()


def verify_reference_auth_wizard(page, base):
    page.goto(base + '#/wizard')
    app = page.frame_locator('.app-wizard-app')
    expect(app.locator('main[data-auth-ready]')).to_be_visible()
    advance = app.get_by_role('button', name='Avançar')
    advance.press('Enter')
    expect(app.get_by_role('button', name='Conta', exact=True)).to_have_attribute('aria-current','step')
    app.locator('#bootstrap-wizard-wizard-email').fill('teste@example.test')
    app.locator('[data-wizard-password]').fill('SenhaFicticia-123')
    app.locator('[data-auth-confirm]').fill('Diferente-123')
    app.locator('input[name="terms"]').check()
    advance.press('Enter')
    assert app.locator('[data-auth-confirm]').evaluate('field=>field.validity.customError')
    app.locator('[data-auth-confirm]').fill('SenhaFicticia-123')
    advance.press('Enter')
    expect(app.get_by_role('button', name='Perfil', exact=True)).to_have_attribute('aria-current','step')
    app.get_by_role('button', name='Voltar').press('Enter')
    expect(app.get_by_role('button', name='Conta', exact=True)).to_have_attribute('aria-current','step')
    advance.press('Enter')
    advance.press('Enter')
    expect(app.locator('#bootstrap-wizard-card-number')).to_have_attribute('readonly','')
    advance.press('Enter')
    expect(app.get_by_text('Sua conta demonstrativa está pronta!')).to_be_visible()
    app.get_by_role('link', name='Recomeçar').press('Enter')
    expect(app.locator('#bootstrap-wizard-wizard-email')).to_have_value('')
