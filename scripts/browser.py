from os import environ
from shutil import which


def launch_chromium(playwright):
    executable = environ.get('CHROMIUM_PATH') or which('chromium')
    return playwright.chromium.launch(executable_path=executable, args=['--no-sandbox'])
