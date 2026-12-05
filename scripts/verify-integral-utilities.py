"""Verify the complete example set for selected Falcon CSS utility pages."""
import json
from collections import defaultdict
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory='dist', **kwargs)

    def log_message(self, *_):
        pass


def verify(page, reference):
    choice = page.locator('#utility-choice')
    sample = page.locator('#utility-sample')
    if reference == 'clearfix':
        for value, contained in [('0', False), ('1', True)]:
            choice.select_option(value)
            assert sample.evaluate("""el => [...el.children].every(child =>
                child.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom)""") == contained
            assert sample.locator('span').evaluate_all("els => els.map(el => getComputedStyle(el).float)") == ['left', 'right']
    elif reference == 'float':
        chip = sample.locator('.util-float-chip')
        for value, direction in enumerate(['left', 'right', 'none']):
            choice.select_option(str(value))
            expect(chip).to_have_css('float', direction)
            choice.select_option(str(value + 3))
            narrow_direction = 'left' if direction == 'none' else 'none'
            expect(chip).to_have_css('float', direction if page.viewport_size['width'] >= 768 else narrow_direction)
    elif reference == 'icon-link':
        link = sample.get_by_role('link', name='Abrir consulta')
        icon = link.locator('span')
        for value, direction in [('0', 'row'), ('1', 'row-reverse')]:
            choice.select_option(value)
            expect(link).to_have_css('flex-direction', direction)
        choice.select_option('2')
        page.mouse.move(0, 0)
        expect(icon).to_have_css('transform', 'none')
        link.hover()
        expect(icon).to_have_css('transform', 'matrix(1, 0, 0, 1, 4, 0)')
        choice.focus()
        link.focus()
        link.press('Enter')
        expect(page).to_have_url(page.url.split('#', 1)[0] + '#/consulta')
    elif reference == 'ratio':
        box = sample.locator('.util-ratio')
        for value, ratio in enumerate([1, 4 / 3, 16 / 9, 21 / 9]):
            choice.select_option(str(value))
            bounds = box.bounding_box()
            assert abs(bounds['width'] / bounds['height'] - ratio) < .01
    elif reference == 'text-truncation':
        choice.select_option('1')
        for display, item in zip(['block', 'inline-block'], sample.locator('.util-long').all(), strict=True):
            for prop, value in [('display', display), ('text-overflow', 'ellipsis'), ('white-space', 'nowrap'), ('overflow-x', 'hidden')]:
                expect(item).to_have_css(prop, value)
            assert item.evaluate('el => el.scrollWidth > el.clientWidth')
            expect(item).to_contain_text('atendimento regional')
    elif reference == 'vertical-rule':
        rule = sample.locator('.util-rule')
        choice.select_option('1')
        assert rule.bounding_box()['height'] > rule.bounding_box()['width']
        choice.select_option('2')
        assert rule.bounding_box()['height'] > 2 * rule.bounding_box()['width']
        assert rule.bounding_box()['height'] > 80
        assert rule.evaluate("""el => {
            const box = el.parentElement;
            const style = getComputedStyle(box);
            return Math.abs(el.offsetHeight - (box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom))) < 2;
        }""")
    elif reference == 'visibility':
        item = sample.locator('.util-visibility')
        neighbor = sample.locator('span').last
        expect(item).to_be_visible()
        original = neighbor.bounding_box()
        choice.select_option('1')
        expect(item).to_have_css('visibility', 'hidden')
        assert neighbor.bounding_box() == original
        assert 'Espaço reservado' not in sample.aria_snapshot()
        choice.select_option('0')
        expect(item).to_be_visible()
    elif reference == 'visually-hidden':
        choice.select_option('1')
        label = sample.locator('.util-accessible-label')
        expect(label).to_have_css('width', '1px')
        button = sample.get_by_role('button', name='Consultar registros')
        button.focus()
        button.press('Enter')
        expect(sample.get_by_role('status')).to_contain_text('foi acionado')
        skip = sample.get_by_role('link', name='Abrir consulta pelo teclado')
        group = sample.locator('.util-focusable-group')
        expect(skip).to_have_css('width', '1px')
        expect(group).to_have_css('width', '1px')
        page.keyboard.press('Tab')
        expect(skip).to_be_focused()
        assert skip.bounding_box()['width'] > 1
        page.keyboard.press('Tab')
        expect(group.get_by_role('link')).to_be_focused()
        assert group.bounding_box()['width'] > 1


routes = {
    'clearfix': '#/clearfix', 'ratio': '#/proporcao',
    'icon-link': '#/link-icone', 'float': '#/flutuacao',
    'text-truncation': '#/truncamento', 'vertical-rule': '#/divisor-vertical',
    'visibility': '#/visibilidade', 'visually-hidden': '#/oculto-visual',
}
verified = defaultdict(list)
with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as playwright:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = launch_chromium(playwright)
    for width, height in [(390, 844), (1440, 900)]:
        for theme in ['light', 'dark']:
            page = browser.new_page(viewport={'width': width, 'height': height})
            page.add_init_script(f"localStorage.setItem('library-theme-mode', JSON.stringify('{theme}'))")
            for name, route in routes.items():
                try:
                    page.goto(f'http://127.0.0.1:{server.server_port}/{route}')
                    expect(page.locator('#utility-choice')).to_be_visible()
                    assert page.locator('body').evaluate("el => el.classList.contains('dark')") == (theme == 'dark')
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                    verify(page, name)
                except Exception as error:
                    raise AssertionError(f'{name}, {width}×{height}, {theme}') from error
                verified[name].append({'width': width, 'height': height, 'theme': theme})
            page.close()
            print(f'{width}×{height}, {theme}: {len(routes)} páginas passaram', flush=True)
    browser.close()

entries = {f'modules/utilities/{name}': {'route': route, 'scenarios': verified[name]} for name, route in routes.items()}
Path('reports/equivalencia-integral-utilitarios.json').write_text(json.dumps(entries, indent=2) + '\n', encoding='utf-8')
