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

    visit('analytics')
    page.locator('#series-period').press('End')
    expect(page.locator('#dashboard-series-data tr')).to_have_count(3)
    expect(page.locator('#dashboard-channel-distribution .metricrow strong')).to_have_text(['44%', '37%', '19%'])
    widget('analytics-engagement').get_by_label('Período').press('ArrowDown')
    for label, value in [('Usuários','1.592'),('Sessões','2.560'),('Taxa de rejeição','19%'),('Duração média','4 min'),
                         ('Variação de usuários','12%'),('Variação de sessões','9%'),('Variação da rejeição','-2%')]:
        metric('analytics-engagement',label,value)
    for label,value in [('Usuários on-line','24'),('Chrome','271'),('Brasil','370'),('Celular','204')]:
        metric('audiencia',label,value)
    for label,value in [('Metas concluídas','76'),('Valor de conversão','4.560,00'),('Taxa de conversão','7,6%')]:
        metric('analytics-goals',label,value)
    field('analytics-campaigns','Período','month')
    expect(widget('analytics-campaigns').locator('tbody tr').first).to_contain_text('5.200,00')
    expect(widget('analytics-campaigns').locator('tbody tr').first).to_contain_text('2320')
    expect(widget('analytics-campaigns').locator('tbody tr').first).to_contain_text('16%')
    field('analytics-traffic','Horário','afternoon')
    expect(widget('analytics-traffic').locator('tbody tr').first).to_contain_text('162')
    metric('analytics-traffic','14h','153')
    for label,dest in [('Comparar páginas mais consultadas','grafico-barras'),('Investigar a tendência das sessões','grafico-serie-temporal'),
                       ('Identificar a região de atendimento','mapa-regional')]:
        open_link('sugestoes',label,dest,'analytics')
    audit()

    visit('crm')
    field('crm-indicators','Período','month')
    for label,value in [('Novos contatos','88'),('Novos usuários','64'),('Novos leads','48')]:
        metric('crm-indicators',label,value)
    expect(widget('crm-sources').locator('tbody tr')).to_have_count(4)
    for row,value in enumerate(('54%','27%','14%','5%')):
        expect(widget('crm-sources').locator('tbody tr').nth(row)).to_contain_text(value)
    field('crm-funnel','Janela','prior')
    expect(widget('crm-funnel').locator('tbody tr').first).to_contain_text('80')
    expect(widget('crm-funnel').locator('tbody tr').last).to_contain_text('50%')
    field('crm-forecast','Responsável','south')
    field('crm-forecast','Período','month')
    for label,value in [('Previsão','25.200,00'),('Oportunidades fechadas','16.400,00'),('Meta do responsável','27.200,00')]:
        metric('crm-forecast',label,value)
    expect(widget('crm-forecast').locator('meter')).to_have_attribute('value','16400')
    field('crm-forecast','Responsável','north')
    metric('crm-forecast','Previsão','32.800,00')
    metric('crm-forecast','Meta do responsável','30.000,00')
    field('crm-regions','Região','maraba')
    for label,value in [('Chamadas','48'),('Duração média','6 min'),('Conversão de leads','12%')]:
        metric('crm-regions',label,value)
    tasks=widget('crm-tasks')
    tasks.get_by_role('checkbox').press('Space')
    expect(tasks.get_by_role('status')).to_have_text('Tarefa concluída.')
    contact=tasks.get_by_text('Abrir contato da Equipe Norte',exact=True)
    contact.press('Enter')
    expect(tasks.get_by_text('Equipe Norte · Retorno agendado · canal e-mail.')).to_be_visible()
    contact.press('Enter')
    expect(contact).to_be_focused()
    audit()

    visit('comercio')
    field('indicadores','Período','month')
    for label,value in [('Pedidos','136'),('Vendas semanais','5.000,00'),('Tendência de pedidos','6,8%')]:
        metric('indicadores',label,value)
    for group,label,value in [('market','Portal','54%'),('product','Papelaria','52%')]:
        field('shop-mix','Comparar',group)
        metric('shop-mix',label,value)
    for label,value in [('Itens vendidos','48'),('Reembolsos','2'),('Envios','41'),('Em processamento','5'),('Total','3.520,00')]:
        metric('desempenho',label,value)
    for label,value in [('Compras iniciadas','240'),('Finalizadas','144'),('Abandonadas','96'),('Taxa de conclusão','60%')]:
        metric('funil',label,value)
    metric('shop-products','Pastas de organização','24')
    purchases=widget('compras').locator('[data-widget-purchases]')
    purchases.get_by_role('checkbox',name='Selecionar página').press('Space')
    purchases.get_by_label('Ação da seleção').select_option('archive')
    purchases.get_by_role('button',name='Aplicar à seleção').press('Enter')
    expect(purchases.locator('tbody tr').first).to_contain_text('Arquivado')
    field('shop-return','Período','month')
    for label,value in [('Venda total','14.080,00'),('Vendas no portal','9.200,00'),('Vendas no balcão','4.880,00'),('Taxa de retorno de clientes','27%')]:
        metric('shop-return',label,value)
    widget('shop-products').get_by_role('link',name='Abrir produto em foco').press('Enter')
    expect(page).to_have_url(base+'produto')
    expect(page.locator('.commerce-body')).to_contain_text('Caderno institucional')
    expect(page.locator('.commerce-body')).to_contain_text('24,90')
    page.get_by_role('link',name='Voltar ao painel de comércio').press('Enter')
    expect(page).to_have_url(base+'comercio')
    widget('shop-products').get_by_role('link',name='Abrir pedido recente').press('Enter')
    expect(page).to_have_url(base+'pedido')
    expect(page.get_by_role('heading',name='Sem pedidos')).to_be_visible()
    page.get_by_role('link',name='Voltar ao painel de comércio').press('Enter')
    expect(page).to_have_url(base+'comercio')
    audit()

    visit('lms')
    for label,value in [('Alunos','82'),('Instrutores','9'),('Cursos','12'),('Reembolsos','3')]:
        metric('lms-indicators',label,value)
    field('metas','Período','month')
    for label,value in [('Receita','36.800'),('Visitantes','4.160'),('Atendimentos','192')]:
        metric('metas',label,value)
    field('lms-enrollment','Período','month')
    metric('lms-enrollment','Portal','136')
    metric('lms-enrollment','Taxa média de matrícula','42%')
    field('cursos-inscritos','Acesso','paid')
    field('cursos-inscritos','Ordenar por','rated')
    expect(widget('cursos-inscritos').locator('tbody tr').first).to_contain_text('Indicadores')
    field('cursos-inscritos','Acesso','free')
    expect(widget('cursos-inscritos').locator('tbody tr').first).to_contain_text('Acessibilidade')
    field('lms-reach','Região','maraba')
    for label,value in [('Busca por processos','52'),('Usuários da região','102'),('Marketing presencial','320,00')]:
        metric('lms-reach',label,value)
    detail=widget('lms-detail').get_by_text('Acessibilidade digital',exact=True)
    detail.press('Enter')
    expect(widget('lms-detail').get_by_text('Trilha fictícia · três módulos · leitura e navegação por teclado.')).to_be_visible()
    detail.press('Enter')
    expect(detail).to_be_focused()
    open_link('lms-detail','Abrir catálogo de cursos','cursos','lms')
    audit()

    visit('gestao')
    widget('project-links').get_by_role('link',name='Criar reunião').press('Enter')
    expect(page).to_have_url(base+'evento-novo')
    for title,value in [('Nome do evento','Reunião fictícia de projeto'),('Data do evento','2026-12-17'),
                        ('Horário','14:00'),('Término do evento','14:30')]:
        page.get_by_label(title,exact=True).fill(value)
    page.locator('#event-detail-form select[name=category]').select_option('Reunião')
    page.get_by_label('Descrição').fill('Revisão fictícia do projeto.')
    page.get_by_role('button',name='Salvar evento').press('Enter')
    expect(page).to_have_url(base+'evento')
    expect(page.locator('#library-view')).to_contain_text('Reunião fictícia de projeto')
    visit('gestao')
    open_link('project-links','Ver equipe','perfil','gestao')
    open_link('project-links','Abrir processos','processos','gestao')
    metric('project-progress','Equipe','56 de 100')
    field('project-progress','Período','month')
    metric('project-progress','Equipe','72 de 100')
    metric('project-progress','Portal','70 de 100')
    field('project-locations','Período','month')
    expect(widget('project-locations').locator('tbody tr').first).to_contain_text('20')
    open_link('project-locations','Abrir mapa regional','mapa-regional','gestao')
    metric('projetos','Projetos','3')
    expect(widget('projetos').locator('tbody tr').first).to_contain_text('Experiência')
    assert widget('atividade').locator('time').evaluate_all('nodes=>nodes.map(n=>n.dateTime)')==['2026-12-05','2026-12-04','2026-12-03']
    expect(widget('project-active').locator('tbody tr').first).to_contain_text('Em execução')
    task=widget('tarefas').get_by_role('checkbox')
    task.press('Space')
    expect(widget('tarefas').get_by_role('status')).to_have_text('Tarefa concluída.')
    task.press('Space')
    expect(widget('tarefas').get_by_role('status')).to_have_text('Tarefa pendente.')
    widget('project-links').get_by_role('link',name='Abrir agenda do projeto').press('Enter')
    expect(page).to_have_url(base+'calendario')
    start=page.locator('#month-label').inner_text()
    page.locator('#month-next').press('Enter')
    expect(page.locator('#month-label')).not_to_have_text(start)
    page.get_by_label('Visualização').select_option('week')
    expect(page.locator('#month-next')).to_have_text('Próxima semana')
    week=page.locator('#month-label').inner_text()
    page.locator('#month-next').press('Enter')
    expect(page.locator('#month-label')).not_to_have_text(week)
    page.get_by_label('Compromisso',exact=True).fill('Revisão da aplicação')
    page.get_by_role('button',name='Adicionar à agenda').press('Enter')
    expect(page.locator('#event-list')).to_contain_text('Revisão da aplicação')
    page.go_back()
    expect(page).to_have_url(base+'gestao')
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
