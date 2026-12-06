"""Audit navigation demos, forms, tables, supporting pages and media."""
import json
import re
from collections import defaultdict
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import launch_chromium


def load_audit(script):
    path = Path(__file__).with_name(script)
    spec = spec_from_file_location(path.stem.replace('-', '_'), path)
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


demos = load_audit('verify-demos.py')


def follow(page, link, base, route):
    origin = page.url
    link.press('Enter')
    expect(page).to_have_url(base+'#/'+route)
    expect(page.locator('#library-view h1')).to_be_focused()
    page.go_back()
    expect(page).to_have_url(origin)


def demo(page, base, variant):
    view = page.locator('#library-view')
    demos.open_for_layout(page, view)
    if variant == 'horizontal':
        demos.horizontal(page, view, base+'#/', page.url)
    else:
        demos.navigation(page, view, base+'#/', page.url, variant)
    demos.close_demonstration(page, view, base+'#/', page.url, variant)


def advanced_select(page, _):
    search = page.get_by_label('Filtrar unidades')
    search.fill('belem')
    page.get_by_role('checkbox', name='Belém', exact=True).press('Space')
    search.fill('MARABA')
    page.get_by_role('checkbox', name='Marabá', exact=True).press('Space')
    search.fill('inexistente')
    expect(page.locator('#lab-no-matches')).to_be_visible()
    expect(page.locator('#lab-selection li')).to_have_text(['Belém','Marabá'])
    search.clear()
    expect(page.get_by_role('checkbox', name='Belém', exact=True)).to_be_checked()
    one = page.get_by_label('Unidade principal')
    confirm = page.get_by_role('button', name='Confirmar unidade principal')
    confirm.press('Enter')
    expect(one).to_be_focused()
    expect(page.locator('#lab-unit-error')).to_be_visible()
    one.select_option(label='Santarém')
    confirm.press('Enter')
    expect(page.locator('#lab-unit-result')).to_contain_text('Santarém')
    expect(page.locator('#lab-unit-error')).to_be_hidden()


def file_upload(page, _):
    first = {'name':'primeiro.pdf','mimeType':'application/pdf','buffer':b'%PDF'}
    single = page.locator('#lab-file-single')
    multi = page.locator('#lab-files')
    single.set_input_files(first)
    single.set_input_files({'name':'erro.txt','mimeType':'text/plain','buffer':b'erro'})
    expect(page.locator('#lab-file-single-rejections')).to_contain_text('Use PDF')
    expect(page.locator('#lab-file-single-list')).to_contain_text('primeiro.pdf')
    transfer = page.evaluate_handle("""() => {
      const data=new DataTransfer();
      data.items.add(new File(['%PDF'],'segundo.pdf',{type:'application/pdf'}));
      data.items.add(new File(['%PDF'],'terceiro.pdf',{type:'application/pdf'}));
      return data;
    }""")
    page.locator('#lab-file-zone').dispatch_event('drop',{'dataTransfer':transfer})
    expect(page.locator('#lab-file-list li')).to_have_count(2)
    assert multi.evaluate('el=>el.multiple')
    single_picker = single.locator('xpath=ancestor::section[@data-file-picker]')
    single_picker.get_by_role('checkbox',name='Simular falha nesta tentativa').check()
    single_picker.get_by_role('button',name='Simular envio',exact=True).press('Enter')
    page.clock.fast_forward(320)
    expect(single_picker.locator('progress')).to_have_attribute('value','20')
    page.clock.run_for(700)
    expect(single_picker.locator('[data-file-send-status]')).to_contain_text('Falha')
    single_picker.get_by_role('button',name='Tentar novamente').press('Enter')
    single_picker.get_by_role('button',name='Cancelar envio simulado').press('Enter')
    expect(single_picker.locator('[data-file-send-status]')).to_contain_text('cancelado')
    single_picker.get_by_role('button',name='Tentar novamente').press('Enter')
    page.clock.run_for(1700)
    expect(single_picker.locator('[data-file-send-status]')).to_contain_text('concluído')
    page.get_by_role('button',name='Simular envio em lote').press('Enter')
    page.clock.run_for(2000)
    expect(page.locator('#lab-file-list [data-file-send-status]').filter(has_text='concluído')).to_have_count(2)
    page.get_by_role('button',name='Remover segundo.pdf').press('Enter')
    expect(page.locator('#lab-file-list li')).to_have_count(1)


