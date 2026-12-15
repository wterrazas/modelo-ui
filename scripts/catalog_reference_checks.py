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
