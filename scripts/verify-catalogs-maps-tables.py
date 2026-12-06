import json
import os
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def icons(page, base, counts):
    for slug, name in [('bootstrap-icons', 'calendar'), ('font-awesome', 'calendar'),
                       ('feather', 'calendar'), ('material-icons', 'calendar_today')]:
        page.goto(base + '#/' + slug)
        root = page.get_by_role('region', name='Catálogo da coleção')
        expect(root.get_by_role('status').first).to_contain_text(f'{counts[slug]} ícones')
        expect(root.locator('.full-icon-grid button')).to_have_count(24)
        root.get_by_role('button', name='Próxima página').press('Enter')
        expect(root.get_by_role('status').first).to_contain_text('página 2')
        search = root.get_by_label('Filtrar coleção por identificador')
        search.fill(name)
        item = root.locator('.full-icon-grid button').filter(has=page.get_by_text(name, exact=True))
        expect(item).to_be_visible()
        item.press('Enter')
        expect(root.get_by_role('status').last).to_have_text(f'Identificador selecionado: {name}.')
        if slug == 'feather':
            expect(item.locator('img')).to_have_attribute('src', 'vendor/feather/calendar.svg')
            expect(item.locator('img')).to_have_js_property('complete', True)
        if slug == 'material-icons':
            expect(item.locator('.external-icon')).to_have_text(name)
        if slug in ('bootstrap-icons', 'font-awesome'):
            check = root.get_by_label('Exibir indicador de aviso')
            expect(item.locator('.full-icon-indicator')).to_be_hidden()
            check.press('Space')
            expect(item.locator('.full-icon-indicator')).to_be_visible()
            check.press('Space')
            expect(item.locator('.full-icon-indicator')).to_be_hidden()
        search.fill('zzzzsemresultado')
        expect(root.get_by_role('status').first).to_have_text('Nenhum ícone encontrado.')
        audit(page, 'section[aria-label="Catálogo da coleção"]')


def leaflet(page, base):
    page.goto(base + '#/mapas')
    stage = page.get_by_role('region', name='Mapa interativo do Pará')
    status = page.locator('#local-map-status')
    expect(status).to_contain_text('Zoom 5')
    expect(stage.get_by_role('link', name='Natural Earth')).to_be_visible()
    marker = stage.locator('.leaflet-marker-icon[aria-label="Belém"]')
    marker.press('Enter')
    expect(stage.locator('.leaflet-popup')).to_contain_text('Belém · Unidade fictícia')
    stage.get_by_role('button', name='Aumentar zoom').press('Enter')
    expect(status).to_contain_text('Zoom 6')
    original = status.inner_text()
    stage.press('ArrowRight')
    expect(status).not_to_have_text(original)
    bounds = stage.bounding_box()
    page.mouse.move(bounds['x'] + bounds['width'] / 2, bounds['y'] + bounds['height'] / 2)
    original = status.inner_text()
    page.mouse.down()
    page.mouse.move(bounds['x'] + bounds['width'] / 2 + 36, bounds['y'] + bounds['height'] / 2, steps=5)
    page.mouse.up()
    expect(status).not_to_have_text(original)
    page.get_by_role('button', name='Restaurar vista').press('Enter')
    expect(status).to_have_text('Zoom 5 · centro -3.10, -51.15')
    audit(page, '.local-leaflet-map')


def tables(page, base, mobile):
    page.goto(base + '#/tabelas')
    select = page.get_by_label('Variação')
    table = page.locator('.table-example')
    modes = ['basic', 'striped', 'dark', 'hover', 'bordered', 'caption', 'small', 'column', 'active', 'variants', 'responsive']
    expect(select.locator('option')).to_have_count(len(modes))
    for i, mode in enumerate(modes):
        if i:
            select.press('ArrowDown')
        expect(table).to_have_attribute('data-mode', mode)
        expect(table.get_by_role('row')).to_have_count(4)
        if mode == 'caption':
            expect(table.locator('caption')).to_have_css('caption-side', 'top')
        if mode == 'bordered':
            expect(table.locator('th').first).to_have_css('border-top-width', '1px')
        if mode == 'dark':
            expect(table.locator('th').first).to_have_css('background-color', 'rgb(20, 40, 77)')
        if mode == 'hover':
            row = table.locator('tbody tr').first
            before = row.evaluate('(row) => getComputedStyle(row).backgroundColor')
            row.hover()
            assert row.evaluate('(row) => getComputedStyle(row).backgroundColor') != before
        if mode == 'small':
            expect(table.locator('th').first).to_have_css('padding-top', '3.2px')
    if mobile:
        assert table.locator('..').evaluate('el=>el.scrollWidth>el.clientWidth')
    audit(page, '.table-example-region')

    page.goto(base + '#/tabela-avancada')
    number = page.locator('#record-page-number')
    number.press('ArrowDown')
    expect(page.locator('#record-count')).to_contain_text('6–10')
    page.locator('#record-query').fill('semresultado19382')
    expect(page.locator('#record-count')).to_contain_text('0')
    expect(number).to_be_disabled()
    page.locator('#record-query').fill('')
    page.locator('#record-status').select_option('Concluído')
    expect(page.locator('#record-rows')).to_contain_text('Concluído')
    load = page.get_by_role('button', name='Carregar dados da demonstração')
    page.route('**/atendimentos-exemplo.json', lambda route: route.fulfill(status=503), times=1)
    load.press('Enter')
    expect(page.locator('#example-table-status')).to_contain_text('Tente novamente')
    load.press('Enter')
    expect(page.locator('#example-table-status')).to_have_text('3 registros carregados.')
    expect(page.locator('#example-table-results tr')).to_have_count(3)


