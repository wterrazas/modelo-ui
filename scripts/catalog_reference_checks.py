import re

from playwright.sync_api import expect


def verify_catalog_routes(page, base, registry):
    for entry in registry:
        embed=entry.get('referenceApp')
        if not embed:
            continue
        page.goto(base + entry['route'])
        frame=page.frame_locator(f'.{embed}-app')
        expect(frame.locator('html')).to_have_attribute('lang', 'pt-BR')
        expect(frame.locator('main[data-app-ready]')).to_be_visible()
        assert frame.locator('html').evaluate('node=>node.scrollWidth <= node.clientWidth'), entry['id']


def verify_catalog_actions(page, base):
    page.goto(base+'#/evento-novo')
    form=page.frame_locator('.app-evento-novo-app')
    expect(form.locator('main[data-app-ready]')).to_be_visible()
    form.locator('#event-name').fill('Oficina de demonstração')
    form.get_by_role('button',name='Publicar evento').first.press('Enter')
    expect(form.get_by_role('status').filter(has_text='publicado')).to_be_visible()
    page.goto(base+'#/eventos')
    expect(page.frame_locator('.app-eventos-app').get_by_text('Oficina de demonstração',exact=True)).to_be_visible()

    page.goto(base+'#/produto')
    product=page.frame_locator('.app-produto-app')
    expect(product.locator('main[data-app-ready]')).to_be_visible()
    product.get_by_role('tab',name='Especificações').press('Enter')
    expect(product.locator('#tab-specifications')).to_be_visible()
    page.goto(base+'#/carrinho')
    cart=page.frame_locator('.app-carrinho-app')
    expect(cart.locator('main[data-app-ready]')).to_be_visible()
    quantity=cart.locator('[data-quantity]').first
    start=int(quantity.locator('input').input_value())
    quantity.locator('[data-type="plus"]').press('Enter')
    expect(quantity.locator('input')).to_have_value(str(start+1))

    page.goto(base+'#/lista-cursos')
    courses=page.frame_locator('.app-lista-cursos-app')
    expect(courses.locator('main[data-app-ready]')).to_be_visible()
    courses.locator('a[href="../#/curso"]').first.press('Enter')
    expect(page).to_have_url(base+'#/curso')

    page.goto(base+'#/kanban')
    board=page.frame_locator('.app-kanban-app')
    expect(board.locator('main[data-app-ready]')).to_be_visible()
    column=board.locator('.kanban-column').first
    column.locator('.btn-add-card').press('Enter')
    column.locator('[data-input="add-card"]').fill('Conferir o quadro')
    column.locator('.add-card-form button[type="submit"]').press('Enter')
    expect(column.get_by_text('Conferir o quadro',exact=True)).to_be_visible()
    page.reload()
    expect(column.get_by_text('Conferir o quadro',exact=True)).to_be_visible()


def verify_styles_ready(page, base):
    def hold(url):
        pending = []
        page.route(url, lambda route: pending.append(route))
        return pending

    def wait_for_request(pending):
        for _ in range(100):
            if pending:
                return
            page.wait_for_timeout(30)
        raise AssertionError('A folha de estilo não foi solicitada')

    pending = hold('**/dist/library.css')
    page.goto(base, wait_until='commit')
    wait_for_request(pending)
    expect(page.locator('html')).to_have_css('visibility', 'hidden')
    pending.pop().continue_()
    expect(page.locator('html')).to_have_attribute('data-styles', 'ready')
    page.unroute('**/dist/library.css')

    pending = hold('**/falcon-widgets/app-catalog.css')
    page.goto(base + '#/chamados')
    wait_for_request(pending)
    frame = page.frame_locator('.app-chamados-app')
    expect(frame.locator('html')).to_have_css('visibility', 'hidden')
    pending.pop().continue_()
    expect(frame.locator('html')).to_have_attribute('data-styles', 'ready')
    expect(frame.locator('main')).to_be_visible()

    page.unroute('**/falcon-widgets/app-catalog.css')
    page.route('**/falcon-widgets/app-catalog.css', lambda route: route.abort())
    page.reload()
    expect(frame.locator('html')).to_have_attribute('data-styles', 'error')
    expect(frame.get_by_role('alert')).to_contain_text('Recarregue')


