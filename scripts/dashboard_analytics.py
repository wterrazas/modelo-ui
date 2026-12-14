import re

from playwright.sync_api import expect


def verify_analytics(page):
    frame = page.frame_locator('.analytics-dashboard')
    expect(frame.locator('#falcon-analytics')).to_be_visible()
    for heading in ('Usuários on-line agora', 'Sessões por navegador', 'Usuários por país',
                    'Usuários ativos', 'Origem do tráfego', 'Evolução da taxa de rejeição'):
        expect(frame.get_by_role('heading', name=heading, exact=True)).to_be_visible()
    expect(frame.locator('canvas')).to_have_count(14)
    expect(frame.locator('.real-time-user')).to_have_text(re.compile(r'^\d{3,4}$'))
    for tab in ('sessions', 'rate', 'duration', 'users'):
        trigger = frame.locator(f'#{tab}-tab')
        trigger.press('Enter')
        expect(trigger).to_have_attribute('aria-selected', 'true')
        expect(frame.locator(f'#{tab} canvas').first).to_be_visible()
    table = frame.locator('#table')
    first = table.locator('tbody tr').first
    initial = first.inner_text()
    table.locator('[data-list-pagination="next"]').press('Enter')
    assert first.inner_text() != initial
    table.locator('[data-list-pagination="prev"]').press('Enter')
    expect(first).to_have_text(initial)
    menu = frame.locator('#dropdown-session-by-browser')
    menu.press('Enter')
    expect(menu).to_have_attribute('aria-expanded', 'true')
    menu.press('Escape')
    expect(menu).to_have_attribute('aria-expanded', 'false')
