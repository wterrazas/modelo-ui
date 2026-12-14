from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from browser import launch_chromium


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(page, base):
    def visit(route):
        page.goto(base + route)
        expect(page.locator('#widget-section-0')).to_be_visible()

    def widget(name):
        return page.locator(f'[data-widget-example="{name}"]')

    def metric(name, label, value):
        row = widget(name).locator('li').filter(has=page.get_by_text(label, exact=True))
        expect(row.locator('strong')).to_contain_text(value)

    def field(name, label, value):
        widget(name).get_by_label(label).select_option(value)

    def audit():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
        violations = page.evaluate("axe.run('#library-view').then(r=>r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))")
        assert not violations, violations

    def open_link(name, label, destination, origin):
        widget(name).get_by_role('link', name=label, exact=True).press('Enter')
        expect(page).to_have_url(base + destination)
        expect(page.locator('#library-view h1')).to_be_visible()
        page.go_back()
        expect(page).to_have_url(base + origin)

    from dashboard_analytics import verify_analytics
    from dashboard_crm import verify_crm

    page.goto(base + 'analytics')
    verify_analytics(page)
    audit()

    page.goto(base + 'crm')
    verify_crm(page)
    audit()

    from dashboard_falcon import verify_ecommerce, verify_lms, verify_management

    for route, verify_dashboard in (
        ('comercio', verify_ecommerce), ('lms', verify_lms), ('gestao', verify_management)
    ):
        page.goto(base + route)
        verify_dashboard(page)
        audit()

    visit('saas')
    field('saas-indicators','Período','month')
    for label,value in [('Receita diária média','764,39'),('Usuários ativos','552'),('Conversão','8%'),('Pedidos','112'),('Variação da receita','9,54%')]:
        metric('saas-indicators',label,value)
    page.get_by_label('Mês da receita').press('ArrowDown')
    expect(page.locator('#widget-revenue-total')).to_contain_text('4.550,00')
    expect(page.locator('#widget-revenue-rows tr').first).to_contain_text('920,00')
    page.get_by_role('checkbox',name='Mês anterior').press('Space')
    expect(page.get_by_role('columnheader',name='Mês anterior')).to_have_count(0)
    field('velas','Série','income')
    expect(widget('velas').locator('tbody tr').first).to_contain_text('1.320,00')
    expect(widget('velas').locator('.widget-candle')).to_have_count(3)
    for label,value in [('Horas previstas','54 h'),('Horas trabalhadas','44 h'),('Receita prevista','6.480,00')]:
        metric('velas',label,value)
    expect(widget('saas-users').locator('tbody tr')).to_have_count(3)
    widget('arquivos').get_by_role('button',name='Ver detalhes de Indicadores mensais').press('Enter')
    expect(widget('arquivos').get_by_role('status')).to_contain_text('48 KB')
    metric('capacidade','Banda economizada','36')
    metric('saas-plan','Plano Equipe mensal','64,00')
    open_link('saas-plan','Comparar recursos dos planos','planos-comparacao','saas')
    transaction=widget('transacoes')
    transaction.get_by_label('Ação em DEMO-1').select_option('archive')
    transaction.get_by_role('button',name='Aplicar em DEMO-1').press('Enter')
    expect(transaction.get_by_role('status')).to_contain_text('585,00')
    audit()

    visit('suporte')
    field('support-totals','Período','month')
    for label,value in [('Em espera','100'),('Abertos','20'),('Com prazo hoje','8'),('Sem atribuição','12')]:
        metric('support-totals',label,value)
    field('support-priority','Período','month')
    metric('support-priority','Urgente','8')
    metric('support-priority','Variação de não resolvidos','3%')
    metric('support-satisfaction','Positivas','150')
    metric('support-satisfaction','Negativas','24')
    for state, value in [('created','18'),('resolved','14'),('reopened','2'),('unsolved','4')]:
        field('chamados','Situação',state)
        for group,label in [('source','Portal'),('priority','Alta'),('status','Triagem'),('category','Cadastro')]:
            field('chamados','Divisão',group)
            metric('chamados',label,value)
    support=widget('suporte')
    support.get_by_role('checkbox',name='Selecionar Revisar indicador').press('Space')
    expect(support.get_by_role('status')).to_contain_text('1 chamado')
    support.get_by_label('Responsável por Revisar indicador').select_option('rui')
    expect(support.get_by_role('status')).to_contain_text('Rui (fictício)')
    opener=widget('support-detail').get_by_text('Abrir DEMO-01',exact=True)
    opener.press('Enter')
    expect(widget('support-detail').get_by_text('Em espera · conferir indicador do portal.')).to_be_visible()
    opener.press('Enter')
    expect(opener).to_be_focused()
    expect(widget('support-detail').locator('tbody tr').first).to_contain_text('Em espera')
    audit()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=launch_chromium(playwright)
        base=f'http://127.0.0.1:{server.server_port}/dist/#/'
        for width,height in ((1440,900),(390,844)):
            for theme in ('light','dark'):
                page=browser.new_page(viewport={'width':width,'height':height})
                page.set_default_timeout(5000)
                page.add_init_script(f"localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                errors=[]
                page.on('pageerror',lambda error: errors.append(str(error)))
                verify(page,base)
                assert not errors,errors
                print(width,theme,'OK',flush=True)
                page.close()
