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


def accordion(page, _):
    entries = page.locator('.lab-accordion details')
    expect(entries).to_have_count(4)
    expect(entries.first).to_have_attribute('open', '')
    for index in [1, 2, 3, 0]:
        entry = entries.nth(index)
        entry.locator('summary').press('Enter')
        expect(entry).to_have_attribute('open', '')
        expect(page.locator('.lab-accordion details[open]')).to_have_count(1)
    entries.first.locator('summary').press('Space')
    expect(page.locator('.lab-accordion details[open]')).to_have_count(0)


def breadcrumbs(page, base):
    crumbs = page.locator('#ui-crumbs')
    level = page.locator('#ui-crumb-level')
    for label, count in [('Visão geral', 1), ('Relatórios', 2), ('Exportação', 3)]:
        level.select_option(label)
        expect(crumbs.locator('li')).to_have_count(count)
        expect(crumbs.locator('[aria-current=page]')).to_have_text(label)
    dividers = crumbs.locator('.ui-crumb-separator')
    for value, symbol in [('slash', '/'), ('chevron', '›')]:
        page.locator('#ui-crumb-divider').select_option(value)
        expect(dividers).to_have_text([symbol, symbol])
    page.locator('#ui-crumb-divider').select_option('svg')
    expect(dividers.locator('svg')).to_have_count(2)
    crumbs.get_by_role('link', name='Relatórios').press('Enter')
    expect(page).to_have_url(base + '#/relatorios-suporte')


def hoverbox(page, _):
    stage = page.locator('#ui-reveal-image')
    panel = page.locator('#ui-reveal-panel')
    expect(panel).to_be_hidden()
    stage.hover()
    expect(panel).to_be_visible()
    expect(panel).to_contain_text('Série mensal')
    page.mouse.move(0, 0)
    expect(panel).to_be_hidden()
    page.locator('#ui-reveal-mode').select_option('image')
    show = page.locator('#ui-reveal-toggle')
    show.press('Enter')
    expect(panel).to_be_visible()
    expect(panel.locator('img')).to_have_attribute('src', 'media/formularios.png')
    page.locator('[data-ui-variant]').select_option('1')
    expect(stage.locator('img').first).to_have_attribute('src', 'media/formularios.png')
    expect(panel.locator('img')).to_have_attribute('src', 'media/graficos.png')
    show.press('Enter')
    expect(panel).to_be_hidden()


def images(page, _):
    preview = page.locator('#ui-image-preview')
    image = preview.locator('img')
    variant = page.locator('[data-ui-variant]')
    expect(image).to_be_visible()
    assert image.evaluate('el => el.complete && el.naturalWidth > 0')
    for value in ['responsive', 'thumbnail', 'start', 'end', 'center']:
        variant.select_option(value)
        expect(preview).to_have_attribute('data-ui-variant-target', value)
        assert image.bounding_box()['width'] <= preview.bounding_box()['width']
        if value == 'thumbnail':
            expect(image).to_have_css('border-top-width', '1px')
        if value in ['start', 'end']:
            assert image.evaluate('el => getComputedStyle(el).float') in {
                'start': ['inline-start', 'left'], 'end': ['inline-end', 'right']
            }[value]
    page.locator('#ui-image-fit').select_option('cover')
    expect(image).to_have_css('object-fit', 'cover')


