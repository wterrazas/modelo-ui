from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import launch_chromium


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(page, base):
    def audit():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.add_script_tag(path='node_modules/axe-core/axe.min.js')
        violations = page.evaluate("axe.run('#library-view').then(r=>r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))")
        assert not violations, violations

    from dashboard_analytics import verify_analytics
    from dashboard_crm import verify_crm

    page.goto(base + 'analytics')
    verify_analytics(page)
    audit()

    page.goto(base + 'crm')
    verify_crm(page)
    audit()

    from dashboard_falcon import verify_ecommerce, verify_lms, verify_management, verify_saas, verify_support_desk

    for route, verify_dashboard in (
        ('comercio', verify_ecommerce), ('lms', verify_lms), ('gestao', verify_management),
        ('saas', verify_saas), ('suporte', verify_support_desk)
    ):
        page.goto(base + route)
        verify_dashboard(page)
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
