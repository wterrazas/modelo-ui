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


def select_tones(page, selector, sample, tones, property):
    colors = set()
    for tone in tones:
        page.locator(selector).select_option(tone)
        expect(sample).to_have_attribute('data-tone', tone)
        colors.add(sample.evaluate('(e, prop) => getComputedStyle(e).getPropertyValue(prop)', property))
    assert len(colors) == len(tones), colors


TONES = 'primary secondary success danger warning info light dark'.split()


def alerts(page, base):
    preview = page.locator('#demo-alert-preview')
    select_tones(page, '#demo-alert-tone', preview, TONES, 'background-color')
    page.locator('#demo-alert-tone').select_option('danger')
    icon = page.locator('#demo-alert-symbol')
    icon_toggle = page.get_by_role('checkbox', name='Mostrar ícone')
    expect(icon).to_be_hidden()
    icon_toggle.press('Space')
    expect(icon).to_have_text('×')
    expect(icon).to_be_visible()
    expect(icon).to_have_attribute('aria-hidden', 'true')
    dismiss, restore = page.locator('#demo-dismiss'), page.locator('#demo-restore')
    dismiss.press('Enter')
    expect(page.locator('#demo-notice')).to_be_hidden()
    expect(restore).to_be_focused()
    expect(page.locator('#demo-status')).to_have_text('Aviso dispensado.')
    restore.press('Enter')
    expect(dismiss).to_be_focused()
    page.get_by_role('link', name='Abrir formulário de validação').press('Enter')
    expect(page).to_have_url(base + '#/validacao')
    page.go_back()
    expect(page.locator('#demo-notice')).to_be_visible()


def badges(page, _):
    badge = page.locator('#demo-badge')
    selector = page.locator('#demo-select')
    for value, label in [('pending','Pendente'),('review','Em análise'),('done','Concluído')]:
        selector.select_option(value)
        expect(badge).to_have_text(label)
        expect(page.locator('#demo-status')).to_contain_text(label)
    rounded = page.get_by_role('checkbox', name='Formato em cápsula')
    for style in ('soft','solid'):
        page.locator('#demo-badge-style').select_option(style)
        expect(badge).to_have_attribute('data-style',style)
        for shape in (False,True):
            rounded.set_checked(shape)
            expect(badge).to_have_attribute('data-round',str(shape).lower())
            select_tones(page, '#demo-badge-tone', badge, TONES, 'background-color')
    assert badge.evaluate('el => parseFloat(getComputedStyle(el).borderRadius) >= el.offsetHeight / 2')


def cards(page, base):
    summary = page.locator('#demo-cards > .card')
    expect(summary).to_have_count(3)
    expect(summary.locator('.library-stat')).to_have_text(['14','21','6'])
    mode = page.locator('#action-example-choice')
    preview = page.locator('.action-example-preview')
    mode.select_option(label='Cartão com imagem')
    assert preview.get_by_role('img').evaluate('el => el.decode().then(() => el.naturalWidth > 0)')
    mode.select_option(label='Imagem de fundo')
    assert 'url(' in preview.locator('.action-image-background').evaluate('el => getComputedStyle(el).backgroundImage')
    mode.select_option(label='Notificação')
    preview.get_by_role('button',name='Dispensar notificação').press('Enter')
    expect(preview.locator('.action-tile')).to_be_hidden()
    expect(mode).to_be_focused()
    mode.select_option(label='Grupo de cartões')
    cards = preview.locator('.action-tile')
    expect(cards).to_have_count(3)
    if page.viewport_size['width'] == 390:
        assert cards.nth(1).bounding_box()['y'] > cards.first.bounding_box()['y']
    else:
        assert cards.nth(1).bounding_box()['x'] > cards.first.bounding_box()['x']
    mode.select_option(label='Estilos de cartão')
    expect(cards).to_have_count(2)
    for variant, prop in [('Cor de fundo','background-color'),('Borda do cartão','border-top-color')]:
        mode.select_option(label=variant)
        colors = set()
        for tone in TONES:
            page.locator('#action-card-tone').select_option(tone)
            colors.add(cards.first.evaluate('(e,p) => getComputedStyle(e).getPropertyValue(p)', prop))
        assert len(colors) == len(TONES), colors
    summary.first.get_by_role('link',name='Abrir consulta').press('Enter')
    expect(page).to_have_url(base + '#/consulta')
    page.go_back()


