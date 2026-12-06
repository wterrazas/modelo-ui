"""Exercise the learning, support, social, chat and Kanban reference pages end to end."""
import csv
import json
from runpy import run_path
from collections import defaultdict
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


helpers = run_path(str(Path(__file__).with_name('verify-integral-round11.py')))
Handler = helpers['Handler']

ROUTES = {
    'curso': 'app/e-learning/course/course-details',
    'cursos': 'app/e-learning/course/course-grid',
    'lista-cursos': 'app/e-learning/course/course-list',
    'curso-novo': 'app/e-learning/course/create-a-course',
    'aluno': 'app/e-learning/student-overview',
    'instrutor': 'app/e-learning/trainer-profile',
    'chamados-cards': 'app/support-desk/card-view',
    'contato-suporte': 'app/support-desk/contact-details',
    'contatos-suporte': 'app/support-desk/contacts',
    'atalhos-suporte': 'app/support-desk/quick-links',
    'relatorios-suporte': 'app/support-desk/reports',
    'chamados': 'app/support-desk/table-view',
    'chamado': 'app/support-desk/tickets-preview',
    'atividade-social': 'app/social/activity-log',
    'social': 'app/social/feed',
    'seguidores': 'app/social/followers',
    'notificacoes-sociais': 'app/social/notifications',
    'chat': 'app/chat',
    'kanban': 'app/kanban',
}


TITLES = {page['route']: page['title'] for page in json.loads(Path('page-registry.json').read_text())}


class Audit(helpers['Audit']):
    def route(self, route):
        super().route(route)
        expect(self.view.get_by_role('heading',level=1)).to_have_text(TITLES['#/'+route])


def learning(audit):
    page = audit.page
    body = page.locator('.learning-body')
    results = page.locator('#learning-results')
    title = 'Revisão de interfaces'
    audit.visit('curso-novo')
    audit.action('Salvar curso')
    expect(audit.field('Título do curso')).to_be_focused()
    audit.field('Título do curso').fill(title)
    audit.field('Resumo').fill('Capacitação fictícia para a equipe.')
    audit.field('Preço fictício em reais').fill('27.50')
    audit.field('Requisitos').fill('Leitura do guia da biblioteca.')
    audit.field('Aulas').fill('Padrões de formulário\nRevisão por teclado')
    audit.action('Salvar curso')
    expect(page.locator('#learning-status')).to_contain_text('Curso criado')
    audit.audit('curso-novo')
    audit.link('Cursos','cursos')
    page.locator('#learning-price').select_option('free')
    expect(results).not_to_contain_text(title)
    page.locator('#learning-price').select_option('paid')
    audit.field('Categoria').select_option('Interfaces')
    audit.field('Buscar curso').fill('revisao')
    expect(results).to_contain_text(title)
    expect(results).to_contain_text('27,50')
    audit.audit('cursos')
    audit.link('Exibir lista','lista-cursos')
    audit.field('Buscar curso').fill('inexistente')
    expect(results).to_contain_text('Nenhum curso encontrado.')
    audit.field('Buscar curso').fill('revisao')
    expect(results.get_by_role('row')).to_have_count(2)
    audit.audit('lista-cursos')
    audit.link(title,'curso',results)
    expect(body).to_contain_text('Leitura do guia da biblioteca.')
    body.get_by_text('Prévia do curso',exact=True).press('Enter')
    expect(body.get_by_text('Primeira aula: Padrões de formulário')).to_be_visible()
    lesson=body.get_by_label('Padrões de formulário')
    expect(lesson).to_be_disabled()
    audit.action('Inscrever-me')
    lesson.press('Space')
    page.reload()
    expect(lesson).to_be_checked()
    expect(page.locator('#learning-progress')).to_have_attribute('value','1')
    audit.audit('curso')
    audit.link('Painel do aluno','aluno')
    expect(body).to_contain_text(title+' · 1/2 aulas concluídas')
    audit.audit('aluno')
    audit.link(title,'curso',body)
    audit.link('Equipe de Interfaces','instrutor',body)
    expect(body).to_contain_text('especialistas em interfaces')
    expect(body.get_by_role('link',name=title)).to_be_visible()
    audit.audit('instrutor')
    audit.link(title,'curso',body)
    expect(lesson).to_be_checked()


