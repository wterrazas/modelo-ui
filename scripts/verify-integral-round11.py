"""Exercise the commerce, events and calendar reference pages end to end."""
import json
import re
from collections import defaultdict
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


ROUTES = {
    'faturamento-loja': 'app/e-commerce/billing',
    'finalizar-pedido': 'app/e-commerce/checkout',
    'cliente-loja': 'app/e-commerce/customer-details',
    'clientes-loja': 'app/e-commerce/customers',
    'fatura-loja': 'app/e-commerce/invoice',
    'pedido': 'app/e-commerce/orders/order-details',
    'pedidos': 'app/e-commerce/orders/order-list',
    'produto-novo': 'app/e-commerce/product/add-product',
    'produto': 'app/e-commerce/product/product-details',
    'loja': 'app/e-commerce/product/product-grid',
    'produtos': 'app/e-commerce/product/product-list',
    'carrinho': 'app/e-commerce/shopping-cart',
    'evento-novo': 'app/events/create-an-event',
    'evento': 'app/events/event-detail',
    'eventos': 'app/events/event-list',
    'calendario': 'app/calendar',
}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory='dist', **kwargs)

    def log_message(self, *args):
        pass


class Audit:
    def __init__(self, page, base, theme):
        self.page = page
        self.base = base
        self.theme = theme
        self.view = page.locator('#library-view')
        self.errors = []
        self.completed = set()
        page.on('pageerror', lambda error: self.errors.append(str(error)))

    def route(self, route):
        expect(self.page).to_have_url(self.base+'#/'+route)
        expect(self.view.locator('h1')).to_be_visible()

    def visit(self, route):
        self.page.goto(self.base+'#/'+route)
        self.route(route)

    def action(self, label, scope=None):
        (scope or self.view).get_by_role('button', name=label, exact=True).press('Enter')

    def link(self, label, route, scope=None):
        (scope or self.view).get_by_role('link', name=label, exact=True).press('Enter')
        self.route(route)

    def field(self, label):
        return self.view.get_by_label(re.compile('^'+re.escape(label)))

    def audit(self, route):
        self.route(route)
        assert not self.errors, (route, self.errors)
        assert self.page.locator('body').evaluate("e=>e.classList.contains('dark')") == (self.theme=='dark')
        assert self.page.evaluate('document.documentElement.scrollWidth<=innerWidth'), route
        if not self.page.evaluate("typeof axe === 'object'"):
            self.page.add_script_tag(path='node_modules/axe-core/axe.min.js')
        violations = self.page.evaluate(
            "async()=>(await axe.run('#library-view')).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])")
        assert not violations, (route, violations)
        assert route not in self.completed, route
        self.completed.add(route)