def verify_social_support_actions(page, base):
    def open_app(slug):
        page.goto(base + '#/' + slug)
        app = page.frame_locator(f'.app-{slug}-app')
        expect(app.locator('main[data-social-ready]')).to_be_visible()
        return app

    wall = open_app('social')
    wall.get_by_placeholder('Sobre o que você quer falar?').fill('Publicação fictícia de verificação')
    wall.get_by_role('button', name='Compartilhar', exact=True).press('Enter')
    expect(wall.get_by_role('log')).to_contain_text('Publicação fictícia de verificação')
    page.reload()
    expect(wall.get_by_role('log')).to_contain_text('Publicação fictícia de verificação')

    notifications = open_app('notificacoes-sociais')
    notifications.get_by_role('link', name='Marcar todas como lidas').press('Enter')
    expect(notifications.locator('.notification-unread')).to_have_count(0)
    page.reload()
    expect(notifications.locator('.notification-unread')).to_have_count(0)

    tickets = open_app('chamados')
    tickets.locator('.search').press_sequentially('resultado-inexistente')
    expect(tickets.locator('.list tr')).to_have_count(0)
    tickets.locator('.search').press('Control+a')
    tickets.locator('.search').press('Backspace')
    tickets.locator('a[href="../#/chamado"]').first.press('Enter')
    expect(page).to_have_url(base + '#/chamado')

    reply = page.frame_locator('.app-chamado-app')
    reply.get_by_role('button', name='Responder', exact=True).first.press('Enter')
    editor = reply.frame_locator('.tox-edit-area iframe').locator('body')
    editor.fill('Resposta fictícia de verificação')
    reply.get_by_role('button', name='Enviar', exact=True).press('Enter')
    expect(reply.get_by_role('log')).to_contain_text('Resposta fictícia de verificação')

    followers = open_app('seguidores')
    followers.get_by_role('textbox', name='Buscar seguidores').fill('Emilia')
    expect(followers.get_by_text('Emilia Clarke',exact=True)).to_be_visible()
    expect(followers.get_by_text('Kit Harington',exact=True)).to_be_hidden()

    reports = open_app('relatorios-suporte')
    assert reports.locator('canvas').count() >= 5
    shortcuts = open_app('atalhos-suporte')
    assert shortcuts.locator('svg.feather').count() > 0


def verify_presentation_pages(page, base):
    page.emulate_media(reduced_motion="reduce")
    page.goto(base + '#/pagina-inicial-modelo')
    starter = page.frame_locator('.app-pagina-inicial-modelo-app')
    expect(starter.locator('html')).to_have_attribute('data-styles', 'ready')
    starter.get_by_role('link', name='Primeiros passos', exact=True).press('Enter')
    expect(page).to_have_url(base + '#/documentacao')

    page.goto(base + '#/apresentacao')
    landing = page.frame_locator('.app-apresentacao-app')
    expect(landing.locator('html')).to_have_attribute('data-styles', 'ready')
    expect(landing.locator('#banner h1')).to_contain_text('ao seu aplicativo web')
    expect(landing.locator('.swiper')).to_have_class(re.compile('swiper-initialized'))
    landing.get_by_role('button', name='Próximo depoimento').press('Enter')
    expect(landing.locator('.swiper-slide-active')).to_contain_text('André')
    landing.get_by_role('button', name='Alterar tema').press('Enter')
    landing.get_by_role('button', name='Escuro', exact=True).press('Enter')
    expect(landing.locator('html')).to_have_attribute('data-bs-theme', 'dark')

    landing.get_by_role('button', name='Comece seu aplicativo').press('Enter')
    signup = landing.locator('#authentication-modal')
    expect(signup).to_be_visible()
    signup.get_by_label('Nome', exact=True).fill('Pessoa de Teste')
    signup.get_by_label('Endereço de e-mail').fill('teste@example.com')
    signup.get_by_label('Senha', exact=True).fill('Dado-teste-123')
    confirm = signup.get_by_label('Confirme a senha')
    confirm.fill('Dado-incorreto')
    signup.get_by_role('checkbox').check()
    signup.get_by_role('button', name='Cadastrar', exact=True).press('Enter')
    assert confirm.evaluate('field => field.validationMessage') == 'As senhas precisam ser iguais.'
    confirm.fill('Dado-teste-123')
    signup.get_by_role('button', name='Cadastrar', exact=True).press('Enter')
    expect(signup.get_by_role('status')).to_contain_text('Cadastro demonstrativo concluído.')
    signup.get_by_role('button', name='Fechar', exact=True).press('Enter')
    expect(signup).to_be_hidden()

    page.set_viewport_size({'width':390,'height':844})
    nav_toggle = landing.get_by_role('button', name='Alternar navegação')
    nav_toggle.press('Enter')
    expect(nav_toggle).to_have_attribute('aria-expanded','true')
    landing.get_by_role('button', name='Dashboards', exact=True).press('Enter')
    landing.get_by_role('link', name='Padrão', exact=True).press('Enter')
    expect(page).to_have_url(base + '#/operacoes')