def support(audit):
    page=audit.page
    locate=page.locator
    body=locate('.support-body')
    audit.visit('atalhos-suporte')
    audit.audit('atalhos-suporte')
    audit.link('Registrar ou editar chamado','chamados',body)
    table=page.get_by_role('region',name='Tabela de registros com rolagem')
    table.press('ArrowRight')
    expect(table).to_be_focused()
    audit.action('Próxima')
    expect(locate('#record-count')).to_have_text('6–10 de 15')
    audit.field('Pesquisar').fill('conciliacao')
    expect(locate('#record-rows')).to_contain_text('Conciliação diária')
    audit.audit('chamados')
    audit.link('Abrir chamado 1','chamado',table)
    audit.field('Situação do chamado').select_option('Concluído')
    audit.field('Prioridade do chamado').select_option('Urgente')
    audit.field('Equipe responsável').select_option('3')
    audit.action('Salvar situação')
    expect(locate('#support-history')).to_contain_text('Concluído · Urgente · Equipe de Tecnologia')
    audit.field('Mensagem do chamado').fill('Conferência feita.')
    audit.action('Registrar mensagem')
    audit.field('Tipo de registro').select_option('Resposta simulada')
    audit.field('Mensagem do chamado').fill('A conclusão foi registrada.')
    audit.action('Registrar mensagem')
    page.reload()
    expect(locate('#support-messages li')).to_have_count(2)
    expect(locate('#support-messages')).to_contain_text('Nota interna · Conferência feita.')
    expect(locate('#support-messages')).to_contain_text('Resposta simulada · A conclusão foi registrada.')
    audit.audit('chamado')
    audit.link('Voltar à tabela de chamados','chamados',body)
    audit.field('Pesquisar').fill('conciliacao')
    expect(locate('#record-rows')).to_contain_text('Concluído')
    audit.visit('chamados-cards')
    cards=locate('#support-cards')
    locate('#support-area').select_option('Operações')
    locate('#support-priority-filter').select_option('Urgente')
    locate('#support-filter').select_option('Pendente')
    expect(cards).to_have_text('Nenhum chamado encontrado.')
    locate('#support-filter').select_option('Concluído')
    expect(cards).to_contain_text('Conciliação diária')
    audit.audit('chamados-cards')
    audit.link('Contatos','contatos-suporte')
    audit.field('Área de contato').select_option('Operações')
    audit.field('Buscar contato').fill('tecnologia')
    expect(locate('#support-contacts')).to_have_text('Nenhum contato encontrado.')
    audit.field('Área de contato').select_option('Tecnologia')
    expect(locate('#support-contacts a')).to_have_count(1)
    audit.audit('contatos-suporte')
    audit.link('Equipe de Tecnologia','contato-suporte',body)
    expect(body).to_contain_text('Acessos, inventário e suporte a ferramentas.')
    expect(body.get_by_role('link',name='Conciliação diária')).to_be_visible()
    audit.audit('contato-suporte')
    audit.link('Voltar aos contatos','contatos-suporte',body)
    expect(body.get_by_role('link',name='Equipe de Tecnologia')).to_be_focused()
    audit.link('Relatórios','relatorios-suporte')
    locate('#support-report-area').select_option('Operações')
    expect(locate('#support-report-rows').get_by_role('row',name='Concluído 1')).to_be_visible()
    audit.field('Agrupar por').select_option('Prioridade')
    expect(locate('#support-report-rows').get_by_role('row',name='Urgente 1')).to_be_visible()
    with page.expect_download() as capture:
        audit.action('Exportar CSV')
    with capture.value.path().open(encoding='utf-8-sig',newline='') as csv_file:
        rows=list(csv.reader(csv_file,delimiter=';'))
    assert rows[0]==['Prioridade','Quantidade'] and ['Urgente','1'] in rows, rows
    audit.audit('relatorios-suporte')


def social(audit):
    page=audit.page
    audit.visit('social')
    for title in ('Pauta da equipe','Comunicado trimestral'):
        audit.field('Título').fill(title)
        audit.field('Publicação').fill('Atualização fictícia.')
        audit.action('Publicar localmente')
        expect(page.locator('#social-feed-entries').get_by_role('heading',name=title)).to_be_visible()
    post=page.locator('article[data-social-post]').filter(has_text='Pauta da equipe')
    audit.action('Curtir · 0',post)
    expect(post.get_by_role('button',name='Curtir · 1')).to_be_focused()
    expect(page.locator('#social-post-status')).to_have_text('Reação atualizada.')
    audit.action('Comentários · 0',post)
    post.get_by_label('Comentário').fill('Pauta revisada.')
    audit.action('Comentar',post)
    expect(post).to_contain_text('Pauta revisada.')
    page.reload()
    expect(post.get_by_role('button',name='Curtir · 1')).to_have_attribute('aria-pressed','true')
    audit.audit('social')
    audit.link('Atividade','atividade-social')
    activity=page.locator('#social-activity-list')
    expect(activity.locator('li').first).to_contain_text('Comunicado trimestral')
    audit.field('Buscar na atividade').fill('inexistente')
    expect(page.locator('#social-activity-empty')).to_be_visible()
    audit.field('Buscar na atividade').fill('pauta')
    expect(activity.locator('li')).to_have_count(1)
    expect(activity).to_contain_text('1 reação · 1 comentário(s)')
    audit.audit('atividade-social')
    audit.link('Pauta da equipe','social',activity)
    expect(post.get_by_role('heading',name='Pauta da equipe')).to_be_focused()
    audit.visit('seguidores')
    audit.field('Buscar equipe').fill('interfaces')
    team=page.get_by_role('checkbox',name='Acompanhar Equipe de Interfaces')
    team.press('Space')
    page.reload()
    expect(team).to_be_checked()
    audit.audit('seguidores')
    audit.link('Ver notificações','notificacoes-sociais')
    alerts=page.locator('#social-alerts')
    expect(alerts).to_contain_text('Novo aviso fictício')
    unread=audit.view.get_by_role('checkbox',name='Mostrar apenas não lidos')
    unread.press('Space')
    audit.action('Marcar como lido',alerts)
    expect(unread).to_be_focused()
    expect(alerts).to_have_text('Nenhum aviso neste filtro.')
    page.reload()
    expect(alerts).to_have_text('Equipe de Interfaces · Lido')
    audit.audit('notificacoes-sociais')
    audit.link('Gerenciar equipes acompanhadas','seguidores')
    team.press('Space')
    audit.link('Ver notificações','notificacoes-sociais')
    expect(alerts).to_have_text('Nenhum aviso neste filtro.')