def commerce(audit):
    page = audit.page
    body = page.locator('.commerce-body')
    status = page.locator('#commerce-status')
    name = 'Caderno institucional'

    audit.visit('faturamento-loja')
    profile = audit.field('Perfil fictício')
    profile.select_option('2')
    audit.action('Salvar perfil padrão')
    expect(status).to_have_text('Perfil de faturamento salvo.')
    audit.field('Plano de avaliação').select_option('Equipe')
    audit.action('Simular início da avaliação')
    page.reload()
    expect(profile).to_have_value('2')
    expect(page.locator('#commerce-trial-status')).to_contain_text('Equipe · Unidade Demonstrativa')
    audit.link('Comparar planos fictícios', 'planos-comparacao')
    page.go_back()
    expect(body).to_contain_text('Nenhuma fatura emitida.')
    audit.audit('faturamento-loja')

    audit.visit('produto-novo')
    product_name = audit.field('Nome do produto')
    audit.action('Salvar produto')
    expect(product_name).to_be_focused()
    product_name.fill(name)
    audit.field('Preço em reais').fill('12.50')
    audit.field('Estoque').fill('3')
    audit.action('Salvar produto')
    expect(status).to_contain_text('distinto')
    audit.action('Limpar cadastro')
    expect(product_name).to_have_value('')
    product_name.fill('Pasta para revisão')
    audit.field('Preço em reais').fill('12.50')
    audit.field('Estoque').fill('3')
    body.get_by_text('Descrição e especificações', exact=True).press('Enter')
    audit.field('Código do produto').fill('DEMO-012')
    audit.field('Descrição do produto').fill('Pasta de papelaria para conferência.')
    audit.field('Garantia demonstrativa').fill('30 dias fictícios')
    audit.action('Salvar produto')
    expect(status).to_contain_text('Produto cadastrado')
    audit.audit('produto-novo')

    for route, destination, label in [('loja','produtos','Exibir lista'),('produtos','loja','Exibir cards')]:
        audit.visit(route)
        audit.field('Categoria').select_option('Papelaria')
        results = page.locator('#commerce-products')
        expect(results).to_contain_text('Pasta para revisão')
        expect(results).not_to_contain_text('Kit de atendimento')
        audit.field('Ordenar produtos').select_option('price')
        expect(results.get_by_role('link').first).to_have_text('Pasta para revisão')
        audit.field('Buscar produto').fill('sem correspondência')
        expect(results).to_have_text('Nenhum produto encontrado.')
        audit.field('Buscar produto').fill('caderno')
        expect(page.locator('#commerce-result-count')).to_have_text('1 produto(s) encontrado(s).')
        if route == 'loja':
            expect(results.locator('.card')).to_have_count(1)
        else:
            expect(results.get_by_role('row')).to_have_count(2)
        audit.link(label, destination)
        page.go_back()
        audit.field('Buscar produto').fill('caderno')
        audit.audit(route)

    audit.visit('loja')
    audit.link('Pasta para revisão','produto')
    expect(body).to_contain_text('DEMO-012')
    expect(body).to_contain_text('30 dias fictícios')
    audit.field('Unidades para adicionar').fill('2')
    audit.action('Adicionar ao carrinho: Pasta para revisão')
    expect(page.locator('#commerce-count')).to_have_text('Carrinho: 2 item(ns).')
    audit.action('Adicionar ao carrinho: Pasta para revisão')
    expect(status).to_contain_text('limite de estoque')
    review = audit.field('Comentário da avaliação')
    audit.action('Registrar avaliação local')
    expect(review).to_be_focused()
    audit.field('Avaliação').select_option('4')
    review.fill('A descrição está clara.')
    audit.action('Registrar avaliação local')
    page.reload()
    expect(page.locator('#commerce-reviews')).to_have_text('4 de 5 · A descrição está clara.')
    audit.audit('produto')

    audit.link('Ver carrinho','carrinho')
    quantity = audit.field('Quantidade de Pasta para revisão')
    audit.action('Aumentar unidades de Pasta para revisão')
    expect(quantity).to_have_value('3')
    expect(page.locator('#commerce-total')).to_contain_text('37,50')
    audit.action('Aumentar unidades de Pasta para revisão')
    expect(status).to_contain_text('limite')
    audit.action('Reduzir unidades de Pasta para revisão')
    expect(quantity).to_have_value('2')
    expect(page.locator('#commerce-total')).to_contain_text('25,00')
    audit.action('Remover Pasta para revisão')
    expect(body.get_by_text('Seu carrinho está vazio.')).to_be_visible()
    expect(body.get_by_role('link',name='Ver produtos')).to_be_focused()
    audit.audit('carrinho')

    audit.link('Ver produtos','loja')
    audit.action('Adicionar ao carrinho: '+name)
    audit.visit('finalizar-pedido')
    expect(audit.field('Cliente de demonstração')).to_have_value('2')
    audit.field('Modalidade de entrega').select_option('regular')
    expect(page.locator('#checkout-destination')).to_contain_text('Marabá')
    audit.field('Forma de pagamento simulada').select_option('boleto')
    audit.field('Cupom').fill('DESCONHECIDO')
    audit.action('Aplicar cupom')
    expect(page.locator('#checkout-coupon-status')).to_contain_text('inválido')
    audit.field('Cupom').fill('demo10')
    audit.action('Aplicar cupom')
    expect(page.locator('#checkout-coupon-status')).to_contain_text('10%')
    expect(page.locator('#checkout-summary')).to_contain_text('35,31')
    audit.audit('finalizar-pedido')
    audit.action('Confirmar pedido fictício')
    audit.route('pedido')
    expect(body).to_contain_text('PED-0001')
    expect(body).to_contain_text('Faturamento: Marabá')
    expect(body).to_contain_text('Boleto demonstrativo')
    expect(body).to_contain_text('35,31')
    expect(page.locator('#commerce-count')).to_have_text('Carrinho: 0 item(ns).')
    audit.audit('pedido')

    audit.link('Ver fatura','fatura-loja')
    expect(body).to_contain_text('Fatura simulada · PED-0001')
    with page.expect_download() as capture:
        audit.action('Baixar demonstrativo')
    contents = capture.value.path().read_text(encoding='utf-8')
    for value in (name,'35,31','Boleto demonstrativo','sem valor fiscal'):
        assert value in contents
    page.evaluate('window.print=()=>{window.printRequested=true;}')
    audit.action('Imprimir demonstrativo')
    assert page.evaluate('window.printRequested')
    audit.audit('fatura-loja')

    audit.link('Ver pedidos','pedidos')
    audit.field('Cliente do pedido').select_option('1')
    expect(body.get_by_text('Nenhum pedido encontrado.')).to_be_visible()
    audit.field('Cliente do pedido').select_option('2')
    audit.field('Buscar pedido').fill('ped-0001')
    expect(body.get_by_role('link',name='PED-0001')).to_be_visible()
    with page.expect_download() as capture:
        audit.action('Exportar pedidos')
    contents = capture.value.path().read_text()
    assert 'PED-0001' in contents and 'Unidade Demonstrativa' in contents
    audit.audit('pedidos')

    audit.visit('clientes-loja')
    audit.field('Buscar cliente').fill('inexistente')
    expect(body.get_by_text('Nenhum cliente encontrado.')).to_be_visible()
    audit.field('Buscar cliente').fill('maraba')
    expect(body.get_by_role('row')).to_have_count(2)
    with page.expect_download() as capture:
        audit.action('Exportar clientes')
    contents = capture.value.path().read_text()
    assert 'Unidade Demonstrativa' in contents and 'Agência Exemplo' not in contents
    audit.audit('clientes-loja')
    audit.link('Unidade Demonstrativa','cliente-loja',body)
    expect(body).to_contain_text('Unidade fictícia: Marabá')
    body.get_by_text('Conta e faturamento',exact=True).press('Enter')
    expect(body.get_by_text('Perfil demonstrativo 2 · Perfil padrão')).to_be_visible()
    expect(body.get_by_role('link',name='PED-0001')).to_be_visible()
    audit.audit('cliente-loja')
    audit.link('PED-0001','pedido',body)
    expect(body).to_contain_text('Cliente: Unidade Demonstrativa')