def progress(page, _):
    checks = page.get_by_role('group', name='Etapas concluídas').get_by_role('checkbox')
    bar = page.locator('.lab-progress-example')
    fill, second = bar.locator('.lab-progress-fill'), bar.locator('.lab-progress-secondary')
    for current, check in enumerate(checks.all(), 1):
        check.press('Space')
        expect(page.locator('#demo-progress')).to_have_attribute('value', str(current))
        expect(bar).to_have_attribute('aria-valuenow', str(current*25))
    checks.last.press('Space')
    selector = page.locator('#demo-progress-variant')
    selector.select_option('label')
    expect(fill).to_have_text('75%')
    selector.select_option('height')
    assert bar.bounding_box()['height']>=24
    selector.select_option('colored')
    select_tones(page,'#demo-progress-tone',bar,['primary','success','danger','warning','info'],'--lab-tone')
    selector.select_option('multiple')
    expect(bar).to_have_attribute('aria-valuetext','75% concluído: 50% da primeira série e 25% da segunda')
    assert abs(fill.bounding_box()['width'] - second.bounding_box()['width']*2) < 3
    selector.select_option('striped')
    assert 'linear-gradient' in fill.evaluate('el => getComputedStyle(el).backgroundImage')
    selector.select_option('animated')
    expect(fill).to_have_css('animation-name','lab-stripes')
    page.emulate_media(reduced_motion='reduce')
    expect(fill).to_have_css('animation-name','none')
    expect(page.locator('#demo-status')).to_contain_text('3 de 4')


def spinners(page, _):
    spinner = page.locator('#demo-loading')
    load, stop = page.locator('#demo-load'), page.locator('#demo-stop')
    for kind, prop, animation in [('ring','border-top-color','lab-spin'),('grow','background-color','lab-grow')]:
        page.locator('#demo-spinner-kind').select_option(kind)
        load.press('Enter')
        expect(load).to_have_attribute('aria-busy','true')
        expect(stop).to_be_focused()
        expect(spinner).to_have_css('animation-name',animation)
        select_tones(page,'#demo-spinner-color',spinner,TONES,prop)
        expect(load.locator('.lab-spinner')).to_be_visible()
        stop.press('Enter')
        expect(spinner).to_be_hidden()
        expect(load).to_be_focused()
        expect(page.locator('#demo-status')).to_have_text('Carregamento cancelado.')
    page.locator('#demo-spinner-small').check()
    page.emulate_media(reduced_motion='reduce')
    load.press('Enter')
    expect(spinner).to_have_css('width','16px')
    expect(spinner).to_have_css('animation-name','none')
    page.clock.fast_forward(1500)
    expect(spinner).to_be_hidden()
    expect(load).to_be_enabled()
    expect(page.locator('#demo-status')).to_have_text('Carregamento concluído.')


def timeline(page, _):
    line = page.locator('.lab-timeline')
    visible = line.locator('li:not([hidden])')
    expect(visible).to_have_count(4)
    for date in line.locator('time').all():
        expect(date).to_have_attribute('datetime','2026-12-02')
    page.locator('#demo-timeline-layout').select_option('zigzag')
    image = line.get_by_role('img')
    expect(image).to_be_visible()
    assert image.evaluate('el => el.decode().then(() => el.naturalWidth > 0)')
    first, second = visible.nth(0).bounding_box(), visible.nth(1).bounding_box()
    assert (second['x'] > first['x']) == (page.viewport_size['width'] >= 768)
    selector = page.locator('#demo-timeline-filter')
    selector.select_option('pending')
    expect(visible).to_have_count(2)
    expect(image).to_have_count(0)
    selector.select_option('done')
    expect(visible).to_have_count(2)
    expect(image).to_be_visible()
    page.locator('#demo-timeline-layout').select_option('vertical')
    expect(image).to_have_count(0)
    selector.select_option('all')
    expect(visible).to_have_count(4)


