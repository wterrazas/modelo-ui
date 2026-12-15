from datetime import date
import re

from playwright.sync_api import expect


def verify_calendar(page):
    frame = page.frame_locator('.calendar-app')
    title = frame.locator('.calendar-title')
    expect(title).to_have_text(re.compile(r'.+ de \d{4}'))
    expect(frame.locator('.fc-daygrid')).to_be_visible()
    initial = title.inner_text()
    frame.locator('[data-event="next"]').press('Enter')
    expect(title).not_to_have_text(initial)
    frame.get_by_role('button', name='Hoje', exact=True).press('Enter')
    expect(title).to_have_text(initial)
    view = frame.locator('#email-filter')
    view.press('Enter')
    frame.get_by_role('link', name='Visualização semanal').press('Enter')
    expect(frame.locator('.fc-timeGridWeek-view')).to_be_visible()
    view.press('Enter')
    frame.get_by_role('link', name='Visualização mensal').press('Enter')
    frame.get_by_role('button', name='Novo compromisso').press('Enter')
    dialog = frame.get_by_role('dialog', name='Novo compromisso')
    day = date.today().replace(day=10).isoformat()
    dialog.get_by_label('Título').fill('Revisão do calendário')
    dialog.get_by_label('Início').fill(day+'T10:00')
    dialog.get_by_label('Término').fill(day+'T11:00')
    dialog.get_by_role('button', name='Salvar').click()
    expect(dialog).to_be_hidden()
    event = frame.locator('.fc-event').filter(has_text='Revisão do calendário').first
    expect(event).to_be_visible()
    page.reload()
    expect(event).to_be_visible()
    event.click()
    details = frame.get_by_role('dialog', name='Detalhes do compromisso')
    expect(details.get_by_role('heading', name='Revisão do calendário')).to_be_visible()
    details.get_by_role('button', name='Fechar').click()


def verify_chat(page):
    frame = page.frame_locator('.chat-app')
    editor = frame.get_by_role('textbox', name='Mensagem', exact=True)
    expect(editor).to_be_visible()
    root = frame.locator('html')
    if root.evaluate('node=>node.clientWidth') < 768:
        frame.locator('.card-chat-pane.active .contacts-list-show').press('Enter')
    frame.locator('#chat-link-2').press('Enter')
    expect(frame.locator('#chat-2')).to_be_visible()
    frame.get_by_role('button', name='Escolher emoji').press('Enter')
    frame.get_by_role('button', name='👍', exact=True).press('Enter')
    expect(editor).to_have_text('👍')
    editor.fill('Mensagem de teste')
    editor.press('Enter')
    message = frame.locator('#chat-2 [data-local-message]').get_by_text('Mensagem de teste', exact=True)
    expect(message).to_be_visible()
    page.reload()
    if root.evaluate('node=>node.clientWidth') < 768:
        frame.locator('.card-chat-pane.active .contacts-list-show').press('Enter')
    frame.locator('#chat-link-2').press('Enter')
    expect(message).to_be_visible()
