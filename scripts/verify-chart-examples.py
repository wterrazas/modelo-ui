import json, os, shutil, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
def assert_variant(route, index, option):
    if route == '#/chartjs':
        assert option['type'] == ['bar','line','doughnut','pie','polarArea','radar','bubble','scatter','bar'][index]
        if index == 6:
            assert all(point['r'] > 0 for point in option['data']['datasets'][0]['data'])
        if index == 8:
            assert option['data']['datasets'][1]['type'] == 'line'
        return
    if route == '#/d3':
        assert len(option['children']) == 6
        assert all(node['value'] > 0 for node in option['children'])
        return
    series = option['series']
    if route == '#/grafico-barras':
        assert series[0]['type'] == 'bar'
        if index in (1,5,6):
            assert option['yAxis']['type'] == 'category'
        if index == 2:
            assert min(series[0]['data']) < 0
        if index in (3,4,5,9,11):
            assert len(series) == 2
        if index in (4,5,11):
            assert all(s['stack'] == 'total' for s in series)
        if index == 6:
            assert series[0]['realtimeSort']
        if index == 7:
            assert len(series[0]['itemStyle']['color']['colorStops']) == 2
        if index == 8:
            assert [item['type'] for item in series] == ['bar','bar','line']
            assert 'magicType' in option['toolbox']['feature']
        if index == 7:
            assert option['dataZoom'][0]['type'] == 'inside'
        if index == 9:
            assert series[0]['silent'] and series[0]['stack'] == series[1]['stack']
        if index == 11:
            assert series[1]['label']['show']
    if route == '#/grafico-linhas':
        assert all(item['type'] == 'line' for item in series)
        if index in (1,3,5):
            assert 'areaStyle' in series[0]
        if index in (2,3):
            assert all(s['stack'] == 'total' for s in series)
        if index == 4:
            assert series[0]['markPoint']['data'] and series[0]['markLine']['data']
        if index == 5:
            assert len(option['visualMap']['pieces']) == 2
        if index == 6:
            assert series[0]['step']
        if index == 7:
            assert series[0]['lineStyle']['color']['colorStops']
        if index == 8:
            assert option['xAxis']['type'] == 'time'
        if index == 9:
            assert option['yAxis']['type'] == 'log'
        if index == 10:
            assert option['dataset']['source'][0] == ['Mês','Solicitações','Resoluções']
    if route == '#/grafico-velas':
        assert series[0]['type'] == 'candlestick'
        assert all(low <= min(opening, closing) <= max(opening, closing) <= high
                   for opening, closing, low, high in series[0]['data'])
        assert any(zoom['type'] == 'inside' for zoom in option['dataZoom'])
        if index:
            assert [s['type'] for s in series] == ['candlestick','line','bar']
            assert series[2]['xAxisIndex'] == 1
            assert option['dataZoom'][0]['type'] == 'slider'
            assert option['axisPointer']['link'][0]['xAxisIndex'] == [0,1]
            assert series[1]['data'][4] == sum(row[1] for row in series[0]['data'][:5]) / 5
        else:
            assert set(option['toolbox']['feature']) == {'dataZoom', 'restore'}
    if route == '#/grafico-medidor':
        s = series[0]
        assert s['type'] == 'gauge'
        if index in (1,2,3):
            assert s['progress']['show']
        if index in (2,3):
            assert abs(s['endAngle']-s['startAngle']) == 360
        if index in (3,4):
            assert len(s['data']) == 3
        if index == 5:
            assert len(s['axisLine']['lineStyle']['color']) == 3
    if route == '#/mapa-coropletico':
        assert series[0]['map'] == ['banpara-world','banpara-usa'][index] and series[0]['roam']
    if route == '#/grafico-calor':
        assert series[0]['type'] == 'heatmap'
        assert option['visualMap']['show'] == (index == 0)
        assert len({item[1] for item in series[0]['data']}) == 2-index
        assert all(0 <= x < len(option['xAxis']['data']) and 0 <= y < len(option['yAxis']['data'])
                   for x, y, _ in series[0]['data'])
    if route == '#/grafico-rosca':
        assert all(item['type'] == 'pie' for item in series)
        if index == 0:
            assert isinstance(series[0]['radius'],str)
        if index in (3,6):
            assert len(series) == 2
        if index == 2:
            assert series[0]['itemStyle']['borderRadius'] > 0
        if index in (4,5):
            assert series[0]['label']['alignTo'] == ('labelLine' if index == 4 else 'edge')
    if route == '#/grafico-radar':
        assert all(item['type'] == 'radar' for item in series)
        if index == 1:
            assert option['radar']['shape'] == 'circle' and series[0]['symbol'] == 'diamond'
        if index == 2:
            assert len(option['radar']) == 2 and series[1]['radarIndex'] == 1
    if route == '#/grafico-dispersao':
        assert series[0]['type'] == 'scatter'
        if index == 2:
            assert len(series[0]['markLine']['data']) == 2
        if index == 3:
            assert series[0]['coordinateSystem'] == 'singleAxis'

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

