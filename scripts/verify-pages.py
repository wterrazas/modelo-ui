from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def auth_flows(page, base, variant):
    suffix = '' if variant == 'simple' else '-' + variant
    auth = page.locator('.library-auth')
    result = page.locator('#auth-result')
    email = page.get_by_label('E-mail fictício', exact=True)
    password = page.get_by_label('Senha fictícia', exact=True)
    repeated = page.get_by_label('Repita a senha fictícia', exact=True)
    reveal = page.get_by_role('checkbox', name='Mostrar senha fictícia')
    credentials = 'Exemplo123!'

    def route(name):
        return base + name + suffix

    def visit(name):
        page.goto(route(name))
        layout()

    def layout():
        expect(auth).to_be_visible()
        expect(page.locator('.library-auth-' + variant)).to_have_count(1)
        heading = auth.get_by_role('heading').last
        expect(heading).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        cards = auth.locator(':scope > .card')
        if variant == 'split':
            expect(cards).to_have_count(2)
            context, main = [card.bounding_box() for card in cards.all()]
            if page.viewport_size['width'] < 500:
                assert main['y'] > context['y']
            else:
                assert main['x'] > context['x']
        else:
            expect(cards).to_have_count(1)
            width = cards.first.bounding_box()['width']
            assert 0 < width <= 480
            bounds = auth.evaluate("""element => {
                const box = element.getBoundingClientRect();
                const parent = element.parentElement.getBoundingClientRect();
                return [box.left + box.width / 2, parent.left + parent.width / 2];
            }""")
            assert abs(bounds[0]-bounds[1]) < 2

    def submit(name):
        auth.get_by_role('button', name=name, exact=True).press('Enter')

    def follow(label, target):
        auth.get_by_role('link', name=label, exact=True).press('Enter')
        expect(page).to_have_url(route(target))
        expect(page.locator('#library-view h1')).to_be_focused()

    def invalid(field, reason, action):
        submit(action)
        expect(field).to_be_focused()
        assert field.evaluate('(input, reason) => input.validity[reason]', reason)

    def successful_auth():
        email.fill('pessoa@example.test')
        password.fill(credentials)
        submit('Simular acesso')
        expect(page).to_have_url(route('sessao'))
        expect(auth).to_contain_text('Sessão ativa')

    def strength_and_confirmation(action):
        expect(password).to_be_visible()
        expect(repeated).to_be_visible()
        password.fill(credentials)
        repeated.fill('Diferente123!')
        invalid(repeated, 'customError', action)
        reveal.press('Space')
        expect(password).to_have_attribute('type','text')
        expect(repeated).to_have_attribute('type','text')
        expect(repeated).to_have_value('Diferente123!')
        expect(page.locator('#auth-strength')).to_contain_text('alta')
        password.fill('short')
        expect(page.locator('#auth-strength')).to_have_text('Use ao menos oito caracteres.')
        invalid(password, 'tooShort', action)
        password.fill(credentials)
        repeated.fill(credentials)
        reveal.press('Space')
        expect(password).to_have_attribute('type','password')
        expect(repeated).to_have_attribute('type','password')

    visit('confirmacao-email')
    expect(auth).to_contain_text('A confirmação é simulada nesta tela.')
    submit('Confirmar e-mail')
    expect(result).to_have_text('Endereço fictício confirmado.')
    expect(result).to_be_focused()
    expect(auth.get_by_role('button',name='Confirmar e-mail')).to_be_disabled()
    follow('Voltar ao acesso','login')

    layout()
    email.focus()
    page.keyboard.press('Tab')
    expect(password).to_be_focused()
    invalid(email,'valueMissing','Simular acesso')
    email.fill('pessoa@example.test')
    invalid(password,'valueMissing','Simular acesso')
    email.fill('invalido')
    password.fill(credentials)
    invalid(email,'typeMismatch','Simular acesso')
    reveal.press('Space')
    expect(password).to_have_attribute('type','text')
    expect(password).to_have_value(credentials)
    reveal.press('Space')
    expect(password).to_have_attribute('type','password')
    for provider in ('Google','Facebook'):
        submit('Simular com '+provider)
        expect(result).to_have_text('Opção '+provider+' simulada localmente.')
        expect(page).to_have_url(route('login'))
    remember=page.get_by_label('Lembrar e-mail fictício neste navegador')
    remember.press('Space')
    successful_auth()

    layout()
    page.reload()
    expect(auth).to_contain_text('Sessão ativa')
    follow('Bloquear sessão','bloqueio')
    layout()
    expect(auth).to_contain_text('Pessoa de demonstração')
    expect(auth).to_contain_text('Sessão bloqueada')
    invalid(password,'valueMissing','Simular acesso')
    password.fill('curta')
    invalid(password,'tooShort','Simular acesso')
    reveal.press('Space')
    expect(password).to_have_attribute('type','text')
    expect(password).to_have_value('curta')
    page.reload()
    expect(auth).to_contain_text('Sessão bloqueada')
    page.go_back()
    expect(page).to_have_url(route('sessao'))
    expect(auth).to_contain_text('encerrada')
    expect(auth.get_by_role('button',name='Encerrar sessão')).to_have_count(0)
    page.go_forward()
    expect(auth).to_contain_text('Sessão bloqueada')
    password.fill(credentials)
    submit('Simular acesso')
    expect(page).to_have_url(route('sessao'))
    expect(auth).to_contain_text('Sessão ativa')

    submit('Encerrar sessão')
    expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
    expect(auth.get_by_role('link',name='Bloquear sessão')).to_have_count(0)
    expect(auth.get_by_role('button',name='Encerrar sessão')).to_have_count(0)
    page.reload()
    expect(auth).to_contain_text('Sessão demonstrativa encerrada.')
    follow('Abrir acesso','login')
    expect(email).to_have_value('pessoa@example.test')
    expect(password).to_have_value('')
    expect(remember).to_be_checked()
    remember.press('Space')
    page.reload()
    expect(email).to_have_value('')
    expect(remember).not_to_be_checked()
    successful_auth()
    submit('Encerrar sessão')
    follow('Abrir acesso','login')
    follow('Recuperar acesso','recuperacao')

    layout()
    expect(auth.get_by_role('heading',name='Dados para recuperar acesso')).to_be_visible()
    invalid(email,'valueMissing','Simular recuperação')
    email.fill('invalido')
    invalid(email,'typeMismatch','Simular recuperação')
    email.fill('pessoa@example.test')
    submit('Simular recuperação')
    expect(result).to_have_text('Pedido de recuperação simulado. Nenhum e-mail foi enviado.')
    follow('Abrir redefinição de senha','redefinicao')
    layout()
    strength_and_confirmation('Simular redefinição')
    submit('Simular redefinição')
    expect(result).to_have_text('Redefinição demonstrativa concluída.')
    expect(password).to_have_value('')
    follow('Acesso','login')
    follow('Cadastro fictício','registro')

    layout()
    follow('Acesso','login')
    follow('Cadastro fictício','registro')
    for provider in ('Google','Facebook'):
        submit('Simular com '+provider)
        expect(result).to_have_text('Opção '+provider+' simulada localmente.')
        expect(page).to_have_url(route('registro'))
    auth.get_by_role('link',name='Ler termos da demonstração').press('Enter')
    terms_dialog=auth.get_by_role('dialog',name='Termos da demonstração')
    expect(terms_dialog).to_contain_text('Use dados fictícios.')
    terms_dialog.get_by_role('button',name='Fechar termos').press('Enter')
    expect(terms_dialog).to_be_hidden()
    expect(auth.get_by_role('link',name='Ler termos da demonstração')).to_be_focused()
    name = page.get_by_label('Nome fictício', exact=True)
    invalid(name,'valueMissing','Simular cadastro')
    name.fill('Pessoa fictícia')
    email.fill('inválido')
    invalid(email,'typeMismatch','Simular cadastro')
    email.fill('pessoa@example.test')
    strength_and_confirmation('Simular cadastro')
    terms=auth.get_by_label('Aceito os termos da demonstração')
    expect(terms).not_to_be_checked()
    invalid(terms,'valueMissing','Simular cadastro')
    terms.press('Space')
    submit('Simular cadastro')
    expect(result).to_have_text('Cadastro fictício validado.')
    follow('Abrir confirmação de e-mail','confirmacao-email')
    assert page.evaluate("""value => [localStorage, sessionStorage].every(
        storage => Object.values(storage).every(entry => !entry.includes(value)))""",credentials)


