from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def auth_flows(page, base, variant):
    suffix = '' if variant == 'simple' else '-' + variant
    auth = page.locator('.library-auth')
    result = page.locator('#auth-result')
    email = page.get_by_label('E-mail fictício', exact=True)
    password = page.get_by_label('Senha fictícia', exact=True)
    repeated = page.get_by_label('Repita a senha fictícia', exact=True)
    reveal = page.get_by_role('checkbox', name='Mostrar senha fictícia')
    credentials = 'Exemplo123!'

    def route(name):
        return base + name + suffix

    def visit(name):
        page.goto(route(name))
        layout()

    def layout():
        expect(auth).to_be_visible()
        expect(page.locator('.library-auth-' + variant)).to_have_count(1)
        heading = auth.get_by_role('heading').last
        expect(heading).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        cards = auth.locator(':scope > .card')
        if variant == 'split':
            expect(cards).to_have_count(2)
            context, main = [card.bounding_box() for card in cards.all()]
            if page.viewport_size['width'] < 500:
                assert main['y'] > context['y']
            else:
                assert main['x'] > context['x']
        else:
            expect(cards).to_have_count(1)
            width = cards.first.bounding_box()['width']
            assert 0 < width <= 480
            bounds = auth.evaluate("""element => {
                const box = element.getBoundingClientRect();
                const parent = element.parentElement.getBoundingClientRect();
                return [box.left + box.width / 2, parent.left + parent.width / 2];
            }""")
            assert abs(bounds[0]-bounds[1]) < 2

    def submit(name):
        auth.get_by_role('button', name=name, exact=True).press('Enter')

    def follow(label, target):
        auth.get_by_role('link', name=label, exact=True).press('Enter')
        expect(page).to_have_url(route(target))
        expect(page.locator('#library-view h1')).to_be_focused()

    def invalid(field, reason, action):
        submit(action)
        expect(field).to_be_focused()
        assert field.evaluate('(input, reason) => input.validity[reason]', reason)

    def successful_auth():
        email.fill('pessoa@example.test')
        password.fill(credentials)
        submit('Simular acesso')
        expect(page).to_have_url(route('sessao'))
        expect(auth).to_contain_text('Sessão ativa')

    def strength_and_confirmation(action):
        expect(password).to_be_visible()
        expect(repeated).to_be_visible()
        password.fill(credentials)
        repeated.fill('Diferente123!')
        invalid(repeated, 'customError', action)
        reveal.press('Space')
        expect(password).to_have_attribute('type','text')
        expect(repeated).to_have_attribute('type','text')
        expect(repeated).to_have_value('Diferente123!')
        expect(page.locator('#auth-strength')).to_contain_text('alta')
        password.fill('short')
        expect(page.locator('#auth-strength')).to_have_text('Use ao menos oito caracteres.')
        invalid(password, 'tooShort', action)
        password.fill(credentials)
        repeated.fill(credentials)
        reveal.press('Space')
        expect(password).to_have_attribute('type','password')
        expect(repeated).to_have_attribute('type','password')

    visit('confirmacao-email')
    expect(auth).to_contain_text('A confirmação é simulada nesta tela.')
    submit('Confirmar e-mail')
    expect(result).to_have_text('Endereço fictício confirmado.')
    expect(result).to_be_focused()
    expect(auth.get_by_role('button',name='Confirmar e-mail')).to_be_disabled()
    follow('Voltar ao acesso','login')

    layout()
    email.focus()
    page.keyboard.press('Tab')
    expect(password).to_be_focused()
    invalid(email,'valueMissing','Simular acesso')
    email.fill('pessoa@example.test')
    invalid(password,'valueMissing','Simular acesso')
    email.fill('invalido')
    password.fill(credentials)
    invalid(email,'typeMismatch','Simular acesso')
    reveal.press('Space')
    expect(password).to_have_attribute('type','text')
    expect(password).to_have_value(credentials)
    reveal.press('Space')
    expect(password).to_have_attribute('type','password')
    successful_auth()

    layout()
    page.reload()
    expect(auth).to_contain_text('Sessão ativa')
    follow('Bloquear sessão','bloqueio')
    layout()
    expect(auth).to_contain_text('Pessoa de demonstração')
    expect(auth).to_contain_text('Sessão bloqueada')
    invalid(password,'valueMissing','Simular acesso')
    password.fill('curta')
    invalid(password,'tooShort','Simular acesso')
    reveal.press('Space')
    expect(password).to_have_attribute('type','text')
    expect(password).to_have_value('curta')
    page.reload()
    expect(auth).to_contain_text('Sessão bloqueada')
    page.go_back()
    expect(page).to_have_url(route('sessao'))
    expect(auth).to_contain_text('encerrada')
    expect(auth.get_by_role('button',name='Encerrar sessão')).to_have_count(0)
    page.go_forward()
    expect(auth).to_contain_text('Sessão bloqueada')
    password.fill(credentials)
    submit('Simular acesso')
    expect(page).to_have_url(route('sessao'))
    expect(auth).to_contain_text('Sessão ativa')

    submit('Encerrar sessão')
    expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
    expect(auth.get_by_role('link',name='Bloquear sessão')).to_have_count(0)
    expect(auth.get_by_role('button',name='Encerrar sessão')).to_have_count(0)
    page.reload()
    expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
    follow('Abrir acesso','login')
    successful_auth()
    submit('Encerrar sessão')
    follow('Abrir acesso','login')
    follow('Recuperar acesso','recuperacao')

    layout()
    expect(auth.get_by_role('heading',name='Dados para recuperar acesso')).to_be_visible()
    invalid(email,'valueMissing','Simular recuperação')
    email.fill('invalido')
    invalid(email,'typeMismatch','Simular recuperação')
    email.fill('pessoa@example.test')
    submit('Simular recuperação')
    expect(result).to_have_text('Pedido de recuperação simulado. Nenhum e-mail foi enviado.')
    follow('Abrir redefinição de senha','redefinicao')
    if variant != 'split':
        layout()
        strength_and_confirmation('Simular redefinição')
        submit('Simular redefinição')
        expect(result).to_have_text('Redefinição demonstrativa concluída.')
        expect(password).to_have_value('')
    follow('Acesso','login')
    follow('Cadastro fictício','registro')

    layout()
    name = page.get_by_label('Nome fictício', exact=True)
    invalid(name,'valueMissing','Simular cadastro')
    name.fill('Pessoa fictícia')
    email.fill('inválido')
    invalid(email,'typeMismatch','Simular cadastro')
    email.fill('pessoa@example.test')
    strength_and_confirmation('Simular cadastro')
    submit('Simular cadastro')
    expect(result).to_have_text('Cadastro fictício validado.')
    follow('Abrir confirmação de e-mail','confirmacao-email')
    assert page.evaluate("""value => [localStorage, sessionStorage].every(
        storage => Object.values(storage).every(entry => !entry.includes(value)))""",credentials)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = launch_chromium(playwright)
        base = f'http://127.0.0.1:{server.server_port}/dist/#/'
        for width,height in ((1440,900),(390,844)):
            for theme in ('light','dark'):
                page = browser.new_page(viewport={'width':width,'height':height})
                try:
                    page.set_default_timeout(5000)
                    page.add_init_script(f"localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                    for variant in ('card','simple','split'):
                        auth_flows(page,base,variant)
                        print(width,theme,variant,'OK',flush=True)
                finally:
                    page.close()
