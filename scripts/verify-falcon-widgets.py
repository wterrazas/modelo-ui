from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


# One checkpoint for each supplied screenshot, in its desktop reading order.
PANELS = (
    ('Customers', 'Weekly Sales', 'Market Share', 'Product Share', 'Using Storage', 'Conversion'),
    ('Items sold', 'Gross sale', 'New Learners', 'Today', 'Bandwidth Saved'),
    ('Users online right now', 'Top Products', 'Total Sales'),
    ('Session Duration', 'Session By Browser'),
    ('Users By Country', 'Active Users', 'Completed Goals'),
    ('Last Online', 'Assignment Scores', 'Trending Keywords', 'Monthly Revenue Target',
     'Monthly Visitor Target', 'Avarage Enrollment Rate'),
    ('Trend of Bounce Rate', 'Traffic source'),
    ('Users at a Time', 'Returning Customer Rate', 'Sales by POS location'),
    ('User Location', 'Marketing Expenses'),
    ('Total Sales', 'Shopping Cart'),
    ('Gross revenue', 'Project Statistics'),
    ('Candle Chart', 'Forecast Hours', 'Workflow Hours', 'Forecast Income'),
)

ADDITIONS = (
    'Browsing New Courses', 'Tickets Created', 'Recent Purchases', 'Customers',
    'Enrolled Courses', 'Most Popular', 'Payment History', 'Shared Files',
    'What are my top pages today?', 'Members Activity', 'Transaction Summary',
    'Ask Falcon Intelligence', 'Running Projects', 'Unsolved Tickets',
    'Shopping Cart (7 Items)', 'Order Summary', 'Best Selling Products',
    'You may interested', 'Associations', 'Activity log', 'Add to your feed',
    'Anthony Hopkins', "The page you're looking for is not found.",
    'Experiences', 'Reset new password', 'New message', 'Multiple File Upload',
    'Danger Zone', 'Project Locations', 'Team Progress', 'Please check your email!',
)

