from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from browser import launch_chromium

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=launch_chromium(pw)
    base=f'http://127.0.0.1:{server.server_port}/dist/#/'
    for w,h in ((1440,900),(390,844)):
        for theme in ('light','dark'):
            page=browser.new_page(viewport=dict(width=w,height=h))
            page.set_default_timeout(4500)
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.add_init_script(f"localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
            page.goto(base+'painel-widgets')
            def widget(id):
                return page.locator(f'[data-widget-example="{id}"]')
            def metric(box,label,value):
                expect(box.locator('li').filter(has=page.get_by_text(label,exact=True))).to_contain_text(value)
            def links(box,paths):
                assert box.get_by_role('link').evaluate_all('els=>els.map(el=>el.getAttribute("href"))')==['#/'+p for p in paths]
            def linked_pages(box,paths):
                links(box,paths)
                for idx,route in enumerate(paths):
                    box.get_by_role('link').nth(idx).press('Enter')
                    expect(page).to_have_url(base+route)
                    expect(page.locator('#library-view h1')).to_be_visible()
                    page.go_back()
                    expect(page).to_have_url(base+'painel-widgets')
            box=page.locator('.widget-revenue')
            box.get_by_label('Mês da receita').press('ArrowDown')
            expect(box.locator('#widget-revenue-total')).to_contain_text('4.550,00')
            box.get_by_role('checkbox',name='Mês anterior').press('Space')
            expect(box.get_by_role('columnheader',name='Mês anterior')).to_have_count(0)
            expect(box.get_by_role('checkbox',name='Mês selecionado')).to_be_disabled()
            box.get_by_role('checkbox',name='Mês anterior').press('Space')
            expect(box.get_by_role('columnheader',name='Mês anterior')).to_be_visible()
            expect(box.locator('tbody tr').first).to_contain_text('920,00')
            for id,rows in {
                'indicadores':[('Clientes','512'),('Pedidos','136'),('Receita','19.280,00'),('Vendas semanais','5.000,00'),
                               ('Total de pedidos','316'),('Variação de clientes','4,2%'),('Tendência de pedidos','6,8%')],
                'audiencia':[('Usuários ativos','1.592'),('Usuários on-line','24'),('Sessões','2.560'),('Rejeição','19%'),
                             ('Duração média','4 min'),('Chrome','1.084'),('Brasil','1.480'),('Celular','816')],
                'conversao':[('Meta de conversões','480'),('Taxa de conversão','7,6%'),('Gastos','2.480,00'),('Tempo no site','96 h'),
                             ('Busca por atendimento','164'),('Usuários recorrentes','27%'),('Belém','216')],
                'desempenho':[('Itens vendidos','192'),('Reembolsos','8'),('Envios','164'),('Em processamento','20'),
                               ('Vendas no balcão','4.880,00'),('Vendas no portal','9.200,00'),('Total','14.080,00')],
                'aprendizagem':[('Alunos','328'),('Instrutores','9'),('Cursos','12'),('Nota média','8,4'),
                                 ('Matrículas','136'),('Taxa de inscrição','41,5%'),('Matrículas no período anterior','112')],
                'campanhas':[('Pesquisa · receita','5.200,00'),('Pesquisa · cliques','2.320'),
                             ('Indicação · receita','3.760,00'),('Indicação · cliques','1.680')]
            }.items():
                box=widget(id)
                box.get_by_role('combobox').press('ArrowDown')
                for label,value in rows: metric(box,label,value)
            box=widget('participacao')
            for choice,label,value in [('market','Agência','50'),('product','Serviços','55'),('traffic','Pesquisa','42')]:
                box.get_by_role('combobox').select_option(choice)
                expect(box.locator('meter').first).to_have_attribute('aria-label',label)
                expect(box.locator('meter').first).to_have_attribute('value',value)
                assert sum(int(m.get_attribute('value')) for m in box.locator('meter').all())==100
            for id,values in [('capacidade',[('Armazenamento usado','1.280'),('Espaço restante','768'),('Banda economizada','36')]),
                              ('metas',[('Receita','36.800'),('Visitantes','4.160'),('Atendimentos','192')]),
                              ('funil',[('Compras iniciadas','240'),('Finalizadas','144'),('Abandonadas','96'),
                                       ('Receita','7.200,00'),('Taxa de rejeição','16%')])]:
                box=widget(id)
                if id=='metas': box.get_by_role('combobox').press('ArrowDown')
                for label,value in values: metric(box,label,value)
                assert box.locator('meter').count()==3
            box=widget('projetos')
            metric(box,'Projetos','3')
            metric(box,'Equipes','2')
            expect(box.locator('tbody tr').first).to_contain_text('Experiência')
            expect(box.locator('tbody tr')).to_have_count(3)
            box=widget('velas')
            box.get_by_label('Período').press('ArrowDown')
            box.get_by_label('Série').press('ArrowDown')
            expect(box.locator('tbody tr').first).to_contain_text('5.280,00')
            metric(box,'Horas previstas','216 h')
            metric(box,'Horas trabalhadas','176 h')
            metric(box,'Receita prevista','25.920,00')
            expect(box.locator('.widget-candle')).to_have_count(3)
            links(box,['grafico-velas'])
            box=widget('cursos-navegacao')
            metric(box,'Portal','24')
            box.get_by_role('combobox').press('ArrowDown')
            metric(box,'Portal','16')
            box=widget('chamados')
            box.get_by_label('Período').press('ArrowDown')
            for state,value in [('created',72),('resolved',56),('reopened',8),('unsolved',16)]:
                box.get_by_label('Situação').select_option(state)
                for split,title in [('source','Portal'),('priority','Alta'),('status','Triagem'),('category','Cadastro')]:
                    box.get_by_label('Divisão').select_option(split)
                    metric(box,title,str(value))
            box=widget('compras').locator('[data-widget-purchases]')
            box.get_by_role('checkbox',name='Selecionar DEMO-1').press('Space')
            expect(box.get_by_role('checkbox',name='Selecionar página')).to_have_js_property('indeterminate',True)
            box.get_by_role('button',name='Próxima').press('Enter')
            expect(box.locator('tbody tr').first).to_contain_text('DEMO-3')
            box.get_by_role('checkbox',name='Selecionar página').press('Space')
            box.get_by_label('Ação da seleção').select_option('refund')
            box.get_by_role('button',name='Aplicar à seleção').press('Enter')
            expect(box.get_by_role('status')).to_contain_text('3 registro(s)')
            box.get_by_label('Ordenar por').select_option('value')
            expect(box.locator('tbody tr').first).to_contain_text('DEMO-3')
            expect(box.locator('tbody tr').first).to_contain_text('Reembolsado')
            widget('compras').get_by_label('Lista').select_option('customers')
            clients=widget('compras').locator('[data-widget-customers]')
            expect(clients.locator('tbody tr').first).to_contain_text('Equipe Norte')
            clients.get_by_label('Ordenar por').select_option('value')
            expect(clients.locator('tbody tr').first).to_contain_text('Equipe Oeste')
            clients.get_by_role('checkbox',name='Selecionar página').press('Space')
            clients.get_by_label('Ação da seleção').select_option('archive')
            clients.get_by_role('button',name='Aplicar à seleção').press('Enter')
            expect(clients.locator('tbody tr').first).to_contain_text('Arquivado')
            clients.get_by_role('button',name='Próxima').press('Enter')
            expect(clients.locator('tbody tr').first).to_contain_text('Equipe Sul')
            links(widget('compras'),['clientes-loja'])
            box=widget('cursos-inscritos')
            box.get_by_label('Período').press('ArrowDown')
            box.get_by_label('Acesso').select_option('paid')
            box.get_by_label('Ordenar por').select_option('rated')
            expect(box.locator('tbody tr')).to_have_count(2)
            expect(box.locator('tbody tr').first).to_contain_text('Indicadores')
            expect(box.locator('tbody tr').first).to_contain_text('84')
            box.get_by_label('Acesso').select_option('free')
            expect(box.locator('tbody tr').first).to_contain_text('Acessibilidade')
            box=widget('pagamentos')
            expect(box).to_contain_text('•••• 2048')
            expect(box.locator('tbody tr')).to_have_count(2)
            links(box,['faturamento-loja'])
            box=widget('arquivos')
            box.get_by_role('button',name='Ver detalhes de Indicadores mensais').press('Enter')
            expect(box.get_by_role('status')).to_contain_text('CSV · 48 KB')
            box=widget('experiencia')
            expect(box).to_contain_text('Operações · 1 ano')
            links(box,['catalogo','formularios','perfil'])
            box=widget('tarefas')
            box.get_by_label('Período').press('ArrowDown')
            metric(box,'Equipe de atendimento','48')
            box.get_by_role('checkbox').press('Space')
            expect(box.get_by_role('status')).to_have_text('Tarefa concluída.')
            box.get_by_role('checkbox').press('Space')
            expect(box.get_by_role('status')).to_have_text('Tarefa pendente.')
            box=widget('transacoes')
            box.get_by_label('Ação em DEMO-1').select_option('archive')
            box.get_by_role('button',name='Aplicar em DEMO-1').press('Enter')
            expect(box.locator('tbody tr').first).to_contain_text('Arquivado')
            box.get_by_label('Ação em DEMO-2').select_option('delete')
            box.get_by_role('button',name='Aplicar em DEMO-2').press('Enter')
            expect(box.locator('tbody tr')).to_have_count(3)
            expect(box.get_by_role('status')).to_contain_text('490,00')
            box=widget('atividade')
            assert box.locator('time').evaluate_all('nodes=>nodes.map(n=>n.dateTime)')==['2026-12-05','2026-12-04','2026-12-03']
            links(box,['atividade-social','eventos','pedidos'])
            box=widget('suporte')
            metric(box,'Portal interno','70 de 100')
            box.get_by_role('checkbox',name='Selecionar Revisar indicador').press('Space')
            expect(box.get_by_role('status')).to_contain_text('1 chamado')
            box.get_by_label('Responsável por Revisar indicador').select_option('rui')
            expect(box.get_by_role('status')).to_contain_text('Rui (fictício)')
            box=widget('comercio')
            metric(box,'Total a pagar','130,00')
            metric(box,'Assinatura','80,00')
            box.get_by_label('Ciclo de cobrança').press('ArrowDown')
            metric(box,'Assinatura','864,00')
            links(box,['carrinho','finalizar-pedido'])
            box=widget('mural')
            expect(box).to_contain_text('Comunidade de aprendizagem')
            box.get_by_label('Pessoas').press('ArrowDown')
            expect(box).not_to_contain_text('Comunidade de aprendizagem')
            follow=box.get_by_role('button',name='Acompanhar equipe')
            follow.press('Enter')
            expect(follow).to_have_attribute('aria-pressed','true')
            box.get_by_label('Pessoas').press('ArrowUp')
            expect(follow).to_have_attribute('aria-pressed','true')
            links(box,['eventos','notificacoes-sociais','associacoes','convites','seguidores','perfil'])
            box=widget('comunicacao')
            expect(box.get_by_role('article')).to_have_count(3)
            links(box,['chat','eventos','confirmacao-email'])
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.add_script_tag(path='node_modules/axe-core/axe.min.js')
            violations=page.evaluate("axe.run('#library-view').then(r=>r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))")
            assert not violations,violations
            page.get_by_role('button',name='Tabelas, arquivos e listas',exact=True).press('Enter')
            expect(page.locator('#widget-section-1')).to_be_focused()
            for id,paths in [
                ('sugestoes',['analytics','grafico-serie-temporal','mapa-regional']),
                ('experiencia',['catalogo','formularios','perfil']),
                ('atividade',['atividade-social','eventos','pedidos']),
                ('comercio',['carrinho','finalizar-pedido']),
                ('mural',['eventos','notificacoes-sociais','associacoes','convites','seguidores','perfil']),
                ('comunicacao',['chat','eventos','confirmacao-email'])
            ]:
                linked_pages(widget(id),paths)
            for i,code in enumerate(('403','404','500')):
                widget('erros').get_by_role('link').nth(i).press('Enter')
                expect(page.get_by_role('heading',name='Estado '+code)).to_be_visible()
                page.get_by_role('link',name='Voltar ao catálogo',exact=True).press('Enter')
                expect(page).to_have_url(base+'catalogo')
                page.goto(base+'painel-widgets')
            assert not errors,errors
            print(w,theme,'OK',flush=True)
            page.close()