rows=json.loads(Path('coverage-pages.json').read_text())
criteria=json.loads(Path('reports/andamento-criterios.json').read_text())
output=[]
with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    for width,height in [(1440,900),(390,844)]:
        for theme in ('light','dark'):
            page=browser.new_page(viewport={'width':width,'height':height})
            page.add_init_script(f"localStorage.setItem('library-theme-mode', JSON.stringify('{theme}'))")
            errors=[]
            page.on('pageerror',lambda error:(print(error,flush=True),errors.append(str(error))))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
            for row in (r for r in rows if r['id'].startswith('modules/charts/')):
                page.goto(f'http://127.0.0.1:{server.server_port}/dist/'+row['route'])
                root=page.locator('.chart-examples')
                selector=root.locator('#chart-example-choice')
                preview=root.get_by_role('tab',name='Prévia')
                config=root.get_by_role('tab',name='Configuração')
                names=criteria[row['id']]['examples']
                expect(selector.locator('option')).to_have_text(names)
                page.add_script_tag(path='node_modules/axe-core/axe.min.js')
                for i,name in enumerate(names):
                    selector.focus()
                    if i: selector.press('ArrowDown')
                    expect(selector).to_have_value(str(i))
                    expect(root.get_by_role('status')).to_have_text(name+' · dados fictícios')
                    stage=root.locator('.chart-example-stage')
                    assert stage.evaluate("""el => {
                            const canvas=el.querySelector('canvas');
                            if(canvas) return !!Chart.getChart(canvas) && canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some((n,i)=>i%4===3&&n>0);
                            return el.querySelectorAll('svg path, svg circle, svg rect').length>2;
                    }"""), (row['id'],name,errors)
                    details = root.locator('details')
                    summary = details.locator('summary')
                    if not details.evaluate('el => el.open'):
                        summary.press('Enter')
                    expect(details.get_by_role('table', name='Valores simulados')).to_be_visible()
                    assert root.locator('tbody tr').count()>0,(row['id'],name)
                    interactions = ['dados', 'abas']
                    if row['route'] == '#/chartjs':
                        canvas = stage.locator('canvas')
                        legend_center = canvas.evaluate('''element => {
                            const box = Chart.getChart(element).legend.legendHitBoxes[0];
                            return {x: box.left + box.width / 2, y: box.top + box.height / 2};
                        }''')
                        for hidden in (True, False):
                            canvas.click(position=legend_center)
                            page.wait_for_function('''hidden => {
                                const chart = Chart.getChart(document.querySelector('.chart-example-stage canvas'));
                                const perValue = ['pie', 'doughnut', 'polarArea'].includes(chart.config.type);
                                return (perValue ? !chart.getDataVisibility(0) : !chart.isDatasetVisible(0)) === hidden;
                            }''', arg=hidden, timeout=3000)
                        interactions.append('legenda')
                    if row['route'] == '#/d3':
                        expect(stage.locator('circle')).to_have_count(6)
                        expect(stage.locator('title')).to_have_count(6)
                        interactions.append('rótulos')
                    if root.locator('#chart-example-frame').is_visible():
                        play=root.get_by_role('button',name='Reproduzir etapas')
                        play.press('Enter')
                        expect(root.locator('#chart-example-frame')).to_have_value('1',timeout=2500)
                        root.get_by_role('button',name='Pausar etapas').press('Enter')
                        before=root.locator('tbody').text_content()
                        frame=root.locator('#chart-example-frame')
                        frame.press('ArrowDown')
                        assert before!=root.locator('tbody').text_content(),name
                        interactions.append('etapas')
                    preview.press('ArrowRight')
                    expect(config).to_be_focused()
                    options=json.loads(root.locator('pre').text_content())
                    assert_variant(row['route'], i, options)
                    if row['route'] == '#/grafico-calor':
                        expected = [[options['yAxis']['data'][y], options['xAxis']['data'][x], str(value)]
                                    for x, y, value in options['series'][0]['data']]
                        actual = root.locator('tbody tr').evaluate_all(
                            'rows => rows.map(row => [...row.cells].map(cell => cell.textContent))')
                        assert actual == expected
                    config.press('ArrowLeft')
                    expect(preview).to_be_focused()
                    if options.get('dataZoom'):
                        assert stage.evaluate('''element => {
                            const chart = echarts.getInstanceByDom(element);
                            chart.dispatchAction({type:'dataZoom', start:20, end:80});
                            const range = chart.getOption().dataZoom[0];
                            return range.start > 0 && range.end < 100;
                        }''')
                        interactions.append('zoom')
                    if options.get('legend'):
                        assert stage.evaluate('''element => {
                            const chart = echarts.getInstanceByDom(element);
                            const [{data}] = chart.getOption().legend;
                            const name = data[0];
                            chart.dispatchAction({type:'legendUnSelect', name});
                            const hidden = chart.getOption().legend[0].selected[name] === false;
                            chart.dispatchAction({type:'legendSelect', name});
                            return hidden && chart.getOption().legend[0].selected[name] === true;
                        }''')
                        interactions.append('legenda')
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(row['id'],name)
                    captures = os.environ.get('BANPARA_CHART_CAPTURES')
                    if captures and row['route'] in ('#/chartjs','#/grafico-barras','#/grafico-linhas') and i == 0:
                        folder = Path(captures)
                        folder.mkdir(parents=True, exist_ok=True)
                        root.screenshot(path=folder/f"{row['route'][2:]}-{width}-{theme}.png")
                    output.append(dict(id=row['id'],example=name,width=width,height=height,theme=theme,interactions=interactions))
                violations=page.evaluate("async () => (await axe.run({include:['.chart-examples']})).violations.map(v=>v.id)")
                assert not violations,(row['id'],violations)
                print(width,theme,row['id'],len(names),'OK',flush=True)
            assert not errors,errors
            page.close()
Path(os.environ.get('BANPARA_CHART_REPORT', 'reports/chart-examples.json')).write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