def agenda_and_events(audit):
    page = audit.page
    events = page.locator('#event-list')
    audit.visit('evento-novo')
    audit.action('Salvar evento')
    expect(audit.field('Nome do evento')).to_be_focused()
    for label,value in [('Nome do evento','Revisão de operações'),('Data do evento','2026-12-17'),
                        ('Horário','14:00'),('Término do evento','13:00')]:
        audit.field(label).fill(value)
    audit.action('Salvar evento')
    expect(page.locator('#collaboration-status')).to_contain_text('término posterior')
    audit.field('Término do evento').fill('15:00')
    audit.field('Categoria').select_option('Reunião')
    audit.field('Modalidade do evento').select_option('online')
    audit.field('Local ou sala fictícia').fill('Sala de Operações')
    audit.field('Organização').fill('Equipe de Operações')
    audit.field('Descrição').fill('Revisão fictícia de atendimento.')
    audit.field('Ingresso').select_option('donation')
    audit.action('Salvar evento')
    price = audit.field('Valor fictício do ingresso')
    expect(price).to_be_focused()
    price.fill('10')
    audit.audit('evento-novo')
    audit.action('Salvar evento')
    audit.route('evento')
    for value in ('17 de dezembro de 2026 · 14:00–15:00','Sala de Operações','Equipe de Operações','Doação fictícia','10,00'):
        expect(audit.view).to_contain_text(value)
    audit.action('Copiar resumo')
    page.wait_for_function("navigator.clipboard.readText().then(s=>s.includes('14:00–15:00') && s.includes('Sala de Operações'))")
    audit.action('Inscrever-me no evento')
    page.reload()
    expect(page.locator('#event-participants')).to_contain_text('Você')
    audit.action('Cancelar inscrição fictícia')
    expect(page.locator('#event-participants')).not_to_contain_text('Você')
    audit.audit('evento')

    audit.link('Voltar à agenda','eventos')
    expect(events).to_contain_text('Revisão de operações')
    options=page.locator('#agenda-mode')
    options.select_option('list')
    page.locator('#agenda-filter').select_option('Prazo')
    expect(events).to_contain_text('Sem compromissos.')
    page.locator('#agenda-filter').select_option('Reunião')
    audit.field('Buscar compromissos').fill('operacoes')
    expect(events).to_contain_text('Revisão de operações')
    audit.audit('eventos')
    audit.link('Inscrição e resumo','evento',events)
    expect(audit.view).to_contain_text('Sala de Operações')
    expect(audit.view).to_contain_text('Doação fictícia')

    audit.visit('calendario')
    page.locator('#calendar [data-day="2026-12-17"]').press('Enter')
    audit.field('Compromisso').fill('Conferir agenda')
    audit.action('Adicionar à agenda')
    expect(events).to_contain_text('Conferir agenda')
    audit.action('Conferir agenda',events)
    modal=page.get_by_role('dialog',name='Detalhes do compromisso')
    expect(modal).to_be_visible()
    modal.get_by_label('Início',exact=True).fill('09:00')
    modal.get_by_label('Término',exact=True).fill('10:00')
    modal.get_by_label('Categoria do compromisso').select_option('Atendimento')
    audit.action('Salvar compromisso',modal)
    expect(events).to_contain_text('09:00–10:00')
    options.select_option('week')
    expect(events).to_contain_text('Conferir agenda')
    expect(page.get_by_role('slider',name='Ajustar término de Conferir agenda')).to_be_visible()
    options.select_option('day')
    expect(page.locator('#calendar')).to_be_hidden()
    options.select_option('month')
    focused=page.locator('#calendar [aria-pressed=true]')
    expect(focused).to_have_attribute('data-day','2026-12-17')
    focused.press('ArrowRight')
    expect(page.locator('#calendar [data-day="2026-12-18"]')).to_be_focused()
    page.locator('#calendar [data-day="2026-12-17"]').press('Enter')
    audit.action('Conferir agenda',events)
    page.once('dialog', lambda dialog: dialog.accept())
    audit.action('Excluir compromisso',modal)
    expect(events).to_contain_text('Sem compromissos.')
    audit.audit('calendario')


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
                    commerce(audit)
                    agenda_and_events(audit)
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
    Path('reports/equivalencia-integral-rodada11.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')


if __name__=='__main__':
    main()