def utilities(page, base):
    def visit(slug, index):
        page.goto(base + '#/' + slug)
        choice = page.locator('#utility-choice')
        choice.focus()
        choice.press('Home')
        for _ in range(index):
            choice.press('ArrowDown')
        expect(choice).to_have_value(str(index))
        return page.locator('#utility-sample')

    viewport = page.viewport_size
    try:
        for option, outside, inside in [(4, 'block', 'none'), (5, 'none', 'block')]:
            content = visit('exibicao', option).locator('.util-reveal')
            for width, display in [(767, outside), (768, inside), (991, inside), (992, outside)]:
                page.set_viewport_size({'width': width, 'height': viewport['height']})
                expect(content).to_have_css('display', display)
    finally:
        page.set_viewport_size(viewport)

    for option, inline, cell in [(4, 'text-top', 'text-top'), (5, 'text-bottom', 'text-bottom')]:
        sample = visit('alinhamento-vertical', option)
        expect(sample.locator('.util-inline-block')).to_have_css('vertical-align', inline)
        expect(sample.locator('td')).to_have_css('vertical-align', cell)

    sample = visit('clearfix', 1)
    expect(sample).to_have_css('display', 'flow-root')
    assert sample.evaluate("box => box.getBoundingClientRect().bottom >= box.firstElementChild.getBoundingClientRect().bottom")
    sample = visit('flutuacao', 1)
    expect(sample.locator('.util-float-chip')).to_have_css('float', 'right')
    sample = visit('grade', 1)
    expect(sample).to_have_css('display', 'grid')
    assert len(sample.evaluate('box=>getComputedStyle(box).gridTemplateColumns').split()) == 2
    sample = visit('rolagem', 0)
    assert sample.evaluate('box=>box.scrollHeight>box.clientHeight')
    sample.press('End')
    page.wait_for_function("document.querySelector('#utility-sample').scrollTop > 0")
    sample = visit('proporcao', 3)
    expect(sample.locator('div')).to_have_css('aspect-ratio', '21 / 9')
    sample = visit('espacamento', 3)
    page.locator('#utility-choice').select_option(label='Margem: fim 3')
    expect(sample).to_have_css('margin-inline-end', '16px')
    sample = visit('truncamento', 1)
    truncated = sample.locator('.util-long')
    expect(truncated).to_have_count(2)
    for example in truncated.all():
        expect(example).to_have_css('text-overflow', 'ellipsis')
        expect(example).to_contain_text('atendimento regional')
    sample = visit('visibilidade', 1)
    expect(sample.locator('span').first).to_have_css('visibility', 'hidden')
    expect(sample.locator('span').last).to_be_visible()
    sample = visit('divisor-vertical', 1)
    divider = sample.locator('.util-rule')
    assert divider.evaluate('el=>el.getBoundingClientRect().height>0')
    sample = visit('foco', 1)
    control = sample.get_by_role('button', name='Testar foco')
    page.keyboard.press('Tab')
    expect(control).to_be_focused()
    expect(control).to_have_css('outline-width', '4px')
    sample = visit('link-icone', 1)
    link = sample.get_by_role('link', name='Abrir consulta')
    expect(link).to_have_css('flex-direction', 'row-reverse')
    page.keyboard.press('Tab')
    expect(link).to_be_focused()
    expect(link.locator('span')).not_to_have_css('transform', 'none')
    sample = visit('oculto-visual', 1)
    button = sample.get_by_role('button', name='Consultar registros')
    button.press('Enter')
    expect(sample.get_by_role('status')).to_contain_text('acionado')
    page.keyboard.press('Tab')
    link = sample.get_by_role('link', name='Abrir consulta pelo teclado')
    expect(link).to_be_focused()
    expect(link).to_have_css('clip-path', 'none')
    audit(page, '#utility-sample')


