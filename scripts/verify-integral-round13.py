"""Verify the remaining Falcon routes and record the evidence by page."""
import json
import re
from collections import defaultdict
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

previous = run_path('scripts/verify-integral-round12.py')
Audit, Handler = previous['Audit'], previous['Handler']
ThreadingHTTPServer, Thread = previous['ThreadingHTTPServer'], previous['Thread']
sync_playwright, launch_chromium = previous['sync_playwright'], previous['launch_chromium']
dashboards = run_path('scripts/verify-dashboards.py')['verify']
widgets = run_path('scripts/verify-widgets.py')['verify']
supporting = run_path('scripts/verify-pages.py')['supporting_flows']
leaflet = run_path('scripts/verify-catalogs-maps-tables.py')['leaflet']

DASHBOARDS = ('analytics','crm','comercio','lms','gestao','saas','suporte')
SUPPORTING = ('wizard','apresentacao','perfil','preferencias')
PENDING = {'data','editor','mascara','validacao','mapa-regional'}
SCENARIOS = ((390,844),(1440,900))
THEMES = ('light','dark')


def mailbox(audit):
    page = audit.page
    view = audit.view
    items = page.locator('#mail-items')
    audit.visit('email')
    audit.field('Pesquisar mensagens').fill('demonstrativos')
    expect(items.locator('li')).to_have_count(1)
    audit.action('Favoritar Equipe Modelo Banpará')
    expect(page.locator('#mail-status')).to_have_text('Mensagem adicionada aos favoritos.')
    audit.action('Favoritos')
    audit.link('Equipe Modelo Banpará','mensagem',items)
    expect(view.locator('.message-detail-text')).to_have_text('Este espaço utiliza dados demonstrativos.')
    audit.audit('mensagem')
    audit.link('Responder','email-redigir')
    expect(audit.field('Assunto')).to_have_value('Re: Equipe Modelo Banpará')
    expect(audit.field('Destinatário fictício')).to_have_value('Equipe Modelo Banpará')
    message = view.get_by_label('Mensagem',exact=True)
    audit.action('Simular envio')
    expect(message).to_be_focused()
    message.fill('Resposta fictícia de auditoria.')
    audit.action('Salvar rascunho')
    expect(page.locator('#mail-status')).to_have_text('Rascunho salvo.')
    audit.link('Pastas','email')
    audit.action('Rascunhos')
    audit.link('Re: Equipe Modelo Banpará','email-redigir',items)
    expect(message).to_have_value('Resposta fictícia de auditoria.')
    audit.audit('email-redigir')
    audit.action('Simular envio')
    audit.route('email')
    folder = page.locator('#mail-active-folder')
    expect(folder).to_have_text('Enviadas')
    page.reload()
    expect(items).to_contain_text('Re: Equipe Modelo Banpará')
    for action,destination in (
        ('Arquivar seleção','Arquivo'),('Mover seleção para a lixeira','Lixeira'),
        ('Restaurar seleção','Arquivo'),('Restaurar seleção','Enviadas'),
    ):
        view.get_by_role('checkbox',name='Selecionar resultados').check()
        audit.action(action)
        expect(items).to_contain_text('Nenhuma mensagem')
        audit.action(destination)
        expect(items).to_contain_text('Re: Equipe Modelo Banpará')
    audit.audit('email')


def legacy(audit):
    page = audit.page
    audit.visit('plugins-legados')
    audit.action('Inicializar demonstração')
    panel = page.locator('#ui-legacy-target')
    panel.locator('summary').press('Enter')
    expect(panel).to_contain_text('O painel pode ser aberto pelo teclado.')
    audit.action('Desativar demonstração')
    expect(panel).to_be_hidden()
    expect(page.locator('#ui-init')).to_be_focused()
    select = page.locator('[data-ui-variant]')
    rows = page.locator('#ui-legacy-rows tr')
    expect(rows).to_have_count(12)
    select.select_option('simple')
    expect(rows).to_have_count(4)
    audit.action('Próxima página')
    expect(rows.first).to_contain_text('DEMO-104')
    select.select_option('number')
    page.locator('#ui-legacy-page').select_option('3')
    expect(rows.first).to_contain_text('DEMO-108')
    region = page.get_by_role('region',name='Tabela de solicitações')
    select.select_option('scroll')
    region.press('ArrowDown')
    page.wait_for_function("document.querySelector('.ui-legacy-scroll').scrollTop>0")
    select.select_option('fixed')
    expect(rows.first.locator('th')).to_have_css('position','sticky')
    page.locator('#ui-legacy-single').select_option(index=1)
    multi = page.locator('#ui-legacy-multiple')
    options = multi.locator('option').evaluate_all('(options)=>options.map(option=>option.value)')
    multi.select_option([options[0],options[2]])
    choices = page.locator('#ui-legacy-selection')
    assert ', ' in choices.inner_text()
    expect(choices).not_to_contain_text('nenhum')
    audit.audit('plugins-legados')


