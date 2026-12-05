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
    elif reference == 'display':
        content = sample.locator('.util-reveal')
        print_only = sample.locator('.util-print-only')
        values = ['block', 'inline', 'none', 'inline-block', 'table', 'table-cell',
                  'table-row', 'flex', 'inline-flex']
        for option, value in zip([0, 1, 2, 6, 7, 8, 9, 10, 11], values, strict=True):
            choice.select_option(str(option))
            expect(content).to_have_css('display', value)
        viewport = page.viewport_size
        ranges = [
            ('extra pequenas', (0, 575)), ('pequenas', (576, 767)),
            ('médias', (768, 991)), ('grandes', (992, 1199)),
            ('extra grandes', (1200, 2000)),
        ]
        for label, (lower, upper) in ranges:
            for visible in [True, False]:
                selection = ('Visível' if visible else 'Oculto') + ' apenas em telas ' + label
                choice.select_option(label=selection)
                for width in [max(320, lower - 1), max(320, lower), upper, upper + 1]:
                    page.set_viewport_size({**viewport, 'width': width})
                    within = lower <= width <= upper or label == 'extra grandes' and width >= lower
                    expect(content).to_have_css('display', 'block' if visible == within else 'none')
        choice.select_option(label='Visível em telas médias e grandes')
        for width, value in [(767, 'none'), (768, 'block'), (1199, 'block'), (1200, 'none')]:
            page.set_viewport_size({**viewport, 'width': width})
            expect(content).to_have_css('display', value)
        page.set_viewport_size(viewport)
        for option, value in enumerate(values, start=21):
            choice.select_option(str(option))
            expect(content).to_have_css('display', 'block')
            expect(print_only).to_be_hidden()
            page.emulate_media(media='print')
            expect(content).to_have_css('display', value)
            expect(print_only).to_be_visible()
            page.emulate_media(media='screen')
    elif reference == 'focus-ring':
        button = sample.get_by_role('button', name='Testar foco')
        colors = set()
        for value in range(11):
            choice.select_option(str(value))
            choice.focus()
            page.keyboard.press('Tab')
            expect(button).to_be_focused()
            expect(button).to_have_css('outline-style', 'solid')
            expect(button).to_have_css('outline-width', '4px' if value == 1 else '2px')
            if value >= 2:
                colors.add(button.evaluate("el => getComputedStyle(el).outlineColor"))
        assert len(colors) == 9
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
    elif reference == 'position':
        marker = sample.locator('.util-marker')
        for option, position in [(2, 'static'), (4, 'relative'), (5, 'sticky'), (6, 'fixed'), (7, 'fixed')]:
            choice.select_option(str(option))
            expect(marker).to_have_css('position', position)
            if position == 'sticky':
                sample.focus()
                offset = marker.bounding_box()['y'] - sample.bounding_box()['y']
                sample.press('End')
                page.wait_for_function('''offset => {
                    const box = document.querySelector('#utility-sample');
                    const top = box.firstElementChild.getBoundingClientRect().top - box.getBoundingClientRect().top;
                    return box.scrollTop > 0 && Math.abs(top - offset) < 2;
                }''', arg=offset)
        points = {
            3: (.5, .5, .5, .5), 6: (0, 0, 0, 0), 7: (1, 1, 1, 1),
            8: (0, 0, 0, 0), 9: (0, 0, 0, 0), 10: (1, 0, 1, 0),
            11: (0, 1, 0, 1), 12: (1, 1, 1, 1), 13: (0, 0, .5, .5),
            14: (1, 1, .5, .5), 15: (.5, 0, .5, 0), 16: (.5, 1, .5, 1),
            17: (0, .5, 0, .5), 18: (1, .5, 1, .5),
        }
        for option, (mx, my, bx, by) in points.items():
            choice.select_option(str(option))
            outer, inner = sample.bounding_box(), marker.bounding_box()
            assert abs(inner['x'] + mx * inner['width'] - outer['x'] - bx * outer['width']) < 2
            assert abs(inner['y'] + my * inner['height'] - outer['y'] - by * outer['height']) < 2
            if option == 8:
                assert abs(inner['width'] - outer['width']) <= 2
                assert abs(inner['height'] - outer['height']) <= 2
        choice.select_option('19')
        viewport = page.viewport_size
        for width, value in [(767, 'static'), (768, 'absolute')]:
            page.set_viewport_size({**viewport, 'width': width})
            expect(marker).to_have_css('position', value)
        page.set_viewport_size(viewport)
    elif reference == 'ratio':
        box = sample.locator('.util-ratio')
        for value, ratio in enumerate([1, 4 / 3, 16 / 9, 21 / 9]):
            choice.select_option(str(value))
            bounds = box.bounding_box()
            assert abs(bounds['width'] / bounds['height'] - ratio) < .01
    elif reference == 'stretched-link':
        link = sample.get_by_role('link', name='Abrir consulta')
        for value, expected in enumerate([(False, False), (True, True), (True, False),
                                          (False, False), (True, False)]):
            choice.select_option(str(value))
            sample.scroll_into_view_if_needed()
            hits = sample.evaluate('''box => {
                const link = box.querySelector('a');
                const inner = box.querySelector('.util-link-surface').getBoundingClientRect();
                const outer = box.getBoundingClientRect();
                return [
                  document.elementFromPoint(inner.right - 3, inner.top + 3) === link,
                  document.elementFromPoint(outer.right - 3, outer.top + 3) === link
                ];
            }''')
            assert tuple(hits) == expected, (value, hits)
        expect(link).to_have_attribute('href', '#/consulta')
        choice.focus()
        page.keyboard.press('Tab')
        expect(link).to_be_focused()
        page.keyboard.press('Enter')
        expect(page).to_have_url(page.url.split('#', 1)[0] + '#/consulta')
    elif reference == 'text-truncation':
        choice.select_option('1')
        for display, item in zip(['block', 'inline-block'], sample.locator('.util-long').all(), strict=True):
            for prop, value in [('display', display), ('text-overflow', 'ellipsis'), ('white-space', 'nowrap'), ('overflow-x', 'hidden')]:
                expect(item).to_have_css(prop, value)
            assert item.evaluate('el => el.scrollWidth > el.clientWidth')
            expect(item).to_contain_text('atendimento regional')
    elif reference == 'vertical-align':
        for option, value in enumerate(['baseline', 'middle', 'top', 'bottom', 'text-top', 'text-bottom']):
            choice.select_option(str(option))
            expect(sample.locator('.util-inline-block')).to_have_css('vertical-align', value)
            expect(sample.locator('td')).to_have_css('vertical-align', value)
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
    else:
        verify_extended(page, reference, choice, sample)


