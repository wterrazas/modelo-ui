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
            account = widget('conta')
            for mode, confirmation in (
                ('register','Cadastro fictício concluído.'), ('login','Acesso fictício confirmado.'),
                ('recover','Pedido de recuperação simulado.'), ('reset','Redefinição fictícia concluída.'),
                ('profile','Perfil e experiência confirmados.'),
            ):
                account.get_by_label('Fluxo de conta').select_option(mode)
                form = account.locator('form')
                submit = form.get_by_role('button')
                submit.press('Enter')
                assert form.evaluate('el=>!el.checkValidity()')
                for input_field in form.locator('input').all():
                    value = {'email':'pessoa@example.test','password':'Exemplo123!','text':'Equipe fictícia'}
                    input_field.fill(value[input_field.get_attribute('type') or 'text'])
                if mode=='reset':
                    repeat = form.get_by_label('Repita a senha de exemplo')
                    repeat.fill('Diferente123!')
                    submit.press('Enter')
                    expect(repeat).to_be_focused()
                    assert not repeat.evaluate('el=>el.validity.valid')
                    repeat.fill('Exemplo123!')
                submit.press('Enter')
                expect(form.get_by_role('status')).to_have_text(confirmation)
                for password in form.locator('input[type=password]').all():
                    expect(password).to_have_value('')
            media = widget('criacao')
            for mode, confirmation in [('post','Postagem fictícia publicada.'),('message','Mensagem fictícia confirmada.')]:
                media.get_by_label('Exemplo de criação').select_option(mode)
                if mode=='message': media.get_by_label('Destinatário fictício').fill('pessoa@example.test')
                media.locator('textarea').fill('  ')
                media.locator('button[type=submit]').press('Enter')
                expect(media.get_by_role('status')).to_have_text('Escreva o conteúdo da demonstração.')
                media.locator('textarea').fill('<b>Conteúdo fictício</b>')
                media.locator('button[type=submit]').press('Enter')
                expect(media.get_by_role('status')).to_have_text(confirmation)
                expect(media.locator('[data-widget-content]')).to_have_text('<b>Conteúdo fictício</b>')
                expect(media.locator('[data-widget-content] b')).to_have_count(0)
            for mode, files in [('photo',[('foto.png','image/png')]),('files',[('foto.png','image/png'),('lista.pdf','application/pdf')])]:
                media.get_by_label('Exemplo de criação').select_option(mode)
                attachment = media.locator('input[type=file]')
                attachment.set_input_files({'name':'recusado.txt','mimeType':'text/plain','buffer':b'exemplo'})
                media.locator('button[type=submit]').press('Enter')
                expect(media.get_by_role('status')).to_contain_text('arquivos aceitos')
                attachment.set_input_files([{'name':name,'mimeType':mime,'buffer':b'exemplo'} for name,mime in files])
                media.locator('button[type=submit]').press('Enter')
                expect(media.get_by_role('listitem')).to_have_count(len(files))
                expect(media.get_by_role('status')).to_contain_text('simulado')
            integration = widget('integracao')
            integration.get_by_role('button',name='Dispensar aviso').press('Enter')
            expect(integration.get_by_role('checkbox',name='Dados conferidos')).to_be_focused()
            for checkbox in integration.get_by_role('checkbox').all(): checkbox.press('Space')
            expect(integration.get_by_role('progressbar')).to_have_attribute('value','2')
            for control, expected in [
                ('Transferir titularidade fictícia','Equipe de Operações'),
                ('Excluir conta fictícia','Conta fictícia excluída')
            ]:
                opener = integration.get_by_role('button',name=control)
                opener.press('Enter')
                modal = integration.get_by_role('dialog')
                expect(modal).to_be_visible()
                page.keyboard.press('Escape')
                expect(opener).to_be_focused()
                expect(integration.get_by_role('status')).to_have_text('Operação cancelada.')
                opener.press('Enter')
                modal.get_by_role('button',name='Confirmar simulação').press('Enter')
                expect(integration.locator('[data-widget-owner]')).to_contain_text(expected)
                expect(opener).to_be_focused()
            integration.get_by_role('link',name='Abrir convites').press('Enter')
            page.get_by_role('button',name='Registrar convite local').press('Enter')
            expect(page.locator('#supporting-status')).to_contain_text('Convite registrado')
            page.goto(base+'painel-widgets')
            linked_pages(integration,['convites','preferencias'])
            more = widget('complementares')
            more.get_by_label('Local do exemplo').press('ArrowDown')
            expect(more).to_contain_text('Marabá · 31 °C')
            expect(more).to_contain_text('58 de 100')
            expect(more).to_contain_text('Revisão da equipe')
            expect(more).to_contain_text('DEMO-042')
            linked_pages(more,['catalogo','planos-comparacao','evento-novo','calendario','pedido'])
            page.goto(base+'analytics')
            channels = page.locator('#dashboard-channel-distribution .metricrow strong')
            expect(channels).to_have_text(['48%','32%','20%'])
            page.locator('#series-period').press('End')
            expect(channels).to_have_text(['44%','37%','19%'])
            page.get_by_text('Dados do gráfico',exact=True).press('Enter')
            expect(page.locator('#dashboard-series-data tr')).to_have_count(3)
            expect(page.locator('#dashboard-channel-status')).to_contain_text('Distribuição em 3 meses')
            page.locator('#series-period').press('Home')
            expect(channels).to_have_text(['48%','32%','20%'])
            expect(page.locator('#dashboard-series-data tr')).to_have_count(6)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.add_script_tag(path='node_modules/axe-core/axe.min.js')
            assert not page.evaluate("axe.run('#library-view').then(r=>r.violations.map(v=>v.id))")
            assert not errors,errors
            print(w,theme,'OK',flush=True)
            page.close()
