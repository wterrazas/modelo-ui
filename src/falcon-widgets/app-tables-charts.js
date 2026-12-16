'use strict';

const chartReference = document.querySelector('.tables-charts-reference');
const chartRoute = chartReference.dataset.appRoute;
const bulk = chartReference.querySelector('[data-bulk-select]');
const chartColors = ['#2d318f', '#4976b9', '#00836a', '#bc6511', '#a23554', '#65569b'];

window.dayjs?.locale('pt-br');

if (window.echarts) {
  const initialize = echarts.init;
  echarts.init = (element, theme, options) => initialize(element, theme, {locale:'PT-br', ...options});
}

const chartLabels = {
  Jan:'Jan', Feb:'Fev', Mar:'Mar', Apr:'Abr', May:'Mai', Jun:'Jun',
  January:'Janeiro', February:'Fevereiro', March:'Março', April:'Abril',
  June:'Junho', July:'Julho',
  'Dataset 1':'Série 1', 'Dataset 2':'Série 2', 'Dataset 3':'Série 3',
  'Dataset one':'Série 1', 'Dataset Two':'Série 2', '# of Votes':'Quantidade de votos',
  Reached:'Alcançado', Target:'Meta', English:'Inglês', Maths:'Matemática',
  Physics:'Física', Chemistry:'Química', Biology:'Biologia', History:'História',
  'Student A':'Estudante A', 'Student B':'Estudante B'
};

function localizedChart(config) {
  const translate = label => chartLabels[label] || label;
  if (config.data.labels) config.data.labels = config.data.labels.map(translate);
  for (const dataset of config.data.datasets) {
    if (dataset.label) dataset.label = translate(dataset.label);
    if (dataset.labels) dataset.labels = dataset.labels.map(translate);
  }
  return config;
}

function setupAsyncTable() {
  const date = new Intl.DateTimeFormat('pt-BR');
  const money = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
  const statuses = {Completed:'Concluído', 'On Hold':'Em espera', Pending:'Pendente', Processing:'Em processamento'};
  orders = orders.map((order, index) => ({
    ...order, name:'Pessoa ' + (index + 1), email:'pessoa' + (index + 1) + '@exemplo.test',
    date:date.format(new Date(2026, 0, index + 1)), address:'Belém, PA', shippingType:'Entrega padrão',
    status:statuses[order.status] ?? order.status, amount:money.format(125 + 18 * index)
  }));
  advanceAjaxTableInit();
}

document.addEventListener('DOMContentLoaded', () => {
  if (chartRoute === 'chartjs') {
    Chart.defaults.locale = 'pt-BR';
    const initialize = chartJsInit;
    chartJsInit = (element, config) => initialize(element, () => localizedChart(config()));
    [barChartInit, chartLine, chartDoughnut, chartPie, chartPolar, chartRadar, chartBubble, chartScatter, chartCombo]
      .forEach(initialize => initialize());
  }
  if (chartRoute === 'd3') {
    D3PackedBubbleInit();
    for (const [index, circle] of [...chartReference.querySelectorAll('.d3-packed-bubble-svg circle')].entries()) {
      circle.setAttribute('fill', chartColors[index % chartColors.length]);
    }
  }
  if (chartRoute === 'tabela-avancada') {
    setupAsyncTable();
    for (const header of chartReference.querySelectorAll('th[data-sort]')) {
      header.tabIndex = 0;
      header.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        header.click();
      });
      header.addEventListener('click', () => {
        for (const peer of header.parentElement.querySelectorAll('[aria-sort]')) peer.removeAttribute('aria-sort');
        const direction = header.classList.contains('desc') ? 'descending' : 'ascending';
        header.setAttribute('aria-sort', direction);
      });
    }
  }
  if (chartRoute === 'selecao-em-lote') {
    const input = chartReference.querySelector('#bulk-select-actions select');
    const apply = chartReference.querySelector('#bulk-select-actions button');
    if (input && apply && bulk) {
      const status = document.createElement('p');
      status.className = 'small text-body-secondary my-2';
      status.setAttribute('role', 'status');
      chartReference.querySelector('#bulk-select-actions').after(status);
      apply.addEventListener('click', () => {
        const count = chartReference.querySelectorAll('[data-bulk-select-row]:checked').length;
        if (count && input.selectedIndex > 0) {
          status.textContent = input.selectedOptions[0].textContent.trim() + ' · ' + count + ' registro(s) selecionado(s).';
        }
      });
    }
  }
  for (const chart of chartReference.querySelectorAll('canvas, [data-echart-responsive], .d3-packed-bubble-svg')) {
    chart.setAttribute('role', 'img');
    const label = chart.closest('.card')?.querySelector('h3, h4, h5, h6')?.textContent.trim();
    chart.setAttribute('aria-label', label || 'Gráfico demonstrativo');
  }
  chartReference.dataset.tablesChartsReady = '';
});