def animated_icons(page, _):
    selector = page.locator('[data-ui-variant]')
    icon = page.locator('#ui-animation')
    start, stop = page.locator('#ui-animate'), page.locator('#ui-stop')
    for mode, animation in [('standard','lab-spin'),('loading','lab-spin'),('featured','ui-feature-pulse')]:
        selector.select_option(mode)
        expect(icon).to_have_attribute('data-ui-variant-target',mode)
        start.press('Enter')
        expect(icon).to_have_css('animation-name',animation)
        stop.press('Enter')
        expect(start).to_be_focused()
        expect(icon).to_have_css('animation-name','none')
    select_tones(page,'#ui-motion-tone',icon,['standard','success','danger'],'color')
    start.press('Enter')
    for choice, duration in [('500','0.5s'),('2000','2s')]:
        page.locator('#ui-motion-duration').select_option(choice)
        expect(icon).to_have_css('animation-duration',duration)
    stop.press('Enter')
    page.emulate_media(reduced_motion='reduce')
    start.press('Enter')
    expect(icon).to_have_css('animation-name','none')
    expect(page.locator('#ui-status')).to_contain_text('movimento reduzido')


def bottom_bar(page, base):
    nav = page.locator('#ui-bottom-bar')
    selector = page.locator('[data-ui-variant]')
    expect(nav).to_be_visible()
    compact = page.locator('#ui-bottom-compact')
    compact.check()
    if page.viewport_size['width'] >= 768:
        expect(nav).to_be_hidden()
    compact.uncheck()
    selector.select_option('triggered')
    expect(nav).to_be_hidden()
    toggle = page.locator('#ui-bottom-toggle')
    toggle.press('Enter')
    expect(toggle).to_have_attribute('aria-expanded','true')
    expect(nav).to_be_visible()
    toggle.press('Enter')
    expect(nav).to_be_hidden()
    selector.select_option('scroll')
    region = page.get_by_role('region',name='Prévia com rolagem da barra inferior')
    expect(nav).to_be_hidden()
    region.focus()
    region.press('End')
    expect(nav).to_be_visible()
    page.locator('#ui-bottom-breakpoint').select_option('992')
    if page.viewport_size['width'] >= 992:
        expect(nav).to_be_hidden()
    else:
        expect(nav).to_be_visible()
    page.locator('#ui-bottom-breakpoint').select_option('0')
    region.press('Home')
    expect(nav).to_be_hidden()
    region.evaluate('el => el.scrollTo(0, el.firstElementChild.offsetHeight-15)')
    expect(nav).to_be_hidden()
    page.locator('#ui-bottom-offset').select_option('40')
    expect(nav).to_be_visible()
    nav.get_by_role('link',name='Atividade').press('Enter')
    expect(page).to_have_url(base + '#/atividade-social')
    page.go_back()


def cookie_notice(page, _):
    page.get_by_role('button',name='Apenas essenciais').press('Enter')
    expect(page.locator('#ui-status')).to_have_text('Apenas armazenamento essencial.')
    page.reload()
    edit = page.get_by_role('button',name='Alterar escolha')
    expect(edit).to_be_visible()
    edit.press('Enter')
    page.get_by_role('button',name='Aceitar preferência opcional').press('Enter')
    expect(edit).to_be_focused()
    expect(page.locator('#ui-status')).to_have_text('Preferência opcional aceita.')
    preview = page.locator('#ui-consent-preview')
    toggle = page.locator('#ui-consent-toggle')
    start = page.locator('#ui-consent-start')
    toggle.press('Enter')
    expect(preview).to_be_visible()
    toggle.press('Enter')
    expect(preview).to_be_hidden()
    page.locator('#ui-consent-auto').check()
    page.locator('#ui-consent-delay').select_option('3000')
    page.locator('#ui-consent-once').check()
    start.press('Enter')
    page.clock.fast_forward(1000)
    expect(preview).to_be_hidden()
    page.clock.fast_forward(2500)
    expect(preview).to_be_visible()
    preview.get_by_role('button',name='Entendi').press('Enter')
    expect(toggle).to_be_focused()
    toggle.press('Enter')
    expect(preview).to_be_hidden()
    expect(page.locator('#ui-consent-preview-status')).to_contain_text('até expirar')
    page.reload()
    page.locator('#ui-consent-once').check()
    toggle.press('Enter')
    expect(preview).to_be_hidden()
    expect(page.locator('#ui-consent-preview-status')).to_contain_text('até expirar')
    page.clock.fast_forward(10000)
    toggle.press('Enter')
    expect(preview).to_be_visible()
    preview.get_by_role('button',name='Fechar aviso').press('Enter')
    expect(preview).to_be_hidden()


