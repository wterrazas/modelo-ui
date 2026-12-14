from playwright.sync_api import expect


def verify_ecommerce(page):
    frame = page.frame_locator('.ecommerce-dashboard')
    expect(frame.get_by_role('heading', name='Compras recentes')).to_be_visible()
    expect(frame.locator('#marketShareDoughnut')).to_be_visible()
    chart = frame.locator('.echart-line-total-sales-ecommerce')
    expect(chart.locator('canvas').first).to_be_visible()
    previous = frame.locator('#ecommerceLastMonth')
    selected = "element => echarts.getInstanceByDom(element).getOption().legend[0].selected.lastMonth"
    previous.press('Space')
    expect(previous).not_to_be_checked()
    assert chart.evaluate(selected) is False
    previous.press('Space')
    expect(previous).to_be_checked()
    assert chart.evaluate(selected) is True
    table = frame.locator('#recentPurchaseTable')
    first = table.locator('tbody tr .name').first
    initial = first.inner_text()
    table.locator('[data-list-pagination="next"]').press('Enter')
    assert first.inner_text() != initial
    table.locator('[data-list-pagination="prev"]').press('Enter')
    expect(first).to_have_text(initial)
    bulk = frame.locator('#checkbox-bulk-purchases-select')
    bulk.press('Space')
    expect(frame.locator('#recent-purchase-0')).to_be_checked()
    expect(frame.locator('#table-purchases-actions')).to_be_visible()
    bulk.press('Space')
    expect(frame.locator('#recent-purchase-0')).not_to_be_checked()


def verify_lms(page):
    frame = page.frame_locator('.lms-dashboard')
    expect(frame.get_by_role('heading', name='Taxa média de matrículas')).to_be_visible()
    for chart in ('user-by-location-map', 'weekly-goals-lms', 'bar-course-enrollments'):
        expect(frame.locator(f'.echart-{chart} canvas').first).to_be_visible()
    for tab in ('popularFree', 'topPaid', 'topFree', 'popularPaid'):
        trigger = frame.locator(f'#{tab}-tab')
        trigger.press('Enter')
        expect(trigger).to_have_attribute('aria-selected', 'true')
        expect(frame.locator(f'#{tab} tbody tr').first).to_be_visible()
    expect(frame.locator('.d3-trending-keywords-svg circle').first).to_be_visible()


def verify_management(page):
    frame = page.frame_locator('.management-dashboard')
    expect(frame.get_by_role('heading', name='Relatório da semana', exact=True)).to_be_visible()
    expect(frame.locator('.echart-bar-report-for-this-week canvas').first).to_be_visible()
    expect(frame.locator('#map .leaflet-overlay-pane path').first).to_be_visible()
    title = frame.locator('#management-calendar-title')
    initial = title.inner_text()
    frame.locator('[data-event="next"]').press('Enter')
    expect(title).not_to_have_text(initial)
    frame.locator('[data-event="today"]').press('Enter')
    expect(title).to_have_text(initial)
    task = frame.locator('#checkbox-todo-0')
    original = task.is_checked()
    task.press('Space')
    assert task.is_checked() != original
    task.press('Space')
    assert task.is_checked() == original
    frame.locator('[data-bs-target="#addEventModal"]').press('Enter')
    dialog = frame.locator('#addEventModal')
    expect(dialog).to_be_visible()
    expect(dialog).to_be_focused()
    dialog.get_by_role('button', name='Fechar').press('Enter')
    expect(dialog).to_be_hidden()


def verify_saas(page):
    frame = page.frame_locator('.saas-dashboard')
    expect(frame.get_by_role('heading', name='Resumo de transações')).to_be_visible()
    expect(frame.locator('.echart-candle-chart canvas').first).to_be_visible()
    expect(frame.locator('.echart-bandwidth-saved canvas').first).to_be_visible()
    chart = frame.locator('.echart-gross-revenue-chart')
    expect(chart.locator('canvas').first).to_be_visible()
    months = frame.locator('#select-gross-revenue-month')
    series = "element => echarts.getInstanceByDom(element).getOption().series[0].data"
    before = chart.evaluate(series)
    months.press('Home')
    months.press('ArrowDown')
    assert chart.evaluate(series) != before
    month_check = frame.locator('#prevMonth')
    selected = "element => echarts.getInstanceByDom(element).getOption().legend[0].selected.prevMonth"
    month_check.press('Space')
    assert chart.evaluate(selected) is False
    month_check.press('Space')
    assert chart.evaluate(selected) is True
    menu = frame.locator('#dropdown-transaction-summary')
    menu.press('Enter')
    expect(menu).to_have_attribute('aria-expanded', 'true')
    menu.press('Escape')
    expect(menu).to_have_attribute('aria-expanded', 'false')


def verify_support_desk(page):
    frame = page.frame_locator('.support-desk-dashboard')
    expect(frame.get_by_role('heading', name='Satisfação dos clientes')).to_be_visible()
    for chart in ('unresolved-tickets', 'number-of-tickets', 'customer-setisfaction'):
        expect(frame.locator(f'.echart-{chart} canvas').first).to_be_visible()
    table = frame.locator('#table-view')
    task = frame.locator('#ticket-checkbox-todo-0')
    original = task.is_checked()
    task.press('Space')
    assert task.is_checked() != original
    task.press('Space')
    assert task.is_checked() == original
    first = table.locator('tbody tr .client').first
    initial = first.inner_text()
    table.locator('[data-list-pagination="next"]').press('Enter')
    assert first.inner_text() != initial
    table.locator('[data-list-pagination="prev"]').press('Enter')
    expect(first).to_have_text(initial)
    bulk = frame.locator('#checkbox-bulk-table-tickets-select')
    bulk.press('Space')
    expect(frame.locator('#table-view-tickets-0')).to_be_checked()
    bulk.press('Space')
    expect(frame.locator('#table-view-tickets-0')).not_to_be_checked()
    layout = frame.locator('#dashboard-layout')
    layout.press('Enter')
    frame.locator('#cardView').press('Enter')
    expect(frame.locator('#card-view')).to_be_visible()
    expect(layout).to_contain_text('Visualização em cartões')
    layout.press('Enter')
    frame.locator('#tableView').press('Enter')
    expect(table).to_be_visible()
