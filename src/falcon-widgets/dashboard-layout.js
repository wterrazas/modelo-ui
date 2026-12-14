'use strict';

const wideDashboard = window.parent.matchMedia('(min-width: 1540px)');

function syncDashboardLayout() {
  document.getElementById('dashboard-theme').media = wideDashboard.matches ? 'not all' : 'all';
  document.getElementById('dashboard-wide-theme').media = wideDashboard.matches ? 'all' : 'not all';
}

syncDashboardLayout();
wideDashboard.addEventListener('change', syncDashboardLayout);
window.addEventListener('pagehide', () => wideDashboard.removeEventListener('change', syncDashboardLayout), {once:true});