def popovers(page, _):
    default = page.get_by_role('button', name='Ver contexto do registro')
    default.press('Enter')
    expect(page.locator('#ui-popover')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#ui-popover')).to_be_hidden()
    for side in ['top', 'right', 'bottom', 'left']:
        trigger = page.locator(f'button[data-ui-placement={side}]')
        panel = page.locator(f'#ui-popover-{side}')
        trigger.press('Enter')
        expect(panel).to_be_visible()
        opposite = {'top': 'bottom', 'bottom': 'top', 'left': 'right', 'right': 'left'}[side]
        expect(panel).to_have_css('position-area', re.compile(f'^(?:{side}|{opposite})$'))
        assert panel.evaluate('el => { const r=el.getBoundingClientRect(); return r.width>0 && r.height>0 && r.left>=0 && r.right<=innerWidth+1; }')
        panel.get_by_role('button', name='Fechar detalhes').press('Enter')
        expect(panel).to_be_hidden()
    default.click()
    page.locator('#library-view h1').click()
    expect(page.locator('#ui-popover')).to_be_hidden()


def scrollspy(page, _):
    panel = page.get_by_role('region', name='Conteúdo com rolagem')
    choices = page.locator('[data-ui-scroll]')
    expect(choices).to_have_count(4)
    expect(choices.first).to_have_attribute('aria-current', 'location')
    for index in [1, 2, 3, 0]:
        chosen = panel.locator(f'#ui-section-{index}')
        choices.nth(index).press('Enter')
        expect(chosen).to_be_focused()
        expect(choices.nth(index)).to_have_attribute('aria-current', 'location')
    panel.press('End')
    expect(choices.last).to_have_attribute('aria-current', 'location')
    panel.press('Home')
    expect(choices.first).to_have_attribute('aria-current', 'location')


def search(page, base):
    field = page.locator('#ui-search')
    panel = page.locator('#ui-search-panel')
    expect(panel).to_be_hidden()
    field.focus()
    expect(panel.get_by_role('heading')).to_have_text([
        'Visitados recentemente', 'Filtros sugeridos', 'Arquivos', 'Pessoas'])
    field.fill('grfco')
    expect(panel.get_by_role('link', name=re.compile('Gráfico')).first).to_be_visible()
    field.fill('semresultado19823')
    expect(panel).to_contain_text('Nenhuma demonstração encontrada')
    page.get_by_role('button', name='Fechar resultados').click()
    expect(panel).to_be_hidden()
    field.click()
    expect(panel).to_be_visible()
    field.press('Escape')
    expect(panel).to_be_hidden()
    field.fill('perfil')
    field.press('ArrowDown')
    result = panel.get_by_role('link').first
    expect(result).to_be_focused()
    route = result.get_attribute('href')
    result.press('Enter')
    expect(page).to_have_url(base + route)
    page.goto(base + '#/busca-componente')
    field.focus()
    expect(panel.locator('section').first.locator('a').first).to_have_attribute('href', route)


def tooltips(page, _):
    for key, side in [('a', 'top'), ('b', 'right'), ('c', 'bottom'), ('d', 'left'), ('html', 'bottom')]:
        tip = page.locator(f'#ui-tip-{key}')
        trigger = page.locator(f'button[aria-describedby=ui-tip-{key}]')
        trigger.focus()
        expect(tip).to_be_visible()
        opposite = {'top': 'bottom', 'bottom': 'top', 'left': 'right', 'right': 'left'}[side]
        expect(tip).to_have_css('position-area', re.compile(f'^(?:{side}|{opposite})$'))
        assert tip.evaluate('el => {const r=el.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth+1}')
        if key == 'html':
            expect(tip.locator('em')).to_have_text('Prazo')
            expect(tip.locator('strong')).to_have_text('dias úteis')
        page.keyboard.press('Escape')
        expect(tip).to_be_hidden()
    first = page.locator('button[aria-describedby=ui-tip-a]')
    first.hover()
    expect(page.locator('#ui-tip-a')).to_be_visible()
    page.mouse.move(0, 0)
    expect(page.locator('#ui-tip-a')).to_be_hidden()


def typed(page, _):
    message = page.locator('#ui-typed')
    stop = page.locator('#ui-typed-stop')
    start = page.locator('#ui-typed-play')
    expect(message).to_have_text('Consulte os componentes.')
    page.clock.run_for(1550)
    expect(message).not_to_have_text('Consulte os componentes.')
    stop.press('Enter')
    expect(message).to_have_text('Acompanhe os indicadores.')
    expect(start).to_be_focused()
    page.clock.fast_forward(3000)
    expect(message).to_have_text('Acompanhe os indicadores.')
    start.press('Enter')
    page.clock.run_for(1000)
    expect(message).to_have_text('Revise os formulários.')
    page.emulate_media(reduced_motion='reduce')
    page.reload()
    expect(stop).to_be_disabled()
    page.locator('#ui-typed-next').press('Enter')
    expect(message).to_have_text('Acompanhe os indicadores.')


def emoji(page, _):
    field = page.locator('#lab-emoji-text')
    show = page.get_by_text('Inserir emoji', exact=True)
    field.fill('Antes x depois')
    field.evaluate('el => el.setSelectionRange(6, 7)')
    show.press('Enter')
    filter_field = page.locator('#lab-emoji-search')
    filter_field.fill('coracao')
    heart = page.get_by_role('button', name='Coração')
    expect(heart).to_be_visible()
    expect(page.get_by_role('button', name='Concluído')).to_be_hidden()
    filter_field.fill('naoexiste')
    expect(page.locator('#lab-emoji-empty')).to_be_visible()
    filter_field.fill('coracao')
    heart.press('Enter')
    expect(field).to_have_value('Antes ❤️ depois')
    expect(field).to_be_focused()
    expect(page.locator('#lab-emoji-picker')).not_to_have_attribute('open')


def ranges(page, _):
    examples = [('default', '100', '51'), ('limited', '5', '4'), ('half', '5', '3')]
    for variant, maximum, following in examples:
        slider = page.locator(f'#lab-range-{variant}')
        slider.press('ArrowRight')
        expect(slider).to_have_value(following)
        slider.press('Home')
        expect(slider).to_have_value('0')
        slider.press('End')
        expect(slider).to_have_value(maximum)
    half = page.locator('#lab-range-half')
    half.press('ArrowLeft')
    expect(half).to_have_value('4.5')
    expect(page.locator('output[for=lab-range-half]')).to_have_text('4,5')
    page.get_by_role('button', name='Restaurar prioridades').press('Enter')
    expect(half).to_have_value('2.5')
    expect(page.locator('output[for=lab-range-half]')).to_have_text('2,5')


def icons(page, _):
    route = page.url.rsplit('/', 1)[-1]
    icon, font, indicator = {
        'bootstrap-icons': ('bell-fill', 'bootstrap', True),
        'font-awesome': ('bell', 'awesome', True),
        'feather': ('bell', None, False),
        'material-icons': ('notifications', 'material', False),
    }[route]
    collection = page.get_by_role('region', name='Catálogo da coleção')
    count = page.locator('#full-icon-count')
    expect(count).to_contain_text('página 1')
    collection.get_by_role('button', name='Próxima página').press('Enter')
    expect(count).to_contain_text('página 2')
    collection.get_by_role('button', name='Página anterior').press('Enter')
    expect(count).to_contain_text('página 1')
    field = page.locator('#full-icon-search')
    field.fill('semiconeconhecido')
    expect(count).to_have_text('Nenhum ícone encontrado.')
    field.fill(icon)
    example = collection.locator(f'button[data-icon-name={icon}]')
    expect(example).to_be_visible()
    glyph = example.locator('.full-icon-example [aria-hidden=true]')
    if font:
        expect(glyph).to_have_class('external-icon external-icon-' + font)
        assert glyph.evaluate('''el => {
          const {fontSize, fontFamily} = getComputedStyle(el);
          return document.fonts.load(fontSize + ' ' + fontFamily, el.textContent).then(fonts => fonts.length > 0);
        }''')
    else:
        expect(glyph).to_have_attribute('src', 'vendor/feather/bell.svg')
        assert glyph.evaluate('el => el.decode().then(() => el.naturalWidth > 0)')
    example.press('Enter')
    expect(page.locator('#full-icon-selection')).to_contain_text(icon + '.')
    if indicator:
        page.locator('#full-icon-badge').check()
        expect(example.locator('.full-icon-indicator')).to_be_visible()
        page.locator('#full-icon-badge').uncheck()
        expect(collection.locator('.full-icon-indicator').first).to_be_hidden()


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
    'modules/components/accordion': ('#/navegacao', accordion),
    'modules/components/breadcrumbs': ('#/trilha', breadcrumbs),
    'modules/components/pictures/hoverbox': ('#/imagem-revelacao', hoverbox),
    'modules/components/pictures/images': ('#/imagens', images),
    'modules/components/popovers': ('#/popover', popovers),
    'modules/components/scrollspy': ('#/indice-rolagem', scrollspy),
    'modules/components/search': ('#/busca-componente', search),
    'modules/components/tooltips': ('#/dicas', tooltips),
    'modules/components/typed-text': ('#/texto-animado', typed),
    'modules/forms/advance/emoji-button': ('#/emoji', emoji),
    'modules/forms/basic/range': ('#/faixa', ranges),
    'modules/icons/bootstrap-icons': ('#/bootstrap-icons', icons),
    'modules/icons/feather': ('#/feather', icons),
    'modules/icons/font-awesome': ('#/font-awesome', icons),
    'modules/icons/material-icons': ('#/material-icons', icons),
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
                        if audit is typed:
                            page.clock.install()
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
