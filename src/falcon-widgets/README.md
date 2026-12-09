# Widgets do Falcon

A coleção usa, com autorização informada pelo solicitante, a estrutura e as configurações de gráficos de [Falcon 3.26.0, ThemeWagon/Prium](https://prium.github.io/falcon/v3.26.0/widgets.html). Os arquivos `index.html`, `theme.min.css`, `theme.js`, `world.js` e `assets/` derivam dessa versão. A coleção começa em **Number Stats & Charts** e termina em **Please check your email!**. A sequência inclui os cartões identificados nos dois conjuntos de prints.

O build publica esta pasta em `dist/falcon-widgets/`. A rota `#/painel-widgets` incorpora o documento para isolar os estilos do Falcon da navegação e dos demais componentes do Modelo UI. O arquivo `palette.css` concentra a adaptação de cor e `integration.js` sincroniza tema e altura com a página hospedeira. O breakpoint de desktop é relativo à largura do conteúdo embutido. Os três links iniciais abrem as demonstrações correspondentes no Modelo UI.

O bundle do Falcon foi preparado para executar apenas as inicializações usadas pelo trecho. Os gráficos que aguardavam a rolagem da janela são inicializados no documento embutido. As versões de ECharts, Chart.js e D3 vêm do build da biblioteca. Os recursos são locais, com reprodução do vídeo da referência via YouTube sob demanda. O mapa de localização carrega dados do World Atlas já incluídos na biblioteca. As simulações de formulários e anexos permanecem no documento.

- Bootstrap, Popper, Lodash, Day.js, CountUp.js e List.js seguem as respectivas licenças MIT.
- Plyr, GLightbox, Dropzone, Flatpickr, FullCalendar Standard e Leaflet.markercluster seguem as licenças MIT. O editor usa TinyMCE 8.2.0, disponibilizado sob GPL v2 ou posterior.
- Font Awesome Free inclui ícones CC BY 4.0 e código MIT.
- Open Sans e Poppins são distribuídas sob SIL Open Font License. Os textos das licenças estão em `fonts/licenses/`.

Para verificar a integração, execute `npm run build` e `python scripts/verify-falcon-widgets.py`.