def charts(audit):
    page = audit.page
    audit.visit('echarts-guia')
    expect(page.locator('#vendor-status')).to_have_text('6 meses exibidos.')
    page.locator('#vendor-period').select_option('3')
    expect(page.locator('#vendor-table tbody tr')).to_have_count(3)
    expect(page.locator('#vendor-table tbody tr').first).to_contain_text('Abr')
    audit.audit('echarts-guia')
    audit.visit('mapa-coropletico')
    expect(page.locator('#vendor-status')).to_contain_text('solicitações')
    page.locator('#vendor-location').select_option('1')
    expect(page.locator('#vendor-table tr').filter(has_text='Brasil')).to_contain_text('60')
    audit.audit('mapa-coropletico')


def operating_queue(audit):
    audit.visit('operacoes')
    queue = audit.view.get_by_role('region',name='Fila de operações')
    expect(queue.get_by_role('row')).to_have_count(4)
    audit.link('Consultar fila','consulta')
    audit.page.go_back()
    audit.audit('operacoes')


def outstanding(audit):
    page = audit.page
    for route in ('data','editor','mascara','validacao','mapa-regional'):
        audit.visit(route)
        if route == 'data':
            start, end = page.locator('#lab-start'), page.locator('#lab-end')
            form = audit.view.locator('.lab-form').filter(has=page.get_by_role('button',name='Validar período'))
            start.fill('2026-12-10')
            end.fill('2026-12-09')
            audit.action('Validar período',form)
            expect(end).to_have_accessible_description('A data final deve ser igual ou posterior à inicial.')
            expect(form.locator('.lab-validation-summary').get_by_role('heading')).to_be_focused()
            end.fill('2026-12-10')
            audit.action('Validar período',form)
            expect(form.locator('[data-lab-status]')).to_contain_text('validados')
        elif route == 'editor':
            editor = page.locator('#lab-editor')
            preview = page.locator('#lab-preview')
            editor.fill('Conferir dados\nAtualizar a fila')
            editor.press('Control+a')
            audit.action('Lista numerada')
            expect(preview.locator('ol li')).to_have_count(2)
            audit.action('Citação')
            expect(preview.locator('blockquote')).to_have_count(2)
            editor.fill('<b>Texto literal</b>')
            editor.press('Control+a')
            audit.action('Negrito')
            expect(preview.locator('strong')).to_have_text('<b>Texto literal</b>')
            expect(preview.locator('b')).to_have_count(0)
            audit.action('Desfazer edição')
            expect(editor).to_have_value('<b>Texto literal</b>')
            expect(editor).to_be_focused()
            editor.press('Control+Shift+z')
            expect(preview.locator('strong')).to_have_text('<b>Texto literal</b>')
            editor.press('Control+z')
            editor.press('End')
            editor.press('!')
            expect(editor).to_have_value('<b>Texto literal</b>!')
            expect(audit.view.get_by_role('button',name='Refazer edição')).to_be_disabled()
            for label in ('imagem','tabela','vídeo'):
                audit.action(f'Inserir {label} de exemplo')
                expect(editor).to_be_focused()
            expect(preview.get_by_role('img',name='Resumo do formulário em etapas')).to_be_visible()
            expect(preview.get_by_role('columnheader',name='Categoria')).to_be_visible()
            expect(preview.get_by_role('cell',name='Solicitações')).to_be_visible()
            expect(preview.locator('video track')).to_have_attribute('kind','captions')
            expect(preview.locator('video[controls]')).to_be_visible()
            editor.press('Control+z')
            expect(preview.locator('video')).to_have_count(0)
            audit.action('Refazer edição')
            expect(preview.locator('video[controls]')).to_be_visible()
        elif route == 'mascara':
            audit.action('Validar formato')
            expect(page.locator('#lab-cep')).to_have_accessible_description('Informe o CEP fictício.')
            page.locator('#lab-cep').fill('66000123')
            page.locator('#lab-phone').fill('91900001234')
            expect(page.locator('#lab-cep')).to_have_value('66000-123')
            expect(page.locator('#lab-phone')).to_have_value('(91) 90000-1234')
            audit.action('Validar formato')
            expect(audit.view.locator('[data-lab-status]').first).to_contain_text('validados')
        elif route == 'validacao':
            form = audit.view.locator('.lab-form').filter(has=page.get_by_role('button',name='Validar dados',exact=True))
            audit.action('Validar dados',form)
            summary = form.locator('.lab-validation-summary')
            expect(summary.get_by_role('heading')).to_be_focused()
            audit.action('Nome: Informe um nome fictício.',summary)
            expect(form.get_by_label('Nome',exact=True)).to_be_focused()
            form.get_by_label('Nome',exact=True).fill('Pessoa de teste')
            form.get_by_label('E-mail fictício',exact=True).fill('pessoa@example.test')
            form.get_by_label('Código de exemplo',exact=True).fill('0123')
            audit.action('Validar dados',form)
            expect(summary).to_be_hidden()
            expect(form.locator('[data-lab-status]')).to_contain_text('validados')
        else:
            page.locator('#vendor-location').select_option('2')
            page.locator('#vendor-zoom').fill('3')
            expect(page.locator('#vendor-status')).to_have_text('Santarém · zoom 3×')
            link = page.locator('#street-view-link')
            expect(link).to_have_attribute('href',re.compile(r'https://www.google.com/maps/@.*map_action=pano'))
            # Test the optional embed contract without claiming the provider rendered a panorama.
            page.route('**/maps-config.json',lambda request:request.fulfill(json={'mapsEmbedBrowserKey':'test-key'}))
            embed = 'https://www.google.com/maps/embed/v1/streetview?*'
            page.route(embed,lambda request:request.fulfill(body=''))
            page.reload()
            audit.action('Carregar panorama')
            frame = audit.view.locator('#street-view-preview iframe')
            expect(frame).to_have_attribute('src',re.compile(r'/streetview\?key=test-key&location=43'))
            audit.action('Fechar panorama')
            expect(frame).to_have_count(0)
            page.unroute(embed)
            page.unroute('**/maps-config.json')
        audit.audit(route)