def supporting_flows(page, base):
    view=page.locator('#library-view')
    h1=view.locator('h1')

    def visit(route):
        page.goto(base+route)
        expect(h1).to_be_visible()
        fits()

    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.url

    def act(label, scope=view):
        scope.get_by_role('button',name=label,exact=True).press('Enter')

    def follow(label, route, scope=view):
        scope.get_by_role('link',name=label,exact=True).press('Enter')
        expect(page).to_have_url(base+route)
        expect(h1).to_be_focused()

    def back(route):
        page.go_back()
        expect(page).to_have_url(base+route)
        expect(h1).to_be_focused()

    visit('wizard')
    step=view.locator('#lab-step')
    mode=view.locator('#lab-wizard-display')
    meter=view.locator('#lab-wizard-meter')
    expect(step).to_have_text('Etapa 1 de 3')
    expect(meter).to_be_hidden()
    expect(view.locator('[aria-current=step]')).to_contain_text('Contato')
    mode.select_option('Barra de progresso')
    expect(meter).to_have_js_property('value',1)
    name=view.get_by_label('Nome',exact=True)
    email=view.get_by_label('E-mail fictício')
    act('Avançar')
    expect(name).to_be_focused()
    name.fill('Pessoa fictícia')
    email.fill('inválido')
    act('Avançar')
    expect(email).to_be_focused()
    email.fill('pessoa@example.test')
    act('Avançar')
    expect(meter).to_have_js_property('value',2)
    subject=view.get_by_label('Assunto')
    subject.fill('Solicitação fictícia')
    act('Voltar')
    expect(name).to_have_value('Pessoa fictícia')
    act('Avançar')
    expect(subject).to_have_value('Solicitação fictícia')
    act('Avançar')
    expect(meter).to_have_js_property('value',3)
    expect(view.locator('[aria-current=step]')).to_contain_text('Revisão')
    mode.select_option('Abas de revisão')
    expect(view.get_by_role('button',name='Voltar a contato')).to_be_visible()
    act('Editar solicitação')
    expect(view.get_by_label('Área')).to_be_focused()
    subject.fill('Solicitação revisada')
    act('Voltar à revisão')
    expect(view.locator('#lab-review')).to_contain_text('Solicitação revisada')
    act('Confirmar solicitação')
    expect(view.get_by_role('heading',name='Solicitação fictícia confirmada.')).to_be_focused()
    act('Nova solicitação')
    expect(name).to_be_focused()
    expect(name).to_have_value('')
    expect(email).to_have_value('')
    expect(step).to_have_text('Etapa 1 de 3')
    act('Avançar')
    expect(name).to_be_focused()

    for route in ('erro-404','endereco-inexistente'):
        visit(route)
        expect(view.get_by_role('heading',name='Estado 404')).to_be_visible()
        expect(view).to_contain_text('O endereço solicitado não está disponível')
        follow('Voltar ao catálogo','catalogo')
    visit('erro-500')
    expect(view.get_by_role('heading',name='Estado 500')).to_be_visible()
    expect(view).to_contain_text('Abra o catálogo para continuar')
    follow('Voltar ao catálogo','catalogo')
    back('erro-500')
    expect(view).to_contain_text('O serviço simulado retornou uma falha')
    follow('Voltar ao catálogo','catalogo')

    questions=view.locator('#supporting-faq')
    visit('faq-acordeao')
    summaries=questions.locator('summary')
    expect(summaries).to_have_count(8)
    expect(summaries.first).to_have_text('Como encontro uma demonstração?')
    expect(questions.locator('details[open]')).to_have_count(0)
    summaries.first.press('Enter')
    expect(questions.locator('details[open]')).to_have_count(1)
    summaries.first.press('Space')
    expect(questions.locator('details[open]')).to_have_count(0)
    summaries.first.press('Enter')
    summaries.nth(1).press('Enter')
    expect(summaries.nth(1)).to_be_focused()
    expect(questions.locator('details[open] summary')).to_have_text('Posso voltar à página de abertura?')
    follow('o painel geral','operacoes',questions)
    back('faq-acordeao')

    visit('faq-categorias')
    category=view.locator('#supporting-faq-category')
    expect(questions.locator('section')).to_have_count(8)
    bounds=[entry.bounding_box() for entry in questions.locator('section').all()[:2]]
    if page.viewport_size['width']<500:
        assert bounds[1]['y']>bounds[0]['y']
    else:
        assert bounds[1]['x']>bounds[0]['x']
    category.select_option('Dados')
    expect(questions.locator('section')).to_have_count(2)
    expect(questions).not_to_contain_text('Como altero o tema?')
    follow('a página sobre privacidade','privacidade',questions)
    back('faq-categorias')
    category.select_option('Dados')
    category.select_option('Todas')
    expect(questions.locator('section')).to_have_count(8)

    visit('faq-simples')
    expect(questions.get_by_role('heading',level=3)).to_have_count(8)
    expect(questions.get_by_role('heading',level=3).first).to_have_text('Como encontro uma demonstração?')
    expect(questions.get_by_role('heading',level=3).last).to_have_text('Como gero a biblioteca e o painel?')
    questions.get_by_role('link',name='o catálogo').focus()
    page.keyboard.press('Tab')
    expect(questions.get_by_role('link',name='o painel geral')).to_be_focused()
    follow('o painel geral','operacoes',questions)
    back('faq-simples')

    def destinations(source, entries):
        for label,route in entries:
            follow(label,route)
            back(source)

    visit('apresentacao')
    expect(view.get_by_role('heading',level=2)).to_have_text([
        'Biblioteca de interfaces institucionais','Exemplos para começar'])
    menu=page.locator('#menu')
    if page.viewport_size['width']<500:
        menu.press('Enter')
        expect(menu).to_have_attribute('aria-expanded','true')
        page.keyboard.press('Escape')
        expect(menu).to_have_attribute('aria-expanded','false')
    else:
        expect(page.locator('#sidebar nav')).to_be_visible()
    destinations('apresentacao',[
        ('Explorar catálogo','catalogo'),('Consultar documentação','documentacao'),
        ('Filtrar uma tabela de registros','tabela-avancada'),
        ('Completar um formulário em etapas','wizard'),
        ('Inspecionar um gráfico mensal','grafico-linhas'),
    ])

    visit('associacoes')
    operations=view.get_by_role('checkbox',name='Operações')
    attendance=view.get_by_role('checkbox',name='Atendimento')
    expect(attendance).to_be_checked()
    expect(operations).not_to_be_checked()
    expect(view.get_by_role('checkbox',name='Tecnologia')).not_to_be_checked()
    operations.press('Space')
    expect(view.locator('#supporting-status')).to_contain_text('Associações guardadas')
    attendance.press('Space')
    page.reload()
    expect(operations).to_be_checked()
    expect(attendance).not_to_be_checked()
    follow('Gerenciar convites','convites')
    invites=view.locator('#supporting-invites')
    expect(invites).to_have_text('Nenhum convite registrado.')
    view.get_by_label('Perfil fictício').select_option('2')
    view.get_by_label('Equipe',exact=True).select_option('2')
    act('Registrar convite local')
    expect(invites).to_have_text('Central de Treinamento · Tecnologia')
    act('Registrar convite local')
    expect(view.locator('#supporting-status')).to_have_text('Este convite já está registrado.')
    expect(invites.locator('li')).to_have_count(1)
    act('Simular compartilhamento')
    expect(view.locator('#supporting-status')).to_contain_text('Central de Treinamento · Equipe de Tecnologia')
    page.context.grant_permissions(['clipboard-read','clipboard-write'])
    act('Copiar texto do convite')
    page.wait_for_function("navigator.clipboard.readText().then(text=>text.includes('Central de Treinamento · Equipe de Tecnologia'))")
    page.reload()
    expect(invites).to_have_text('Central de Treinamento · Tecnologia')
    back('associacoes')
    expect(operations).to_be_checked()
    expect(attendance).not_to_be_checked()

    visit('privacidade')
    expect(view).to_contain_text('As demonstrações usam dados fictícios')
    expect(view.get_by_role('heading',level=3)).to_have_text([
        'Armazenamento local','Exportação','Serviços externos'])
    index=view.get_by_role('navigation',name='Nesta página')
    for section in ('Armazenamento local','Exportação','Serviços externos'):
        act(section,index)
        expect(view.get_by_role('heading',name=section)).to_be_focused()
    follow('Preferência de armazenamento','aviso-cookies')
    back('privacidade')

    visit('planos-comparacao')
    table=view.get_by_role('region',name='Comparação de planos')
    expect(table.get_by_role('columnheader')).to_have_text(['Plano','Recursos','Preço fictício','Ações'])
    row=table.get_by_role('row',name='Equipe',exact=False)
    expect(row).to_contain_text('Catálogo, tokens e templates')
    expect(row).to_contain_text('32,00 / mês')
    view.locator('#supporting-pricing').press('ArrowDown')
    expect(row).to_contain_text('320,00 / ano')
    view.locator('#supporting-pricing').press('ArrowUp')
    expect(row).to_contain_text('32,00 / mês')
    if page.viewport_size['width']<500:
        table.press('ArrowRight')
        page.wait_for_function('document.querySelector(".pricing-comparison").parentElement.scrollLeft > 0')
    act('Selecionar Equipe',row)
    expect(view.locator('#supporting-status')).to_contain_text('Plano demonstrativo selecionado: Equipe')
    fits()

    visit('precos')
    grid=view.locator('#pricing-grid')
    expect(grid.get_by_role('heading')).to_have_text(['Essencial','Equipe','Gestão'])
    expect(grid).to_contain_text('Consultas, edição e relatórios')
    expect(grid).to_contain_text('94,00')
    annual=view.locator('#price-annual')
    annual.press('Space')
    expect(grid).to_contain_text('1.128,00')
    expect(grid).to_contain_text('por ano')
    annual.press('Space')
    expect(grid).to_contain_text('por mês')
    page.keyboard.press('Tab')
    expect(grid.get_by_role('button',name='Selecionar Essencial')).to_be_focused()
    act('Selecionar Gestão',grid)
    expect(view.locator('#pricing-status')).to_have_text('Plano demonstrativo selecionado: Gestão')
    fits()

    visit('pagina-inicial-modelo')
    expect(view.get_by_role('heading',name='Estrutura mínima')).to_be_visible()
    expect(view).to_contain_text('seção de conteúdo e acesso aos próximos passos')
    first=view.get_by_role('link',name='Editar no Page Builder')
    first.focus()
    page.keyboard.press('Tab')
    expect(view.get_by_role('link',name='Ver exemplos de layout')).to_be_focused()
    destinations('pagina-inicial-modelo',[
        ('Editar no Page Builder','builder'),('Ver exemplos de layout','layout-vertical'),
        ('Consultar estilos','guia-estilos'),
    ])

    visit('perfil')
    expect(view).to_contain_text('Pessoa de demonstração')
    expect(view.get_by_role('heading',name='Resumo do perfil')).to_be_visible()
    act('Salvar localmente')
    name=view.get_by_label('Nome',exact=True)
    expect(name).to_be_focused()
    name.fill('Pessoa de teste')
    page.keyboard.press('Tab')
    email=view.get_by_label('E-mail',exact=True)
    expect(email).to_be_focused()
    email.fill('inválido')
    act('Salvar localmente')
    expect(email).to_be_focused()
    email.fill('pessoa@example.test')
    view.locator('#lib-area').select_option('Atendimento')
    act('Salvar localmente')
    expect(view.locator('#form-result')).to_contain_text('Registro salvo')
    expect(view.locator('#profile-name')).to_have_text('Pessoa de teste')
    page.reload()
    expect(name).to_have_value('Pessoa de teste')
    expect(view.locator('#profile-area')).to_have_text('Atendimento')
    follow('Abrir preferências','preferencias')
    expect(view.get_by_role('heading',name='Aparência')).to_be_visible()
    expect(view.get_by_role('heading',name='Conta fictícia')).to_be_visible()
    expect(view.get_by_role('link',name='Editar perfil')).to_be_visible()
    theme=view.locator('#theme-mode')
    indicator=page.locator('#theme')
    for value, pressed in [('dark','true'),('light','false')]:
        theme.select_option(value)
        expect(indicator).to_have_attribute('aria-pressed',pressed)
    theme.select_option('automatic')
    page.emulate_media(color_scheme='dark')
    expect(indicator).to_have_attribute('aria-pressed','true')
    page.emulate_media(color_scheme='light')
    expect(indicator).to_have_attribute('aria-pressed','false')
    theme.select_option('dark')
    notices=view.get_by_label('Receber avisos fictícios')
    notices.press('Space')
    act('Salvar preferências')
    expect(view.locator('#account-status')).to_have_text('Preferências salvas neste navegador.')
    page.goto(base.removesuffix('#/'))
    expect(indicator).to_have_attribute('aria-pressed','true')
    expect(page.locator('#approved-home')).to_be_visible()
    visit('preferencias')
    expect(theme).to_have_value('dark')
    expect(notices).to_be_checked()
    follow('Editar perfil','perfil')
    expect(name).to_have_value('Pessoa de teste')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = launch_chromium(playwright)
        base = f'http://127.0.0.1:{server.server_port}/dist/#/'
        for width,height in ((1440,900),(390,844)):
            for theme in ('light','dark'):
                page = browser.new_page(viewport={'width':width,'height':height})
                try:
                    page.set_default_timeout(5000)
                    page.add_init_script(f"if (!localStorage.getItem('library-theme-mode')) localStorage.setItem('library-theme-mode', JSON.stringify('{theme}'))")
                    for variant in ('card','simple','split'):
                        auth_flows(page,base,variant)
                        print(width,theme,variant,'OK',flush=True)
                    supporting_flows(page,base)
                    print(width,theme,'páginas de apoio OK',flush=True)
                finally:
                    page.close()
