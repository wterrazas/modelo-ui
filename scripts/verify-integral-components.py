"""Verify Falcon component variants and publish evidence for their local routes."""
import json
import re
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


def anchor(page, base):
    links = page.locator('.ui-interface [data-ui-scroll]')
    expect(links).to_have_count(3)
    for index, link in enumerate(links.all()):
        fragment = f'#/ancoras#ui-section-{index}'
        expect(link).to_have_attribute('href', fragment)
        link.press('Enter')
        expect(page).to_have_url(base + fragment)
        expect(page.locator(f'#ui-section-{index}')).to_be_focused()
        expect(links.nth(index)).to_have_attribute('aria-current', 'location')
    heading_link = page.get_by_role('link', name='Link para Indicadores')
    expect(heading_link).to_have_attribute('href', '#/ancoras#ui-section-2')
    page.reload()
    expect(page.locator('#ui-section-2')).to_be_focused()
    expect(page.locator('#sidebar a[href="#/ancoras"]')).to_have_attribute('aria-current', 'page')


def background(page, _):
    selector = page.locator('#ui-surface')
    preview = page.locator('#ui-surface-preview')
    video = page.locator('#ui-background-video')
    selector.select_option('image')
    expect(preview).to_have_attribute('data-surface', 'image')
    assert preview.evaluate("element => getComputedStyle(element, '::before').backgroundImage.includes('url(')")
    expect(video).to_be_hidden()
    selector.select_option('video')
    expect(video).to_be_visible()
    assert video.evaluate('element => element.muted && element.loop && element.playsInline')
    pause = page.get_by_role('button', name='Pausar vídeo de fundo')
    expect(pause).to_be_visible()
    page.wait_for_function("document.querySelector('#ui-background-video').currentTime > 0")
    pause.press('Enter')
    play = page.get_by_role('button', name='Reproduzir vídeo de fundo')
    expect(play).to_be_visible()
    play.press('Enter')
    expect(pause).to_be_visible()
    selector.select_option('image')
    expect(video).to_be_hidden()
    assert video.evaluate('element => element.paused')


def collapse(page, _):
    link = page.locator('#demo-toggle-link')
    button = page.locator('#demo-toggle')
    panel = page.locator('#demo-panel')
    expect(panel).to_be_hidden()
    link.press('Enter')
    expect(panel).to_be_visible()
    expect(button).to_have_attribute('aria-expanded', 'true')
    button.press('Enter')
    expect(panel).to_be_hidden()
    expect(link).to_have_attribute('aria-expanded', 'false')
    link.press('Space')
    expect(panel).to_be_visible()
    for name, target in [('Alternar orientações', '#demo-guidelines'), ('Alternar prazos', '#demo-deadlines')]:
        toggle = page.get_by_role('button', name=name)
        toggle.press('Enter')
        expect(page.locator(target)).to_be_visible()
        expect(toggle).to_have_attribute('aria-expanded', 'true')
        toggle.press('Enter')
        expect(page.locator(target)).to_be_hidden()
    both = page.get_by_role('button', name='Alternar os dois painéis')
    for state in [True, False]:
        both.press('Enter')
        for target in ['#demo-guidelines', '#demo-deadlines']:
            expect(page.locator(target)).to_be_visible(visible=state)


def countup(page, _):
    page.clock.install()
    start = page.get_by_role('button', name='Iniciar contagem')
    output = page.locator('#ui-count')
    formats = {
        'integer': '36.487', 'decimal': '36,48', 'currency': 'R$\u00a036.487,00',
        'ungrouped': '36487', 'space': '36 487', 'suffix': '36,49 mil', 'slow': '23.542',
    }
    for variant, result in formats.items():
        page.get_by_label('Formato').select_option(variant)
        start.press('Enter')
        if variant == 'slow':
            page.clock.run_for(1000)
            expect(start).to_be_disabled()
            expect(output).not_to_have_text(result)
        page.clock.fast_forward(11000 if variant == 'slow' else 1000)
        expect(output).to_have_text(result)
        expect(start).to_be_enabled()
        expect(page.locator('#ui-status')).to_contain_text(result)
    page.emulate_media(reduced_motion='reduce')
    start.press('Enter')
    page.clock.run_for(30)
    expect(start).to_be_enabled()
    page.emulate_media(reduced_motion='no-preference')