def dual_range(page, _):
    start,end = page.locator('#lab-min'),page.locator('#lab-max')
    style=page.locator('#lab-dual-style')
    panel=page.locator('.lab-dual-range')
    track=page.locator('.lab-range-track')
    for variant in ('default','connected','pips','colored','styled'):
        style.select_option(variant)
        expect(panel).to_have_attribute('data-variant',variant)
    thumb=page.locator('.lab-range-thumb').first
    page.locator('#lab-dual-thumb').select_option('square')
    assert float(thumb.evaluate("el=>parseFloat(getComputedStyle(el).borderRadius)"))<8
    height=track.bounding_box()['height']
    page.locator('#lab-dual-height').select_option('wide')
    assert track.bounding_box()['height']>height
    style.select_option('colored')
    colors=set()
    for tone in ('green','blue','amber'):
        page.locator('#lab-dual-tone').select_option(tone)
        colors.add(track.evaluate("el=>getComputedStyle(el).getPropertyValue('--primary').trim()"))
    assert len(colors)==3
    style.select_option('pips')
    expect(page.locator('.lab-range-ticks span')).to_have_text(['0','25','50','75','100'])
    start.press('End')
    expect(start).to_have_value('80')
    end.press('Home')
    end.press('ArrowRight')
    expect(end).to_have_value('81')
    page.get_by_role('button',name='Restaurar intervalo').press('Enter')
    expect(page.locator('[data-lab-status]')).to_have_text('Intervalo selecionado: 20 a 80.')


def checks(page, _):
    master=page.get_by_role('checkbox',name='Selecionar todos os canais')
    portal=page.get_by_role('checkbox',name='Portal')
    email=page.get_by_role('checkbox',name='E-mail')
    portal.press('Space')
    assert master.evaluate('el=>el.indeterminate')
    master.press('Space')
    expect(email).to_be_checked()
    expect(portal).to_be_checked()
    master.press('Space')
    expect(portal).not_to_be_checked()
    portal.press('Space')
    page.get_by_role('radio',name='Diária').press('ArrowRight')
    expect(page.get_by_role('radio',name='Semanal')).to_be_checked()
    switch=page.get_by_role('switch',name='Resumo semanal')
    switch.press('Space')
    expect(switch).to_be_checked()
    page.get_by_role('button',name='Simular envio').press('Enter')
    expect(page.locator('[data-lab-status]')).to_have_text('Frequência semanal. Canais: Portal.')


def controls(page, _):
    name=page.get_by_label('Nome',exact=True)
    send=page.get_by_role('button',name='Simular envio')
    send.press('Enter')
    expect(name).to_be_focused()
    name.fill('Pessoa de teste')
    page.get_by_label('E-mail fictício').fill('pessoa@example.test')
    page.get_by_label('Quantidade').fill('1')
    page.get_by_label('Observações').fill('Texto do exemplo')
    send.press('Enter')
    expect(page.locator('[data-lab-status]')).to_contain_text('validados')
    heights=[page.get_by_label(label,exact=True).bounding_box()['height'] for label in ('Compacto','Padrão','Amplo')]
    assert heights[0]<heights[1]<heights[2]
    plain=page.get_by_label('Conta fictícia')
    expect(plain).to_have_attribute('readonly','')
    expect(plain).to_have_value('contato@example.test')
    expect(page.get_by_label('Campo indisponível')).to_be_disabled()
    multi=page.get_by_label('Vários arquivos')
    assert multi.evaluate('el=>el.multiple')
    page.get_by_label('Arquivo único').set_input_files({'name':'demo.txt','mimeType':'text/plain','buffer':b'example'})
    assert page.get_by_label('Arquivo único').evaluate('el=>el.files[0].name')=='demo.txt'
    entry=page.get_by_label('Unidade fictícia')
    entry.fill('Agência Norte')
    assert entry.evaluate('el=>[...el.list.options].some(option=>option.value===el.value)')


