# Origem dos ativos e dependências

- **Marca e página inicial.** Extraídas do HTML fornecido junto ao pedido. A autoria e os direitos da marca permanecem com seus respectivos titulares.
- **Falcon v3.26.0.** ThemeWagon/Prium. A página de Widgets incorpora os cartões, estilos, configurações de gráficos e ativos correspondentes aos dois conjuntos de prints, com autorização informada pelo solicitante. As capturas em `captures/falcon` documentam as comparações da biblioteca. [Origem e dependências do trecho incorporado](src/falcon-widgets/README.md) · [Demonstração](https://prium.github.io/falcon/v3.26.0/widgets.html) · [Licença do marketplace](https://themes.getbootstrap.com/licenses/)
- **axe-core** (MPL-2.0), **Playwright** (Apache-2.0) e **Pillow** (MIT-CMU) são dependências de teste. Nenhuma é carregada pela aplicação de produção.
- O projeto se destina à prototipação e não implica homologação institucional.

## Ativos de produção da versão 0.6.0

O build copia os arquivos necessários de Chart.js (MIT), D3 (ISC), Apache ECharts (Apache-2.0), TopoJSON Client (ISC), World Atlas (ISC), Bootstrap Icons (MIT), Feather (MIT), Material Icons (Apache-2.0) e Font Awesome Free. A fonte do Font Awesome é distribuída sob SIL OFL 1.1, conforme o arquivo de licença da distribuição. Os avisos de licença e o NOTICE do ECharts são preservados em `dist/vendor/licenses/`. Os dados geográficos do World Atlas derivam de Natural Earth, em domínio público.

As imagens usadas no carrossel e o vídeo curto são derivados de capturas do próprio Modelo Banpará UI. O vídeo é distribuído localmente em WebM com legendas WebVTT.

- US Atlas 3.0.1, TopoJSON de estados usado no exemplo de mapa dos EUA. Dados do U.S. Census Bureau. [Licença ISC](media/us-atlas-LICENSE.txt) · [Projeto](https://github.com/topojson/us-atlas/tree/v3.0.1).

- Leaflet 1.9.4, usado no mapa interativo com geometria Natural Earth. [Licença BSD de duas cláusulas](https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE).