def main():
    # Keep the original round boundary reproducible after the inventory changes.
    routes = json.loads(Path('reports/escopo-equivalencia-rodada13.json').read_text())
    evidence, remaining = defaultdict(list), defaultdict(list)
    chart_checks = json.loads(Path('reports/chart-examples.json').read_text())
    criteria = json.loads(Path('reports/andamento-criterios.json').read_text())
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        browser = launch_chromium(playwright)
        for width,height in SCENARIOS:
            for theme in THEMES:
                page = browser.new_page(viewport=dict(width=width,height=height),permissions=['clipboard-read','clipboard-write'])
                page.set_default_timeout(10000)
                page.add_init_script(f"if(window===window.top&&!localStorage.getItem('library-theme-mode'))localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                audit = Audit(page,base,theme)
                try:
                    dashboards(page,base+'#/')
                    for route in DASHBOARDS:
                        audit.visit(route)
                        audit.audit(route)
                    widgets(page,base+'#/',lambda: audit.audit('painel-widgets'))
                    page.evaluate('localStorage.clear()')
                    page.reload()
                    supporting(page,base+'#/')
                    page.evaluate("(theme)=>localStorage.setItem('library-theme-mode',JSON.stringify(theme))",theme)
                    page.reload()
                    for route in SUPPORTING:
                        audit.visit(route)
                        audit.audit(route)
                    mailbox(audit)
                    legacy(audit)
                    charts(audit)
                    for route in ('echarts-guia','mapa-coropletico'):
                        reference = routes[route]
                        matches = [row for row in chart_checks if (row['id'],row['width'],row['theme'])==(reference,width,theme)]
                        assert {row['example'] for row in matches}==set(criteria[reference]['examples'])
                        assert all({'dados','abas'} <= set(row['interactions']) for row in matches)
                    leaflet(page,base)
                    audit.audit('mapas')
                    operating_queue(audit)
                    outstanding(audit)
                    assert audit.completed==set(routes), set(routes)-audit.completed
                except Exception as error:
                    raise AssertionError(f'{width}×{height}, {theme}, {page.url}') from error
                finally:
                    page.close()
                for route in routes:
                    target = remaining if route in PENDING else evidence
                    target[route].append(dict(width=width,height=height,theme=theme))
                print(f'{width}×{height}, {theme}: {len(evidence)} confirmações e {len(remaining)} verificações parciais',flush=True)
    for suffix, results in (('integral',evidence),('parcial',remaining)):
        report = {routes[route]:{'route':'#/'+route,'scenarios':cases} for route,cases in results.items()}
        Path(f'reports/equivalencia-{suffix}-rodada13.json').write_text(json.dumps(report,indent=2)+'\n')


if __name__ == '__main__':
    main()