def input_groups(page, _):
    portal=page.get_by_label('Identificador do portal')
    page.get_by_label('Valor fictício em reais').fill('15')
    send=page.get_by_role('button',name='Simular envio')
    portal.fill('tem espaço')
    send.press('Enter')
    expect(portal).to_be_focused()
    portal.fill('sem_espaco')
    send.press('Enter')
    expect(page.locator('[data-lab-status]')).to_contain_text('validados')
    for title in ['Prefixo e sufixo','Quebra de linha','Tamanhos de grupo','Caixa de seleção e opção','Vários campos','Vários complementos']:
        expect(page.locator('fieldset').filter(has=page.get_by_text(title,exact=True)).first).to_be_visible()
    page.get_by_role('checkbox',name='Ativar aviso').press('Space')
    expect(page.get_by_role('checkbox',name='Ativar aviso')).to_be_checked()
    page.get_by_role('radio',name='Selecionar portal').check()
    expect(page.get_by_role('radio',name='Selecionar portal')).to_be_checked()
    page.get_by_label('Sobrenome').fill('Exemplo')
    expect(page.get_by_role('group',name='Endereço do portal')).to_contain_text('.example.test')
    expect(page.get_by_role('group',name='Grupo com quebra')).to_have_css('flex-wrap','wrap')


def form_layout(page, _):
    examples=page.locator('.lab-field-examples')
    expect(examples.locator('fieldset')).to_have_count(10)
    basic=page.locator('#lab-basic-layout')
    send=basic.get_by_role('button')
    send.press('Enter')
    email=basic.get_by_label('E-mail de contato')
    expect(email).to_be_focused()
    email.fill('teste@example.test')
    basic.get_by_label('Senha fictícia').fill('Exemplo fictício')
    basic.get_by_role('checkbox').check()
    send.press('Enter')
    expect(basic.get_by_role('status')).to_have_text('Dados fictícios conferidos.')
    grid=examples.locator('.lab-layout-weighted').get_by_role('textbox')
    first,last=grid.first.bounding_box(),grid.last.bounding_box()
    if page.viewport_size['width']<650:
        assert last['y']>first['y']
    else:
        assert last['x']>first['x'] and first['width']>last['width']
    expect(examples.locator('.lab-layout-gutters')).to_have_css('display','grid')


def floating(page, _):
    email=page.locator('#lab-float')
    send=page.get_by_role('button',name='Simular envio')
    send.press('Enter')
    expect(email).to_be_focused()
    expect(page.locator('#lab-float-error')).to_be_visible()
    email.fill('inválido')
    send.press('Enter')
    expect(email).to_have_attribute('aria-invalid','true')
    email.fill('pessoa@example.test')
    page.get_by_label('Observações').fill('Texto flutuante')
    page.get_by_label('Área',exact=True).select_option(label='Operações')
    send.press('Enter')
    expect(page.locator('[data-lab-status]')).to_contain_text('validados')
    expect(page.locator('#lab-float-error')).to_be_hidden()
    expect(email).to_have_value('pessoa@example.test')


def wizard(page, _):
    view=page.locator('#library-view')
    mode=view.locator('#lab-wizard-display')
    for display in ('Lista','Barra de progresso','Abas de revisão','Abas em cápsula'):
        mode.select_option(display)
        name=view.get_by_label('Nome',exact=True)
        advance=view.get_by_role('button',name='Avançar',exact=True)
        advance.press('Enter')
        expect(name).to_be_focused()
        name.fill('Pessoa fictícia')
        view.get_by_label('E-mail fictício').fill('pessoa@example.test')
        advance.press('Enter')
        expect(view.locator('#lab-step')).to_have_text('Etapa 2 de 3')
        subject=view.get_by_label('Assunto')
        subject.fill('Solicitação de teste')
        advance.press('Enter')
        if display=='Barra de progresso':
            expect(view.locator('#lab-wizard-meter')).to_have_js_property('value',3)
        if display.startswith('Abas'):
            expect(view.get_by_role('button',name='Voltar a contato')).to_be_visible()
        view.get_by_role('button',name='Editar solicitação').press('Enter')
        subject.fill('Solicitação revisada')
        view.get_by_role('button',name='Voltar à revisão').press('Enter')
        expect(view.locator('#lab-review')).to_contain_text('Solicitação revisada')
        view.get_by_role('button',name='Confirmar solicitação').press('Enter')
        expect(view.get_by_role('heading',name='Solicitação fictícia confirmada.')).to_be_focused()
        view.get_by_role('button',name='Nova solicitação').press('Enter')
        expect(name).to_be_focused()
        expect(name).to_have_value('')


