from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from browser import launch_chromium


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(page, base):
    def visit(route):
        page.goto(base + route)
        expect(page.locator('#library-view h1')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), route

    def link(label):
        page.get_by_role('link', name=label, exact=True).press('Enter')

    def action(label):
        page.get_by_role('button', name=label, exact=True).press('Enter')

    def fill(label, value):
        page.get_by_label(label, exact=True).fill(value)

    def audit():
        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
        violations = page.evaluate("axe.run('#library-view').then(r=>r.violations.map(v=>[v.id,v.nodes.map(x=>x.target)]))")
        assert not violations, violations

    visit('chat')
    page.locator('#chat-search').fill('sem correspondência')
    expect(page.get_by_text('Nenhuma conversa encontrada.')).to_be_visible()

    visit('faturamento-loja')
    page.get_by_label('Perfil fictício').select_option('2')
    action('Salvar perfil padrão')
    page.reload()
    expect(page.get_by_label('Perfil fictício')).to_have_value('2')

    visit('pedidos')
    expect(page.get_by_text('Nenhum pedido encontrado.')).to_be_visible()
    visit('fatura-loja')
    expect(page.get_by_role('heading', name='Sem pedidos')).to_be_visible()
    link('Ver produtos')
    expect(page).to_have_url(base+'loja')

    for route in ('loja','produtos'):
        visit(route)
        page.locator('#commerce-category').select_option('Papelaria')
        expect(page.locator('#commerce-products')).to_contain_text('Caderno institucional')
        expect(page.locator('#commerce-products')).not_to_contain_text('Kit de atendimento')
        fill('Buscar produto','sem correspondência')
        expect(page.get_by_text('Nenhum produto encontrado.')).to_be_visible()
        fill('Buscar produto','caderno')
        action('Adicionar ao carrinho: Caderno institucional')
        expect(page.locator('#commerce-count')).to_have_text('Carrinho: 1 item(ns).')
        link('Caderno institucional')
        expect(page.locator('.commerce-body')).to_contain_text('Papelaria · Estoque: 24')
        expect(page.locator('.commerce-body')).to_contain_text('24,90')
        action('Adicionar ao carrinho: Caderno institucional')
        link('Ver carrinho')
        expect(page.locator('#commerce-total')).to_contain_text('49,80')
        action('Remover Caderno institucional')
        expect(page.get_by_text('Seu carrinho está vazio.')).to_be_visible()

    visit('produto-novo')
    submit=page.get_by_role('button',name='Salvar produto')
    submit.press('Enter')
    expect(page.get_by_label('Nome do produto')).to_be_focused()
    fill('Nome do produto','Caderno institucional')
    fill('Preço em reais','12.50')
    fill('Estoque','0')
    submit.press('Enter')
    expect(page.locator('#commerce-status')).to_contain_text('nome de produto distinto')
    fill('Nome do produto','Pasta fictícia de operações')
    submit.press('Enter')
    expect(page.locator('#commerce-status')).to_contain_text('Produto cadastrado')
    visit('loja')
    add=page.get_by_role('button',name='Adicionar ao carrinho: Pasta fictícia de operações')
    expect(add).to_be_disabled()
    link('Pasta fictícia de operações')
    expect(page.get_by_role('button',name='Adicionar ao carrinho: Pasta fictícia de operações')).to_be_disabled()
    visit('loja')
    action('Adicionar ao carrinho: Caderno institucional')
    visit('finalizar-pedido')
    expect(page.get_by_label('Cliente de demonstração')).to_have_value('2')
    action('Confirmar pedido fictício')
    expect(page).to_have_url(base+'pedido')
    link('Ver pedidos')
    expect(page.locator('.commerce-body')).to_contain_text('PED-0001')
    link('PED-0001')
    expect(page.locator('.commerce-body')).to_contain_text('Caderno institucional')
    link('Ver fatura')
    expect(page.locator('.commerce-body')).to_contain_text('Fatura simulada · PED-0001')
    expect(page.locator('.commerce-body')).to_contain_text('Caderno institucional')
    expect(page.locator('.commerce-body')).to_contain_text('Pagamento:')
    expect(page.locator('.commerce-body')).to_contain_text('24,90')
    link('Ver pedidos')
    expect(page).to_have_url(base+'pedidos')
    visit('clientes-loja')
    expect(page.locator('.commerce-body')).to_contain_text('Marabá')
    link('Unidade Demonstrativa')
    expect(page.locator('.commerce-body')).to_contain_text('Unidade fictícia: Marabá')
    link('PED-0001')
    expect(page.locator('.commerce-body')).to_contain_text('Cliente: Unidade Demonstrativa')
    visit('cliente-loja')
    link('Voltar aos clientes')
    expect(page).to_have_url(base+'clientes-loja')
    audit()

    visit('aluno')
    expect(page.get_by_text('Você ainda não tem inscrições.')).to_be_visible()
    for route in ('cursos','lista-cursos'):
        visit(route)
        page.locator('#learning-category').select_option('Operações')
        expect(page.locator('#learning-results')).to_contain_text('Introdução a processos')
        expect(page.locator('#learning-results')).not_to_contain_text('Design de interfaces')
        fill('Buscar curso','sem correspondência')
        expect(page.get_by_text('Nenhum curso encontrado.')).to_be_visible()
        fill('Buscar curso','introducao')
        link('Introdução a processos')
        expect(page.locator('.learning-body')).to_contain_text('Identificação de etapas')
        expect(page.locator('.learning-body')).to_contain_text('Categoria: Operações')
        page.go_back()
        expect(page).to_have_url(base+route)
        audit()
    visit('curso-novo')
    action('Salvar curso')
    expect(page.get_by_label('Título do curso')).to_be_focused()
    fill('Título do curso','Acessibilidade digital')
    fill('Resumo','Resumo fictício.')
    fill('Aulas, uma por linha','Aula de revisão')
    action('Salvar curso')
    expect(page.locator('#learning-status')).to_contain_text('Já existe')
    visit('instrutor')
    expect(page.locator('.learning-body')).to_contain_text('Reúne especialistas')
    link('Acessibilidade digital')
    expect(page.locator('.learning-body')).to_contain_text('Rótulos e leitores de tela')
    page.go_back()
    expect(page).to_have_url(base+'instrutor')

    visit('email-redigir')
    action('Simular envio')
    assert not page.locator('#mail-compose').evaluate('form=>form.checkValidity()')
    visit('email')
    message=page.locator('#mail-items li').first
    box=message.get_by_role('checkbox')
    box.press('Space')
    expect(box).to_be_checked()
    action('Arquivar seleção')
    action('Arquivo')
    expect(page.locator('#mail-items li')).to_have_count(1)

    visit('evento-novo')
    fill('Nome do evento','Reunião de demonstração')
    fill('Data do evento','2026-12-17')
    fill('Horário','14:30')
    fill('Término do evento','14:00')
    action('Salvar evento')
    expect(page.locator('#collaboration-status')).to_contain_text('término posterior')
    fill('Término do evento','15:30')
    page.locator('#event-detail-form [name=category]').select_option('Reunião')
    fill('Descrição','Apresentação fictícia de operações')
    action('Salvar evento')
    expect(page.locator('#library-view')).to_contain_text('Apresentação fictícia de operações')
    link('Voltar à agenda')
    expect(page.locator('#event-list')).to_contain_text('Reunião de demonstração')
    initial=page.locator('#month-label').inner_text()
    page.locator('#month-next').press('Enter')
    expect(page.locator('#month-label')).not_to_have_text(initial)
    page.locator('#month-prev').press('Enter')
    expect(page.locator('#month-label')).to_have_text(initial)
    page.locator('#calendar [data-day="2026-12-17"]').press('Enter')
    page.locator('#agenda-mode').select_option('week')
    page.locator('#agenda-filter').select_option('Prazo')
    expect(page.locator('#event-list')).to_contain_text('Sem compromissos.')
    page.locator('#agenda-filter').select_option('Reunião')
    fill('Buscar compromissos','Reunião de demonstração')
    expect(page.locator('#event-list')).to_contain_text('Reunião de demonstração')

    visit('kanban')
    page.locator('#lib-task').fill('Cartão de revisão')
    action('Adicionar')
    item=page.locator('[data-task]').filter(has_text='Cartão de revisão')
    expect(page.locator('[data-stage="0"]').get_by_text('Cartão de revisão')).to_be_visible()
    item.get_by_role('combobox').press('ArrowDown')
    expect(page.locator('[data-stage="1"]').get_by_text('Cartão de revisão')).to_be_visible()
    visit('social')
    fill('Título','  ')
    fill('Publicação','  ')
    action('Publicar localmente')
    expect(page.locator('#social-post-status')).to_contain_text('Informe')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=launch_chromium(playwright)
        base=f'http://127.0.0.1:{server.server_port}/dist/#/'
        for width,height in ((1440,900),(390,844)):
            for theme in ('light','dark'):
                tab=browser.new_page(viewport={'width':width,'height':height})
                tab.set_default_timeout(5000)
                tab.add_init_script(f"localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                exercise(tab,base)
                print(width,theme,'OK',flush=True)
                tab.close()
