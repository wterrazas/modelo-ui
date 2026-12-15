from playwright.sync_api import expect


def verify_email(page, base):
    page.goto(base + 'email')
    inbox = page.frame_locator('.email-inbox-app')
    first = inbox.locator('a.d-block.inbox-link').first
    expect(first).to_contain_text('Seu resumo diário')
    inbox.locator('#email-filter').press('Enter')
    inbox.get_by_role('link', name='Não lidas', exact=True).press('Enter')
    expect(inbox.locator('[data-email-row]:not([hidden])')).to_have_count(3)
    first.press('Enter')
    expect(page).to_have_url(base + 'mensagem')
    detail = page.frame_locator('.email-email-detail-app')
    expect(detail.locator('[data-mail-subject]')).to_have_text('Seu resumo diário de trabalho')
    detail.get_by_role('link', name='Responder').press('Enter')
    expect(page).to_have_url(base + 'email-redigir')
    compose = page.frame_locator('.email-compose-app')
    expect(compose.get_by_role('textbox', name='Assunto')).to_have_value('Re: Seu resumo diário de trabalho')
    compose.get_by_role('textbox', name='Para').fill('teste@example.test')
    compose.frame_locator('iframe').locator('body').fill('Mensagem de teste em português.')
    compose.get_by_role('button', name='Enviar', exact=True).press('Enter')
    expect(page).to_have_url(base + 'email')
    expect(inbox.get_by_text('Re: Seu resumo diário de trabalho', exact=True)).to_be_visible()
    page.reload()
    expect(inbox.get_by_text('Re: Seu resumo diário de trabalho', exact=True)).to_be_visible()


def verify_dark_surfaces(page, base):
    page.add_init_script("localStorage.setItem('library-theme-mode', JSON.stringify('dark'))")
    for route, embed in (('calendario', '.calendar-app'), ('chat', '.chat-app'),
                         ('operacoes', '.default-dashboard'), ('email', '.email-inbox-app')):
        page.goto(base + route)
        expect(page.locator('body')).to_have_css('background-color', 'rgb(11, 23, 39)')
        frame = page.frame_locator(embed)
        expect(frame.locator('html')).to_have_attribute('data-bs-theme', 'dark')
        expect(frame.locator('.card').first).to_have_css('background-color', 'rgb(18, 30, 45)')
