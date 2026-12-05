"""Audit the simulated recovery, confirmation, reset, lock and sign-out pages."""
import json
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


AUTH_EMAIL = 'contato.teste@example.test'
AUTH_PASSWORD = 'TesteLocal123!'


def audit_case(page, base, flow, variant):
    suffix = '' if variant == 'simple' else '-' + variant
    auth = page.locator('.library-auth')
    result = auth.locator('#auth-result')
    email = auth.get_by_label('E-mail fictício', exact=True)
    password = auth.get_by_label('Senha fictícia', exact=True)
    repeat = auth.get_by_label('Repita a senha fictícia', exact=True)
    reveal = auth.get_by_role('checkbox', name='Mostrar senha fictícia')

    def url(slug):
        return f'{base}#/{slug}{suffix}'

    def layout():
        expect(auth).to_have_class(f'library-auth library-auth-{variant}')
        cards = auth.locator(':scope > .card')
        expect(cards).to_have_count(2 if variant == 'split' else 1)
        if variant == 'split':
            context, form = [card.bounding_box() for card in cards.all()]
            if page.viewport_size['width'] < 500:
                assert form['y'] > context['y']
            else:
                assert form['x'] > context['x']
            expect(auth.get_by_role('link', name='Voltar à página inicial')).to_have_attribute('href', '#inicio')

    def go(slug):
        page.goto(url(slug))
        layout()

    def press(label):
        auth.get_by_role('button', name=label, exact=True).press('Enter')

    def follow(label, slug):
        auth.get_by_role('link', name=label, exact=True).press('Enter')
        expect(page).to_have_url(url(slug))
        expect(page.locator('#library-view h1')).to_be_focused()

    def invalid(control, validity, action):
        press(action)
        expect(control).to_be_focused()
        assert control.evaluate('(el, reason) => el.validity[reason]', validity)

    def start_session():
        go('login')
        email.fill(AUTH_EMAIL)
        password.fill(AUTH_PASSWORD)
        press('Simular acesso')
        expect(page).to_have_url(url('sessao'))
        expect(auth).to_contain_text('Sessão ativa')

    def accessibility():
        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
        violations = page.evaluate("""async () => (await axe.run('#library-view')).violations.map(
          rule => [rule.id, rule.nodes.map(node => node.target)])""")
        assert not violations, violations

    if flow == 'confirm-mail':
        go('confirmacao-email')
        expect(auth.locator('#auth-recipient')).to_have_text('pessoa@example.test')
        expect(auth).to_contain_text('Nenhum e-mail será enviado.')
        press('Confirmar e-mail')
        expect(result).to_have_text('Endereço fictício confirmado.')
        expect(result).to_be_focused()
        expect(auth.get_by_role('button', name='Confirmar e-mail')).to_be_disabled()
        accessibility()
        follow('Voltar ao acesso', 'login')
    elif flow == 'forgot-password':
        go('recuperacao')
        support = auth.get_by_role('link', name='Preciso de ajuda para recuperar o acesso')
        support.press('Enter')
        expect(page).to_have_url(base + '#/suporte')
        page.go_back()
        expect(page).to_have_url(url('recuperacao'))
        invalid(email, 'valueMissing', 'Simular recuperação')
        email.fill('invalido')
        invalid(email, 'typeMismatch', 'Simular recuperação')
        email.fill(AUTH_EMAIL)
        press('Simular recuperação')
        expect(result).to_contain_text('Nenhum e-mail foi enviado.')
        expect(result).to_be_focused()
        expect(email).to_have_value('')
        accessibility()
        follow('Abrir aviso de recuperação', 'confirmacao-email')
        expect(auth.locator('#auth-recipient')).to_have_text(AUTH_EMAIL)
        follow('Abrir redefinição de senha', 'redefinicao')
    elif flow == 'reset-password':
        go('redefinicao')
        invalid(password, 'valueMissing', 'Simular redefinição')
        password.fill('curta')
        repeat.fill('curta')
        invalid(password, 'tooShort', 'Simular redefinição')
        password.fill(AUTH_PASSWORD)
        repeat.fill('SenhaDiferente123!')
        invalid(repeat, 'customError', 'Simular redefinição')
        reveal.press('Space')
        expect(password).to_have_attribute('type', 'text')
        expect(repeat).to_have_attribute('type', 'text')
        expect(auth.locator('#auth-strength')).to_contain_text('alta')
        repeat.fill(AUTH_PASSWORD)
        press('Simular redefinição')
        expect(result).to_have_text('Redefinição demonstrativa concluída.')
        expect(result).to_be_focused()
        expect(password).to_have_value('')
        expect(password).to_have_attribute('type', 'password')
        expect(repeat).to_have_value('')
        accessibility()
        follow('Acesso', 'login')
    elif flow == 'lock-screen':
        start_session()
        follow('Bloquear sessão', 'bloqueio')
        layout()
        expect(auth).to_contain_text('Pessoa de demonstração')
        expect(auth.locator('input[type=password]')).to_have_count(1)
        invalid(password, 'valueMissing', 'Simular acesso')
        password.fill('curta')
        invalid(password, 'tooShort', 'Simular acesso')
        reveal.press('Space')
        expect(password).to_have_value('curta')
        expect(password).to_have_attribute('type', 'text')
        page.reload()
        expect(auth).to_contain_text('Sessão bloqueada.')
        expect(password).to_have_value('')
        page.go_back()
        expect(page).to_have_url(url('sessao'))
        expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
        expect(auth.get_by_role('link', name='Bloquear sessão')).to_have_count(0)
        page.go_forward()
        expect(page).to_have_url(url('bloqueio'))
        accessibility()
        password.fill(AUTH_PASSWORD)
        press('Simular acesso')
        expect(page).to_have_url(url('sessao'))
        expect(auth).to_contain_text('Sessão ativa')
    elif flow == 'logout':
        start_session()
        press('Encerrar sessão')
        expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
        expect(auth.get_by_role('button', name='Encerrar sessão')).to_have_count(0)
        expect(auth.get_by_role('link', name='Bloquear sessão')).to_have_count(0)
        page.reload()
        expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
        accessibility()
        follow('Abrir acesso', 'login')
        expect(password).to_have_value('')

    assert page.evaluate("""value => [localStorage, sessionStorage].every(
      storage => Object.values(storage).every(entry => !entry.includes(value)))""", AUTH_PASSWORD)
    if flow == 'forgot-password':
        assert page.evaluate("""value => [localStorage, sessionStorage].every(
          storage => Object.values(storage).every(entry => !entry.includes(value)))""", AUTH_EMAIL)