def basic_table(page, _):
    picker=page.get_by_label('Variação')
    table=page.locator('.table-example')
    modes=['basic','striped','dark','hover','bordered','caption','small','column','active','variants','responsive']
    expect(picker.locator('option')).to_have_count(len(modes))
    cells=table.locator('tbody td')
    for mode in modes:
        picker.select_option(mode)
        expect(table).to_have_attribute('data-mode',mode)
        expect(table.get_by_role('row')).to_have_count(4)
        if mode=='caption':
            expect(table.locator('caption')).to_have_css('caption-side','top')
        if mode=='bordered':
            expect(table.locator('th').first).to_have_css('border-top-width','1px')
        if mode=='dark':
            expect(table.locator('th').first).to_have_css('background-color','rgb(20, 40, 77)')
        if mode=='hover':
            row=table.locator('tbody tr').first
            color=row.evaluate('e=>getComputedStyle(e).backgroundColor')
            row.hover()
            assert row.evaluate('e=>getComputedStyle(e).backgroundColor')!=color
        if mode=='small':
            expect(table.locator('th').first).to_have_css('padding-top','3.2px')
        if mode in ('column','striped','active','variants'):
            colors=cells.evaluate_all('xs=>xs.map(x=>getComputedStyle(x).backgroundColor)')
            rows=table.locator('tbody tr').evaluate_all('xs=>xs.map(x=>getComputedStyle(x).backgroundColor)')
            assert len(set(colors))>1 or len(set(rows))>1,mode
    if page.viewport_size['width']<500:
        assert table.locator('..').evaluate('e=>e.scrollWidth>e.clientWidth')


def advanced_table(page, _):
    number=page.locator('#record-page-number')
    number.press('ArrowDown')
    expect(page.locator('#record-count')).to_contain_text('6–10')
    search=page.locator('#record-query')
    search.fill('semresultado')
    expect(page.locator('#record-count')).to_contain_text('0')
    expect(number).to_be_disabled()
    search.clear()
    page.locator('#record-filter-area').select_option('Tecnologia')
    page.locator('#record-status').select_option('Concluído')
    expect(page.locator('#record-count')).to_have_text('1–5 de 5')
    page.get_by_text('Opções da tabela',exact=True).press('Enter')
    with page.expect_download() as event:
        page.get_by_role('button',name='Exportar JSON').press('Enter')
    rows=json.loads(event.value.path().read_text())
    assert len(rows)==5 and all(r['area']=='Tecnologia' and r['status']=='Concluído' for r in rows)
    page.route('**/atendimentos-exemplo.json',lambda route:route.fulfill(status=503),times=1)
    load=page.get_by_role('button',name='Carregar dados da demonstração')
    load.press('Enter')
    expect(page.locator('#example-table-status')).to_contain_text('Tente novamente')
    load.press('Enter')
    expect(page.locator('#example-table-status')).to_have_text('3 registros carregados.')
    expect(page.locator('#example-table-results tr')).to_have_count(3)


def bulk_table(page, _):
    page.get_by_role('checkbox',name='Selecionar registros desta página').check()
    expect(page.locator('#record-selected')).to_contain_text('5 registro')
    page.get_by_role('button',name='Próxima',exact=True).press('Enter')
    page.get_by_role('checkbox',name='Selecionar registro 6',exact=True).check()
    assert page.locator('#record-select-page').evaluate('el=>el.indeterminate')
    with page.expect_download() as event:
        page.get_by_role('button',name='Exportar seleção').press('Enter')
    assert len(event.value.path().read_text(encoding='utf-8-sig').splitlines())==7
    page.get_by_label('Nova situação').select_option('Concluído')
    review=page.get_by_role('button',name='Revisar alteração')
    review.press('Enter')
    expect(page.get_by_role('dialog')).to_contain_text('6 registro(s)')
    page.get_by_role('button',name='Cancelar',exact=True).press('Enter')
    expect(page.locator('#record-selected')).to_contain_text('6 registro')
    review.press('Enter')
    page.get_by_role('button',name='Aplicar alteração').press('Enter')
    expect(page.locator('#record-selected')).to_contain_text('0 registro')
    page.reload()
    page.get_by_label('Registros por página').select_option('10')
    for row in page.locator('#record-rows tr:has([data-select-record])').all()[:6]:
        expect(row).to_contain_text('Concluído')


