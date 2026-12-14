from playwright.sync_api import expect


def verify_crm(page):
    frame = page.frame_locator('.crm-dashboard')
    for heading in ('Novos contatos', 'Previsão de negócios', 'Funil de negócios',
                    'Sessões por localização', 'Lista de tarefas', 'Leads recentes'):
        expect(frame.get_by_role('heading', name=heading, exact=True)).to_be_visible()
    location = frame.locator('.echart-location-by-session-map')
    expect(location.locator('canvas').first).to_be_visible()
    zoom = "element => echarts.getInstanceByDom(element).getOption().series[0].zoom ?? 1"
    frame.locator('.location-by-session-map-zoom').press('Enter')
    assert location.evaluate(zoom) == 2
    frame.locator('.location-by-session-map-reset').press('Enter')
    assert location.evaluate(zoom) == 1
    expect(frame.locator('#crm-revenue canvas').first).to_be_visible()
    users = frame.locator('#crm-users-tab')
    users.press('Enter')
    expect(users).to_have_attribute('aria-selected', 'true')
    expect(frame.locator('#crm-users canvas').first).to_be_visible()
    task = frame.locator('#crm-checkbox-todo-0')
    task.press('Space')
    expect(task).to_be_checked()
    task.press('Space')
    expect(task).not_to_be_checked()
    select_all = frame.locator('#checkbox-bulk-leads-select')
    select_all.press('Space')
    expect(frame.locator('#recent-leads-0')).to_be_checked()
    expect(frame.locator('#table-recent-leads-actions')).to_be_visible()
    select_all.press('Space')
    expect(frame.locator('#recent-leads-0')).not_to_be_checked()
    menu = frame.locator('#crm-closed-vs-goal')
    menu.press('Enter')
    expect(menu).to_have_attribute('aria-expanded', 'true')
    menu.press('Escape')
    expect(menu).to_have_attribute('aria-expanded', 'false')