def navs(page, base):
    nav = page.locator('#lab-nav-links nav')
    expect(nav).to_have_css('flex-direction','column')
    expect(nav.locator('[aria-current=page]')).to_have_text('Painel operacional')
    expect(nav.get_by_role('link',name='Indisponível')).to_have_attribute('aria-disabled','true')
    active = nav.get_by_role('link',name='Consulta de registros')
    active.focus()
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement.textContent.trim() !== 'Indisponível'")
    page.locator('#lab-nav-stack').uncheck()
    expect(nav).to_have_css('flex-direction','row')
    layout = page.locator('#lab-nav-link-layout')
    for option in ('pills','fill','justify'):
        layout.select_option(option)
        expect(page.locator('#lab-navigation')).to_have_attribute('data-link-layout',option)
        if option == 'pills':
            expect(active).to_have_css('border-radius','999px')
        if option == 'fill':
            expect(active).to_have_css('flex-basis','auto')
        if option == 'justify':
            expect(active).to_have_css('flex-basis','0px')
    active.press('Enter')
    expect(page).to_have_url(base + '#/consulta')
    page.go_back()
    expect(nav.locator('[aria-current=page]')).to_have_text('Consulta de registros')
    page.locator('#lab-navigation').get_by_role('button',name='Biblioteca').press('Enter')
    expect(nav.locator('[aria-current=page]')).to_have_text('Catálogo')


def buttons(page, _):
    choice = page.locator('#action-example-choice')
    preview = page.locator('.action-example-preview')
    status = page.locator('.action-example-status')
    expect(choice.locator('option')).to_have_count(17)
    for label in ('Sólidos','Contorno'):
        choice.select_option(label=label)
        expect(preview).to_have_attribute('data-button-style','solid' if label=='Sólidos' else 'outline')
        colors = set()
        for tone in TONES:
            page.locator('#action-button-tone').select_option(tone)
            target = preview.get_by_role('button').first
            colors.add(target.evaluate("(e, key) => getComputedStyle(e)[key]",'backgroundColor' if label=='Sólidos' else 'borderTopColor'))
        assert len(colors)==len(TONES)
    for option, name in [('Fechar','Fechar aviso'),('Fechar em fundo escuro','Fechar aviso escuro'),('Fechar no padrão do modelo','Fechar painel fictício')]:
        choice.select_option(label=option)
        preview.get_by_role('button',name=name).press('Enter')
        expect(preview.locator('.action-close-surface')).to_be_hidden()
        expect(choice).to_be_focused()
    choice.select_option(label='Tamanhos')
    heights=[control.bounding_box()['height'] for control in preview.get_by_role('button').all()]
    assert heights[0]<heights[1]<heights[2]
    choice.select_option(label='Com ícone')
    expect(preview.get_by_role('button',name='Confirmar').locator('span')).to_have_attribute('aria-hidden','true')
    choice.select_option(label='Cápsula')
    expect(preview.get_by_role('button')).to_have_css('border-radius','999px')
    for label,count in [('Grupo básico',2),('Barra de ferramentas',3),('Tamanho do grupo',2),('Grupo vertical',2)]:
        choice.select_option(label=label)
        expect(preview.get_by_role('group').get_by_role('button')).to_have_count(count)
    choice.select_option(label='Barra com campo')
    preview.get_by_role('button',name='Buscar').press('Enter')
    expect(status).to_have_text('Informe o protocolo.')
    preview.get_by_label('Protocolo').fill('EX-09')
    preview.get_by_role('button',name='Buscar').press('Enter')
    expect(status).to_contain_text('EX-09')
    choice.select_option(label='Grupo vertical com menu')
    expect(preview.get_by_role('group',name='Ações da demonstração')).to_have_css('flex-direction','column')
    preview.get_by_text('Mais ações').press('Enter')
    preview.get_by_role('button',name='Consultar').press('Enter')
    expect(status).to_contain_text('Consultar')
    choice.select_option(label='Estado indisponível')
    expect(preview.get_by_role('button',name='Bloqueado')).to_be_disabled()
    choice.select_option(label='Botão de largura total')
    assert abs(preview.get_by_role('button').bounding_box()['width']-preview.bounding_box()['width'])<2