def question_dialog(page):
    trigger=page.get_by_role('button',name='Fazer uma pergunta')
    trigger.press('Enter')
    modal=page.get_by_role('dialog',name='Pergunta demonstrativa')
    field=modal.get_by_label('Sua pergunta')
    submit=modal.get_by_role('button',name='Registrar pergunta local')
    submit.press('Enter')
    expect(field).to_be_focused()
    field.fill('Como consulto um protocolo de exemplo?')
    submit.press('Enter')
    expect(modal.get_by_role('status')).to_have_text('Pergunta registrada nesta demonstração.')
    expect(field).to_have_value('')
    modal.get_by_role('button',name='Fechar',exact=True).press('Enter')
    expect(trigger).to_be_focused()


def faq(page, base):
    root=page.locator('#supporting-faq')
    choices=page.locator('#supporting-faq-category')
    expect(root.locator('section')).to_have_count(8)
    first,second=[item.bounding_box() for item in root.locator('section').all()[:2]]
    if page.viewport_size['width']<500:
        assert second['y']>first['y']
    else:
        assert second['x']>first['x']
    for option in ['Navegação','Dados','Aparência']:
        choices.select_option(option)
        expect(root.locator('section')).to_have_count(2)
        expect(root.locator('section .muted')).to_have_text([option,option])
    choices.select_option('Dados')
    follow(page,root.get_by_role('link',name='a página sobre privacidade'),base,'privacidade')
    choices.select_option('Todas')
    expect(root.locator('section')).to_have_count(8)
    question_dialog(page)


def associations(page, base):
    teams=page.get_by_role('group',name='Equipes associadas')
    options=teams.get_by_role('checkbox')
    expect(options).to_have_count(3)
    attendance=teams.get_by_role('checkbox',name='Atendimento')
    operations=teams.get_by_role('checkbox',name='Operações')
    expect(attendance).to_be_checked()
    operations.press('Space')
    attendance.press('Space')
    expect(page.locator('#supporting-status')).to_contain_text('Associações guardadas')
    page.reload()
    expect(operations).to_be_checked()
    expect(attendance).not_to_be_checked()
    follow(page,page.get_by_role('link',name='Gerenciar convites'),base,'convites')
    expect(operations).to_be_checked()


def invites(page, _):
    listing=page.locator('#supporting-invites')
    expect(listing).to_contain_text('Nenhum convite')
    page.get_by_label('Perfil fictício').select_option('2')
    page.get_by_label('Equipe',exact=True).select_option('2')
    register=page.get_by_role('button',name='Registrar convite local')
    register.press('Enter')
    expect(listing).to_have_text('Central de Treinamento · Tecnologia')
    register.press('Enter')
    expect(page.locator('#supporting-status')).to_contain_text('já está registrado')
    expect(listing.locator('li')).to_have_count(1)
    page.get_by_role('button',name='Simular compartilhamento').press('Enter')
    expect(page.locator('#supporting-status')).to_contain_text('Compartilhamento simulado')
    trigger=page.get_by_role('button',name='Ver link de convite')
    trigger.press('Enter')
    modal=page.get_by_role('dialog',name='Link fictício de convite')
    address=modal.get_by_label('Endereço')
    expect(address).to_have_value('https://example.test/convites?perfil=2&equipe=2')
    modal.get_by_role('button',name='Copiar link').press('Enter')
    page.wait_for_function("navigator.clipboard.readText().then(t=>t==='https://example.test/convites?perfil=2&equipe=2')")
    modal.get_by_role('button',name='Fechar',exact=True).press('Enter')
    expect(trigger).to_be_focused()
    page.reload()
    expect(listing).to_have_text('Central de Treinamento · Tecnologia')


def privacy(page, base):
    index=page.get_by_role('navigation',name='Nesta página')
    for label in ('Armazenamento local','Exportação','Serviços externos'):
        index.get_by_role('button',name=label).press('Enter')
        expect(page.get_by_role('heading',name=label,exact=True)).to_be_focused()
    follow(page,page.get_by_role('link',name='Preferência de armazenamento'),base,'aviso-cookies')
    page.get_by_text('Conta e encerramento',exact=True).press('Enter')
    expect(page.get_by_text(re.compile('As contas usadas nas demonstrações'))).to_be_visible()
    page.get_by_text('Relatar um problema',exact=True).press('Enter')
    follow(page,page.get_by_role('link',name='painel de suporte'),base,'suporte')


