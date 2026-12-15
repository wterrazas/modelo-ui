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

1. A cada interação com entrega no projeto, registre no painel a mudança e as verificações realizadas. Envie o commit à `main` e gere os dois builds a partir dele.
2. Use o conector do Sites da sessão logada no momento para localizar os dois projetos editáveis. Os manifestos versionados são atalhos quando os projetos pertencem à sessão ativa. Se um ID for de outra sessão, procure o projeto correspondente no Sites atual. Se ele estiver ausente, crie um projeto privado nessa sessão. Mantenha a biblioteca e o painel em projetos separados.
3. Para a biblioteca, execute `npm run build` e use `dist/`. Para o painel, execute `npm run build:andamento` e copie `dist-andamento/` para `dist/` no checkout de publicação do painel.
4. Em cada checkout de publicação, escreva `.openai/hosting.json` com o ID confirmado na sessão ativa e com `static.directory` apontando para `dist`. Associe a distribuição ao SHA do GitHub, envie o commit de distribuição, empacote e publique no Sites. Preserve o acesso dos projetos existentes e aguarde o resultado de ambas as publicações.
5. Informe os URLs retornados, o SHA de origem e qualquer impedimento que persista na sessão atual. Registre no handoff os destinos usados para facilitar a retomada. O [manifesto da biblioteca](../.openai/hosting.json) e o [manifesto do painel](../.openai/andamento-hosting.json) guardam os IDs conhecidos.

### Street View no mapa regional

O build aceita `BANPARA_MAPS_EMBED_BROWSER_KEY` para o exemplo de Street View em `#/mapa-regional`. Use uma chave de navegador do Google Maps Platform restrita à Maps Embed API e aos referenciadores do ambiente de teste ou do Sites ativo. O valor é incluído no build estático e fica visível ao navegador. Execute `npm run build` com essa variável definida apenas quando houver uma chave adequada. Sem a variável, o exemplo oferece o link para o panorama público no Google Maps.