def dropdowns(page, base):
    menu = page.locator('#demo-menu-preview')
    stage = page.locator('#demo-menu-stage')
    choice = page.locator('#demo-menu-variant')
    for mode in ('example','link','variant','split','size','items','active','disabled','align','header','divider','form'):
        choice.select_option(mode)
        toggle = stage.locator('[aria-controls=demo-menu-preview]')
        toggle.press('Enter')
        expect(toggle).to_have_attribute('aria-expanded','true')
        expect(menu).to_be_visible()
        if mode=='active':
            expect(menu.get_by_role('link',name='Abrir consulta')).to_have_attribute('aria-current','true')
        if mode=='disabled':
            expect(menu.get_by_role('link',name='Exportação indisponível')).to_have_attribute('aria-disabled','true')
        if mode=='align':
            expect(stage).to_have_css('align-items','end')
        if mode=='header':
            expect(menu.get_by_text('Solicitação fictícia')).to_be_visible()
        if mode=='divider':
            expect(menu.get_by_role('separator')).to_be_visible()
        toggle.press('ArrowDown')
        expect(menu.get_by_role('link',name='Abrir consulta')).to_be_focused()
        page.keyboard.press('ArrowDown')
        expect(menu.get_by_role('button',name='Marcar para revisão')).to_be_focused()
        page.keyboard.press('Escape')
        expect(menu).to_be_hidden()
        expect(toggle).to_be_focused()
    choice.select_option('direction')
    for direction,axis in [('up','column-reverse'),('start','row-reverse'),('end','row'),('down','column')]:
        page.locator('#demo-menu-direction').select_option(direction)
        stage.locator('[aria-controls]').press('Enter')
        expect(stage).to_have_css('flex-direction',axis)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    choice.select_option('split')
    stage.get_by_role('button',name='Revisar agora').press('Enter')
    expect(page.locator('#demo-status')).to_have_text('Solicitação marcada para revisão.')
    choice.select_option('form')
    stage.locator('[aria-controls]').press('Enter')
    menu.get_by_role('button',name='Aplicar código').press('Enter')
    field=menu.get_by_label('Código fictício')
    expect(field).to_be_focused()
    field.fill('EX-09')
    field.press('Enter')
    expect(menu).to_be_hidden()
    expect(page.locator('#demo-status')).to_have_text('Código fictício aplicado.')
    stage.locator('[aria-controls]').press('Enter')
    menu.get_by_role('link',name='Abrir consulta').press('Enter')
    expect(page).to_have_url(base+'#/consulta')
    page.go_back()


def modals(page, _):
    primary=page.locator('#demo-dialog')
    primary.press('Enter')
    confirmation=page.get_by_role('dialog',name='Confirmar operação')
    expect(confirmation).to_be_visible()
    confirmation.get_by_role('button',name='Cancelar').press('Enter')
    expect(confirmation).to_be_hidden()
    expect(primary).to_be_focused()
    mode=page.locator('#action-dialog-mode')
    open_dialog=page.locator('#action-dialog-open')
    dialog=page.locator('#action-dialog')
    close=dialog.get_by_role('button',name='Fechar demonstração')
    open_dialog.press('Enter')
    expect(close).to_be_focused()
    page.keyboard.press('Escape')
    expect(dialog).to_be_hidden()
    expect(open_dialog).to_be_focused()
    mode.select_option('static')
    open_dialog.press('Enter')
    page.keyboard.press('Escape')
    expect(dialog).to_be_visible()
    submit=dialog.get_by_role('button',name='Registrar exemplo')
    submit.press('Enter')
    expect(dialog.get_by_label('Rótulo')).to_be_focused()
    dialog.get_by_label('Rótulo').select_option('Operações')
    dialog.get_by_label('Descrição').fill('Revisão fictícia')
    submit.press('Enter')
    expect(dialog.get_by_role('status')).to_have_text('Exemplo registrado para Operações.')
    close.press('Enter')
    mode.select_option('context')
    open_dialog.press('Enter')
    dialog.get_by_role('button',name='Conferir dica').focus()
    expect(dialog.get_by_role('tooltip')).to_be_visible()
    context=dialog.locator('#action-dialog-popover')
    dialog.get_by_role('button',name='Abrir contexto').press('Enter')
    expect(context).to_be_visible()
    page.keyboard.press('Escape')
    expect(context).to_be_hidden()
    close.press('Enter')
    mode.select_option('long')
    open_dialog.press('Enter')
    body=dialog.get_by_role('region',name='Etapas da conferência')
    assert body.evaluate('e => e.scrollHeight>e.clientHeight')
    body.press('End')
    page.wait_for_function('e => e.scrollTop>0',arg=body.element_handle())
    close.press('Enter')
    expect(open_dialog).to_be_focused()