def forms_and_components(page, base):
    page.goto(base + '#/emoji')
    message = page.get_by_label('Mensagem')
    message.fill('AB')
    message.evaluate('el=>el.setSelectionRange(1,1)')
    page.get_by_text('Inserir emoji', exact=True).press('Enter')
    page.get_by_role('button', name='Comentário').press('Enter')
    expect(message).to_have_value('A💬B')
    expect(message).to_be_focused()

    page.goto(base + '#/avaliacao')
    two = page.get_by_role('radio', name='2 estrelas')
    two.focus()
    two.press('Space')
    two.press('ArrowRight')
    expect(page.get_by_role('radio', name='2,5 estrelas')).to_be_checked()
    page.get_by_role('button', name='Registrar avaliação').press('Enter')
    expect(page.locator('[data-lab-status]')).to_contain_text('Avaliação de 2,5')

    page.goto(base + '#/faixa')
    range_input = page.get_by_role('slider', name='Nível de prioridade', exact=True)
    range_input.press('Home')
    expect(range_input).to_have_value('1')
    range_input.press('ArrowRight')
    expect(range_input).to_have_value('2')
    range_input.press('End')
    expect(range_input).to_have_value('5')

    page.goto(base + '#/aviso-cookies')
    expect(page.locator('#ui-consent')).to_be_visible()
    page.get_by_role('button', name='Apenas essenciais').press('Enter')
    page.reload()
    expect(page.get_by_role('button', name='Alterar escolha')).to_be_visible()
    page.get_by_role('button', name='Alterar escolha').press('Enter')
    page.get_by_role('button', name='Aceitar preferência opcional').press('Enter')
    expect(page.locator('#ui-consent')).to_be_hidden()

    page.goto(base + '#/lista-ordenavel')
    items = page.locator('#ui-sort-list li')
    items.first.drag_to(items.nth(1))
    expect(items.nth(1)).to_contain_text('Conferir dados')
    page.get_by_role('button', name='Subir Conferir dados').press('Enter')
    expect(items.first).to_contain_text('Conferir dados')

    page.goto(base + '#/popover')
    control = page.get_by_role('button', name='Ver contexto do registro')
    control.press('Enter')
    expect(page.locator('#ui-popover')).to_be_visible()
    control.press('Escape')
    expect(page.locator('#ui-popover')).to_be_hidden()

    page.goto(base + '#/dicas')
    control = page.get_by_role('button', name='Indicador A')
    control.hover()
    expect(page.get_by_role('tooltip')).to_contain_text('Chamados abertos')
    page.mouse.move(0, 0)
    control.focus()
    expect(control).to_have_attribute('aria-describedby', 'ui-tip-a')
    expect(page.get_by_role('tooltip')).to_be_visible()
    control.press('Escape')
    expect(page.locator('#ui-tip-a')).to_be_hidden()


def audit(page, selector):
    page.add_script_tag(path='node_modules/axe-core/axe.min.js')
    violations = page.evaluate("(selector) => axe.run(selector).then(r=>r.violations.map(v=>v.id))", selector)
    assert not violations, (selector, violations)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


def main():
    results = []
    counts = {key: len(items) for key, items in json.loads(Path('dist/vendor/icon-catalog.json').read_text()).items()}
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'))
        base = f'http://127.0.0.1:{server.server_port}/dist/'
        for width, height in ((1440, 900), (390, 844)):
            for theme in ('light', 'dark'):
                page = browser.new_page(viewport={'width': width, 'height': height})
                page.add_init_script(f"localStorage.setItem('library-theme-mode', JSON.stringify('{theme}'))")
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                icons(page, base, counts)
                leaflet(page, base)
                tables(page, base, width == 390)
                utilities(page, base)
                forms_and_components(page, base)
                assert not errors, errors
                results.append({'width': width, 'theme': theme, 'icons': True, 'leaflet': True, 'tables': True, 'utilities': True, 'formsAndComponents': True})
                print(width, theme, 'OK', flush=True)
                page.close()
    Path(os.environ.get('BANPARA_REVIEW_REPORT', 'reports/catalogos-mapas-tabelas.json')).write_text(
        json.dumps({'catalogs': counts, 'scenarios': results}, indent=2) + '\n'
    )


if __name__ == '__main__':
    main()
