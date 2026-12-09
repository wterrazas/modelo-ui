# Widgets do Falcon

A coleção usa, com autorização informada pelo solicitante, a estrutura e as configurações de gráficos de [Falcon 3.26.0, ThemeWagon/Prium](https://prium.github.io/falcon/v3.26.0/widgets.html). Os arquivos `index.html`, `theme.min.css`, `theme.js`, `world.js` e `assets/` derivam dessa versão. O trecho começa em **Number Stats & Charts** e termina em **Candle Chart**. Foram incluídos os cartões identificados nos 12 prints.

O build publica esta pasta em `dist/falcon-widgets/`. A rota `#/painel-widgets` incorpora o documento para isolar os estilos do Falcon da navegação e dos demais componentes do Modelo UI. O arquivo `palette.css` concentra a adaptação de cor e `integration.js` sincroniza tema e altura com a página hospedeira. O breakpoint de desktop é relativo à largura do conteúdo embutido. Os três links iniciais abrem as demonstrações correspondentes no Modelo UI.

O bundle do Falcon foi preparado para executar apenas as inicializações usadas pelo trecho. Os gráficos que aguardavam a rolagem da janela são inicializados no documento embutido. As versões de ECharts, Chart.js e D3 vêm do build da biblioteca. O documento e seus recursos carregam localmente.

- Bootstrap, Popper, Lodash, Day.js, CountUp.js e List.js seguem as respectivas licenças MIT.
- Font Awesome Free inclui ícones CC BY 4.0 e código MIT.
- Open Sans e Poppins são distribuídas sob SIL Open Font License. Os textos das licenças estão em `fonts/licenses/`.

Para verificar a integração, execute `npm run build` e `python scripts/verify-falcon-widgets.py`.