def pricing(page, base, alternate):
    if alternate:
        table=page.get_by_role('region',name='Comparação de planos')
        expect(table.get_by_role('columnheader')).to_have_count(4)
        expect(table.get_by_role('row')).to_have_count(4)
        period=page.locator('#supporting-pricing')
        row=table.get_by_role('row').filter(has_text='Equipe')
        expect(row).to_contain_text('32,00 / mês')
        period.select_option('year')
        expect(row).to_contain_text('320,00 / ano')
        period.select_option('month')
        expect(row).to_contain_text('32,00 / mês')
        row.get_by_role('button',name='Selecionar Equipe').press('Enter')
        expect(page.locator('#supporting-status')).to_contain_text('Equipe')
    else:
        grid=page.locator('#pricing-grid')
        expect(grid.get_by_role('heading')).to_have_text(['Essencial','Equipe','Gestão'])
        annual=page.locator('#price-annual')
        annual.press('Space')
        expect(grid).to_contain_text('1.128,00')
        annual.press('Space')
        expect(grid).to_contain_text('por mês')
        grid.get_by_role('button',name='Selecionar Gestão').press('Enter')
        expect(page.locator('#pricing-status')).to_contain_text('Gestão')
    page.get_by_text('Como consulto os recursos da biblioteca?',exact=True).press('Enter')
    follow(page,page.get_by_role('link',name='as outras perguntas frequentes'),base,'faq-categorias')
    if alternate:
        question_dialog(page)
    else:
        group=page.get_by_role('group',name='A comparação foi útil?')
        group.get_by_role('button',name='Sim',exact=True).press('Enter')
        expect(group.get_by_role('button',name='Sim',exact=True)).to_have_attribute('aria-pressed','true')
        group.get_by_role('button',name='Não',exact=True).press('Enter')
        expect(group.get_by_role('button',name='Sim',exact=True)).to_have_attribute('aria-pressed','false')
        expect(page.locator('#pricing-feedback')).to_contain_text('Não')


def starter(page, base):
    expect(page.get_by_role('heading',name='Estrutura mínima')).to_be_visible()
    first=page.get_by_role('link',name='Editar no Page Builder')
    first.focus()
    page.keyboard.press('Tab')
    expect(page.get_by_role('link',name='Ver exemplos de layout')).to_be_focused()
    for label, route in [('Editar no Page Builder','builder'),('Ver exemplos de layout','layout-vertical'),('Consultar estilos','guia-estilos')]:
        follow(page,page.get_by_role('link',name=label),base,route)


def video(page, _, player_controls):
    clip=page.locator('#library-view video')
    assert clip.evaluate('e=>e.controls && e.playsInline')
    expect(clip.locator('track')).to_have_attribute('srclang','pt-BR')
    if player_controls:
        page.get_by_label('Velocidade').select_option('1.5')
        page.get_by_role('button',name='Reproduzir',exact=True).press('Enter')
        expect(page.get_by_role('button',name='Pausar',exact=True)).to_be_visible()
        assert clip.evaluate('e=>!e.paused && e.playbackRate===1.5 && e.duration>0')
        page.get_by_role('button',name='Pausar',exact=True).press('Enter')
        page.get_by_role('button',name='Voltar ao início',exact=True).press('Enter')
        expect(page.locator('#ui-status')).to_have_text('Vídeo no início.')
    else:
        frame=page.locator('.ui-video-frame').bounding_box()
        assert abs(frame['width']/frame['height']-16/9)<.02
        page.get_by_text('Descrição das cenas',exact=True).press('Enter')
        expect(page.locator('.ui-interface details li')).to_have_count(3)
        assert clip.evaluate('e=>e.play().then(()=>e.duration>0)')
        clip.evaluate('e=>e.pause()')
    providers=[('YouTube','https://www.youtube-nocookie.com/embed/')]
    if player_controls:
        providers.append(('Vimeo','https://player.vimeo.com/video/'))
    for label, url in providers:
        frame=page.locator('#ui-provider-frame iframe')
        expect(frame).to_have_count(0)
        # Stub the provider response to test the local integration without network variability.
        glob=url+'**'
        page.route(glob,lambda request:request.fulfill(body='<title>Player de teste</title>',content_type='text/html'))
        trigger=page.get_by_role('button',name='Carregar '+label)
        with page.expect_request(lambda request: request.url.startswith(url)):
            trigger.press('Enter')
        expect(frame).to_have_attribute('title','Player do '+label)
        expect(frame).to_have_attribute('allowfullscreen','')
        expect(page.get_by_role('link',name='Abrir no '+label)).to_have_attribute('target','_blank')
        page.get_by_role('button',name='Fechar vídeo externo').press('Enter')
        expect(frame).to_have_count(0)
        expect(trigger).to_be_focused()
        page.unroute(glob)