CHARTS = (
    '.echart-bar-weekly-sales', '.echart-market-share', '.echart-line-payment',
    '.echart-bandwidth-saved', '.echart-real-time-users', '.echart-bar-top-products',
    '.echart-line-total-sales', '#users .echart-audience', '.echart-session-by-browser',
    '.echart-session-by-country-map', '.echart-session-by-country', '.echart-active-users-report',
    '.echart-assignment-scores', '.echart-avg-enrollment-rate', '.echart-bounce-rate',
    '.echart-traffic-channels', '.echart-users-by-time', '.echart-line-returning-customer-rate',
    '.echart-radar-sales-by-pos-location', '.echart-user-by-location-map',
    '.echart-marketing-expenses', '.echart-line-total-sales-ecommerce',
    '.echart-gross-revenue-chart', '.echart-candle-chart', '.echart-browsed-courses',
)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def run(page, base, dark):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: errors.append(f'{response.status}: {response.url}')
            if response.status >= 400 and response.url.startswith(base) else None)
    page.goto(base + '#/painel-widgets')
    frame_element = page.locator('iframe[title="Widgets do Falcon"]')
    frame = frame_element.element_handle().content_frame()
    expect(frame.locator('#widgets')).to_be_visible()
    page.evaluate('(dark) => window.theme(dark)', dark)
    expect(frame.locator('html')).to_have_attribute('data-bs-theme', 'dark' if dark else 'light')
    for panel in PANELS:
        for label in panel:
            expect(frame.locator('#widgets')).to_contain_text(label)
    for chart in CHARTS:
        expect(frame.locator(f'{chart} canvas').first).to_be_visible()
        assert frame.locator(chart).evaluate('el => echarts.getInstanceByDom(el).getOption().series.length')
    expect(frame.locator('.d3-trending-keywords-svg circle')).to_have_count(27)
    assert frame.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if page.viewport_size['width'] > 1000:
        frame.add_script_tag(path='node_modules/axe-core/axe.min.js')
        violations = frame.evaluate("""async () => {
          const result = await axe.run({runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']}});
          return result.violations.map(rule => [rule.id, rule.nodes.map(node => node.target)]);
        }""")
        assert not violations, violations

    frame.get_by_role('tab', name='Sessions').press('Enter')
    expect(frame.locator('#sessions canvas').first).to_be_visible()
    expect(frame.get_by_role('tab', name='Sessions')).to_have_attribute('aria-selected', 'true')

    payments = frame.locator('.echart-line-payment')
    payment_data = 'el => echarts.getInstanceByDom(el).getOption().series[0].data'
    successful = payments.evaluate(payment_data)
    stroke = payments.evaluate('el => echarts.getInstanceByDom(el).getOption().series[0].lineStyle.color')
    assert stroke.lower().replace(' ', '') == ('#a8b5ff' if dark else 'rgba(255,255,255,0.8)'), stroke
    payment_filter = frame.locator('#dashboard-chart-select')
    if payment_filter.is_visible():
        payment_filter.select_option('failed')
        assert payments.evaluate(payment_data) != successful

    candles = frame.locator('.echart-candle-chart')
    zoom_range = 'el => echarts.getInstanceByDom(el).getOption().dataZoom.map(z => [z.start, z.end])'
    initial = candles.evaluate(zoom_range)
    frame.locator('#candle-chart').get_by_role('button', name='Zoom in', exact=True).press('Enter')
    assert candles.evaluate(zoom_range) != initial
    frame.locator('#candle-chart').get_by_role('button', name='Zoom out', exact=True).press('Enter')
    assert candles.evaluate(zoom_range) == initial

    frame.get_by_role('button', name='Bandwidth Saved menu', exact=True).press('Enter')
    expect(frame.locator('#dropdown-bandwidth-saved + .dropdown-menu')).to_be_visible()
    assert not errors, errors

    for label in ADDITIONS:
        expect(frame.locator('#widgets')).to_contain_text(label)
    expect(page.locator('#supporting-widgets, #widget-section-0')).to_have_count(0)

    frame.get_by_role('tab', name='Tickets Resolved').press('Enter')
    expect(frame.locator('#tickets-resolved')).to_be_visible()

    purchases = frame.locator('#recentPurchaseTable')
    expect(purchases.locator('tbody tr')).to_have_count(8)
    purchases.get_by_role('button', name='Next').press('Enter')
    expect(purchases.locator('tbody tr')).to_have_count(6)
    expect(purchases.locator('[data-list-info]')).to_contain_text('9 to 14 of 14')
    customers = frame.locator('#customersTable')
    expect(customers.locator('tbody tr')).to_have_count(10)

    cart = frame.get_by_role('heading', name='Shopping Cart (7 Items)')
    expect(cart).to_be_visible()
    frame.get_by_role('button', name='Increase quantity').first.press('Enter')
    expect(frame.get_by_role('heading', name='Shopping Cart (8 Items)')).to_be_visible()
    expect(frame.get_by_text('$9808', exact=True)).to_be_visible()

    expect(frame.locator('#map .leaflet-pane').first).to_be_attached()
    expect(frame.locator('#widget-message-editor_ifr')).to_be_attached()
    current_month = frame.locator('#management-calendar-title').text_content()
    frame.locator('[data-event="next"]').press('Enter')
    expect(frame.locator('#management-calendar-title')).not_to_have_text(current_month)

    frame.get_by_role('link', name='All orders').press('Enter')
    expect(page).to_have_url(base + '#/pedidos')
    expect(frame_element).to_have_count(0)


with ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler) as server, sync_playwright() as playwright:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = launch_chromium(playwright)
    base = f'http://127.0.0.1:{server.server_port}/dist/'
    for width, height in [(1890, 952), (390, 844)]:
        for dark in [False, True]:
            page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
            run(page, base, dark)
            print(f'Coleção e controles · {width} × {height} · {"escuro" if dark else "claro"}', flush=True)
            page.close()
    browser.close()
