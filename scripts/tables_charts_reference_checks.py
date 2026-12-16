from playwright.sync_api import expect


ECHART_COUNTS = {
    'grafico-linhas': 11,
    'grafico-barras': 12,
    'grafico-velas': 2,
    'mapa-coropletico': 2,
    'grafico-dispersao': 4,
    'grafico-rosca': 7,
    'grafico-medidor': 6,
    'grafico-radar': 3,
    'grafico-calor': 2,
    'echarts-guia': 2,
}


def verify_tables_charts(page, base):
    for width, height in ((1440, 900), (390, 844)):
        page.set_viewport_size({'width': width, 'height': height})
        for theme in ('light', 'dark'):
            page.goto(base)
            page.evaluate("(theme) => localStorage.setItem('library-theme-mode', JSON.stringify(theme))", theme)
            page.reload()

            def visit(slug):
                page.goto(base + '#/' + slug)
                frame = page.frame_locator(f'.app-{slug}-app')
                expect(frame.locator('html')).to_have_attribute('data-bs-theme', theme)
                expect(frame.locator('html')).to_have_attribute('data-styles', 'ready')
                expect(frame.locator('main[data-tables-charts-ready]')).to_be_visible()
                assert frame.locator('html').evaluate('node => node.scrollWidth <= node.clientWidth'), slug
                return frame

            frame = visit('tabelas')
            assert frame.locator('table').count() >= 11
            frame.get_by_role('tab', name='Código').first.press('Enter')
            expect(frame.locator('.code-tab-pane.active code').first).to_contain_text('<table')

            frame = visit('tabela-avancada')
            expect(frame.locator('#tableExample tbody tr')).to_have_count(5)
            table = frame.locator('#tableExample')
            sort = table.locator('th[data-sort="name"]')
            sort.press('Enter')
            expect(sort).to_have_attribute('aria-sort', 'ascending')
            sort.press('Space')
            expect(sort).to_have_attribute('aria-sort', 'descending')
            first = table.locator('tbody tr').first.inner_text()
            table.locator('[data-list-pagination="next"]').press('Enter')
            expect(table.locator('tbody tr').first).not_to_have_text(first)
            search = frame.locator('[data-list] input.search').first
            search.press_sequentially('xyz_sem_resultados')
            expect(search.locator('xpath=ancestor::*[@data-list][1]').locator('tbody tr')).to_have_count(0)
            search.press('Control+a')
            search.press('Backspace')
            filtered = frame.locator('#tableExample4')
            filtered.locator('[data-list-filter="country"]').select_option('Estados Unidos')
            expect(filtered.locator('tbody .country').first).to_have_text('Estados Unidos')
            expect(table.locator('tbody tr')).to_have_count(5)
            expect(frame.locator('#advanceAjaxTable tbody tr')).to_have_count(10)
            ajax = frame.locator('#advanceAjaxTable')
            first = ajax.locator('tbody tr').first.inner_text()
            ajax.locator('[data-list-pagination="next"]').press('Enter')
            expect(ajax.locator('tbody tr').first).not_to_have_text(first)

            frame = visit('selecao-em-lote')
            frame.locator('[data-bulk-select]').press('Space')
            expect(frame.locator('#bulk-select-actions')).to_be_visible()
            expect(frame.locator('[data-bulk-select-row]:checked')).to_have_count(6)
            frame.locator('[data-selected-rows]').press('Enter')
            expect(frame.locator('#selectedRows')).to_contain_text('Emilia Clarke')
            frame.locator('#bulk-select-actions select').select_option('Archive')
            frame.get_by_role('button', name='Aplicar').press('Enter')
            expect(frame.get_by_role('status')).to_contain_text('6 registro(s) selecionado(s)')

            frame = visit('chartjs')
            assert frame.locator('canvas').evaluate_all(
                'nodes => nodes.filter(node => window.Chart.getChart(node)).length') == 9
            frame = visit('d3')
            assert frame.locator('.d3-packed-bubble-svg circle').count() > 4

            for slug, count in ECHART_COUNTS.items():
                frame = visit(slug)
                graphs = frame.locator('[data-echart-responsive]')
                expect(graphs).to_have_count(count)
                series = graphs.evaluate_all('nodes => nodes.map(node => window.echarts.getInstanceByDom(node)?.getOption()?.series?.length ?? 0)')
                assert all(series), (slug, series)
                if slug == 'echarts-guia':
                    frame.get_by_role('tab', name='Gráfico de linhas').press('Enter')
                    expect(graphs.last).to_be_visible()
                    assert graphs.last.evaluate('node => echarts.getInstanceByDom(node).getWidth()') > 0