CASES={
    **{f'demo/{reference}':(route,partial(demo,variant=variant))
       for reference,(route,variant) in zip((
           'combo-nav','navbar-double-top','navbar-top','navbar-vertical','navbar-vertical-card',
           'navbar-vertical-inverted','navbar-vertical-vibrant'),demos.DEMOS,strict=True)},
    'modules/forms/advance/advance-select':('selecao-avancada',advanced_select),
    'modules/forms/advance/file-uploader':('arquivos',file_upload),
    'modules/forms/advance/range-slider':('faixa-dupla',dual_range),
    'modules/forms/basic/checks':('marcacao',checks),
    'modules/forms/basic/form-control':('campos',controls),
    'modules/forms/basic/input-group':('grupo-input',input_groups),
    'modules/forms/basic/layout':('layout-formulario',form_layout),
    'modules/forms/floating-labels':('rotulo-flutuante',floating),
    'modules/forms/wizard':('wizard',wizard),
    'modules/tables/basic-tables':('tabelas',basic_table),
    'modules/tables/advance-tables':('tabela-avancada',advanced_table),
    'modules/tables/bulk-select':('selecao-em-lote',bulk_table),
    'pages/faq/faq-alt':('faq-categorias',faq),
    'pages/miscellaneous/associations':('associacoes',associations),
    'pages/miscellaneous/invite-people':('convites',invites),
    'pages/miscellaneous/privacy-policy':('privacidade',privacy),
    'pages/pricing/pricing-alt':('planos-comparacao',partial(pricing,alternate=True)),
    'pages/pricing/pricing-default':('precos',partial(pricing,alternate=False)),
    'pages/starter':('pagina-inicial-modelo',starter),
    'modules/components/videos/embed':('video-incorporado',partial(video,player_controls=False)),
    'modules/components/videos/plyr':('video-controles',partial(video,player_controls=True)),
}


def run(references, scenarios):
    evidence=defaultdict(list)
    with ThreadingHTTPServer(('127.0.0.1',0),demos.QuietHandler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=launch_chromium(playwright)
        base=f'http://127.0.0.1:{server.server_port}/dist/'
        for width,height,theme in scenarios:
            failures=[]
            for reference in references:
                route,audit=CASES[reference]
                page=browser.new_page(viewport=dict(width=width,height=height),permissions=['clipboard-read','clipboard-write'])
                page.set_default_timeout(5000)
                page.add_init_script(f"if (window === window.top) localStorage.setItem('library-theme-mode',JSON.stringify('{theme}'))")
                errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)))
                try:
                    if audit is file_upload:
                        page.clock.install()
                    page.goto(base+'#/'+route)
                    expect(page.locator('#library-view h1')).to_be_visible()
                    assert page.locator('body').evaluate("e=>e.classList.contains('dark')")==(theme=='dark')
                    audit(page,base)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                    page.add_script_tag(path='node_modules/axe-core/axe.min.js')
                    violations=page.evaluate("async()=>(await axe.run('#library-view')).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])")
                    assert not violations,violations
                    assert not errors,errors
                    evidence[reference].append(dict(width=width,height=height,theme=theme))
                except Exception as error:
                    failures.append(reference)
                    print(f'{reference} em {width}×{height}, {theme}: {error}',flush=True)
                finally:
                    page.close()
            if failures:
                raise AssertionError(f'Falharam em {width}×{height}, {theme}: {", ".join(failures)}')
            print(f'{width}×{height}, {theme}: {len(references)} páginas passaram',flush=True)
        browser.close()
    return evidence


if __name__=='__main__':
    assert len(CASES)==28
    scenarios=[(width,height,theme) for width,height in [(390,844),(1440,900)] for theme in ['light','dark']]
    evidence=run(list(CASES),scenarios)
    report={ref:{'route':'#/'+route,'scenarios':evidence[ref]} for ref,(route,_) in CASES.items()}
    Path('reports/equivalencia-integral-rodada10.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
