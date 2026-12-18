import re

from playwright.sync_api import expect


def verify_forms(page, base):
    page.add_init_script("""if (location.pathname.endsWith('/app-selecao.html')) {
      document.addEventListener('load', event => {
        if (event.target instanceof HTMLLinkElement &&
            event.target.href.endsWith('/app-forms-examples.css')) {
          event.stopImmediatePropagation();
        }
      }, true);
    }""")
    for width, height in ((1440, 900), (390, 844)):
        page.set_viewport_size({'width': width, 'height': height})
        for theme in ('light', 'dark'):
            page.goto(base)
            page.evaluate("(theme) => localStorage.setItem('library-theme-mode', JSON.stringify(theme))", theme)
            page.reload()

            def visit(slug):
                page.goto(base + '#/' + slug)
                frame = page.frame_locator(f'.app-{slug}-app')
                expect(frame.locator('html')).to_have_attribute('data-bs-theme', theme)
                expect(frame.locator('html')).to_have_attribute('data-styles', 'ready')
                expect(frame.locator('main[data-form-ready]')).to_be_visible()
                return frame

            frame = visit('campos')
            email = frame.locator('input[type=email]').first
            email.fill('pessoa@exemplo.test')
            expect(email).to_have_value('pessoa@exemplo.test')
            frame.get_by_role('tab', name='Código').first.press('Enter')
            expect(frame.locator('.code-tab-pane.active code').first).to_contain_text('Endereço de e-mail')

            frame.get_by_role('tab', name='Prévia').first.press('Enter')
            expect(frame.locator('#staticEmail')).to_have_value('pessoa@exemplo.test')
            expect(frame.locator('#formFileDisabled')).to_be_disabled()
            expect(frame.locator('#customFile-nome')).to_have_text('Nenhum arquivo escolhido')
            with page.expect_file_chooser() as chooser:
                frame.locator('#customFile').press('Enter')
            chooser.value.set_files({'name':'exemplo.txt', 'mimeType':'text/plain', 'buffer':b'Exemplo'})
            expect(frame.locator('#customFile-nome')).to_have_text('exemplo.txt')
            frame.locator('#formFileMultiple').set_input_files([
                {'name':name, 'mimeType':'text/plain', 'buffer':b'Exemplo'}
                for name in ('primeiro.txt', 'segundo.txt')
            ])
            expect(frame.locator('#formFileMultiple-nome')).to_have_text('primeiro.txt, segundo.txt')
            expect(frame.locator('#customDatalist')).to_have_attribute('list', 'browsers')

            frame = visit('grupo-input')
            field = frame.locator('.input-group input').first
            field.fill('pessoa-modelo')
            expect(field).to_have_value('pessoa-modelo')

            expect(frame.locator('#basic-url')).to_have_accessible_description('https://exemplo.test/usuarios/')
            for kind in ('checkbox', 'radio'):
                control = frame.get_by_role(kind)
                control.press('Space')
                expect(control).to_be_checked()
            names = frame.get_by_role('tablist', name='Vários campos')
            frame.get_by_role('textbox', name='Nome', exact=True).fill('Ana')
            names.get_by_role('tab', name='Código').press('Enter')
            expect(frame.locator('.code-tab-pane.active code')).to_contain_text('Nome e sobrenome')
            names.get_by_role('tab', name='Prévia').press('Enter')
            expect(frame.get_by_role('textbox', name='Nome', exact=True)).to_have_value('Ana')

            frame = visit('selecao')
            for size, height in (('padrão', 36), ('grande', 43), ('pequeno', 29)):
                selector = frame.get_by_role('combobox', name=f'Exemplo de seletor {size}')
                expect(selector).to_have_value('Abra este menu de seleção')
                assert round(selector.bounding_box()['height']) == height
                selector.press('End')
                expect(selector).to_have_value('3')
            sizes = frame.get_by_role('tablist', name='Tamanhos')
            sizes.get_by_role('tab', name='Código').press('Enter')
            expect(frame.locator('.code-tab-pane.active code')).to_contain_text('form-select-sm')
            sizes.get_by_role('tab', name='Prévia').press('Enter')
            expect(frame.get_by_role('combobox', name='Exemplo de seletor pequeno')).to_have_value('3')

            frame = visit('marcacao')
            mixed = frame.locator('#flexCheckIndeterminate')
            assert mixed.evaluate('el => el.indeterminate'), 'O checkbox deve começar indeterminado.'
            mixed.press('Space')
            expect(mixed).to_be_checked()

            frame = visit('faixa')
            slider = frame.get_by_role('slider').first
            initial = int(slider.input_value())
            slider.press('ArrowRight')
            assert int(slider.input_value()) > initial, 'A seta deve aumentar a faixa nativa.'

            frame = visit('layout-formulario')
            radio = frame.locator('#flexRadioDefault1')
            radio.press('Space')
            expect(radio).to_be_checked()

            frame = visit('selecao-avancada')
            choice = frame.locator('.choices').first
            choice.locator('.choices__inner').click()
            visible_option = choice.locator('[data-choice-selectable][role=option]').last
            option = visible_option.get_attribute('data-value')
            visible_option.click()
            expect(choice.locator('select')).to_have_value(option)

            frame = visit('data')
            date = frame.locator('#datepicker')
            date.click()
            frame.locator('.flatpickr-calendar.open .flatpickr-day:not(.prevMonthDay):not(.nextMonthDay)').first.click()
            expect(date).to_have_value(re.compile(r'\d'))
            frame.locator('#timepicker3').click()
            frame.get_by_role('button', name='Hoje', exact=True).click()
            period = frame.locator('#timepicker3')
            expect(period).to_have_value(re.compile(r'\d'))
            assert period.evaluate('el => el._flatpickr.selectedDates.length') == 2, 'O atalho deve selecionar os dois limites.'

            frame = visit('editor')
            editor = frame.frame_locator('#editor-formulario_ifr').locator('body[contenteditable=true]')
            editor.fill('Texto fictício')
            expect(editor).to_contain_text('Texto fictício')

            frame = visit('emoji')
            frame.get_by_role('button', name='Escolher emoji').press('Enter')
            emoji = frame.locator('em-emoji-picker button[aria-posinset]').first
            emoji.click()
            expect(frame.locator('output')).not_to_be_empty()

            frame = visit('arquivos')
            with page.expect_file_chooser() as chooser:
                frame.get_by_role('button', name='Selecionar arquivos').last.press('Enter')
            chooser.value.set_files({'name':'exemplo.txt', 'mimeType':'text/plain', 'buffer':b'Dados ficticios'})
            expect(frame.get_by_text('exemplo.txt', exact=True)).to_be_visible()

            frame = visit('mascara')
            mask = frame.locator('#dateInputmask')
            mask.press_sequentially('16122026')
            expect(mask).to_have_value('16/12/2026')

            frame = visit('faixa-dupla')
            slider = frame.locator('[data-nouislider]').nth(1).get_by_role('slider').first
            value = float(slider.get_attribute('aria-valuenow'))
            slider.press('ArrowRight')
            assert float(slider.get_attribute('aria-valuenow')) > value, 'A seta deve aumentar o limite inferior.'

            frame = visit('avaliacao')
            stars = frame.get_by_role('slider')
            stars.press('ArrowRight')
            expect(stars).to_have_attribute('aria-valuenow', '0.5')
            stars.press('End')
            expect(stars).to_have_attribute('aria-valuenow', '5')

            frame = visit('rotulo-flutuante')
            floating = frame.locator('.form-floating input:not([disabled])').first
            floating.fill('pessoa@exemplo.test')
            expect(floating).to_have_value('pessoa@exemplo.test')

            frame = visit('assistente-formularios')
            for wizard in frame.locator('.theme-wizard').all():
                next_button = wizard.locator('.next button')
                validation = wizard.locator('.needs-validation')
                if validation.count():
                    next_button.press('Enter')
                    expect(validation.first).to_have_class('needs-validation was-validated')
                    first_panel = wizard.locator('.tab-pane.active').first
                    for field in first_panel.locator('input[required]').all():
                        kind = field.get_attribute('type')
                        if kind == 'checkbox':
                            field.check()
                        else:
                            field.fill({'email':'pessoa@exemplo.test', 'password':'SenhaFicticia2026'}.get(kind,'Pessoa de Teste'))
                next_button.press('Enter')
                expect(wizard.locator('[data-wizard-step="2"]')).to_have_class(re.compile('active'))
                wizard.locator('.previous button').press('Enter')
                next_button.press('Enter')
                next_button.press('Enter')
                next_button.press('Enter')
                expect(wizard.locator('[data-wizard-step="4"]')).to_have_class(re.compile('active'))
                wizard.get_by_role('link', name='Recomeçar').press('Enter')
                expect(wizard.locator('[data-wizard-step="1"]')).to_have_class(re.compile('active'))

            frame = visit('validacao')
            for form in frame.locator('.needs-validation').all():
                submit = form.locator('button[type=submit]')
                submit.press('Enter')
                expect(form.locator(':invalid').first).to_be_focused()
                for field in form.locator('input[required]').all():
                    if field.evaluate('el => el.validity.valid'):
                        continue
                    if field.get_attribute('type') == 'checkbox':
                        field.check()
                    else:
                        field.fill('Dado fictício')
                for select in form.locator('select[required]').all():
                    select.select_option(index=1)
                submit.press('Enter')
                expect(form.locator('xpath=following-sibling::*[1]')).to_have_text('Formulário validado com sucesso.')
