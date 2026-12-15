'use strict';

const wideDashboard = window.parent.matchMedia('(min-width: 1540px)');
const standardDashboardTheme = document.getElementById('dashboard-theme');
const wideDashboardTheme = document.getElementById('dashboard-wide-theme');

function syncDashboardLayout(initial = false) {
  const wide = wideDashboard.matches;
  const next = wide ? wideDashboardTheme : standardDashboardTheme;
  const previous = wide ? standardDashboardTheme : wideDashboardTheme;
  const finish = () => {
    if (wideDashboard.matches === wide) previous.media = 'not all';
  };
  if (initial || next.sheet) finish();
  else next.addEventListener('load', finish, {once:true});
  next.media = 'all';
}

syncDashboardLayout(true);
function updateDashboardLayout() {
  syncDashboardLayout();
}
wideDashboard.addEventListener('change', updateDashboardLayout);
window.addEventListener('pagehide', () => wideDashboard.removeEventListener('change', updateDashboardLayout), {once:true});