def chat_and_board(audit):
    page=audit.page
    def select_team(name):
        team=audit.view.get_by_role('button',name=name,exact=True)
        team.press('Enter')
        expect(team).to_have_attribute('aria-pressed','true')
        expect(team).to_be_focused()

    audit.visit('chat')
    search=page.locator('#chat-search')
    search.fill('inexistente')
    expect(audit.view.get_by_text('Nenhuma conversa encontrada.')).to_be_visible()
    search.fill('')
    select_team('Equipe de Tecnologia')
    history=page.locator('#chat-history')
    composer=page.locator('#chat-message')
    composer.fill('Revisão da fila ')
    select_team('Equipe de Operações')
    expect(composer).to_have_value('')
    select_team('Equipe de Tecnologia')
    expect(composer).to_have_value('Revisão da fila ')
    audit.action('Inserir ✅')
    page.locator('#chat-file').set_input_files({'name':'fila.txt','mimeType':'text/plain','buffer':b'Dados ficticios'})
    audit.action('Enviar mensagem local')
    expect(history).to_contain_text('Anexo fictício: fila.txt')
    audit.action('Simular leitura pela equipe')
    expect(history).to_contain_text('Lida (simulação)')
    page.reload()
    search.fill('revisão da fila')
    select_team('Equipe de Tecnologia')
    for text in ('Revisão da fila ✅','Anexo fictício: fila.txt','Lida (simulação)'):
        expect(history).to_contain_text(text)
    audit.audit('chat')

    audit.visit('kanban')
    title='Conferir fila de teste'
    page.locator('#lib-task').fill(title)
    audit.action('Adicionar')
    item=page.locator('[data-task]').filter(has_text=title)
    edit=item.get_by_role('button',name='Editar cartão: '+title)
    edit.press('Enter')
    dialog=page.get_by_role('dialog')
    dialog.get_by_label('Prioridade do cartão').select_option('Urgente')
    dialog.get_by_label('Responsável pelo cartão').select_option('Tecnologia')
    dialog.get_by_label('Etiqueta').fill('Auditoria')
    dialog.get_by_label('Novo item').fill('Conferir indicadores')
    dialog.get_by_label('Novo comentário').fill('Revisão em andamento.')
    audit.action('Salvar cartão',dialog)
    expect(edit).to_be_focused()
    page.locator('#board-priority').select_option('Urgente')
    page.locator('#board-owner').select_option('Tecnologia')
    page.locator('#board-query').fill('auditoria')
    expect(page.locator('[data-task]')).to_have_count(1)
    item.get_by_label('Mover para').select_option('1')
    expect(page.locator('[data-stage="1"] [data-task]').filter(has_text=title)).to_be_visible()
    edit.press('Enter')
    dialog.get_by_role('checkbox',name='Conferir indicadores').press('Space')
    expect(dialog).to_contain_text('Revisão em andamento.')
    audit.action('Salvar cartão',dialog)
    expect(dialog).to_be_hidden()
    page.reload()
    moved=page.locator('[data-stage="1"] [data-task]').filter(has_text=title)
    expect(moved).to_contain_text('Checklist 1/1')
    expect(moved).to_contain_text('Comentários 1')
    audit.audit('kanban')


def main():
    evidence=defaultdict(list)
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{server.server_port}/'
        browser=launch_chromium(playwright)
        for width,height in [(390,844),(1440,900)]:
            for theme in ('light','dark'):
                page=browser.new_page(viewport=dict(width=width,height=height),permissions=['clipboard-read','clipboard-write'])
                page.set_default_timeout(5000)
                page.clock.set_fixed_time('2026-12-06T12:00:00Z')
                page.add_init_script(f"if(window===window.top)localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                audit=Audit(page,base,theme)
                try:
                    learning(audit)
                    support(audit)
                    social(audit)
                    chat_and_board(audit)
                    assert audit.completed==set(ROUTES), set(ROUTES)-audit.completed
                except Exception as error:
                    raise AssertionError(f'{width}×{height}, {theme}, {page.url}') from error
                finally:
                    page.close()
                for route in ROUTES:
                    evidence[route].append(dict(width=width,height=height,theme=theme))
                print(f'{width}×{height}, {theme}: {len(ROUTES)} páginas passaram',flush=True)
        browser.close()
    report={reference:{'route':'#/'+route,'scenarios':evidence[route]} for route,reference in ROUTES.items()}
    Path('reports/equivalencia-integral-rodada12.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')


if __name__=='__main__':
    main()