def toasts(page, base):
    mode=page.locator('#demo-toast-mode')
    add=page.locator('#demo-toast-add')
    stack=page.locator('#demo-toast-stack')
    cards=stack.get_by_role('article')
    placement=page.locator('#demo-toast-placement')
    for direction in ('top-start','top-center','top-end','middle-center','bottom-start','bottom-center','bottom-end'):
        placement.select_option(direction)
        expect(stack).to_have_css('justify-self',direction.split('-')[1])
        expect(stack).to_have_css('align-self',{'bottom':'end','middle':'center','top':'start'}[direction.split('-')[0]])
    for kind in ('basic','stack','live','glass','color','custom'):
        mode.select_option(kind)
        add.press('Enter')
        add.press('Enter')
        expect(cards).to_have_count(2 if kind=='stack' else 1)
        expect(cards.first).to_have_attribute('data-variant',kind)
        if kind=='live':
            expect(page.locator('#demo-toast-status')).to_contain_text('acaba de chegar')
        if kind=='glass':
            assert '0.72' in cards.first.evaluate('e => getComputedStyle(e).backgroundColor')
        if kind=='custom':
            cards.first.get_by_role('link',name='Conferir solicitação').press('Enter')
            expect(page).to_have_url(base+'#/consulta')
            page.go_back()
        else:
            cards.first.get_by_role('button').press('Enter')
            expect(page.locator('#demo-toast-status')).to_contain_text('dispensada')
            expect(cards.first.get_by_role('button') if kind=='stack' else add).to_be_focused()


def offcanvas(page, base):
    chooser=page.locator('#demo-drawer-placement')
    trigger=page.locator('#demo-drawer-open')
    panel=page.locator('#demo-drawer')
    for placement in ('left','right','top','bottom'):
        chooser.select_option(placement)
        trigger.press('Enter')
        expect(panel).to_have_attribute('data-placement',placement)
        expect(panel.locator('[autofocus]')).to_be_focused()
        box=panel.bounding_box()
        viewport=page.viewport_size
        edge={'left':box['x'],'right':viewport['width']-box['x']-box['width'],
              'top':box['y'],'bottom':viewport['height']-box['y']-box['height']}[placement]
        assert abs(edge)<2,(placement,box)
        page.keyboard.press('Escape')
        expect(panel).to_be_hidden()
        expect(trigger).to_be_focused()
    page.locator('#demo-drawer-static').check()
    trigger.press('Enter')
    page.keyboard.press('Escape')
    expect(panel).to_be_visible()
    panel.get_by_role('button',name='Fechar painel').press('Enter')
    expect(trigger).to_be_focused()
    page.locator('#demo-drawer-static').uncheck()
    for backdrop, modal, overflow in [('modal',True,'hidden'),('scroll',True,'visible'),('plain',False,'visible')]:
        page.locator('#demo-drawer-backdrop').select_option(backdrop)
        trigger.press('Enter')
        expect(panel).to_be_visible()
        assert panel.evaluate("e => e.matches(':modal')")==modal
        expect(page.locator('html')).to_have_css('overflow',overflow)
        panel.get_by_role('button',name='Fechar painel').press('Enter')
        expect(trigger).to_be_focused()
    trigger.press('Enter')
    panel.get_by_role('link',name='Abrir consulta').press('Enter')
    expect(page).to_have_url(base+'#/consulta')
    page.go_back()