def verify_extended(page, reference, choice, sample):
    def select(label):
        choice.select_option(label=label)

    def css(target, prop):
        return target.evaluate('(element, prop) => getComputedStyle(element).getPropertyValue(prop)', prop)

    def options(prefix):
        return [label for label in choice.locator('option').all_text_contents() if label.startswith(prefix)]

    def distinct(labels, target, prop):
        results = set()
        for label in labels:
            select(label)
            results.add(css(target, prop))
        assert len(results) == len(labels), (labels, results)

    def verify_breakpoint(label, width, target, measurement):
        original = page.viewport_size
        select(label)
        try:
            page.set_viewport_size({**original, 'width': width-1})
            smaller = measurement(target)
            page.set_viewport_size({**original, 'width': width})
            assert measurement(target) > smaller, label
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        finally:
            page.set_viewport_size(original)

    palette = ['Primário','Secundário','Sucesso','Perigo','Aviso','Informação','Claro','Escuro']
    if reference == 'background':
        distinct(palette + options('Cinza'), sample, 'background-color')
        distinct([label+' sutil' for label in palette], sample, 'background-color')
        distinct([label+' em gradiente' for label in palette], sample, 'background-image')
        for label in palette:
            select(label+' com texto de contraste')
            expect(sample.locator('p')).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
            assert css(sample, 'background-color') != 'rgba(0, 0, 0, 0)'
    elif reference == 'borders':
        for side, label in zip(['top','right','bottom','left'], ['superior','direita','inferior','esquerda'], strict=True):
            for prefix, width in [('Somente borda ', '2px'), ('Sem borda ', '0px')]:
                select(prefix+label)
                for other in ('top','right','bottom','left'):
                    expected = width if other == side else ('0px' if width == '2px' else '2px')
                    expect(sample).to_have_css(f'border-{other}-width', expected)
        for size in range(1,6):
            select(f'Largura de {size} px')
            expect(sample).to_have_css('border-top-width',f'{size}px')
        for label, style in [('Contínua','solid'),('Tracejada','dashed'),('Pontilhada','dotted'),('Dupla','double')]:
            select(label)
            expect(sample).to_have_css('border-top-style',style)
        distinct(palette + options('Cinza') + ['Preto','Branco'], sample, 'border-top-color')
        distinct([label+' sutil' for label in palette], sample, 'border-top-color')
        distinct(options('Raio ')+['Circular','Cápsula'], sample, 'border-radius')
    elif reference == 'colored-links':
        link = sample.get_by_role('link',name='Abrir consulta')
        distinct(palette + options('Cinza'), link, 'color')
        select('Sublinhado deslocado e opacidade ao apontar ou focar')
        assert float(css(link,'text-underline-offset').removesuffix('px')) == float(css(link,'font-size').removesuffix('px'))*.25
        old = css(link,'text-decoration-color')
        link.focus()
        assert css(link,'text-decoration-color') != old
        expect(link).to_have_css('text-decoration-color',css(link,'color'))
        link.press('Enter')
        expect(page).to_have_url(page.url.split('#')[0]+'#/consulta')
    elif reference == 'colors':
        text = sample.locator('p')
        distinct(palette + options('Cinza'), text, 'color')
        distinct([label+' em destaque' for label in palette], text, 'color')
        distinct(options('Opacidade')+['Preto a 50%','Branco a 50%'], text, 'color')
        assert css(text,'color').endswith('0.5)')
    elif reference == 'flex':
        first = sample.locator('span').first
        for label, prop, value in [
            ('Em bloco','display','flex'),('Em linha','display','inline-flex'),
            ('Linha','flex-direction','row'),('Linha invertida','flex-direction','row-reverse'),
            ('Coluna','flex-direction','column'),('Coluna invertida','flex-direction','column-reverse'),
            ('Quebrar em linhas','flex-wrap','wrap'),('Manter em uma linha','flex-wrap','nowrap'),
            ('Quebrar linhas em ordem inversa','flex-wrap','wrap-reverse'),
        ]:
            select(label)
            expect(sample).to_have_css(prop,value)
        distinct(options('Justificar:'), sample, 'justify-content')
        distinct(options('Alinhar itens:'), sample, 'align-items')
        distinct(options('Alinhar o primeiro item:'), first, 'align-self')
        distinct(options('Alinhar linhas:')+['Alinhar as linhas no centro','Distribuir espaço entre as linhas'], sample, 'align-content')
        for label, prop in [('Preencher o espaço com todos os itens','flex-grow'),
                            ('Expandir só o primeiro item','flex-grow'),('Encolher só o primeiro item','flex-shrink')]:
            select(label)
            expect(first).to_have_css(prop,'1')
        for position in range(1,4):
            select(f'Mover item {position} para o início')
            expect(sample.locator('span').nth(position-1)).to_have_css('order','-1')
        select('Empurrar o primeiro item com margem automática')
        assert float(css(first,'margin-inline-end').removesuffix('px')) > 0
        select('Empurrar o último item com margem automática')
        assert float(css(sample.locator('span').last,'margin-inline-start').removesuffix('px')) > 0
        select('Empurrar o primeiro item ao topo')
        assert float(css(first,'margin-block-end').removesuffix('px')) > 0
    elif reference == 'grid':
        def columns(element):
            return len(css(element,'grid-template-columns').split())
        expect(page.get_by_role('region',name='Faixas da grade').get_by_role('row')).to_have_count(7)
        for label, count in [('Uma',1),('Duas',2),('Doze colunas com itens de quatro unidades',12),('Larguras diferentes',3)]:
            select(label)
            assert columns(sample)==count
        for width in [576,768,992,1200,1400]:
            verify_breakpoint(f'Três colunas a partir de {width} px',width,sample,columns)
        select('Grade aninhada')
        assert columns(sample.locator('.util-grid-nested')) == 2
        select('Inverter a ordem das colunas')
        expect(sample.get_by_text('Suporte',exact=True)).to_have_css('order','-1')
    elif reference == 'overlayscrollbar':
        region = page.get_by_role('region', name='Registros com rolagem')
        for label in ('Compacta','Ampliada'):
            select(label)
            expect(region).to_have_css('scrollbar-width','thin')
            assert region.evaluate('el => el.scrollHeight > el.clientHeight')
            region.focus()
            region.press('End')
            handle = region.element_handle()
            page.wait_for_function('(el) => el.scrollTop >= el.scrollHeight - el.clientHeight - 1', arg=handle)
            expect(region.get_by_text('Registro demonstrativo 12', exact=True)).to_be_in_viewport()
            region.press('Home')
            page.wait_for_function('(el) => el.scrollTop === 0', arg=handle)
            expect(region).to_be_focused()
    elif reference == 'sizing':
        box = sample.locator('.util-size')
        def measure(element, property):
            return float(css(element,property).removesuffix('px'))
        for size in (25,50,75,100):
            select(f'Largura {size}%')
            available = sample.evaluate("el => el.clientWidth - 2*parseFloat(getComputedStyle(el).paddingLeft)")
            assert abs(measure(box,'width') - available*size/100) < 2
            select(f'Altura {size}%')
            available = sample.evaluate("el => el.clientHeight - 2*parseFloat(getComputedStyle(el).paddingTop)")
            assert abs(measure(box,'height') - available*size/100) < 2
            for label, prop in [('Altura','height'),('Altura mínima','min-height'),('Altura máxima','max-height')]:
                select(f'{label} de {size}% da janela')
                assert abs(measure(box,prop) - page.viewport_size['height']*size/100) < 2
        select('Limitar largura ao painel')
        assert box.bounding_box()['width'] < sample.bounding_box()['width']
        for label in ('Largura da janela','Largura mínima da janela'):
            select(label)
            assert abs(measure(box,'width') - page.viewport_size['width']) < 2
        for width in (576,768,992,1200):
            verify_breakpoint(f'Altura de 75% da janela a partir de {width} px',width,box,lambda el: measure(el,'height'))
    elif reference == 'spacing':
        assert len(options('Lacuna')) == 12
        distinct(options('Lacuna'), sample, 'gap')
        expect(sample).to_have_css('display','grid')
        for label, prefix in [('Margem','margin'),('Preenchimento','padding')]:
            for side, suffix in [('topo','-block-start'),('base','-block-end'),('início','-inline-start'),('fim','-inline-end')]:
                distinct(options(f'{label}: {side} '), sample, prefix+suffix)
        select('Centralizar por margem automática')
        assert css(sample,'margin-inline-start') == css(sample,'margin-inline-end')
        assert css(sample,'margin-inline-start') != '0px'
        breakpoint = page.get_by_label('Aplicar a partir de')
        for width in (576,768,992,1200,1400):
            breakpoint.select_option(str(width))
            verify_breakpoint('Lacuna 11',width,sample,lambda el:float(css(el,'column-gap').removesuffix('px')))
            expect(page.locator('#utility-code')).to_contain_text(f'@media (min-width: {width}px)')
        breakpoint.select_option('0')
    elif reference == 'typography':
        text = sample.locator('.util-type-text')
        heading = sample.locator('.util-type-heading')
        distinct(options('Família'), text, 'font-family')
        distinct(options('Aparência de título '), text, 'font-size')
        distinct([label for label in options('Peso ') if label.rsplit(' ', 1)[-1].isdigit()], text, 'font-weight')
        distinct(options('Título de destaque '), heading, 'font-size')
        distinct([label for label in options('Tamanho ') if label.rsplit(' ', 1)[-1].isdigit()], text, 'font-size')
        distinct(options('Cor '), text, 'color')
        distinct(options('Ênfase '), text, 'color')
        for width in (576,768,992,1200):
            verify_breakpoint(f'Texto ampliado a partir de {width} px',width,text,lambda el:float(css(el,'font-size').removesuffix('px')))
        for label, value in [('Transformação em maiúsculas','uppercase'),('Transformação em minúsculas','lowercase'),('Inicial maiúscula em cada palavra','capitalize')]:
            select(label)
            expect(text).to_have_css('text-transform',value)
        select('Letra capitular')
        assert text.evaluate("el => getComputedStyle(el,'::first-letter').float") == 'left'


routes = {
    'clearfix': '#/clearfix', 'ratio': '#/proporcao',
    'icon-link': '#/link-icone', 'float': '#/flutuacao',
    'display': '#/exibicao', 'focus-ring': '#/foco',
    'stretched-link': '#/link-estendido', 'vertical-align': '#/alinhamento-vertical',
    'position': '#/posicionamento',
    'text-truncation': '#/truncamento', 'vertical-rule': '#/divisor-vertical',
    'visibility': '#/visibilidade', 'visually-hidden': '#/oculto-visual',
    'background': '#/fundo', 'borders': '#/bordas', 'colored-links': '#/links-coloridos',
    'colors': '#/cores-utilitarias', 'flex': '#/flex', 'grid': '#/grade',
    'overlayscrollbar': '#/rolagem', 'sizing': '#/dimensoes', 'spacing': '#/espacamento',
    'typography': '#/tipografia',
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
