# Ambiente de desenvolvimento

## Preparação no Linux e no Codex Cloud

A partir da raiz do checkout, prepare as dependências no setup do ambiente. O projeto usa Node.js 20+, Python 3.10+, npm e Git.

```sh
npm ci
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
if ! command -v chromium >/dev/null 2>&1; then
  python -m playwright install chromium --only-shell
fi
```

Se o Chromium do Playwright apontar bibliotecas de sistema ausentes no Linux, use `python -m playwright install --with-deps chromium --only-shell` no ambiente de setup. Os scripts usam, em ordem, o executável explícito em `CHROMIUM_PATH`, o `chromium` disponível no PATH ou o navegador instalado pelo Playwright. Mantenha o cache de navegadores disponível para a sessão de testes. Em um terminal novo, ative a mesma `.venv` antes de executar os comandos.

No Windows, a ativação no PowerShell é `.\.venv\Scripts\Activate.ps1`. Use `$env:PYTHONUTF8 = '1'` para ler e gravar relatórios com acentos. `npm.cmd` funciona no PowerShell quando a política de execução restringe o atalho `npm.ps1`.

## Verificação

```sh
npm test
npm run test:accessibility:full
```

`npm test` executa build, navegação, testes visuais, auditoria axe amostral e medições locais. O modo completo percorre todas as rotas nos dois temas. Os relatórios ficam em `reports/`, e as capturas novas em `captures/`. Para uma conferência isolada, execute a suíte em uma cópia do checkout para preservar os relatórios e as capturas versionadas. Confira [STATUS.md](STATUS.md) para as métricas da última execução.

## Prévia

```sh
npm run dev
```

A prévia usa `http://127.0.0.1:3000/`. Se o ambiente remoto oferecer encaminhamento da porta, gere o build e sirva a distribuição na interface esperada por esse encaminhamento:

```sh
npm run build
python -m http.server 3000 --bind 0.0.0.0 --directory dist
```

Com uma prévia em execução, use os testes complementares:

```sh
BANPARA_PLAYGROUND_URL='http://127.0.0.1:3000/#/playground' python scripts/verify-playground.py
BANPARA_CAPTURE_URL=http://127.0.0.1:3000/ python scripts/verify-mobile-dialogs.py
```

Para atualizar o inventário e a matriz, rode `npm run report:coverage` após os testes e confira os arquivos de `captures/`. O crawling e a recaptura da referência usam rede e são trabalhos separados. O [README](../README.md) lista os comandos. Para hospedagem, publique o conteúdo de `dist/` no destino autorizado.

## Publicação no Sites

Ao entregar mudanças no site, sincronize a `main` no GitHub, execute `npm run build` a partir desse commit e atualize o mesmo projeto indicado em [`.openai/hosting.json`](../.openai/hosting.json). Use a skill do Sites para obter acesso ao repositório de publicação e preservar a configuração privada.

No checkout separado do Sites, atualize o manifesto e a distribuição `dist/`. Identifique no commit de distribuição o SHA usado no GitHub. Envie o commit de distribuição para a branch configurada do Sites e publique um arquivo tar com o manifesto e a distribuição desse commit. Aguarde o resultado da publicação e use o URL retornado pelo Sites para o acesso. [Modelo Banpará UI no Sites](https://modelo-banpara-ui.time-de-dese-5242.chatgpt.site)

### Site do painel de andamento

O painel tem [endereço próprio](https://modelo-banpara-andamento.time-de-dese-5242.chatgpt.site/) e compartilha o repositório GitHub com a biblioteca. Execute `npm run build:andamento` na `main`. No checkout de publicação do painel, copie `dist-andamento/` para `dist/` e `.openai/andamento-hosting.json` para `.openai/hosting.json`. Use o projeto do painel para enviar, empacotar e publicar esse checkout. O build padrão da biblioteca produz somente o catálogo.