def calendar_component(page, base):
    month=page.locator('#ui-month')
    initial=month.inner_text()
    page.locator('#ui-month-next').press('Enter')
    assert month.inner_text()!=initial
    marker=page.locator('[data-calendar-mark]')
    expect(marker).to_have_attribute('data-ui-day','10')
    marker.press('Enter')
    expect(marker).to_have_attribute('aria-pressed','true')
    expect(marker).to_be_focused()
    event=page.locator('#ui-calendar-month-event').get_by_role('button')
    event.press('Enter')
    dialog=page.get_by_role('dialog',name='Conferência de solicitações')
    expect(dialog.locator('#ui-calendar-event-date')).to_contain_text('10 de')
    dialog.get_by_role('button',name='Fechar compromisso').press('Enter')
    expect(event).to_be_focused()
    page.locator('#ui-calendar-mode').select_option('agenda')
    agenda=page.locator('#ui-calendar-agenda')
    expect(agenda).to_be_visible()
    expect(page.locator('#ui-days')).to_be_hidden()
    page.get_by_role('button',name='Próxima semana').press('Enter')
    expect(agenda).to_contain_text('17 de')
    agenda.get_by_role('button').press('Enter')
    dialog.get_by_role('link',name='Abrir agenda completa').press('Enter')
    expect(page).to_have_url(base+'#/calendario')
    page.go_back()
    page.get_by_role('button',name='Hoje',exact=True).press('Enter')
    expect(month).to_have_text(initial)


def bootstrap_carousel(page, base):
    carousel=page.locator('.ui-carousel')
    mode=page.locator('[data-ui-variant]')
    slide=page.locator('#ui-slide')
    status=carousel.get_by_role('status')
    expect(status).to_contain_text('Slide 1 de 3')
    carousel.get_by_role('button',name='Anterior').press('Enter')
    expect(status).to_contain_text('Slide 3 de 3')
    slide.press('ArrowRight')
    expect(status).to_contain_text('Slide 1 de 3')
    mode.select_option('styled')
    carousel.get_by_role('button',name='Slide 2',exact=True).press('Enter')
    expect(status).to_contain_text('Slide 2 de 3')
    expect(carousel.get_by_role('button',name='Slide 2',exact=True)).to_be_focused()
    mode.select_option('caption')
    expect(slide.locator('figcaption')).to_contain_text('Revisão de formulário')
    assert slide.get_by_role('img').evaluate('el=>el.decode().then(()=>el.naturalWidth>0)')
    mode.select_option('fade')
    expect(slide.get_by_role('img')).to_have_css('animation-name','ui-carousel-fade')
    start=carousel.get_by_role('button',name='Iniciar rotação')
    start.press('Enter')
    page.clock.fast_forward(3100)
    expect(status).to_contain_text('Slide 3 de 3')
    carousel.get_by_role('button',name='Parar rotação').press('Enter')
    page.clock.fast_forward(3100)
    expect(status).to_contain_text('Slide 3 de 3')
    page.emulate_media(reduced_motion='reduce')
    expect(slide.get_by_role('img')).to_have_css('animation-name','none')
    start.press('Enter')
    expect(status).to_contain_text('movimento reduzido')
    slide.get_by_role('link',name='Abrir demonstração').press('Enter')
    expect(page).to_have_url(base+'#/finalizar-pedido')
    page.go_back()


