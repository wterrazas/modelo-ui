# Ambiente de desenvolvimento

## Dependências

- Node.js 20+ e npm. A preparação foi verificada com Node 24.22.3 e npm 11.19.1. Use o lockfile via `npm ci`.
- Python 3.10+ com Playwright e Pillow de [requirements.txt](../requirements.txt). A origem usava Python 3.12.14.
- Chromium instalado. A suíte procura `/usr/bin/chromium`. Use `CHROMIUM_PATH` para outro executável. A origem usava Chromium 156 em Linux.
- Git para o repositório de desenvolvimento. O projeto estático usa arquivos locais e dados fictícios.

## Instalação e prévia

A partir da raiz do checkout:

```sh
npm ci
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
npm run dev
```

O endereço local é `http://127.0.0.1:3000/`. Em Codex Cloud, para acesso por link autenticado, ative uma porta HTTP na configuração do ambiente de destino e sirva `dist/` em `0.0.0.0` nessa porta. O endereço local serve ao ambiente de execução.

## Verificação

```sh
npm test
npm run test:accessibility:full
```

Com a prévia acima rodando em outro terminal:

```sh
BANPARA_PLAYGROUND_URL=http://127.0.0.1:3000/#/playground python scripts/verify-playground.py
BANPARA_CAPTURE_URL=http://127.0.0.1:3000/ python scripts/verify-mobile-dialogs.py
```

`npm test` executa build, navegação, testes visuais, auditoria axe amostral e medições locais. Os comandos `test:e2e`, `test:visual` e `test:accessibility` executam recortes da mesma suíte. Os resultados são gravados em `reports/`.

Para atualizar cobertura, rode `npm run report:coverage` após os testes e confira os arquivos de `captures/`. O crawling e a recaptura da referência são opcionais. Usam rede e podem atualizar evidências. Veja o [README](../README.md) para os comandos.

## Hospedagem e acesso

O build pronto para hospedar é o conteúdo de `dist/`. Permissões do GitHub, identidade do Sites, portas HTTP, configurações de ambiente e permissões de acesso devem ser definidas no workspace Business **Time de Desenvolvimento**. Use a integração autorizada no destino. Este documento e o snapshot contêm apenas configuração de desenvolvimento, sem credenciais.