def figures(page, _):
    figure = page.locator('.ui-interface figure')
    caption = figure.locator('figcaption')
    expect(figure.locator('img')).to_have_attribute('alt', re.compile(r'.+'))
    expect(caption).to_contain_text('Série mensal')
    selector = page.get_by_label('Alinhamento da legenda')
    for value, align in [('start', 'start'), ('center', 'center'), ('end', 'end')]:
        selector.select_option(value)
        expect(caption).to_have_css('text-align', align)


def gallery(page, _):
    trigger = page.locator('[data-ui-gallery="0"]:not([data-ui-gallery-single])')
    dialog = page.get_by_role('dialog', name='Imagem ampliada')
    trigger.press('Enter')
    expect(dialog).to_be_visible()
    caption = dialog.locator('figcaption')
    expect(caption).to_contain_text('Série mensal')
    next_image = dialog.get_by_role('button', name='Próxima imagem')
    for label in ['Revisão de formulário', 'Revisão de pedido', 'Série mensal']:
        next_image.press('Enter')
        expect(caption).to_contain_text(label)
        expect(next_image).to_be_focused()
    dialog.get_by_role('button', name='Imagem anterior').press('Enter')
    expect(caption).to_contain_text('Revisão de pedido')
    page.keyboard.press('Escape')
    expect(dialog).to_be_hidden()
    expect(trigger).to_be_focused()
    single = page.get_by_role('button', name='Ampliar imagem individual')
    single.press('Enter')
    expect(dialog).to_be_visible()
    expect(dialog.locator('[data-gallery-step]')).to_have_count(0)
    dialog.get_by_role('button', name='Fechar galeria').press('Enter')
    expect(single).to_be_focused()


def sortable(page, _):
    first = page.get_by_role('list', name='Pendentes')
    second = page.get_by_role('list', name='Em revisão')
    item = 'Conferir dados'
    row = first.get_by_role('listitem').filter(has_text=item)
    row.get_by_role('button', name=f'Descer {item}').press('Enter')
    expect(first.get_by_role('listitem').nth(1)).to_contain_text(item)
    row.get_by_role('button', name=f'Mover para Em revisão: {item}').press('Enter')
    expect(second.get_by_role('listitem').last).to_contain_text(item)
    expect(second.get_by_role('button', name=f'Mover para Pendentes: {item}')).to_be_focused()
    moved = second.get_by_role('listitem').filter(has_text=item)
    for _ in range(2):
        moved.get_by_role('button', name=f'Subir {item}').press('Enter')
    expect(second.get_by_role('listitem').first).to_contain_text(item)
    source = moved.locator('[data-sort-handle]')
    target = first.locator('[data-sort-handle]').first
    def place_in_view(source, target):
        center = (source.bounding_box()['y'] + target.bounding_box()['y']) / 2
        page.evaluate('center => window.scrollBy({top: center - innerHeight / 2, behavior: "instant"})', center)
        return source.bounding_box(), target.bounding_box()

    start, end = place_in_view(source, target)
    page.mouse.move(start['x'] + 10, start['y'] + 8)
    page.mouse.down()
    page.mouse.move(end['x'] + 10, end['y'] + 8, steps=12)
    page.mouse.move(end['x'] + 11, end['y'] + 9)
    page.mouse.up()
    expect(first.get_by_role('listitem').first).to_contain_text(item)
    expect(second.get_by_role('listitem')).to_have_count(2)
    handle, target = place_in_view(
        first.locator('[data-sort-handle]').first, second.locator('[data-sort-handle]').first)
    cdp = page.context.new_cdp_session(page)
    try:
        for event, points in [('touchStart', [handle]), ('touchMove', [target]), ('touchEnd', [])]:
            cdp.send('Input.dispatchTouchEvent', {'type': event, 'touchPoints': [
                {'x': position['x'] + 10, 'y': position['y'] + 8} for position in points
            ]})
    finally:
        cdp.detach()
    expect(second.get_by_role('listitem').first).to_contain_text(item)
    expect(first.get_by_role('listitem')).to_have_count(3)