def navigation_variant(page, base):
    nav=page.locator('#lab-navigation')
    preview=page.locator('#lab-nav-preview')
    top=nav.locator('.lab-nav-top')
    aside=nav.locator('.lab-nav-aside')
    toggle=nav.locator('#lab-nav-toggle')
    style=page.locator('#lab-nav-style')
    route=page.url.split('#/')[-1]
    width=page.viewport_size['width']
    behavior=page.locator('#lab-nav-breakpoint')
    if route=='nav-combinada':
        parent=aside if width<768 else top
        expect(parent.get_by_role('group',name='Escolher seção superior',include_hidden=True)).to_have_count(1)
    behavior.select_option('768')
    expect(toggle).to_have_attribute('aria-expanded','false' if width<768 else 'true')
    if route=='nav-combinada':
        lateral=aside.get_by_role('group',name='Escolher seção lateral',include_hidden=True)
        if width<768:
            expect(lateral).to_have_attribute('hidden','')
        else:
            expect(lateral).to_be_visible()
    behavior.select_option('always')
    expect(preview).to_be_hidden()
    toggle.press('Enter')
    expect(preview).to_be_visible()
    nav.locator('button[data-nav-select]').first.press('Escape')
    expect(toggle).to_be_focused()
    expect(preview).to_be_hidden()
    behavior.select_option('manual')
    visible_bar=top if top.count() else aside
    colors=set()
    for skin in ('default','inverted','accent'):
        style.select_option(skin)
        expect(preview).to_have_attribute('data-style',skin)
        colors.add(visible_bar.evaluate('e=>getComputedStyle(e).backgroundColor'))
    assert len(colors)==3,colors
    if aside.count():
        style.select_option('card')
        expect(aside).to_have_css('border-radius','9.6px')
        page.locator('#lab-nav-compact').check()
        expect(preview).to_have_class(re.compile('lab-nav-compact'))
    style.select_option('default')
    if route=='nav-horizontal':
        extra=nav.locator('#lab-nav-extra')
        extra.locator('summary').press('Enter')
        expect(extra.get_by_role('link',name='Ler documentação')).to_be_visible()
        extra.get_by_role('link',name='Ler documentação').press('Escape')
        expect(extra.locator('summary')).to_be_focused()
        expect(nav.get_by_role('link',name='Indisponível')).to_have_attribute('aria-disabled','true')
    if route in ('nav-superior','nav-dupla'):
        shade=page.locator('#lab-nav-shade')
        shade.check()
        region=page.get_by_role('region',name='Prévia de navegação com rolagem')
        region.press('End')
        expect(top).to_have_css('background-color','rgb(8, 31, 96)')
        region.press('Home')
        expect(preview).not_to_have_class(re.compile('lab-nav-shaded'))
        shade.uncheck()
    if route in ('nav-superior','nav-dupla','nav-horizontal'):
        search=page.get_by_label('Filtrar destinos')
        search.fill('inexistente')
        expect(preview).to_contain_text('Nenhum destino encontrado.')
        search.fill('consulta')
        expect(preview.get_by_role('link',name='Consulta de registros')).to_be_visible()
    control=nav.get_by_role('button',name='Biblioteca',exact=True).first
    control.press('Enter')
    for choice in nav.get_by_role('button',name='Biblioteca',exact=True).all():
        expect(choice).to_have_attribute('aria-pressed','true')
    nav.get_by_role('link',name='Formulários',exact=True).press('Enter')
    expect(page).to_have_url(base+'#/campos')
    page.go_back()
    if not preview.is_visible():
        toggle.press('Enter')
    expect(nav.get_by_role('link',name='Formulários',exact=True)).to_have_attribute('aria-current','page')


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
    'modules/components/alerts': ('#/alertas', alerts),
    'modules/components/badges': ('#/badges', badges),
    'modules/components/cards': ('#/cards', cards),
    'modules/components/progress-bar': ('#/progresso', progress),
    'modules/components/spinners': ('#/carregamento', spinners),
    'modules/components/timeline': ('#/linha-tempo', timeline),
    'modules/components/animated-icons': ('#/icones-animados', animated_icons),
    'modules/components/bottom-bar': ('#/barra-inferior', bottom_bar),
    'modules/components/cookie-notice': ('#/aviso-cookies', cookie_notice),
    'modules/components/navs-and-tabs/navs': ('#/nav-pilhas', navs),
    'modules/components/buttons': ('#/botoes', buttons),
    'modules/components/dropdowns': ('#/menus', dropdowns),
    'modules/components/modals': ('#/feedback', modals),
    'modules/components/toasts': ('#/feedback', toasts),
    'modules/components/offcanvas': ('#/gaveta', offcanvas),
    'modules/components/calendar': ('#/calendario-componente', calendar_component),
    'modules/components/carousel/bootstrap': ('#/carrossel', bootstrap_carousel),
    'modules/components/navs-and-tabs/combo-navbar': ('#/nav-combinada', navigation_variant),
    'modules/components/navs-and-tabs/double-top-navbar': ('#/nav-dupla', navigation_variant),
    'modules/components/navs-and-tabs/navbar': ('#/nav-horizontal', navigation_variant),
    'modules/components/navs-and-tabs/top-navbar': ('#/nav-superior', navigation_variant),
    'modules/components/navs-and-tabs/vertical-navbar': ('#/nav-vertical', navigation_variant),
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
                        if audit in (typed, spinners, cookie_notice, bootstrap_carousel):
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