SLUGS = {
    'confirm-mail': 'confirmacao-email',
    'forgot-password': 'recuperacao',
    'reset-password': 'redefinicao',
    'lock-screen': 'bloqueio',
    'logout': 'sessao',
}
CASES = {
    f'pages/authentication/{variant}/{flow}': (flow, variant)
    for variant in ('simple', 'card', 'split')
    for flow in SLUGS if flow != 'logout' or variant == 'simple'
}


def main():
    evidence = defaultdict(list)
    with ThreadingHTTPServer(('127.0.0.1', 0), BuildHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = launch_chromium(playwright)
        base = f'http://127.0.0.1:{server.server_port}/'
        for width, height in [(390, 844), (1440, 900)]:
            for theme in ['light', 'dark']:
                for reference,(flow,variant) in CASES.items():
                    page = browser.new_page(viewport={'width': width, 'height': height})
                    page.add_init_script(f"if(!localStorage.getItem('library-theme-mode')) localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    try:
                        audit_case(page, base, flow, variant)
                        assert page.locator('body').evaluate("el=>el.classList.contains('dark')") == (theme=='dark')
                        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                        assert not errors, errors
                    except Exception as error:
                        raise AssertionError(f'{reference}, {width}×{height}, {theme}') from error
                    finally:
                        page.close()
                    evidence[reference].append({'width': width, 'height': height, 'theme': theme})
                print(f'{width}×{height}, {theme}: {len(CASES)} páginas passaram', flush=True)
        browser.close()
    results = {reference: {
        'route': '#/' + SLUGS[flow] + ('' if variant == 'simple' else '-' + variant),
        'scenarios': evidence[reference],
    } for reference,(flow,variant) in CASES.items()}
    Path('reports/equivalencia-integral-autenticacao.json').write_text(
        json.dumps(results, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