def tabs(page, _):
    group = page.get_by_role('tablist', name='Dados da solicitação')
    selector = page.get_by_label('Estilo das abas')
    for design in ['basic', 'pills']:
        selector.select_option(design)
        expect(group).to_have_attribute('data-style', design)
        tab = group.get_by_role('tab', name='Resumo')
        tab.click()
        expect(page.get_by_role('tabpanel', name='Resumo')).to_be_visible()
        for key, label in [('ArrowRight', 'Histórico'), ('End', 'Orientações'), ('Home', 'Resumo')]:
            tab.press(key)
            tab = group.get_by_role('tab', name=label)
            expect(tab).to_be_focused()
            expect(tab).to_have_attribute('aria-selected', 'true')
            expect(page.get_by_role('tabpanel', name=label)).to_be_visible()
        expect(page.get_by_role('tabpanel')).to_have_count(1)


def rating(page, _):
    radios = page.get_by_role('radio')
    expect(radios).to_have_count(10)
    for index, radio in enumerate(radios.all(), start=1):
        radio.check()
        expect(radio).to_be_checked()
        assert page.locator('.lab-rating').evaluate(
            "el => el.style.getPropertyValue('--rating-fill')") == f'{index * 10}%'
    half = page.get_by_role('radio', name='3,5 estrelas', exact=True)
    stars = page.locator('.lab-rating')
    bounds = stars.bounding_box()
    stars.hover(position={'x': bounds['width'] * .64, 'y': bounds['height'] / 2})
    assert stars.evaluate("el => el.style.getPropertyValue('--rating-fill')") == '70%'
    stars.click(position={'x': bounds['width'] * .64, 'y': bounds['height'] / 2})
    expect(half).to_be_checked()
    half.press('ArrowRight')
    expect(page.get_by_role('radio', name='4 estrelas', exact=True)).to_be_checked()
    page.keyboard.press('ArrowLeft')
    expect(half).to_be_checked()
    page.get_by_role('button', name='Registrar avaliação').press('Enter')
    expect(page.locator('[data-lab-status]')).to_contain_text('Avaliação de 3,5')


def select(page, _):
    control = page.locator('select[name=area]')
    size = page.locator('#lab-native-size')
    control.select_option(label='Operações')
    expect(control).to_have_value('Operações')
    heights = []
    for value in ['compact', 'normal', 'large']:
        size.select_option(value)
        heights.append(control.bounding_box()['height'])
        expect(control).to_have_value('Operações')
    assert heights[0] < heights[1] < heights[2], heights


CASES = {
    'modules/components/anchor': ('#/ancoras', anchor),
    'modules/components/background': ('#/fundos-componentes', background),
    'modules/components/collapse': ('#/recolhimento', collapse),
    'modules/components/countup': ('#/contador-animado', countup),
    'modules/components/navs-and-tabs/tabs': ('#/abas', tabs),
    'modules/components/pictures/figures': ('#/figuras', figures),
    'modules/components/pictures/lightbox': ('#/galeria-modal', gallery),
    'modules/components/sortable': ('#/lista-ordenavel', sortable),
    'modules/forms/advance/rating': ('#/avaliacao', rating),
    'modules/forms/basic/select': ('#/selecao', select),
}

def main():
    results = defaultdict(list)
    with ThreadingHTTPServer(('127.0.0.1', 0), BuildHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = launch_chromium(playwright)
        base = f'http://127.0.0.1:{server.server_port}/'
        for width, height in [(390, 844), (1440, 900)]:
            for theme in ['light', 'dark']:
                for reference, (route, audit) in CASES.items():
                    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=True)
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    page.add_init_script(f"localStorage.setItem('library-theme-mode', JSON.stringify('{theme}'))")
                    try:
                        page.goto(base + route)
                        expect(page.locator('#library-view h1')).to_be_visible()
                        assert page.locator('body').evaluate("body => body.classList.contains('dark')") == (theme == 'dark')
                        audit(page, base)
                        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
                        violations = page.evaluate(
                            "async () => (await axe.run('#library-view')).violations.map(rule => [rule.id, rule.nodes.map(node => node.target)])")
                        assert not violations, violations
                        assert not errors, errors
                    except Exception as error:
                        raise AssertionError(f'{reference}, {width}×{height}, {theme}') from error
                    finally:
                        page.close()
                    results[reference].append({'width': width, 'height': height, 'theme': theme})
                print(f'{width}×{height}, {theme}: {len(CASES)} páginas passaram', flush=True)
        browser.close()
    results = {ref: {'route': route, 'scenarios': results[ref]} for ref, (route, _) in CASES.items()}
    Path('reports/equivalencia-integral-componentes.json').write_text(
        json.dumps(results, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
